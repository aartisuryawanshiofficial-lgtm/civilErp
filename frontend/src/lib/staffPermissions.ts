import { apiGet, apiPut } from './apiClient'

export interface StaffPermissions {
  viewCustomers: boolean
  editCustomers: boolean
  viewPayments: boolean
  editPayments: boolean
  uploadDocuments: boolean
  manageGallery: boolean
  // Nav-visibility-only toggles — gate whether the nav item shows up at
  // all, on top of (not instead of) whatever the firm's Package allows.
  // Default true so turning this feature on never silently takes away
  // access a staff member already had.
  viewLeads: boolean
  viewScheduling: boolean
  viewVastuShastra: boolean
  // Action-level, not just nav-visibility: also required to add/edit/delete
  // an Office Expense entry — see requirePermission('manageOfficeExpenses')
  // on the backend.
  manageOfficeExpenses: boolean
  // Shows the "Send note" option in the Notes module — see notes.routes.ts.
  sendNotes: boolean
  // Whether the Notes module (nav item, page and notes API) is available at all.
  viewNotes: boolean
  // May add a new value to a dropdown ("+ Add new option…") — see
  // components/OptionSelect.tsx. Off by default; the admin grants it.
  addDropdownOptions: boolean
}

export const defaultStaffPermissions: StaffPermissions = {
  viewCustomers: true,
  editCustomers: false,
  viewPayments: false,
  editPayments: false,
  uploadDocuments: true,
  manageGallery: true,
  viewLeads: true,
  viewScheduling: true,
  viewVastuShastra: true,
  manageOfficeExpenses: true,
  sendNotes: true,
  viewNotes: true,
  addDropdownOptions: false,
}

// A staff member who hasn't been granted "View Payments" never sees a real
// contractValue — the Customer API returns null for it instead (see
// customers.routes.ts's canViewContractValue) — so this reads that signal
// back rather than re-deriving it from the permission flag, which would
// drift from the backend's actual decision.
export function canViewContractDetails(
  user: { role?: string; permissions?: StaffPermissions | null } | null | undefined,
): boolean {
  if (!user || user.role !== 'staff') return true
  return !!user.permissions?.viewPayments
}

export function getPermissions(userId: string): Promise<StaffPermissions> {
  return apiGet<StaffPermissions>(`/users/${userId}/permissions`)
}

export function setPermissions(userId: string, permissions: StaffPermissions): Promise<StaffPermissions> {
  return apiPut<StaffPermissions>(`/users/${userId}/permissions`, permissions)
}
