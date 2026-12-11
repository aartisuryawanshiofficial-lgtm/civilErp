import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import * as authService from '../lib/auth'
import type { AuthUser } from '../lib/auth'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (username: string, password: string) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    authService.getSession().then((session) => {
      if (!cancelled) {
        setUser(session)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function login(username: string, password: string) {
    const loggedInUser = await authService.login(username, password)
    setUser(loggedInUser)
    return loggedInUser
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
