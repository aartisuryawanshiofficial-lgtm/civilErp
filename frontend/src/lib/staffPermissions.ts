import { apiGet, apiPut } from './apiClient'

export interface StaffPermissions {
  viewCustomers: boolean
  editCustomers: boolean
  viewPayments: boolean
  editPayments: boolean
  uploadDocuments: boolean
  manageGallery: boolean
}

export const defaultStaffPermissions: StaffPermissions = {
  viewCustomers: true,
  editCustomers: false,
  viewPayments: false,
  editPayments: false,
  uploadDocuments: true,
  manageGallery: true,
}

export function getPermissions(userId: string): Promise<StaffPermissions> {
  return apiGet<StaffPermissions>(`/users/${userId}/permissions`)
}

export function setPermissions(userId: string, permissions: StaffPermissions): Promise<StaffPermissions> {
  return apiPut<StaffPermissions>(`/users/${userId}/permissions`, permissions)
}
