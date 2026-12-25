import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import Icon from './Icon'
import FirmLogo from './FirmLogo'
import type { NavItem } from '../data/navigation'

interface SidebarProps {
  brandName: string
  brandColor: string
  logoUrl?: string
  items: NavItem[]
  open: boolean
  onClose: () => void
  // Global Search, shown at the top of the menu, directly above Dashboard.
  // Called once per copy of the sidebar (desktop / mobile drawer).
  renderSearch?: (variant: 'desktop' | 'mobile') => ReactNode
}

function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '')
  const bigint = parseInt(normalized.length === 3 ? normalized.replace(/./g, (c) => c + c) : normalized, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function Sidebar({ brandName, brandColor, logoUrl, items, open, onClose, renderSearch }: SidebarProps) {
  const content = (variant: 'desktop' | 'mobile') => (
    <>
      <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: `1px solid ${hexToRgba(brandColor, 0.12)}` }}>
        <div className="shrink-0 rounded-xl p-0.5" style={{ boxShadow: `0 0 0 2px ${hexToRgba(brandColor, 0.15)}` }}>
          <FirmLogo name={brandName} logoUrl={logoUrl} color={brandColor} size={30} />
        </div>
        <div className="min-w-0">
          <span className="block truncate text-[15px] font-semibold tracking-tight text-slate-900">
            {brandName}
          </span>
          <span className="block text-[11px] font-medium text-slate-400">Dashboard</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {renderSearch && <div className="mb-3">{renderSearch(variant)}</div>}
        {items.map((item) =>
          item.disabled || !item.to ? (
            <div
              key={item.label}
              className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-400"
              title="Coming soon"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                  <Icon name={item.icon} />
                </span>
                {item.label}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Soon
              </span>
            </div>
          ) : (
            <NavLink
              key={item.label}
              to={item.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive ? 'font-semibold shadow-sm' : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100'
                }`
              }
              style={({ isActive }) =>
                isActive ? { backgroundColor: hexToRgba(brandColor, 0.1), color: brandColor } : undefined
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150"
                    style={
                      isActive
                        ? { backgroundColor: hexToRgba(brandColor, 0.18), color: brandColor }
                        : undefined
                    }
                  >
                    <span className={isActive ? '' : 'text-slate-400 group-hover:text-slate-600'}>
                      <Icon name={item.icon} />
                    </span>
                  </span>
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span
                      className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: brandColor }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ),
        )}
      </nav>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        {content('desktop')}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`safe-top safe-bottom fixed inset-0 z-40 transition-opacity duration-300 md:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="Close menu"
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
          onClick={onClose}
        />
        <aside
          className={`relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {content('mobile')}
        </aside>
      </div>
    </>
  )
}
