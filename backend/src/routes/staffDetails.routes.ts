import { Router, type Request } from 'express'
import bcrypt from 'bcryptjs'
import { sequelize } from '../config/database'
import { SalaryStructure, StaffPermission, StaffProfile, User } from '../models'
import { EMPLOYEE_STATUSES, EMPLOYMENT_TYPES, STAFF_PROFILE_FIELDS } from '../models/StaffProfile'
import { sumLines } from '../models/salaryTypes'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'

// Two separate admin-only directories built from the same code:
// - /api/v1/staff-details: the firm's STAFF logins (people who work in the
//   ERP): add / edit / delete plus personal, contact, HR and bank details.
//   This replaced the old Staff page, so like that page it is NOT gated by a
//   package feature. Their salary summary is shown to the admin only.
// - /api/v1/employees: the same for EMPLOYEES — logins whose only access is
//   their own salary portal — plus their "Send note" switch. Gated by the
//   staffSalary feature.
// Adding a person here also creates their login, and they sign in with the
// normal login page.
type PersonRole = 'staff' | 'employee'

type ProfileBody = Partial<Record<(typeof STAFF_PROFILE_FIELDS)[number], string | null>>

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Picks and validates the profile fields present in the body; empty strings
// become null so a cleared field is actually cleared. previousEmploymentType
// is the profile's current value when editing one, so resaving it unchanged
// keeps working even if its custom dropdown option was since deleted.
async function profilePatch(
  firmId: string,
  body: ProfileBody,
  previousEmploymentType?: string | null,
): Promise<Record<string, string | null>> {
  const patch: Record<string, string | null> = {}
  for (const field of STAFF_PROFILE_FIELDS) {
    if (!(field in body)) continue
    const raw = body[field]
    const value = typeof raw === 'string' ? raw.trim() : null
    patch[field] = value ? value : null
  }
  if (patch.status === null) delete patch.status // status always has a value
  if (patch.status && !EMPLOYEE_STATUSES.includes(patch.status as (typeof EMPLOYEE_STATUSES)[number])) {
    throw badRequest(`status must be one of: ${EMPLOYEE_STATUSES.join(', ')}`)
  }
  // Built-in employment types, or one of the firm's custom dropdown options.
  await assertOption(firmId, 'employmentType', patch.employmentType, EMPLOYMENT_TYPES, 'employment type', previousEmploymentType)
  for (const field of ['dateOfJoining', 'dateOfBirth'] as const) {
    if (patch[field] && !DATE_RE.test(patch[field]!)) throw badRequest(`${field} must be a date (YYYY-MM-DD).`)
  }
  if (patch.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.email)) throw badRequest('Enter a valid email address.')
  return patch
}

async function findFirmPerson(req: Request, firmId: string, role: PersonRole, notFoundMessage: string) {
  const user = await User.findOne({
    where: { id: req.params.userId, firmId, role },
    attributes: { exclude: ['passwordHash'] },
  })
  if (!user) throw notFound(notFoundMessage)
  return user
}

function salarySummary(structure: SalaryStructure | null) {
  if (!structure) return null
  const gross = structure.basic + sumLines(structure.allowances)
  const totalDeductions = sumLines(structure.deductions)
  return { basic: structure.basic, gross, totalDeductions, net: gross - totalDeductions }
}

function serialize(user: User, profile: StaffProfile | null, structure: SalaryStructure | null, perms?: StaffPermission | null) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
    profile: profile ? profile.get({ plain: true }) : null,
    salary: salarySummary(structure),
    ...(user.role === 'employee' ? { sendNotes: perms?.sendNotes ?? true } : {}),
  }
}

