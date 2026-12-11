import type { RoleCode } from './demoAccounts'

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

export interface NavItem {
  label: string
  to?: string
  icon: IconName
  disabled?: boolean
}

export const navByRole: Record<RoleCode, NavItem[]> = {
  super_admin: [
    { label: 'Dashboard', to: '/super-admin', icon: 'home' },
    { label: 'Firms', to: '/super-admin/firms', icon: 'building' },
    { label: 'Platform Reports', to: '/super-admin/reports', icon: 'bar-chart' },
    { label: 'Website Content', to: '/super-admin/website', icon: 'globe' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: 'home' },
    { label: 'Leads', to: '/admin/leads', icon: 'inbox' },
    { label: 'Customers', to: '/customers', icon: 'users' },
    { label: 'Design Gallery', to: '/admin/gallery', icon: 'image' },
    { label: 'AI Prompt Library', to: '/admin/prompt-library', icon: 'sparkles' },
    { label: 'Vastu Shastra Rules', to: '/admin/vastu-shastra', icon: 'compass' },
    { label: 'Payments & Accounting', to: '/admin/payments', icon: 'credit-card' },
    { label: 'Site Expenses', to: '/admin/expenses', icon: 'wallet' },
    { label: 'Documents', to: '/admin/documents', icon: 'file-text' },
    { label: 'Scheduling', to: '/admin/scheduling', icon: 'calendar' },
    { label: 'Staff', to: '/admin/staff', icon: 'user-check' },
    { label: 'Permission Matrix', to: '/admin/permissions', icon: 'shield' },
    { label: 'Reports', to: '/admin/reports', icon: 'bar-chart' },
    { label: 'Firm Settings', to: '/admin/settings', icon: 'settings' },
  ],
  staff: [
    { label: 'Dashboard', to: '/staff', icon: 'home' },
    { label: 'Leads', to: '/staff/leads', icon: 'inbox' },
    { label: 'Customers', to: '/customers', icon: 'users' },
    { label: 'Site Visits', to: '/staff/scheduling', icon: 'calendar' },
    { label: 'Design Gallery', to: '/staff/gallery', icon: 'image' },
    { label: 'Vastu Shastra Rules', to: '/staff/vastu-shastra', icon: 'compass' },
  ],
}
