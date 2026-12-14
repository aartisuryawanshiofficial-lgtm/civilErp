import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

export type CustomerType = 'Construction' | 'Interior' | 'Renovation' | 'Commercial'
export type CustomerStatus = 'Lead' | 'Ongoing' | 'Completed' | 'On Hold'
export type WorkBasis = 'Supervision' | 'Site Visit Only' | '3D/2D Design Only' | 'Commercial'
export type MaterialSupply = 'With Material' | 'Without Material'

// A dynamic scope-of-work / agreement line item — e.g. {section:
// 'Construction', name: 'Column work', value: 'RCC M20'}. Free text, by
// design: a brand new line (a new stage, a new furniture piece) is never
// blocked on a code change. Only meaningful for materialSupply === 'With
// Material' — see CustomerFormModal and the backend's own guard.
export interface AgreementItem {
  id?: string
  section: string
  name: string
  value?: string | null
}

export interface Customer {
  id: string
  firmId: string
  name: string
  phone: string
  email?: string
  area: string
  plotAddress?: string
  plotSize?: string
  customerTypes: CustomerType[]
  workBasis: WorkBasis[]
  status: CustomerStatus
  // Whether the firm supplies material (so it bears material/labour cost —
  // see lib/expenses.ts) or the customer does. Null/undefined = not set.
  materialSupply?: MaterialSupply | null
  agreementItems: AgreementItem[]
  // null means the viewer (a staff member without "View Payments") has had
  // this masked by the backend — never a real contract worth ₹0, which is
  // still a number. See staffPermissions.ts's canViewContractDetails.
  contractValue: number | null
  startDate: string // ISO date
  expectedCompletionDate?: string
  assignedStaffId?: string
  notes?: string
  // A Google Maps link to the site, bookmarked once and reused on every
  // later visit — see VisitDetailModal.
  locationUrl?: string | null
  createdAt: string
}

// firmId is accepted for call-site compatibility — the backend derives the
// firm from the signed-in user's JWT for admin/staff automatically.
export function listCustomers(_firmId: string): Promise<Customer[]> {
  return apiGet<Customer[]>('/customers')
}

export function listAllCustomers(): Promise<Customer[]> {
  return apiGet<Customer[]>('/customers')
}

export function getCustomer(id: string): Promise<Customer> {
  return apiGet<Customer>(`/customers/${id}`)
}

export function createCustomer(data: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> {
  return apiPost<Customer>('/customers', data)
}

export function updateCustomer(id: string, patch: Partial<Customer>): Promise<Customer> {
  return apiPatch<Customer>(`/customers/${id}`, patch)
}

export function deleteCustomer(id: string): Promise<void> {
  // Documents/payments/visits/tag rows cascade server-side via FK constraints.
  return apiDelete(`/customers/${id}`)
}

// Agreement item names anyone at this firm has already used, grouped by
// section — grows from real usage, same reasoning as listExpenseCategories.
export function listAgreementItemNames(): Promise<Record<string, string[]>> {
  return apiGet<Record<string, string[]>>('/customers/agreement-item-names')
}

// Distinct areas customers are already tagged with — used to keep artist
// coverage areas spelled the same way for matching.
export function listAreaNames(): Promise<string[]> {
  return apiGet<string[]>('/customers/area-names')
}

export function customerYear(customer: Customer): number {
  return new Date(customer.startDate).getFullYear()
}
