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
}

function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '')
  const bigint = parseInt(normalized.length === 3 ? normalized.replace(/./g, (c) => c + c) : normalized, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function Sidebar({ brandName, brandColor, logoUrl, items, open, onClose }: SidebarProps) {
  const content = (
    <>
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-5">
        <FirmLogo name={brandName} logoUrl={logoUrl} color={brandColor} size={30} />
        <span className="truncate font-semibold tracking-tight text-slate-900">
          {brandName}
        </span>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {items.map((item) =>
          item.disabled || !item.to ? (
            <div
              key={item.label}
              className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-400"
              title="Coming soon"
            >
              <span className="flex items-center gap-2.5">
                <Icon name={item.icon} />
                {item.label}
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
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
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'font-semibold' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { backgroundColor: hexToRgba(brandColor, 0.08), color: brandColor, boxShadow: `inset 2.5px 0 0 ${brandColor}` }
                  : undefined
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ),
        )}
      </nav>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        {content}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
          />
          <aside className="relative flex h-full w-64 flex-col bg-white">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
