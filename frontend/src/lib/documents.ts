import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

export type DocumentCategory =
  | '3D Layout'
  | '2D Layout'
  | 'Permission / Approval Paperwork'
  | 'Progress Report'
  | 'Payment Receipt'
  | 'Agreement / Bond'
  | 'Other'
  // or a custom category the firm added (custom dropdown options)
  | (string & {})

export interface CustomerDocument {
  id: string
  firmId: string
  customerId: string
  category: DocumentCategory
  title: string
  fileUrl?: string
  fileType?: string
  version: number
  expiryDate?: string
  uploadedBy: string
  createdAt: string
}

export function listDocuments(_firmId: string): Promise<CustomerDocument[]> {
  return apiGet<CustomerDocument[]>('/documents')
}

export function listDocumentsByCustomer(customerId: string): Promise<CustomerDocument[]> {
  return apiGet<CustomerDocument[]>(`/customers/${customerId}/documents`)
}

export interface CreateDocumentInput {
  firmId: string
  customerId: string
  category: DocumentCategory
  title: string
  uploadedBy: string
  expiryDate?: string
  file?: File
  fileUrl?: string // fallback when no real file is attached
}

export function createDocument(data: CreateDocumentInput): Promise<CustomerDocument> {
  const form = new FormData()
  form.set('category', data.category)
  form.set('title', data.title)
  form.set('uploadedBy', data.uploadedBy)
  if (data.expiryDate) form.set('expiryDate', data.expiryDate)
  if (data.file) form.set('file', data.file)
  else if (data.fileUrl) form.set('fileUrl', data.fileUrl)
  return apiPost<CustomerDocument>(`/customers/${data.customerId}/documents`, form)
}

export function updateDocument(id: string, patch: Partial<CustomerDocument>): Promise<CustomerDocument> {
  return apiPatch<CustomerDocument>(`/documents/${id}`, patch)
}

export function deleteDocument(id: string): Promise<void> {
  return apiDelete(`/documents/${id}`)
}
