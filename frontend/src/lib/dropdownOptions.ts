import { useEffect, useSyncExternalStore } from 'react'
import { apiDelete, apiGet, apiPost } from './apiClient'
import { useAuth } from '../context/AuthContext'

// Custom dropdown options — values a firm adds to a dropdown when the one it
// needs isn't listed. Mirrors backend/src/utils/dropdownOptions.ts.
// Workflow values (statuses, 3D/2D, AI tool, roles) are deliberately not
// customizable, because the system acts on their exact values.
export type DropdownListKey =
  | 'paymentMode'
  | 'documentCategory'
  | 'visitType'
  | 'materialQuality'
  | 'materialSupplyType'
  | 'agreementSection'
  | 'employmentType'
  | 'gender'
  | 'bloodGroup'
  | 'bhk'
  | 'plotType'
  | 'structureType'
  | 'usageType'
  | 'floors'
  | 'sqftRange'
  | 'viewType'
  | 'reimbursementCategory'

export const MAX_OPTION_LENGTH = 50

export interface DropdownOptionRow {
  id: string
  listKey: string
  value: string
  createdAt: string
}

interface OptionsResponse {
  options: DropdownOptionRow[]
  canAdd: boolean
  lists: Record<string, string>
}

// ---- One shared, session-wide copy (all dropdowns update together) ----

interface StoreState {
  userId: string | null
  options: DropdownOptionRow[]
  canAdd: boolean
  lists: Record<string, string>
}

let state: StoreState = { userId: null, options: [], canAdd: false, lists: {} }
let inFlight: { userId: string; promise: Promise<void> } | null = null
const listeners = new Set<() => void>()

function setState(next: StoreState) {
  state = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function reloadDropdownOptions(userId: string): Promise<void> {
  const promise = apiGet<OptionsResponse>('/dropdown-options')
    .then((r) => setState({ userId, options: r.options, canAdd: r.canAdd, lists: r.lists }))
    .catch(() => setState({ userId, options: [], canAdd: false, lists: {} }))
  inFlight = { userId, promise }
  return promise
}

// Loads the options once per signed-in user (and again after a different
// user signs in), then serves every dropdown from memory.
export function useDropdownOptions() {
  const { user } = useAuth()
  const snapshot = useSyncExternalStore(subscribe, () => state)
  const userId = user && (user.role === 'admin' || user.role === 'staff') ? user.id : null
  useEffect(() => {
    if (!userId) return
    if (state.userId === userId || inFlight?.userId === userId) return
    void reloadDropdownOptions(userId)
  }, [userId])
  const ready = !!userId && snapshot.userId === userId
  return {
    options: ready ? snapshot.options : [],
    canAdd: ready && snapshot.canAdd,
    lists: ready ? snapshot.lists : {},
    reload: () => (userId ? reloadDropdownOptions(userId) : Promise.resolve()),
  }
}

// Built-in options followed by the firm's custom ones (no duplicates).
export function mergeOptions(builtins: readonly string[], custom: string[]): string[] {
  const extra = custom.filter((c) => !builtins.includes(c)).sort((a, b) => a.localeCompare(b))
  return [...builtins, ...extra]
}

export function useOptionList(listKey: DropdownListKey, builtins: readonly string[]): string[] {
  const { options } = useDropdownOptions()
  return mergeOptions(
    builtins,
    options.filter((o) => o.listKey === listKey).map((o) => o.value),
  )
}

export async function addDropdownOption(listKey: DropdownListKey | string, value: string): Promise<DropdownOptionRow> {
  const row = await apiPost<DropdownOptionRow>('/dropdown-options', { listKey, value })
  if (state.userId) {
    const exists = state.options.some((o) => o.id === row.id)
    setState({ ...state, options: exists ? state.options : [...state.options, row] })
  }
  return row
}

export async function deleteDropdownOption(id: string): Promise<void> {
  await apiDelete(`/dropdown-options/${id}`)
  setState({ ...state, options: state.options.filter((o) => o.id !== id) })
}
