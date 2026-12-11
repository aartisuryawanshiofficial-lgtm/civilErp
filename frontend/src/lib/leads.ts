import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

export type LeadStatus = 'New' | 'Contacted' | 'Converted' | 'Closed'

export interface Lead {
  id: string
  firmId: string
  name: string
  phone?: string | null
  email?: string | null
  message?: string | null
  source: string
  status: LeadStatus
  createdAt: string
}

export interface SubmitLeadInput {
  name: string
  phone?: string
  email?: string
  message?: string
}

// The Portfolio page's Contact form posts here directly, scoped to this
// build's own site key (see apiClient.ts) — no firmId needed.
export function submitLead(data: SubmitLeadInput): Promise<Lead> {
  return apiPost<Lead>('/public/site/leads', data)
}

export function listLeads(status?: LeadStatus | 'All'): Promise<Lead[]> {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : ''
  return apiGet<Lead[]>(`/leads${query}`)
}

export function updateLeadStatus(id: string, status: LeadStatus): Promise<Lead> {
  return apiPatch<Lead>(`/leads/${id}`, { status })
}

export function deleteLead(id: string): Promise<void> {
  return apiDelete(`/leads/${id}`)
}
