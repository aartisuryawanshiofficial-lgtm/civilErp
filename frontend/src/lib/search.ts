import { apiGet } from './apiClient'
import type { IconName } from '../data/navigation'

// GET /search?q= — records matching the query, grouped by module. The
// backend only searches modules this user can open (role, package,
// permissions) — see backend/src/routes/search.routes.ts.
export interface SearchHit {
  id: string
  title: string
  subtitle?: string
  to: string
}

export interface SearchGroup {
  key: string
  label: string
  icon: IconName
  items: SearchHit[]
}

export function searchRecords(q: string): Promise<{ query: string; groups: SearchGroup[] }> {
  return apiGet(`/search?q=${encodeURIComponent(q)}`)
}
