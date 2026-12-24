import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'
import type { FeatureKey } from '../data/features'

export interface Firm {
  id: string
  name: string
  logoUrl?: string
  primaryColor: string
  address?: string
  phone?: string
  email?: string
  gstin?: string
  // Informational only — where this firm's site actually lives in DNS.
  // Doesn't control access; see siteApiKey for that. Set by super_admin only.
  domain?: string | null
  // The secret the public site authenticates with (X-Site-Key) to pull this
  // firm's data from /public/site/*. Null until a super_admin generates one.
  siteApiKey?: string | null
  // Which Package (see Super Admin > Packages) gates this firm's
  // admin/staff access. `features` is null when unrestricted (no package
  // assigned) — see requireFeature.ts on the backend for the same rule.
  packageId?: string | null
  packageName?: string | null
  features?: FeatureKey[] | null
  // Whether this firm's admin may open the System Guide. Only super_admin
  // can change it (setSystemGuideAccess).
  systemGuideEnabled?: boolean
  createdAt: string
}

export interface PublicFirm {
  id: string
  name: string
  logoUrl?: string
  primaryColor: string
  address?: string
  phone?: string
  email?: string
}

export function getFirms(): Promise<Firm[]> {
  return apiGet<Firm[]>('/firms')
}

// No-auth branding info for the public Portfolio page — never includes
// gstin or anything else sensitive.
export function getPublicFirms(): Promise<PublicFirm[]> {
  return apiGet<PublicFirm[]>('/public/firms')
}

// Resolves which firm's Portfolio page to show from this build's own
// VITE_SITE_API_KEY (sent automatically as X-Site-Key by apiClient) — this
// is what the Portfolio page actually calls. 401s if no key is configured
// or it doesn't match any firm.
export function getSiteFirm(): Promise<PublicFirm> {
  return apiGet<PublicFirm>('/public/site')
}

// Generates (or rotates) a firm's site key — super_admin only. Rotating
// silently invalidates whatever site is still using the old key. The
// current key is also visible any time via getFirm()/getFirms() (it's not
// a password — just the credential a deployed site uses to fetch its own
// firm's public data).
export function generateSiteKey(id: string): Promise<{ siteApiKey: string }> {
  return apiPost<{ siteApiKey: string }>(`/firms/${id}/site-key`)
}

export function revokeSiteKey(id: string): Promise<void> {
  return apiDelete(`/firms/${id}/site-key`)
}

export function getFirm(id: string): Promise<Firm> {
  return apiGet<Firm>(`/firms/${id}`)
}

// super_admin only: lets (or stops) this firm's admin open the System Guide.
export function setSystemGuideAccess(id: string, enabled: boolean): Promise<Firm> {
  return apiPatch<Firm>(`/firms/${id}/system-guide`, { enabled })
}

export function updateFirm(id: string, patch: Partial<Omit<Firm, 'id' | 'createdAt'>>): Promise<Firm> {
  return apiPatch<Firm>(`/firms/${id}`, patch)
}

// Real file upload (stored under /uploads, same as gallery/hero images) —
// an admin can upload for their own firm, a super admin for any firm.
export function uploadFirmLogo(id: string, file: File): Promise<Firm> {
  const form = new FormData()
  form.set('logo', file)
  return apiPatch<Firm>(`/firms/${id}/logo`, form)
}

export function createFirm(data: Omit<Firm, 'id' | 'createdAt'>): Promise<Firm> {
  return apiPost<Firm>('/firms', data)
}

export function deleteFirm(id: string): Promise<void> {
  // The backend cascades users/customers/gallery/etc. via ON DELETE CASCADE —
  // no need to manually orchestrate it from the frontend anymore.
  return apiDelete(`/firms/${id}`)
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