export function makePeopleRouter(role: PersonRole) {
  const router = Router()
  router.use(authenticate, requireRole('admin', 'super_admin'))
  if (role === 'employee') router.use(requireFeature('staffSalary'))
  const notFoundMessage = role === 'employee' ? 'Employee not found.' : 'Staff member not found.'
  const findPerson = (req: Request, firmId: string) => findFirmPerson(req, firmId, role, notFoundMessage)
  const load = (userId: string) =>
    Promise.all([
      StaffProfile.findByPk(userId),
      SalaryStructure.findByPk(userId),
      role === 'employee' ? StaffPermission.findByPk(userId) : null,
    ])

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const firmId = resolveFirmId(req)
      const users = await User.findAll({
        where: { firmId, role },
        attributes: { exclude: ['passwordHash'] },
        order: [['name', 'ASC']],
      })
      const ids = users.map((u) => u.id)
      const [profiles, structures, perms] = await Promise.all([
        StaffProfile.findAll({ where: { userId: ids } }),
        SalaryStructure.findAll({ where: { userId: ids } }),
        role === 'employee' ? StaffPermission.findAll({ where: { userId: ids } }) : [],
      ])
      const profileById = new Map(profiles.map((p) => [p.userId, p]))
      const structureById = new Map(structures.map((s) => [s.userId, s]))
      const permsById = new Map(perms.map((p) => [p.userId, p]))
      res.json(users.map((u) => serialize(u, profileById.get(u.id) ?? null, structureById.get(u.id) ?? null, permsById.get(u.id) ?? null)))
    }),
  )

  router.get(
    '/:userId',
    asyncHandler(async (req, res) => {
      const firmId = resolveFirmId(req)
      const user = await findPerson(req, firmId)
      const [profile, structure, perms] = await load(user.id)
      res.json(serialize(user, profile, structure, perms))
    }),
  )

  // Adds a person: creates their login (staff get the default staff
  // permissions, exactly like the Staff page; employees get a permissions row
  // only for their "Send note" switch) plus their profile, together.
  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const firmId = resolveFirmId(req)
      const body = req.body as ProfileBody & { name?: string; username?: string; password?: string; sendNotes?: unknown }
      const name = body.name?.trim()
      const username = body.username?.trim()
      if (!name || !username || !body.password) throw badRequest('Name, login username and password are required.')
      if (body.password.length < 6) throw badRequest('Password must be at least 6 characters.')
      const patch = await profilePatch(firmId, body)

      if (await User.findOne({ where: { username } })) throw conflict('A user with this username already exists.')
      const passwordHash = await bcrypt.hash(body.password, 10)

      const user = await sequelize.transaction(async (t) => {
        const created = await User.create({ name, username, passwordHash, role, firmId }, { transaction: t })
        const sendNotes = typeof body.sendNotes === 'boolean' ? body.sendNotes : true
        await StaffPermission.create(role === 'employee' ? { userId: created.id, sendNotes } : { userId: created.id }, { transaction: t })
        await StaffProfile.create({ userId: created.id, firmId, ...patch } as StaffProfile, { transaction: t })
        return created
      })
      const [profile, structure, perms] = await load(user.id)
      res.status(201).json(serialize(user, profile, structure, perms))
    }),
  )

  // Edits a person's details. Name / username / password update their login
  // (same checks as PATCH /users/:id); the profile row is created on first save
  // for staff who were added from the Staff page before this module existed.
  router.put(
    '/:userId',
    asyncHandler(async (req, res) => {
      const firmId = resolveFirmId(req)
      const user = await findPerson(req, firmId)
      const body = req.body as ProfileBody & { name?: string; username?: string; password?: string; sendNotes?: unknown }
      const existingProfile = await StaffProfile.findByPk(user.id)
      const patch = await profilePatch(firmId, body, existingProfile?.employmentType)

      const userPatch: Partial<{ name: string; username: string; passwordHash: string }> = {}
      if (body.name?.trim()) userPatch.name = body.name.trim()
      const username = body.username?.trim()
      if (username && username !== user.username) {
        if (await User.findOne({ where: { username } })) throw conflict('A user with this username already exists.')
        userPatch.username = username
      }
      if (body.password) {
        if (body.password.length < 6) throw badRequest('Password must be at least 6 characters.')
        userPatch.passwordHash = await bcrypt.hash(body.password, 10)
      }

      await sequelize.transaction(async (t) => {
        if (Object.keys(userPatch).length) await user.update(userPatch, { transaction: t })
        const existing = existingProfile ?? (await StaffProfile.findByPk(user.id, { transaction: t }))
        if (existing) await existing.update(patch, { transaction: t })
        else await StaffProfile.create({ userId: user.id, firmId, ...patch } as StaffProfile, { transaction: t })
        if (role === 'employee' && typeof body.sendNotes === 'boolean') {
          const perms = await StaffPermission.findByPk(user.id, { transaction: t })
          if (perms) await perms.update({ sendNotes: body.sendNotes }, { transaction: t })
          else await StaffPermission.create({ userId: user.id, sendNotes: body.sendNotes }, { transaction: t })
        }
      })

      const [profile, structure, perms] = await load(user.id)
      res.json(serialize(user, profile, structure, perms))
    }),
  )

  // Removes the login together with their profile, permissions, salary and
  // salary slips (all cascade) — same as the old Staff page's delete.
  router.delete(
    '/:userId',
    asyncHandler(async (req, res) => {
      const firmId = resolveFirmId(req)
      const user = await findPerson(req, firmId)
      await user.destroy()
      res.status(204).send()
    }),
  )

  return router
}

export const staffDetailsRouter = makePeopleRouter('staff')
export const employeesRouter = makePeopleRouter('employee')
