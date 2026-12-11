import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { RoleCode } from '../data/demoAccounts'

interface ProtectedRouteProps {
  children: ReactNode
  allow: RoleCode[]
}

export default function ProtectedRoute({ children, allow }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/login" replace />

  return <>{children}</>
}
