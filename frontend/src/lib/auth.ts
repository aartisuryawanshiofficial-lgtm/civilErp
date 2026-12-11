import type { RoleCode } from '../data/demoAccounts'
import { apiGet, apiPatch, apiPost, apiDelete, setAuthToken, clearAuthToken, getAuthToken } from './apiClient'
import { getPermissions, type StaffPermissions } from './staffPermissions'

export interface AuthUser {
  id: string
  name: string
  username: string
  role: RoleCode
  firmId: string | null
  // Only populated for role === 'staff' — the signed-in user's own
  // permissions, fetched once at login/session-restore so pages can check
  // them synchronously instead of awaiting a fetch on every render.
  permissions?: StaffPermissions
}

async function attachPermissionsIfStaff(user: AuthUser): Promise<AuthUser> {
  if (user.role !== 'staff') return user
  try {
    const permissions = await getPermissions(user.id)
    return { ...user, permissions }
  } catch {
    return user
  }
}

export async function login(username: string, password: string): Promise<AuthUser> {
  const { token, user } = await apiPost<{ token: string; user: AuthUser }>('/auth/login', { username, password })
  setAuthToken(token)
  return attachPermissionsIfStaff(user)
}

export async function logout(): Promise<void> {
  clearAuthToken()
}

export async function getSession(): Promise<AuthUser | null> {
  if (!getAuthToken()) return null
  try {
    const user = await apiGet<AuthUser>('/auth/me')
    return attachPermissionsIfStaff(user)
  } catch {
    clearAuthToken()
    return null
  }
}

export function listUsersByFirm(firmId: string, role: 'staff' | 'admin' = 'staff'): Promise<AuthUser[]> {
  return apiGet<AuthUser[]>(`/firms/${firmId}/users?role=${role}`)
}

// Used by Super Admin > Firms to find who to reset a password for — each
// firm has exactly one admin, created when the firm was onboarded.
export async function getFirmAdmin(firmId: string): Promise<AuthUser | null> {
  const admins = await listUsersByFirm(firmId, 'admin')
  return admins[0] ?? null
}

export async function createUser(input: {
  name: string
  username: string
  password: string
  role: RoleCode
  firmId?: string
}): Promise<AuthUser> {
  if (!input.firmId) throw new Error('firmId is required to create a user.')
  return apiPost<AuthUser>(`/firms/${input.firmId}/users`, input)
}

export function updateUser(
  id: string,
  patch: Partial<{ name: string; username: string; password: string }>,
): Promise<AuthUser> {
  return apiPatch<AuthUser>(`/users/${id}`, patch)
}

export function deleteUser(id: string): Promise<void> {
  return apiDelete(`/users/${id}`)
}
