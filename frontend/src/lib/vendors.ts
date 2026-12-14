import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

export const vendorMaterialQualities = ['Very Poor', 'Poor', 'OK', 'Good', 'Very Good'] as const
export type VendorMaterialQuality = (typeof vendorMaterialQualities)[number]

export const vendorMaterialSupplyTypes = ['Home Delivery', 'Pickup', 'Both'] as const
export type VendorMaterialSupplyType = (typeof vendorMaterialSupplyTypes)[number]

export interface VendorMaterial {
  id: string
  materialName: string
  quality?: VendorMaterialQuality | null
  price?: number | string | null
  unit?: string | null
  supplyType?: VendorMaterialSupplyType | null
}

export interface MaterialVendor {
  id: string
  firmId: string
  name: string
  phone: string
  address?: string | null
  avgRating: number | null
  ratingCount: number
  materials: VendorMaterial[]
  categories: string[]
  createdAt: string
}

export interface VendorRating {
  id: string
  firmId: string
  vendorId: string
  customerId?: string | null
  rating: number
  review?: string | null
  ratedBy: string
  createdAt: string
  Customer?: { id: string; name: string } | null
}

export interface VendorDetail extends MaterialVendor {
  ratings: VendorRating[]
}

export function listVendors(): Promise<MaterialVendor[]> {
  return apiGet<MaterialVendor[]>('/vendors')
}

export function getVendor(id: string): Promise<VendorDetail> {
  return apiGet<VendorDetail>(`/vendors/${id}`)
}

export interface MaterialInput {
  materialName: string
  quality?: VendorMaterialQuality | ''
  price?: number
  unit?: string
  supplyType?: VendorMaterialSupplyType | ''
}

export interface CreateVendorInput {
  name: string
  phone: string
  address?: string
  materials?: MaterialInput[]
  categories?: string[]
}

export function createVendor(data: CreateVendorInput): Promise<MaterialVendor> {
  return apiPost<MaterialVendor>('/vendors', data)
}

export function updateVendor(id: string, patch: Partial<CreateVendorInput>): Promise<MaterialVendor> {
  return apiPatch<MaterialVendor>(`/vendors/${id}`, patch)
}

export function deleteVendor(id: string): Promise<void> {
  return apiDelete(`/vendors/${id}`)
}

export interface CreateVendorRatingInput {
  customerId?: string
  rating: number
  review?: string
  ratedBy: string
}

export function createVendorRating(vendorId: string, data: CreateVendorRatingInput): Promise<VendorRating> {
  return apiPost<VendorRating>(`/vendors/${vendorId}/ratings`, data)
}

// Material names anyone at this firm has already used — grows from real
// usage, same reasoning as listArtistExpertiseNames.
export function listVendorMaterialNames(): Promise<string[]> {
  return apiGet<string[]>('/vendors/material-names')
}

// Vendor categories anyone at this firm has already used — grows from real
// usage, same reasoning as listVendorMaterialNames.
export function listVendorCategoryNames(): Promise<string[]> {
  return apiGet<string[]>('/vendors/category-names')
}
