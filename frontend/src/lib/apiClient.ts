// Thin fetch wrapper shared by every lib/*.ts data module — the one place
// that knows the API base URL and the JWT. Replaces the old localStorage
// "temporary stand-in for a real API" comment that used to live in storage.ts.

export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001/api/v1'
const TOKEN_KEY = 'civil_erp_token'

// The public Portfolio site's own credential — a per-firm secret issued by
// the super admin (see lib/firms.ts), not a user login. Only ever sent to
// /public/site/* (see requireSiteKey on the backend); every other endpoint
// ignores it entirely.
const SITE_KEY = import.meta.env.VITE_SITE_API_KEY

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken()
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (SITE_KEY && path.startsWith('/public/site')) headers.set('X-Site-Key', SITE_KEY)

  const isFormData = options.body instanceof FormData
  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 204) return undefined as T

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    // A login token lasts JWT_EXPIRES_IN (12h by default). A tab left open
    // longer keeps showing the app, but every save then fails with 401, so
    // tell the user plainly what to do instead of "Invalid or expired token."
    if (res.status === 401 && token && path !== '/auth/login') {
      throw new Error('Your login session has expired. Please log out and log in again, then retry.')
    }
    const message = (data && typeof data === 'object' && 'error' in data && data.error) || `Request failed (${res.status})`
    throw new Error(message)
  }

  return data as T
}

function toBody(body: unknown): BodyInit | undefined {
  if (body === undefined) return undefined
  return body instanceof FormData ? body : JSON.stringify(body)
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: toBody(body) })
}

export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'PATCH', body: toBody(body) })
}

export function apiPut<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'PUT', body: toBody(body) })
}

// Downloads a file (e.g. a salary slip PDF) from an authenticated endpoint
// and saves it with the given name; also usable to open it in a new tab.
export async function apiFetchBlob(path: string): Promise<Blob> {
  const token = getAuthToken()
  const res = await fetch(`${API_BASE}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!res.ok) {
    if (res.status === 401 && token) throw new Error('Your login session has expired. Please log out and log in again, then retry.')
    const data = await res.json().catch(() => null)
    throw new Error((data && data.error) || `Download failed (${res.status})`)
  }
  return res.blob()
}

export function apiDelete<T = void>(path: string): Promise<T> {
  return request<T>(path, { method: 'DELETE' })
}

// Like request(), but over XMLHttpRequest instead of fetch so the caller can
// watch upload progress (fetch has no portable upload-progress event) — used
// for image/file uploads that show a progress bar.
export function xhrUpload<T>(
  path: string,
  form: FormData,
  options: { method?: 'POST' | 'PATCH'; onProgress?: (pct: number) => void } = {},
): Promise<T> {
  return new Promise((resolve, reject) => {
    const token = getAuthToken()
    const xhr = new XMLHttpRequest()
    xhr.open(options.method ?? 'POST', `${API_BASE}${path}`)
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    if (SITE_KEY && path.startsWith('/public/site')) xhr.setRequestHeader('X-Site-Key', SITE_KEY)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) options.onProgress?.(Math.round((e.loaded / e.total) * 100))
    }

    xhr.onload = () => {
      let data: unknown = null
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null
      } catch {
        // Non-JSON body (e.g. a proxy error page) — fall through to the
        // generic status-based message below.
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data as T)
        return
      }
      if (xhr.status === 401 && token) {
        reject(new Error('Your login session has expired. Please log out and log in again, then retry.'))
        return
      }
      const apiError = data && typeof data === 'object' && 'error' in data ? (data as { error?: string }).error : undefined
      reject(new Error(apiError || `Upload failed (${xhr.status})`))
    }
    xhr.onerror = () => reject(new Error('Network error during upload. Please check your connection and try again.'))
    xhr.send(form)
  })
}
