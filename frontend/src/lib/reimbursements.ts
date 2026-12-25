import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

// Reimbursement module — see backend/src/routes/reimbursements.routes.ts.
export const REIMBURSEMENT_STATUSES = ['Pending', 'Approved', 'Rejected', 'Paid'] as const
export type ReimbursementStatus = (typeof REIMBURSEMENT_STATUSES)[number]

// Built-in categories (mirrors the backend); firms can add their own via
// the 'reimbursementCategory' dropdown list.
export const REIMBURSEMENT_CATEGORIES = [
  'Travel',
  'Fuel',
  'Food & Meals',
  'Accommodation',
  'Site Material',
  'Tools & Equipment',
  'Stationery',
  'Mobile / Internet',
  'Courier / Postage',
  'Other',
]

export const REIMBURSEMENT_PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card']

// Receipt rules — the backend checks the same.
export const RECEIPT_ACCEPT = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf'
export const RECEIPT_MAX_MB = 15

export function receiptProblem(file: File): string | null {
  const ext = file.name.toLowerCase().split('.').pop() ?? ''
  if (!['jpg', 'jpeg', 'png', 'pdf'].includes(ext)) return 'The receipt must be a JPG, JPEG, PNG or PDF file.'
  if (file.size > RECEIPT_MAX_MB * 1024 * 1024) return `The receipt is too large. The maximum size is ${RECEIPT_MAX_MB} MB.`
  return null
}

export interface ReimbursementEvent {
  id: string
  action: 'created' | 'updated' | 'approved' | 'rejected' | 'paid' | 'reopened' | 'comment'
  note: string | null
  userName: string | null
  createdAt: string
}

export interface Reimbursement {
  id: string
  userId: string
  staffName: string
  submittedBy: string | null
  submittedByName: string | null
  title: string
  category: string
  amount: number
  expenseDate: string
  description: string | null
  receiptUrl: string
  receiptName: string | null
  receiptType: string | null
  status: ReimbursementStatus
  rejectionReason: string | null
  reviewedAt: string | null
  paidDate: string | null
  paymentMode: string | null
  paymentReference: string | null
  createdAt: string
  updatedAt: string
  events?: ReimbursementEvent[]
}

export interface ReimbursementFilters {
  status?: string
  userId?: string
  category?: string
  from?: string
  to?: string
  q?: string
}

export interface ReportBucket {
  count: number
  total: number
  pending: number
  approved: number
  paid: number
  rejected: number
}

export interface ReimbursementReport {
  totals: { count: number; claimed: number; outstanding: number }
  byStatus: Record<ReimbursementStatus, { count: number; amount: number }>
  byStaff: (ReportBucket & { userId: string; name: string })[]
  byCategory: (ReportBucket & { category: string })[]
  byMonth: (ReportBucket & { month: string })[]
}

export interface ReimbursementInput {
  userId?: string
  title: string
  category: string
  amount: number | string
  expenseDate: string
  description?: string
}

function qs(filters: ReimbursementFilters): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v)
  const s = p.toString()
  return s ? `?${s}` : ''
}

function toForm(data: Partial<ReimbursementInput>, receipt?: File | null): FormData {
  const form = new FormData()
  for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== null) form.set(k, String(v))
  if (receipt) form.set('receipt', receipt)
  return form
}

export const listReimbursements = (filters: ReimbursementFilters = {}) => apiGet<Reimbursement[]>(`/reimbursements${qs(filters)}`)
export const getReimbursement = (id: string) => apiGet<Reimbursement>(`/reimbursements/${id}`)
export const getReimbursementReport = (filters: ReimbursementFilters = {}) => apiGet<ReimbursementReport>(`/reimbursements/report${qs(filters)}`)
export const listReimbursableStaff = () => apiGet<{ id: string; name: string; username: string }[]>('/reimbursements/staff')
export const createReimbursement = (data: ReimbursementInput, receipt: File) => apiPost<Reimbursement>('/reimbursements', toForm(data, receipt))
export const updateReimbursement = (id: string, data: Partial<ReimbursementInput>, receipt?: File | null) =>
  apiPatch<Reimbursement>(`/reimbursements/${id}`, toForm(data, receipt))
export const deleteReimbursement = (id: string) => apiDelete(`/reimbursements/${id}`)
export const approveReimbursement = (id: string, comment?: string) => apiPost<Reimbursement>(`/reimbursements/${id}/approve`, { comment })
export const rejectReimbursement = (id: string, reason: string) => apiPost<Reimbursement>(`/reimbursements/${id}/reject`, { reason })
export const payReimbursement = (id: string, data: { paidDate: string; paymentMode: string; paymentReference?: string; comment?: string }) =>
  apiPost<Reimbursement>(`/reimbursements/${id}/pay`, data)
export const commentOnReimbursement = (id: string, note: string) => apiPost<Reimbursement>(`/reimbursements/${id}/comments`, { note })
