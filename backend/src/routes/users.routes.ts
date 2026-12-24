import { Router, type Request } from 'express'
import bcrypt from 'bcryptjs'
import { StaffPermission, User } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError'

export const usersRouter = Router()
usersRouter.use(authenticate)

async function loadStaffInOwnFirm(req: Request) {
  const user = await User.findByPk(req.params.id)
  if (!user) throw notFound('User not found.')
  if (req.user!.role === 'admin' && user.firmId !== req.user!.firmId) {
    throw forbidden('You can only manage staff in your own firm.')
  }
  return user
}

usersRouter.patch(
  '/:id',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    const user = await loadStaffInOwnFirm(req)
    const { name, username, password } = req.body as Record<string, string>

    if (username && username.trim() !== user.username) {
      const clash = await User.findOne({ where: { username: username.trim() } })
      if (clash) throw conflict('A user with this username already exists.')
    }

    const patch: Partial<{ name: string; username: string; passwordHash: string }> = {}
    if (name) patch.name = name
    if (username) patch.username = username.trim()
    if (password) patch.passwordHash = await bcrypt.hash(password, 10)

    await user.update(patch)
    const { passwordHash: _omit, ...safe } = user.get({ plain: true })
    res.json(safe)
  }),
)

usersRouter.delete(
  '/:id',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    const user = await loadStaffInOwnFirm(req)
    await user.destroy()
    res.status(204).send()
  }),
)

usersRouter.get(
  '/:id/permissions',
  asyncHandler(async (req, res) => {
    // A staff member may always read their OWN permissions (the frontend
    // fetches this right after login so it can gate the UI synchronously);
    // reading someone else's requires admin/super_admin.
    const isSelf = req.user!.id === req.params.id
    if (!isSelf && req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      throw forbidden('You can only view your own permissions.')
    }
    if (!isSelf) await loadStaffInOwnFirm(req)

    const perms = await StaffPermission.findByPk(req.params.id)
    if (!perms) throw notFound('Permissions not found for this user.')
    res.json(perms)
  }),
)

usersRouter.put(
  '/:id/permissions',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    await loadStaffInOwnFirm(req)
    const body = req.body as Record<string, boolean>
    const allowedKeys = [
      'viewCustomers',
      'editCustomers',
      'viewPayments',
      'editPayments',
      'uploadDocuments',
      'manageGallery',
      'viewLeads',
      'viewScheduling',
      'viewVastuShastra',
      'manageOfficeExpenses',
      'sendNotes',
      'viewNotes',
      'addDropdownOptions',
    ]
    const patch: Record<string, boolean> = {}
    for (const key of allowedKeys) {
      if (typeof body[key] === 'boolean') patch[key] = body[key]
    }
    if (Object.keys(patch).length === 0) throw badRequest('No valid permission fields provided.')

    // A real partial update — NOT upsert(), which (since it builds a full
    // INSERT ... ON DUPLICATE KEY UPDATE) would fill every column this
    // caller didn't mention with its bare model default and overwrite the
    // existing row with those defaults, silently discarding every other
    // permission already set for this staff member.
    const existing = await StaffPermission.findByPk(req.params.id)
    if (!existing) throw notFound('Permissions not found for this user.')
    await existing.update(patch)
    res.json(existing)
  }),
)
