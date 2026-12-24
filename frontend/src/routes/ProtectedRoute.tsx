import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import type { RoleCode } from '../data/demoAccounts'
import type { FeatureKey } from '../data/features'
import type { StaffPermissions } from '../lib/staffPermissions'

interface ProtectedRouteProps {
  children: ReactNode
  allow: RoleCode[]
  // Blocks direct URL access to a module the firm's Package doesn't
  // include — the nav item is already hidden (see DashboardShell), this is
  // the matching guard for someone navigating straight to the URL.
  // super_admin (firm === null) always bypasses, matching requireFeature.ts.
  featureKey?: FeatureKey
  // Staff-only: also blocks it if that staff member's own permission is
  // off, mirroring the nav-visibility check in DashboardShell.
  staffPermissionKey?: keyof StaffPermissions
  // Admin-only: blocks it unless the Super Admin has switched this flag on
  // for the admin's firm, mirroring NavItem.firmFlag in DashboardShell.
  firmFlag?: 'systemGuideEnabled'
}

export default function ProtectedRoute({ children, allow, featureKey, staffPermissionKey, firmFlag }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const { firm } = useFirm()

  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/login" replace />

  if (featureKey && firm?.features && !firm.features.includes(featureKey)) {
    return <NotAvailable />
  }
  if (staffPermissionKey && user.role === 'staff' && user.permissions && !user.permissions[staffPermissionKey]) {
    return <NotAvailable />
  }
  if (firmFlag && user.role === 'admin') {
    // The firm is still loading right after login — wait rather than flash
    // "not available".
    if (!firm) return null
    if (!firm[firmFlag]) return <NotAvailable />
  }

  return <>{children}</>
}

function NotAvailable() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <p className="max-w-sm text-center text-sm text-slate-500 dark:text-slate-400">
        This isn't available for your account. If you think that's a mistake, ask your admin.
      </p>
    </div>
  )
}
