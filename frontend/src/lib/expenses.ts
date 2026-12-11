import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'
import type { MaterialSupply } from './customers'

export type ExpensePeriod = 'week' | 'month' | 'quarter' | 'half-year' | 'year'

export interface Expense {
  id: string
  firmId: string
  customerId: string
  category: string
  description?: string | null
  amount: number
  date: string
  createdAt: string
}

export interface CreateExpenseInput {
  customerId: string
  category: string
  description?: string
  amount: number
  date: string
}

export interface ExpenseCategoryTotal {
  category: string
  total: number
}

export interface ExpenseCustomerSummary {
  customerId: string
  customerName: string
  materialSupply: MaterialSupply | null
  contractValue: number
  totalExpenses: number
  profit: number
}

export interface ExpenseSummary {
  period: {
    key: ExpensePeriod
    start: string
    end: string
    total: number
    byCategory: ExpenseCategoryTotal[]
  }
  // One row per customer with at least one expense — the whole list when no
  // customerId filter is given, or a single row when there is one.
  customers: ExpenseCustomerSummary[]
}

// Every category anyone at this firm has used so far — merge with
// suggestedExpenseCategories client-side so the list only grows over time.
export function listExpenseCategories(): Promise<string[]> {
  return apiGet<string[]>('/expenses/categories')
}

export function listExpenses(filters?: { customerId?: string; category?: string }): Promise<Expense[]> {
  const params = new URLSearchParams()
  if (filters?.customerId) params.set('customerId', filters.customerId)
  if (filters?.category) params.set('category', filters.category)
  const query = params.toString()
  return apiGet<Expense[]>(`/expenses${query ? `?${query}` : ''}`)
}

export function listExpensesByCustomer(customerId: string): Promise<Expense[]> {
  return apiGet<Expense[]>(`/customers/${customerId}/expenses`)
}

export function getExpenseSummary(params: { period: ExpensePeriod; date?: string; customerId?: string }): Promise<ExpenseSummary> {
  const query = new URLSearchParams({ period: params.period })
  if (params.date) query.set('date', params.date)
  if (params.customerId) query.set('customerId', params.customerId)
  return apiGet<ExpenseSummary>(`/expenses/summary?${query.toString()}`)
}

export function createExpense(data: CreateExpenseInput): Promise<Expense> {
  return apiPost<Expense>('/expenses', data)
}

export function updateExpense(id: string, patch: Partial<Omit<Expense, 'id' | 'firmId' | 'customerId' | 'createdAt'>>): Promise<Expense> {
  return apiPatch<Expense>(`/expenses/${id}`, patch)
}

export function deleteExpense(id: string): Promise<void> {
  return apiDelete(`/expenses/${id}`)
}
