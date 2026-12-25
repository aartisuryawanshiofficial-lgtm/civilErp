import { DropdownOption } from '../models'
import { badRequest } from './httpError'

// Every dropdown that accepts custom values, keyed by list. Mirrored in
// frontend/src/lib/dropdownOptions.ts (DROPDOWN_LISTS). Workflow values the
// system depends on (statuses, 3D/2D work type, AI tool, roles) are not here
// on purpose, so nothing can add a value the code doesn't understand.
export const DROPDOWN_LISTS: Record<string, string> = {
  paymentMode: 'Payment mode',
  documentCategory: 'Document category',
  visitType: 'Visit type',
  materialQuality: 'Material quality',
  materialSupplyType: 'Material supply type',
  agreementSection: 'Agreement section',
  employmentType: 'Employment type',
  gender: 'Gender',
  bloodGroup: 'Blood group',
  bhk: 'BHK',
  plotType: 'Plot type',
  structureType: 'Structure type',
  usageType: 'Usage type',
  floors: 'Floors',
  sqftRange: 'Built-up area',
  viewType: 'Interior / Exterior',
  reimbursementCategory: 'Reimbursement category',
}

export const MAX_OPTION_LENGTH = 50

export async function customOptions(firmId: string, listKey: string): Promise<string[]> {
  const rows = await DropdownOption.findAll({ where: { firmId, listKey }, attributes: ['value'] })
  return rows.map((r) => r.value)
}

// For fields that only accepted a fixed list before: the value must be one of
// the built-in options or one of the firm's custom options for that list.
export async function assertOption(
  firmId: string,
  listKey: string,
  value: string | null | undefined,
  builtins: readonly string[],
  label: string,
): Promise<void> {
  if (value === null || value === undefined || value === '') return
  if (builtins.includes(value)) return
  if ((await customOptions(firmId, listKey)).includes(value)) return
  throw badRequest(`"${value}" is not a ${label} option. Add it to the dropdown first.`)
}
