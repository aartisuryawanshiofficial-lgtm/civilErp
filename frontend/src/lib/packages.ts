import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'
import type { FeatureKey } from '../data/features'

export interface Package {
  id: string
  name: string
  description: string | null
  features: FeatureKey[]
  isDefault: boolean
  createdAt: string
}

export interface PackageInput {
  name: string
  description?: string | null
  features: FeatureKey[]
}

export function listPackages(): Promise<Package[]> {
  return apiGet<Package[]>('/packages')
}

export function createPackage(data: PackageInput): Promise<Package> {
  return apiPost<Package>('/packages', data)
}

export function updatePackage(id: string, patch: Partial<PackageInput>): Promise<Package> {
  return apiPatch<Package>(`/packages/${id}`, patch)
}

export function deletePackage(id: string): Promise<void> {
  return apiDelete(`/packages/${id}`)
}
