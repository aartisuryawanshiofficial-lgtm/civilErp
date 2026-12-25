// Extra words for the Global Search's module matches (components/GlobalSearch.tsx),
// keyed by nav item label. Which modules a user can find still comes only
// from their own filtered menu (role, package, permissions); this just adds
// a one-line description and synonyms so e.g. "salary slip", "receipt" or
// "password" lead to the right module.
export interface SearchMeta {
  description: string
  keywords: string[]
}

export const SEARCH_META: Record<string, SearchMeta> = {
  Dashboard: { description: 'Home screen with a quick summary', keywords: ['home', 'overview', 'summary', 'start'] },
  Firms: { description: 'Create and manage firms, admin logins and site keys', keywords: ['company', 'companies', 'tenant', 'client', 'admin login', 'reset admin password', 'site key', 'logo', 'domain'] },
  Packages: { description: 'Bundle modules into plans for firms', keywords: ['plan', 'plans', 'subscription', 'features', 'modules'] },
  'Platform Reports': { description: 'Totals across every firm on the platform', keywords: ['analytics', 'statistics', 'stats', 'revenue', 'platform', 'all firms'] },
  'System Guide': { description: 'How every module works, step by step', keywords: ['help', 'manual', 'guide', 'documentation', 'how to', 'tutorial', 'instructions'] },
  Leads: { description: 'Enquiries from your website contact form', keywords: ['enquiry', 'enquiries', 'inquiry', 'contact form', 'prospects', 'new leads'] },
  Customers: { description: 'Customers & projects: agreements, payments, visits', keywords: ['client', 'clients', 'project', 'projects', 'site', 'agreement', 'contract', 'outstanding'] },
  'Design Gallery': { description: '3D / 2D designs and website portfolio', keywords: ['gallery', 'images', 'photos', 'design', '3d', '2d', 'floor plan', 'elevation', 'portfolio', 'interior', 'exterior'] },
  Artists: { description: 'Artists and skilled workers with ratings', keywords: ['workers', 'labour', 'contractor', 'painter', 'carpenter', 'rating', 'mistri'] },
  'Material Vendors': { description: 'Suppliers, their materials and prices', keywords: ['vendor', 'supplier', 'suppliers', 'material', 'materials', 'price', 'cement', 'steel', 'sand', 'bricks'] },
  'AI Prompt Library': { description: 'Build and save AI design prompts', keywords: ['ai', 'prompt', 'prompts', 'generate', 'render'] },
  'Vastu Shastra Rules': { description: 'Vastu videos, diagrams and topics', keywords: ['vastu', 'vaastu', 'direction', 'diagram', 'videos'] },
  'Payments & Accounting': { description: 'Money received, revenue and outstanding', keywords: ['payment', 'payments', 'receipt', 'receipts', 'revenue', 'income', 'accounts', 'accounting', 'outstanding', 'balance'] },
  'Site Expenses': { description: 'Material and labour costs per project, profit / loss', keywords: ['expense', 'expenses', 'cost', 'spending', 'labour cost', 'material cost', 'profit', 'loss'] },
  'Office Expenses': { description: 'Office running costs like rent and bills', keywords: ['expense', 'expenses', 'office', 'rent', 'electricity', 'bills', 'stationery', 'overheads'] },
  Reimbursements: { description: 'Staff expense claims with receipts', keywords: ['reimbursement', 'claim', 'claims', 'refund', 'bill', 'receipt', 'expense claim', 'travel', 'fuel'] },
  Documents: { description: 'All customer files in one place', keywords: ['document', 'files', 'file', 'upload', 'pdf', 'layout', 'paperwork'] },
  Scheduling: { description: 'Calendar of site visits and meetings', keywords: ['schedule', 'calendar', 'visit', 'visits', 'site visit', 'meeting', 'appointment', 'today'] },
  'Site Visits': { description: 'Calendar of site visits and meetings', keywords: ['schedule', 'scheduling', 'calendar', 'visit', 'meeting', 'appointment', 'today'] },
  'Website Content': { description: 'Edit your public website', keywords: ['website', 'site', 'cms', 'homepage', 'about', 'services', 'testimonials', 'contact'] },
  'Staff Details': { description: 'Staff logins and personal, job and bank details', keywords: ['staff', 'team', 'members', 'add staff', 'staff password', 'bank details'] },
  Employees: { description: 'Employee records and their salary-portal logins', keywords: ['employee', 'workers', 'add employee', 'employee password'] },
  'Salary & Payslips': { description: 'Set salaries and generate monthly salary slips', keywords: ['salary', 'salaries', 'payroll', 'payslip', 'payslips', 'salary slip', 'wages'] },
  Notes: { description: 'Messages between the admin and the team', keywords: ['note', 'message', 'messages', 'announcement', 'notice'] },
  'Permission Matrix': { description: 'What each staff member can see and do', keywords: ['permission', 'permissions', 'access', 'rights', 'allow', 'restrict'] },
  Reports: { description: 'Business reports for your firm', keywords: ['report', 'analytics', 'statistics', 'stats', 'yearly', 'revenue', 'growth'] },
  'Dropdown Options': { description: 'Custom values for the system dropdowns', keywords: ['dropdown', 'options', 'custom option', 'values', 'category'] },
  'Firm Settings': { description: 'Firm profile, logo and your password', keywords: ['settings', 'profile', 'logo', 'brand', 'gstin', 'address', 'password', 'change password'] },
  'My Salary': { description: 'Your own salary details and salary slips', keywords: ['salary', 'payslip', 'salary slip', 'pay', 'download slip', 'print slip'] },
}
