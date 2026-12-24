import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

// Built-in modes, or a custom payment mode the firm added.
export type OfficeExpensePaymentMode = 'Cash' | 'UPI' | (string & {})

export interface OfficeExpense {
  id: string
  firmId: string
  category: string
  description?: string | null
  amount: number
  paymentMode: OfficeExpensePaymentMode
  date: string
  createdAt: string
}

export interface CreateOfficeExpenseInput {
  category: string
  description?: string
  amount: number
  paymentMode: OfficeExpensePaymentMode
  date: string
}

export interface OfficeExpenseCategoryTotal {
  category: string
  total: number
}

export interface OfficeExpenseSummary {
  today: number
  month: number
  byCategory: OfficeExpenseCategoryTotal[]
}

// Every category anyone at this firm has used so far — merge with
// suggestedOfficeExpenseCategories client-side so the list only grows.
export function listOfficeExpenseCategories(): Promise<string[]> {
  return apiGet<string[]>('/office-expenses/categories')
}

export function listOfficeExpenses(filters?: { category?: string; from?: string; to?: string }): Promise<OfficeExpense[]> {
  const params = new URLSearchParams()
  if (filters?.category) params.set('category', filters.category)
  if (filters?.from) params.set('from', filters.from)
  if (filters?.to) params.set('to', filters.to)
  const query = params.toString()
  return apiGet<OfficeExpense[]>(`/office-expenses${query ? `?${query}` : ''}`)
}

export function getOfficeExpenseSummary(): Promise<OfficeExpenseSummary> {
  return apiGet<OfficeExpenseSummary>('/office-expenses/summary')
}

export function createOfficeExpense(data: CreateOfficeExpenseInput): Promise<OfficeExpense> {
  return apiPost<OfficeExpense>('/office-expenses', data)
}

export function updateOfficeExpense(
  id: string,
  patch: Partial<Omit<OfficeExpense, 'id' | 'firmId' | 'createdAt'>>,
): Promise<OfficeExpense> {
  return apiPatch<OfficeExpense>(`/office-expenses/${id}`, patch)
}

export function deleteOfficeExpense(id: string): Promise<void> {
  return apiDelete(`/office-expenses/${id}`)
}
