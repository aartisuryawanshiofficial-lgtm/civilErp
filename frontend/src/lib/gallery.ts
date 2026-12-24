import { apiDelete, apiGet, xhrUpload } from './apiClient'
import type { DesignTags } from '../data/designTags'

export interface GalleryItem {
  id: string
  firmId: string
  title: string
  imageUrl: string
  tags: DesignTags
  customerId?: string
  prompt?: string
  isPublic: boolean
  createdAt: string
}

// The backend stores tag fields flat (bhk, plotType, ... columns) so they can
// be indexed/filtered directly — this module nests them back into `tags` at
// the UI boundary so every page that reads `item.tags.X` needs no changes.
interface ApiGalleryItem {
  id: string
  firmId: string
  title: string
  imageUrl: string
  customerId: string | null
  prompt: string | null
  isPublic: boolean
  bhk: string | null
  plotType: string | null
  plotSize: string | null
  structureType: string | null
  usageType: string | null
  workType: string
  floors: string | null
  sqftRange: string | null
  viewType: string | null
  createdAt: string
}

function fromApi(item: ApiGalleryItem): GalleryItem {
  return {
    id: item.id,
    firmId: item.firmId,
    title: item.title,
    imageUrl: item.imageUrl,
    customerId: item.customerId ?? undefined,
    prompt: item.prompt ?? undefined,
    isPublic: item.isPublic,
    createdAt: item.createdAt,
    tags: {
      workType: item.workType,
      bhk: item.bhk ?? undefined,
      plotType: item.plotType ?? undefined,
      plotSize: item.plotSize ?? undefined,
      structureType: item.structureType ?? undefined,
      usageType: item.usageType ?? undefined,
      floors: item.floors ?? undefined,
      sqftRange: item.sqftRange ?? undefined,
      viewType: item.viewType ?? undefined,
    },
  }
}

function tagsToForm(form: FormData, tags: DesignTags) {
  form.set('workType', tags.workType)
  if (tags.bhk) form.set('bhk', tags.bhk)
  if (tags.plotType) form.set('plotType', tags.plotType)
  if (tags.plotSize) form.set('plotSize', tags.plotSize)
  if (tags.structureType) form.set('structureType', tags.structureType)
  if (tags.usageType) form.set('usageType', tags.usageType)
  if (tags.floors) form.set('floors', tags.floors)
  if (tags.sqftRange) form.set('sqftRange', tags.sqftRange)
  if (tags.viewType) form.set('viewType', tags.viewType)
}

export async function listGallery(_firmId: string): Promise<GalleryItem[]> {
  const items = await apiGet<ApiGalleryItem[]>('/gallery')
  return items.map(fromApi)
}

// Used by the public Portfolio page — scoped to this build's own site key
// (see apiClient.ts), not global across every firm.
export async function listSiteGallery(): Promise<GalleryItem[]> {
  const items = await apiGet<ApiGalleryItem[]>('/public/site/gallery')
  return items.map(fromApi)
}

export interface CreateGalleryItemInput {
  firmId: string
  title: string
  tags: DesignTags
  isPublic: boolean
  customerId?: string
  prompt?: string
  file?: File
  imageUrl?: string // fallback when no real file is attached
  onProgress?: (pct: number) => void
}

export async function createGalleryItem(data: CreateGalleryItemInput): Promise<GalleryItem> {
  const form = new FormData()
  form.set('title', data.title)
  form.set('isPublic', String(data.isPublic))
  tagsToForm(form, data.tags)
  if (data.customerId) form.set('customerId', data.customerId)
  if (data.prompt) form.set('prompt', data.prompt)
  if (data.file) form.set('image', data.file)
  else if (data.imageUrl) form.set('imageUrl', data.imageUrl)
  const item = await xhrUpload<ApiGalleryItem>('/gallery', form, { method: 'POST', onProgress: data.onProgress })
  return fromApi(item)
}

export interface UpdateGalleryItemInput {
  title?: string
  tags?: DesignTags
  isPublic?: boolean
  file?: File
  onProgress?: (pct: number) => void
}

export async function updateGalleryItem(id: string, data: UpdateGalleryItemInput): Promise<GalleryItem> {
  const form = new FormData()
  if (data.title) form.set('title', data.title)
  if (data.isPublic !== undefined) form.set('isPublic', String(data.isPublic))
  if (data.tags) tagsToForm(form, data.tags)
  if (data.file) form.set('image', data.file)
  const item = await xhrUpload<ApiGalleryItem>(`/gallery/${id}`, form, { method: 'PATCH', onProgress: data.onProgress })
  return fromApi(item)
}

export function deleteGalleryItem(id: string): Promise<void> {
  return apiDelete(`/gallery/${id}`)
}
