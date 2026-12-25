import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import type { IconName, NavItem } from '../data/navigation'
import { SEARCH_META } from '../data/searchIndex'
import { searchRecords, type SearchGroup } from '../lib/search'

// Global Search at the top of the sidebar menu (above Dashboard) on every
// page, for every role. The dropdown is rendered into <body> so it isn't
// clipped by the sidebar or the mobile menu drawer.
// Nothing is shown on focus; once the user has typed at least 2 characters
// a dropdown shows:
//   • matching modules — from the user's own filtered menu (role, package,
//     permissions), computed in the browser, so they appear instantly;
//   • matching records — customers/projects, leads, notes, documents,
//     visits, payments, expenses, reimbursements, vendors, materials,
//     artists, AI prompts, staff, salary slips… from GET /search, which
//     applies the same access rules on the server. Debounced and cached.
// Keyboard: Ctrl/⌘+K or "/" focuses it, ↑/↓ move, Enter opens, Esc closes.

const MIN_QUERY = 2
const DEBOUNCE_MS = 150
const MAX_MODULES = 5

interface Row {
  key: string
  title: string
  subtitle?: string
  icon: IconName
  to: string
  current?: boolean
}

interface Section {
  title: string
  rows: Row[]
}

const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/\s+/g, ' ').trim()

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0
  for (const ch of hay) if (ch === needle[i]) i++
  return i === needle.length
}

function scoreModule(item: NavItem, q: string): number {
  const label = norm(item.label)
  const meta = SEARCH_META[item.label]
  const keywords = (meta?.keywords ?? []).map(norm)
  const desc = norm(meta?.description ?? '')
  if (label === q) return 100
  if (label.startsWith(q)) return 90
  if (label.split(' ').some((w) => w.startsWith(q))) return 80
  // Very short queries ("cu", "st") only match the start of a word, so
  // "cu" finds Customers but not Documents.
  if (q.length < 3) return keywords.some((k) => k.split(' ').some((w) => w.startsWith(q))) ? 60 : 0
  if (label.includes(q)) return 70
  if (keywords.some((k) => k === q)) return 65
  if (keywords.some((k) => k.startsWith(q))) return 60
  if (keywords.some((k) => k.includes(q))) return 50
  if (desc.includes(q)) return 40
  const tokens = q.split(' ').filter(Boolean)
  const hay = [label, desc, ...keywords].join(' | ')
  if (tokens.length > 1 && tokens.every((t) => hay.includes(t))) return 30
  if (q.length >= 2 && isSubsequence(q.replace(/ /g, ''), label.replace(/ /g, ''))) return 10
  return 0
}

interface GlobalSearchProps {
  items: NavItem[]
  userId?: string // kept for compatibility; no longer used
  brandColor: string
  // Only one copy on the page should answer Ctrl/⌘+K and "/" (the sidebar
  // is rendered twice: desktop and mobile drawer).
  hotkeys?: boolean
  // Called after a result is opened (e.g. to close the mobile drawer).
  onNavigate?: () => void
}

