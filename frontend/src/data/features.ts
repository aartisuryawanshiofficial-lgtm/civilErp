// Mirrors backend/src/models/Package.ts FEATURE_KEYS exactly — these are the
// optional modules a Super Admin can bundle into a Package and assign to a
// firm. Core things (Dashboard, Customers, Staff, Permission Matrix, Firm
// Settings, Reports) are never gated and have no entry here.
export const FEATURE_KEYS = [
  'leads',
  'gallery',
  'artists',
  'vendors',
  'promptLibrary',
  'vastuShastra',
  'payments',
  'expenses',
  'documents',
  'scheduling',
  'websiteContent',
  'officeExpenses',
  'staffSalary',
] as const

export type FeatureKey = (typeof FEATURE_KEYS)[number]

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  leads: 'Leads',
  gallery: 'Design Gallery',
  artists: 'Artists',
  vendors: 'Material Vendors',
  promptLibrary: 'AI Prompt Library',
  vastuShastra: 'Vastu Shastra Rules',
  payments: 'Payments & Accounting',
  expenses: 'Site Expenses',
  documents: 'Documents',
  scheduling: 'Scheduling',
  websiteContent: 'Website Content',
  officeExpenses: 'Office Expenses',
  staffSalary: 'Staff Details & Salary',
}
