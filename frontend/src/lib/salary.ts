import { apiDelete, apiFetchBlob, apiGet, apiPatch, apiPost, apiPut } from './apiClient'
import type { StaffProfile } from './staffDetails'

export interface SalaryLine {
  name: string
  amount: number
}

export interface SalaryStructure {
  basic: number
  allowances: SalaryLine[]
  deductions: SalaryLine[]
  gross: number
  totalDeductions: number
  net: number
}

export interface EmployeeSalary {
  id: string
  name: string
  username: string
  // Employees and staff can both be paid; staff salaries are admin-only.
  role?: 'employee' | 'staff'
  profile: Pick<StaffProfile, 'employeeCode' | 'designation' | 'department' | 'status'> | null
  structure: SalaryStructure | null
}

export const salarySlipStatuses = ['Draft', 'Issued', 'Paid'] as const
export type SalarySlipStatus = (typeof salarySlipStatuses)[number]

export interface SalarySlip {
  id: string
  firmId: string
  userId: string
  month: string
  slipNo: string
  employeeName: string
  employeeCode: string | null
  designation: string | null
  department: string | null
  basic: number
  allowances: SalaryLine[]
  deductions: SalaryLine[]
  gross: number
  totalDeductions: number
  net: number
  workingDays: number | null
  paidDays: number | null
  status: SalarySlipStatus
  paymentDate: string | null
  paymentMode: string | null
  remarks: string | null
  createdAt: string
  // Admin slip list only: whose slip this is.
  role?: 'employee' | 'staff' | null
}

export interface SlipExtras {
  workingDays?: number | null
  paidDays?: number | null
  status?: SalarySlipStatus
  paymentDate?: string | null
  paymentMode?: string | null
  remarks?: string | null
}

export const paymentModes = ['Bank Transfer', 'UPI', 'Cash', 'Cheque'] as const

export const sumLines = (lines: SalaryLine[]) => lines.reduce((s, l) => s + (Number(l.amount) || 0), 0)

export function formatMonth(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })
}

export const inr = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function currentMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// ---- Admin ----
export function listSalaryStructures(): Promise<EmployeeSalary[]> {
  return apiGet<EmployeeSalary[]>('/salary/structures')
}

export function saveSalaryStructure(userId: string, data: { basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] }): Promise<SalaryStructure> {
  return apiPut<SalaryStructure>(`/salary/structures/${userId}`, data)
}

export function listSalarySlips(filter: { month?: string; userId?: string } = {}): Promise<SalarySlip[]> {
  const q = new URLSearchParams()
  if (filter.month) q.set('month', filter.month)
  if (filter.userId) q.set('userId', filter.userId)
  const qs = q.toString()
  return apiGet<SalarySlip[]>(`/salary/slips${qs ? `?${qs}` : ''}`)
}

export function generateSalarySlips(data: { month: string; userIds?: string[] } & SlipExtras): Promise<{ created: SalarySlip[]; skipped: { name: string; reason: string }[] }> {
  return apiPost('/salary/slips/generate', data)
}

export function createSalarySlip(data: { userId: string; month: string; basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] } & SlipExtras): Promise<SalarySlip> {
  return apiPost<SalarySlip>('/salary/slips', data)
}

export function updateSalarySlip(id: string, data: Partial<{ basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] }> & SlipExtras): Promise<SalarySlip> {
  return apiPatch<SalarySlip>(`/salary/slips/${id}`, data)
}

export function deleteSalarySlip(id: string): Promise<void> {
  return apiDelete(`/salary/slips/${id}`)
}

// ---- Employee (own records) ----
export function getMyProfile(): Promise<{ id: string; name: string; username: string; profile: StaffProfile | null }> {
  return apiGet('/salary/my/profile')
}

export function getMySalaryStructure(): Promise<SalaryStructure | null> {
  return apiGet<SalaryStructure | null>('/salary/my/structure')
}

export function listMySalarySlips(): Promise<SalarySlip[]> {
  return apiGet<SalarySlip[]>('/salary/my/slips')
}

// ---- PDF (admin: any slip of the firm; employee: own slips) ----
export async function downloadSalarySlipPdf(slip: SalarySlip): Promise<void> {
  const blob = await apiFetchBlob(`/salary/slips/${slip.id}/pdf`)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Salary-Slip-${slip.employeeName.replace(/[^\w]+/g, '-')}-${slip.month}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

// Opens the PDF in a new tab, where it can be printed as-is.
export async function openSalarySlipPdf(slip: SalarySlip): Promise<void> {
  const tab = window.open('', '_blank')
  try {
    const blob = await apiFetchBlob(`/salary/slips/${slip.id}/pdf?inline=1`)
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    if (tab) tab.location.href = url
    else window.location.href = url
  } catch (err) {
    tab?.close()
    throw err
  }
}