export default function GlobalSearch({ items, brandColor, hotkeys = true, onNavigate }: GlobalSearchProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [records, setRecords] = useState<{ q: string; groups: SearchGroup[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const cache = useRef(new Map<string, SearchGroup[]>())
  const seq = useRef(0)
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
  const uid = useId().replace(/:/g, '')
  const listId = `global-search-list-${uid}`

  const q = norm(query)
  const linkable = useMemo(() => items.filter((i) => i.to && !i.disabled), [items])

  // The dropdown is positioned against the viewport (not the small input),
  // so on a phone it uses the full screen width under the top bar.
  const place = useCallback(() => {
    const el = inputRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const vw = window.innerWidth
    const width = Math.min(vw - 16, Math.max(r.width, 520))
    const left = Math.max(8, Math.min(r.left, vw - width - 8))
    setPanelStyle({ position: 'fixed', top: r.bottom + 8, left, width, maxHeight: `min(70vh, ${window.innerHeight - r.bottom - 24}px)` })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, place])

  // Ctrl/⌘+K or "/" (when not typing elsewhere) jumps to the search bar.
  useEffect(() => {
    if (!hotkeys) return
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hotkeys])

  // Close when clicking/tapping outside.
  useEffect(() => {
    function onDown(e: MouseEvent | TouchEvent) {
      const t = e.target as Node
      if (rootRef.current?.contains(t) || listRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
    }
  }, [])

  // Close after navigating anywhere.
  useEffect(() => setOpen(false), [location.pathname, location.search])

  // Record search: cached results show instantly, otherwise debounced fetch.
  // `seq` drops responses that arrive after a newer query was typed.
  useEffect(() => {
    if (q.length < MIN_QUERY) {
      setRecords(null)
      setLoading(false)
      return
    }
    const hit = cache.current.get(q)
    if (hit) {
      setRecords({ q, groups: hit })
      setLoading(false)
      return
    }
    setLoading(true)
    setFailed(false)
    const mine = ++seq.current
    const timer = setTimeout(async () => {
      try {
        const res = await searchRecords(q)
        if (mine !== seq.current) return
        cache.current.set(q, res.groups)
        setRecords({ q, groups: res.groups })
      } catch {
        if (mine === seq.current) setFailed(true)
      } finally {
        if (mine === seq.current) setLoading(false)
      }
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [q])

  // Records can change while the user works, so a fresh focus re-fetches.
  function onFocus() {
    cache.current.clear()
    setOpen(true)
  }

  const sections = useMemo((): Section[] => {
    const toRow = (i: NavItem): Row => ({
      key: 'm:' + i.to,
      title: i.label,
      icon: i.icon,
      to: i.to!,
      current: i.to === location.pathname,
    })
    // Nothing is listed until the user has typed at least 2 characters.
    if (q.length < MIN_QUERY) return []
    const modules = linkable
      .map((item) => ({ item, score: scoreModule(item, q) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_MODULES)
      .map((r) => r.item)
    // Modules that hold matching records (e.g. "priya" -> Staff Details) are
    // listed by module name only, no record details.
    const moduleFor = (to: string) => {
      const path = to.split('?')[0]
      return linkable
        .filter((i) => path === i.to || path.startsWith(i.to + '/'))
        .sort((a, b) => b.to!.length - a.to!.length)[0]
    }
    for (const g of records?.groups ?? []) {
      const m = g.items[0] && moduleFor(g.items[0].to)
      if (m && !modules.includes(m)) modules.push(m)
    }
    return modules.length ? [{ title: 'Modules', rows: modules.map(toRow) }] : []
  }, [q, linkable, records, location.pathname])

  const flat = useMemo(() => sections.flatMap((s) => s.rows), [sections])

  useEffect(() => setActive(0), [q])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function go(row: Row | undefined) {
    if (!row) return
    setOpen(false)
    inputRef.current?.blur()
    onNavigate?.()
    if (row.to !== location.pathname + location.search) navigate(row.to)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => (flat.length ? (a + 1) % flat.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (flat.length ? (a - 1 + flat.length) % flat.length : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(flat[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      if (query) setQuery('')
      else {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
  }

  const showEmpty = q.length >= MIN_QUERY && flat.length === 0 && !loading
  let index = -1

  return (
    <div ref={rootRef} className="relative w-full" data-testid="global-search">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <SearchIcon />
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        placeholder="Search…"
        aria-label="Search the ERP"
        role="combobox"
        aria-expanded={open && q.length >= MIN_QUERY}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && q.length >= MIN_QUERY && flat.length ? `gs-${uid}-${active}` : undefined}
        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-16 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {loading && <Spinner />}
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
            className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        ) : (
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] text-slate-400">{isMac ? '⌘' : 'Ctrl'} K</kbd>
        )}
      </div>

      {open && q.length >= MIN_QUERY &&
        createPortal(
        <div
          ref={listRef}
          id={listId}
          data-testid="global-search-list"
          role="listbox"
          style={panelStyle}
          className="z-50 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-2 shadow-2xl"
        >
          {sections.map((section) =>
            section.rows.length === 0 ? null : (
              <div key={section.title} role="group" aria-label={section.title}>
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{section.title}</p>
                {section.rows.map((row) => {
                  index++
                  const i = index
                  const isActive = i === active
                  return (
                    <div
                      key={row.key}
                      id={`gs-${uid}-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => go(row)}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 ${isActive ? 'bg-slate-100' : ''}`}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                        style={isActive ? { backgroundColor: brandColor, color: '#fff' } : { backgroundColor: '#f1f5f9', color: '#64748b' }}
                      >
                        <Icon name={row.icon} size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-800" data-role="title">
                          <Highlight text={row.title} query={query.trim()} />
                        </span>
                        {row.subtitle && (
                          <span className="block truncate text-xs text-slate-500">
                            <Highlight text={row.subtitle} query={query.trim()} />
                          </span>
                        )}
                      </span>
                      {row.current && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">You are here</span>}
                    </div>
                  )
                })}
              </div>
            ),
          )}

          {loading && q.length >= MIN_QUERY && !records && <p className="px-3 py-3 text-xs text-slate-400">Searching…</p>}
          {failed && <p className="px-3 py-3 text-xs text-red-500">Couldn’t search records right now. Matching modules are still listed.</p>}
          {showEmpty && (
            <div className="px-3 py-8 text-center text-sm text-slate-500">
              No results for “{query.trim()}”.
              <span className="mt-1 block text-xs text-slate-400">Try a name, phone number, receipt no., material or module.</span>
            </div>
          )}

          <div className="mt-1 hidden items-center gap-4 border-t border-slate-100 px-3 pt-2 text-[11px] text-slate-400 md:flex">
            <span>
              <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move
            </span>
            <span>
              <Kbd>Enter</Kbd> to open
            </span>
            <span>
              <Kbd>Esc</Kbd> to close
            </span>
          </div>
        </div>,
          document.body,
        )}
    </div>
  )
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const at = text.toLowerCase().indexOf(query.toLowerCase())
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded bg-yellow-100 px-0.5 text-inherit">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-sans">{children}</kbd>
}

function Spinner() {
  return (
    <svg className="animate-spin text-slate-400" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}
