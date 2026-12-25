import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { navByRole } from '../data/navigation'
import { initials } from '../lib/firms'
import { listLeads } from '../lib/leads'
import InstallAppMenu from './InstallAppMenu'
import GlobalSearch from './GlobalSearch'
import Sidebar from './Sidebar'

const PLATFORM_COLOR = '#4338ca'
const NEW_LEADS_POLL_MS = 30_000

interface DashboardShellProps {
  title: string
  children?: ReactNode
}

export default function DashboardShell({ title, children }: DashboardShellProps) {
  const { user, logout } = useAuth()
  const { firm } = useFirm()
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [newLeadCount, setNewLeadCount] = useState(0)

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  // Polls for unhandled ("New") leads from the public Contact form so the
  // red banner below shows up on any admin/staff page without the user
  // having to go check the Leads inbox themselves. super_admin has no
  // single firm's leads to poll, so this is skipped for that role.
  useEffect(() => {
    if (user?.role !== 'admin' && user?.role !== 'staff') return
    let cancelled = false
    async function checkNewLeads() {
      try {
        const leads = await listLeads('New')
        if (!cancelled) setNewLeadCount(leads.length)
      } catch {
        // Transient network/auth hiccup — next poll retries; not worth a UI error.
      }
    }
    checkNewLeads()
    const interval = setInterval(checkNewLeads, NEW_LEADS_POLL_MS)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [user?.role])

  function goToNewLeads() {
    navigate(`${user?.role === 'staff' ? '/staff' : '/admin'}/leads?status=New`)
  }

  const brandName = firm?.name ?? 'Civil ERP'
  const brandColor = firm?.primaryColor ?? PLATFORM_COLOR
  // `firm.features` is null when the firm is unrestricted (no Package
  // assigned, or this is super_admin who has no single firm) — only an
  // array actually narrows what's shown. Staff additionally need their own
  // permission for any item that carries a staffPermissionKey.
  const items = user
    ? navByRole[user.role].filter((item) => {
        if (item.featureKey && firm?.features && !firm.features.includes(item.featureKey)) return false
        if (item.staffPermissionKey && user.role === 'staff' && user.permissions && !user.permissions[item.staffPermissionKey]) {
          return false
        }
        if (item.firmFlag && user.role === 'admin' && !firm?.[item.firmFlag]) return false
        return true
      })
    : []

  return (
    <div className="safe-bottom flex min-h-screen bg-slate-50">
      <Sidebar
        brandName={brandName}
        brandColor={brandColor}
        logoUrl={firm?.logoUrl}
        items={items}
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        renderSearch={
          user
            ? (variant) => (
                <GlobalSearch
                  items={items}
                  userId={user.id}
                  brandColor={brandColor}
                  // Desktop copy answers Ctrl/⌘+K and "/"; the mobile drawer's copy is used by tapping.
                  hotkeys={variant === 'desktop'}
                  onNavigate={() => setMobileNavOpen(false)}
                />
              )
            : undefined
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="safe-top sticky top-0 z-20">
          {newLeadCount > 0 && (
            <button
              type="button"
              onClick={goToNewLeads}
              className="flex w-full items-center justify-center gap-2 bg-red-600 px-4 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-red-700 sm:text-sm"
            >
              <BellIcon />
              {newLeadCount} new lead{newLeadCount > 1 ? 's' : ''} from your website — click to view
              <ArrowIcon />
            </button>
          )}
          <div className="h-[3px] w-full shrink-0" style={{ backgroundColor: brandColor }} />
          <header className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-sm sm:px-6">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
              aria-label="Open menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <span className="hidden text-sm font-medium text-slate-500 md:inline">{title}</span>

            <div className="flex items-center gap-3 text-sm">
              <div className="hidden items-center gap-2 sm:flex">
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: brandColor }}
                >
                  {initials(user?.name ?? '?')}
                </div>
                <span className="text-slate-600">{user?.name}</span>
              </div>
              <InstallAppMenu />
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Log out
              </button>
            </div>
          </header>
        </div>

        <main className="flex-1 bg-slate-50 p-4 sm:p-6">
          <h1 className="text-2xl font-semibold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as <span className="font-medium">{user?.username}</span> ({title})
            {firm ? (
              <>
                {' '}
                at <span className="font-medium">{firm.name}</span>
              </>
            ) : null}
            .
          </p>

          {children}
        </main>
      </div>
    </div>
  )
}

function BellIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
