import { apiDelete, apiGet, apiPost } from './apiClient'

export interface VisitPhoto {
  id: string
  firmId: string
  visitId: string
  imageUrl: string
  latitude: number | null
  longitude: number | null
  capturedAt: string
  createdAt: string
}

export function listVisitPhotos(visitId: string): Promise<VisitPhoto[]> {
  return apiGet<VisitPhoto[]>(`/visits/${visitId}/photos`)
}

export function uploadVisitPhoto(
  visitId: string,
  file: File,
  location: { latitude: number; longitude: number } | null,
): Promise<VisitPhoto> {
  const form = new FormData()
  form.append('photo', file)
  if (location) {
    form.append('latitude', String(location.latitude))
    form.append('longitude', String(location.longitude))
  }
  return apiPost<VisitPhoto>(`/visits/${visitId}/photos`, form)
}

export function deleteVisitPhoto(visitId: string, photoId: string): Promise<void> {
  return apiDelete(`/visits/${visitId}/photos/${photoId}`)
}
