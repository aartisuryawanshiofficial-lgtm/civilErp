import { Router } from 'express'
import { UniqueConstraintError } from 'sequelize'
import { DropdownOption, StaffPermission } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, forbidden, notFound } from '../utils/httpError'
import { DROPDOWN_LISTS, MAX_OPTION_LENGTH } from '../utils/dropdownOptions'

// Mounted at /api/v1/dropdown-options. Custom values a firm adds to its
// dropdowns. Everyone in the firm who uses those dropdowns can read them;
// the admin, and staff with the "Add Dropdown Options" permission, can add
// one; only the admin can remove one (records already using it keep it).
export const dropdownOptionsRouter = Router()
dropdownOptionsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'))

async function canAdd(role: string, userId: string): Promise<boolean> {
  if (role === 'admin' || role === 'super_admin') return true
  if (role !== 'staff') return false
  return !!(await StaffPermission.findByPk(userId))?.addDropdownOptions
}

const serialize = (o: DropdownOption) => ({ id: o.id, listKey: o.listKey, value: o.value, createdAt: o.createdAt })

dropdownOptionsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const options = await DropdownOption.findAll({ where: { firmId }, order: [['listKey', 'ASC'], ['value', 'ASC']] })
    res.json({ options: options.map(serialize), canAdd: await canAdd(req.user!.role, req.user!.id), lists: DROPDOWN_LISTS })
  }),
)

dropdownOptionsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    if (!(await canAdd(req.user!.role, req.user!.id))) {
      throw forbidden("You don't have permission to add dropdown options. Ask your admin.")
    }
    const body = req.body as { listKey?: unknown; value?: unknown }
    const listKey = typeof body.listKey === 'string' ? body.listKey : ''
    if (!DROPDOWN_LISTS[listKey]) throw badRequest('This dropdown does not accept custom options.')
    const value = typeof body.value === 'string' ? body.value.trim().replace(/\s+/g, ' ') : ''
    if (!value) throw badRequest('Enter the new option.')
    if (value.length > MAX_OPTION_LENGTH) throw badRequest(`An option can be at most ${MAX_OPTION_LENGTH} characters.`)

    // Adding a value that already exists just returns it, so a double click
    // or two people adding the same thing never fails.
    const existing = await DropdownOption.findOne({ where: { firmId, listKey, value } })
    if (existing) return res.json(serialize(existing))
    try {
      const created = await DropdownOption.create({ firmId, listKey, value, createdBy: req.user!.id })
      res.status(201).json(serialize(created))
    } catch (err) {
      if (!(err instanceof UniqueConstraintError)) throw err
      const again = await DropdownOption.findOne({ where: { firmId, listKey, value } })
      if (!again) throw err
      res.json(serialize(again))
    }
  }),
)

dropdownOptionsRouter.delete(
  '/:id',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const option = await DropdownOption.findOne({ where: { id: req.params.id, firmId } })
    if (!option) throw notFound('Option not found.')
    await option.destroy()
    res.status(204).send()
  }),
)
