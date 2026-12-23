import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

// Built-in types, or a custom one the firm added (custom dropdown options).
export type VisitType = 'Site Visit' | 'Client Meeting' | 'Inspection' | (string & {})
export type VisitStatus = 'Scheduled' | 'Completed' | 'Cancelled'

export interface Visit {
  id: string
  firmId: string
  customerId: string
  date: string
  type: VisitType
  assignedToUserId?: string
  status: VisitStatus
  notes?: string
  createdAt: string
}

export function listVisits(_firmId: string): Promise<Visit[]> {
  return apiGet<Visit[]>('/visits')
}

export function listVisitsByCustomer(customerId: string): Promise<Visit[]> {
  return apiGet<Visit[]>(`/customers/${customerId}/visits`)
}

export interface CreateVisitInput {
  firmId: string
  customerId: string
  date: string
  type: VisitType
  status?: VisitStatus
  notes?: string
}

export function createVisit(data: CreateVisitInput): Promise<Visit> {
  return apiPost<Visit>('/visits', data)
}

export function updateVisit(id: string, patch: Partial<Visit>): Promise<Visit> {
  return apiPatch<Visit>(`/visits/${id}`, patch)
}

export function deleteVisit(id: string): Promise<void> {
  return apiDelete(`/visits/${id}`)
}
