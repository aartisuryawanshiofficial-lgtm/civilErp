import { Router, type Request } from 'express'
import { Op } from 'sequelize'
import { StaffNote, StaffPermission, User } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, forbidden, notFound } from '../utils/httpError'

// Mounted at /api/v1/notes. Dashboard notes between a firm's admin and its
// staff and employees. A staff member / employee can send notes (to the
// admin) only while their "Send Notes" switch is on (Permission Matrix for
// staff, the Employees page for employees); the admin can always send, to
// one person, to all staff, to all employees or to everyone, and can switch
// the option on/off for everyone at once.
export const notesRouter = Router()
notesRouter.use(authenticate, requireRole('admin', 'staff', 'employee'))

// Staff need "View Notes" (Permission Matrix) to use the Notes module at all.
notesRouter.use(
  asyncHandler(async (req, _res, next) => {
    if (req.user!.role === 'staff') {
      const perms = await StaffPermission.findByPk(req.user!.id)
      if (!perms?.viewNotes) throw forbidden('Notes are turned off for your account. Ask your admin.')
    }
    next()
  }),
)

// Who the admin's notes can go to.
const NOTE_ROLES: ('staff' | 'employee')[] = ['staff', 'employee']
const AUDIENCES: Record<string, ('staff' | 'employee')[]> = { all: NOTE_ROLES, 'all-staff': ['staff'], 'all-employees': ['employee'] }

const MAX_LENGTH = 2000

async function staffCanSend(userId: string): Promise<boolean> {
  const perms = await StaffPermission.findByPk(userId)
  return !!perms?.sendNotes
}

const include = [
  { model: User, as: 'sender', attributes: ['id', 'name', 'role'] },
  { model: User, as: 'recipient', attributes: ['id', 'name', 'role'] },
]

// Admin: every note in the firm. Staff / employees: notes they sent or received.
function visibleWhere(req: Request, firmId: string) {
  if (req.user!.role === 'admin') return { firmId }
  return { firmId, [Op.or]: [{ senderId: req.user!.id }, { recipientId: req.user!.id }] }
}

notesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const isAdmin = req.user!.role === 'admin'
    const notes = await StaffNote.findAll({ where: visibleWhere(req, firmId), include, order: [['createdAt', 'DESC']], limit: 100 })
    // Unread = addressed to me (staff / employee) / to the admin (admin), not yet read.
    const unread = await StaffNote.count({
      where: { firmId, readAt: null, ...(isAdmin ? { recipientId: null } : { recipientId: req.user!.id }) },
    })
    const canSend = isAdmin || (await staffCanSend(req.user!.id))
    if (!isAdmin) return res.json({ notes, unread, canSend })
    // staffCount / enabledCount cover everyone who can write to the admin:
    // staff and employees together.
    const people = await User.findAll({ where: { firmId, role: NOTE_ROLES }, attributes: ['id', 'name', 'role'], order: [['name', 'ASC']] })
    const staffCount = people.length
    const enabledCount = people.length ? await StaffPermission.count({ where: { userId: people.map((p) => p.id), sendNotes: true } }) : 0
    const recipients = people.map((p) => ({ id: p.id, name: p.name, role: p.role }))
    res.json({ notes, unread, canSend, staffCount, enabledCount, recipients })
  }),
)

notesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as { message?: string; recipientId?: string }
    const message = body.message?.trim() ?? ''
    if (!message) throw badRequest('Write a note first.')
    if (message.length > MAX_LENGTH) throw badRequest(`A note can be at most ${MAX_LENGTH} characters.`)

    if (req.user!.role !== 'admin') {
      if (!(await staffCanSend(req.user!.id))) throw forbidden('Sending notes is turned off for your account. Ask your admin.')
      const note = await StaffNote.create({ firmId, senderId: req.user!.id, recipientId: null, message })
      return res.status(201).json({ created: 1, notes: [note] })
    }

    // Admin: to one person, or a whole group ('all', 'all-staff', 'all-employees').
    const audience = AUDIENCES[body.recipientId ?? '']
    const where = audience ? { firmId, role: audience } : { firmId, role: NOTE_ROLES, id: body.recipientId ?? '' }
    const recipients = await User.findAll({ where, attributes: ['id'] })
    if (recipients.length === 0) throw audience ? badRequest('There is nobody in that group to send to.') : notFound('Recipient not found.')
    const notes = await StaffNote.bulkCreate(recipients.map((r) => ({ firmId, senderId: req.user!.id, recipientId: r.id, message })))
    res.status(201).json({ created: notes.length, notes })
  }),
)

notesRouter.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const note = await StaffNote.findOne({ where: { id: req.params.id, firmId } })
    if (!note) throw notFound('Note not found.')
    const isMine = req.user!.role === 'admin' ? note.recipientId === null : note.recipientId === req.user!.id
    if (!isMine) throw forbidden('You can only mark notes sent to you as read.')
    if (!note.readAt) await note.update({ readAt: new Date() })
    res.json(note)
  }),
)

notesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const note = await StaffNote.findOne({ where: { id: req.params.id, firmId } })
    if (!note) throw notFound('Note not found.')
    if (req.user!.role !== 'admin' && note.senderId !== req.user!.id) throw forbidden('You can only delete notes you sent.')
    await note.destroy()
    res.status(204).send()
  }),
)

// Admin: turn the "Send note" option on or off for every staff member and employee.
notesRouter.put(
  '/permission',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const enabled = (req.body as { enabled?: unknown }).enabled
    if (typeof enabled !== 'boolean') throw badRequest('enabled must be true or false.')
    const people = await User.findAll({ where: { firmId, role: NOTE_ROLES }, attributes: ['id'] })
    if (people.length) await StaffPermission.update({ sendNotes: enabled }, { where: { userId: people.map((p) => p.id) } })
    res.json({ enabled, updated: people.length })
  }),
)
