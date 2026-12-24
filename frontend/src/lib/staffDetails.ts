import { apiDelete, apiGet, apiPost, apiPut } from './apiClient'

export const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Intern'] as const
export const employeeStatuses = ['Active', 'On Leave', 'Inactive', 'Resigned'] as const

export interface StaffProfile {
  employeeCode: string | null
  designation: string | null
  department: string | null
  employmentType: string | null
  status: string
  dateOfJoining: string | null
  dateOfBirth: string | null
  gender: string | null
  bloodGroup: string | null
  phone: string | null
  alternatePhone: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  pincode: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  emergencyContactRelation: string | null
  panNumber: string | null
  aadhaarNumber: string | null
  bankName: string | null
  bankAccountNumber: string | null
  bankIfsc: string | null
  notes: string | null
}

export type StaffProfileInput = Partial<Record<keyof StaffProfile, string>>

// Two separate directories with the same details form:
// - 'staff': the firm's staff (ERP users) — /staff-details, details only.
// - 'employee': employees, whose login opens only their own salary portal —
//   /employees, with salary summary, "Send note" switch and delete.
export type PersonKind = 'staff' | 'employee'

const basePath = (kind: PersonKind) => (kind === 'employee' ? '/employees' : '/staff-details')

export interface Employee {
  id: string
  name: string
  username: string
  role?: string
  createdAt: string
  profile: StaffProfile | null
  salary: { basic: number; gross: number; totalDeductions: number; net: number } | null
  // Employees only.
  sendNotes?: boolean
}

export type PersonInput = StaffProfileInput & { name?: string; username?: string; password?: string; sendNotes?: boolean }

export function listPeople(kind: PersonKind): Promise<Employee[]> {
  return apiGet<Employee[]>(basePath(kind))
}

export function createPerson(kind: PersonKind, data: PersonInput & { name: string; username: string; password: string }): Promise<Employee> {
  return apiPost<Employee>(basePath(kind), data)
}

export function updatePerson(kind: PersonKind, id: string, data: PersonInput): Promise<Employee> {
  return apiPut<Employee>(`${basePath(kind)}/${id}`, data)
}

export function deletePerson(kind: PersonKind, id: string): Promise<void> {
  return apiDelete(`${basePath(kind)}/${id}`)
}
