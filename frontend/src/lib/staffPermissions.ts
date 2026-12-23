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
  // Shows the "Send note" option on the staff dashboard — see notes.routes.ts.
  sendNotes: boolean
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
