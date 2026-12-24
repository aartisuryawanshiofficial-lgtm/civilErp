import { apiGet } from './apiClient'
import type { IconName } from '../data/navigation'

// Shapes served by GET /system-guide — see backend/src/data/systemGuide.ts,
// which holds the guide content itself.
export interface GuideTask {
  task: string
  steps: string[]
}

export interface GuideModule {
  id: string
  group: string
  title: string
  icon: IconName
  where: string
  who: string
  what: string
  why: string[]
  how: string[]
  tasks: GuideTask[]
  tips?: string[]
}

export interface GuideGroup {
  id: string
  title: string
  intro: string
}

export interface SystemGuide {
  groups: GuideGroup[]
  modules: GuideModule[]
}

// super_admin always; admin only while the Super Admin has enabled it for
// their firm (403 otherwise).
export function getSystemGuide(): Promise<SystemGuide> {
  return apiGet<SystemGuide>('/system-guide')
}
