import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

// Built-in modes, or a custom one the firm added (custom dropdown options).
export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque' | 'Card' | (string & {})

export interface Payment {
  id: string
  firmId: string
  customerId: string
  amount: number
  date: string
  mode: PaymentMode
  milestone?: string
  reference?: string
  remarks?: string
  receiptNo: string
  createdAt: string
}

export function listPayments(_firmId: string): Promise<Payment[]> {
  return apiGet<Payment[]>('/payments')
}

export function listAllPayments(): Promise<Payment[]> {
  // super_admin only — the backend returns every firm's payments when no
  // firmId is supplied (used by PlatformReports.tsx).
  return apiGet<Payment[]>('/payments')
}

export function listPaymentsByCustomer(customerId: string): Promise<Payment[]> {
  return apiGet<Payment[]>(`/customers/${customerId}/payments`)
}

export interface CreatePaymentInput {
  firmId: string
  customerId: string
  amount: number
  date: string
  mode: PaymentMode
  milestone?: string
  reference?: string
  remarks?: string
}

export function createPayment(data: CreatePaymentInput): Promise<Payment> {
  return apiPost<Payment>('/payments', data)
}

export function updatePayment(id: string, patch: Partial<Payment>): Promise<Payment> {
  return apiPatch<Payment>(`/payments/${id}`, patch)
}

export function deletePayment(id: string): Promise<void> {
  return apiDelete(`/payments/${id}`)
}

export function totalPaidForCustomer(payments: Payment[]): number {
  return payments.reduce((sum, p) => sum + p.amount, 0)
}
