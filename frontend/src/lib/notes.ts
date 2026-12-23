import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from './apiClient'

export interface StaffNote {
  id: string
  firmId: string
  senderId: string
  recipientId: string | null
  message: string
  readAt: string | null
  createdAt: string
  sender?: { id: string; name: string; role: string } | null
  recipient?: { id: string; name: string; role: string } | null
}

export interface NotesResponse {
  notes: StaffNote[]
  unread: number
  canSend: boolean
  // Admin only: everyone who can write to the admin (staff + employees).
  staffCount?: number
  enabledCount?: number
  recipients?: { id: string; name: string; role: 'staff' | 'employee' }[]
}

export function listNotes(): Promise<NotesResponse> {
  return apiGet<NotesResponse>('/notes')
}

// Staff / employees: always to the admin. Admin: recipientId = a staff
// member's or employee's id, or 'all' / 'all-staff' / 'all-employees'.
export function sendNote(message: string, recipientId?: string): Promise<{ created: number }> {
  return apiPost('/notes', { message, recipientId })
}

export function markNoteRead(id: string): Promise<StaffNote> {
  return apiPatch<StaffNote>(`/notes/${id}/read`)
}

export function deleteNote(id: string): Promise<void> {
  return apiDelete(`/notes/${id}`)
}

export function setNotesEnabledForAllStaff(enabled: boolean): Promise<{ enabled: boolean; updated: number }> {
  return apiPut('/notes/permission', { enabled })
}
