import type { RoleCode } from './demoAccounts'
import type { FeatureKey } from './features'
import type { StaffPermissions } from '../lib/staffPermissions'

export type IconName =
  | 'home'
  | 'building'
  | 'users'
  | 'image'
  | 'sparkles'
  | 'credit-card'
  | 'file-text'
  | 'calendar'
  | 'user-check'
  | 'bar-chart'
  | 'globe'
  | 'settings'
  | 'shield'
  | 'compass'
  | 'inbox'
  | 'wallet'
  | 'palette'
  | 'package'
  | 'layers'
  | 'receipt'
  | 'id-card'
  | 'banknote'
  | 'briefcase'
  | 'message'
  | 'list'
  | 'book'
  | 'refund'

export interface NavItem {
  label: string
  to?: string
  icon: IconName
  disabled?: boolean
  // Hidden for every role if the firm's assigned Package doesn't include
  // this module — see requireFeature.ts on the backend and DashboardShell's
  // nav filtering for the matching frontend check.
  featureKey?: FeatureKey
  // Staff-only: also hidden if that staff member's own permission is off —
  // lets an admin decide per staff member "as per his desire" which of
  // these modules they can see, on top of whatever the firm's plan allows.
  staffPermissionKey?: keyof StaffPermissions
  // Admin-only: hidden unless the Super Admin has switched this on for the
  // admin's firm (e.g. the System Guide — see firms.system_guide_enabled).
  firmFlag?: 'systemGuideEnabled'
}

export const navByRole: Record<RoleCode, NavItem[]> = {
  super_admin: [
    { label: 'Dashboard', to: '/super-admin', icon: 'home' },
    { label: 'Firms', to: '/super-admin/firms', icon: 'building' },
    { label: 'Packages', to: '/super-admin/packages', icon: 'layers' },
    { label: 'Platform Reports', to: '/super-admin/reports', icon: 'bar-chart' },
    { label: 'System Guide', to: '/super-admin/system-guide', icon: 'book' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: 'home' },
    { label: 'Leads', to: '/admin/leads', icon: 'inbox', featureKey: 'leads' },
    { label: 'Customers', to: '/customers', icon: 'users' },
    { label: 'Design Gallery', to: '/admin/gallery', icon: 'image', featureKey: 'gallery' },
    { label: 'Artists', to: '/admin/artists', icon: 'palette', featureKey: 'artists' },
    { label: 'Material Vendors', to: '/admin/vendors', icon: 'package', featureKey: 'vendors' },
    { label: 'AI Prompt Library', to: '/admin/prompt-library', icon: 'sparkles', featureKey: 'promptLibrary' },
    { label: 'Vastu Shastra Rules', to: '/admin/vastu-shastra', icon: 'compass', featureKey: 'vastuShastra' },
    { label: 'Payments & Accounting', to: '/admin/payments', icon: 'credit-card', featureKey: 'payments' },
    { label: 'Site Expenses', to: '/admin/expenses', icon: 'wallet', featureKey: 'expenses' },
    { label: 'Office Expenses', to: '/admin/office-expenses', icon: 'receipt', featureKey: 'officeExpenses' },
    { label: 'Reimbursements', to: '/admin/reimbursements', icon: 'refund' },
    { label: 'Documents', to: '/admin/documents', icon: 'file-text', featureKey: 'documents' },
    { label: 'Scheduling', to: '/admin/scheduling', icon: 'calendar', featureKey: 'scheduling' },
    { label: 'Website Content', to: '/admin/website', icon: 'globe', featureKey: 'websiteContent' },
    { label: 'Staff Details', to: '/admin/staff-details', icon: 'id-card' },
    { label: 'Employees', to: '/admin/employees', icon: 'briefcase', featureKey: 'staffSalary' },
    { label: 'Salary & Payslips', to: '/admin/salary', icon: 'banknote', featureKey: 'staffSalary' },
    { label: 'Notes', to: '/admin/notes', icon: 'message' },
    { label: 'Permission Matrix', to: '/admin/permissions', icon: 'shield' },
    { label: 'Reports', to: '/admin/reports', icon: 'bar-chart' },
    { label: 'Dropdown Options', to: '/admin/dropdown-options', icon: 'list' },
    { label: 'Firm Settings', to: '/admin/settings', icon: 'settings' },
    { label: 'System Guide', to: '/admin/system-guide', icon: 'book', firmFlag: 'systemGuideEnabled' },
  ],
  staff: [
    { label: 'Dashboard', to: '/staff', icon: 'home' },
    { label: 'Leads', to: '/staff/leads', icon: 'inbox', featureKey: 'leads', staffPermissionKey: 'viewLeads' },
    { label: 'Customers', to: '/customers', icon: 'users' },
    { label: 'Site Visits', to: '/staff/scheduling', icon: 'calendar', featureKey: 'scheduling', staffPermissionKey: 'viewScheduling' },
    { label: 'Design Gallery', to: '/staff/gallery', icon: 'image', featureKey: 'gallery' },
    { label: 'Vastu Shastra Rules', to: '/staff/vastu-shastra', icon: 'compass', featureKey: 'vastuShastra', staffPermissionKey: 'viewVastuShastra' },
    {
      label: 'Office Expenses',
      to: '/staff/office-expenses',
      icon: 'receipt',
      featureKey: 'officeExpenses',
      staffPermissionKey: 'manageOfficeExpenses',
    },
    { label: 'Reimbursements', to: '/staff/reimbursements', icon: 'refund' },
    { label: 'My Salary', to: '/staff/my-salary', icon: 'banknote', featureKey: 'staffSalary' },
    { label: 'Notes', to: '/staff/notes', icon: 'message', staffPermissionKey: 'viewNotes' },
  ],
  // Employees only have their own salary portal (slips + notes).
  employee: [{ label: 'My Salary', to: '/employee', icon: 'banknote', featureKey: 'staffSalary' }],
}
