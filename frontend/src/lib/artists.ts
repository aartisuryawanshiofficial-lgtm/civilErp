import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient'

export interface Artist {
  id: string
  firmId: string
  name: string
  phone: string
  address?: string | null
  experienceYears?: number | null
  expertise?: string | null
  avgRating: number | null
  ratingCount: number
  areas: string[]
  createdAt: string
}

export interface ArtistRating {
  id: string
  firmId: string
  artistId: string
  customerId?: string | null
  rating: number
  review?: string | null
  ratedBy: string
  createdAt: string
  Customer?: { id: string; name: string } | null
}

export interface ArtistDetail extends Artist {
  ratings: ArtistRating[]
}

export function listArtists(area?: string): Promise<Artist[]> {
  return apiGet<Artist[]>(area ? `/artists?area=${encodeURIComponent(area)}` : '/artists')
}

export function getArtist(id: string): Promise<ArtistDetail> {
  return apiGet<ArtistDetail>(`/artists/${id}`)
}

export interface CreateArtistInput {
  name: string
  phone: string
  address?: string
  experienceYears?: number
  expertise?: string
  areas?: string[]
}

export function createArtist(data: CreateArtistInput): Promise<Artist> {
  return apiPost<Artist>('/artists', data)
}

export function updateArtist(id: string, patch: Partial<CreateArtistInput>): Promise<Artist> {
  return apiPatch<Artist>(`/artists/${id}`, patch)
}

export function deleteArtist(id: string): Promise<void> {
  return apiDelete(`/artists/${id}`)
}

export interface CreateArtistRatingInput {
  customerId?: string
  rating: number
  review?: string
  ratedBy: string
}

export function createArtistRating(artistId: string, data: CreateArtistRatingInput): Promise<ArtistRating> {
  return apiPost<ArtistRating>(`/artists/${artistId}/ratings`, data)
}

// Expertise values anyone at this firm has already used — grows from real
// usage, same reasoning as listExpenseCategories / listAgreementItemNames.
export function listArtistExpertiseNames(): Promise<string[]> {
  return apiGet<string[]>('/artists/expertise-names')
}
