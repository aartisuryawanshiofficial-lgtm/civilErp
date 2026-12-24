import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import FirmLogo from '../components/FirmLogo'
import Icon from '../components/Icon'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { setSystemGuideAccess } from '../lib/firms'
import { getSystemGuide, type GuideModule } from '../lib/systemGuide'
import { useAsyncData } from '../lib/useAsyncData'

// System Guide: a plain-language manual of every ERP module (what it is,
// why use it, how it works, step-by-step tasks). The content comes from the
// backend. Super Admin always sees it, plus the per-firm "Admin access"
// switches; an admin sees it only while their firm's switch is on.
export default function SystemGuide() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === 'super_admin'
  const { data: guide, loading, error } = useAsyncData(getSystemGuide, [], null)
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const matches = useMemo(() => {
    if (!guide) return []
    if (!q) return guide.modules
    return guide.modules.filter((m) => moduleText(m).includes(q))
  }, [guide, q])

  return (
    <DashboardShell title={isSuperAdmin ? 'Super Admin' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">System Guide</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-500 dark:text-slate-400">
            A simple guide to every module in this ERP: what it does, why to use it, how it works, and step-by-step instructions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 print:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Print guide
        </button>
      </div>

      {isSuperAdmin && <AdminAccessPanel />}

      {loading && <p className="mt-6 text-sm text-slate-500">Loading…</p>}
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

      {guide && (
        <>
          <div className="mt-6 print:hidden">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the guide — e.g. “salary slip”, “payment”, “password”…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            {q && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {matches.length} {matches.length === 1 ? 'module matches' : 'modules match'} “{query.trim()}”.
              </p>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
            {/* Table of contents */}
            <nav className="hidden lg:block print:hidden" aria-label="Guide contents">
              <div className="sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Contents</p>
                {guide.groups.map((g) => {
                  const items = matches.filter((m) => m.group === g.id)
                  if (items.length === 0) return null
                  return (
                    <div key={g.id} className="mb-3">
                      <a href={`#group-${g.id}`} className="block px-2 py-1 text-xs font-semibold text-slate-700 hover:text-indigo-600 dark:text-slate-200">
                        {g.title}
                      </a>
                      {items.map((m) => (
                        <a
                          key={m.id}
                          href={`#guide-${m.id}`}
                          className="block rounded px-2 py-1 text-sm text-slate-500 hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          {m.title}
                        </a>
                      ))}
                    </div>
                  )
                })}
              </div>
            </nav>

            <div className="min-w-0 space-y-10">
              {matches.length === 0 && <p className="text-sm text-slate-500">Nothing in the guide matches that search.</p>}
              {guide.groups.map((g) => {
                const items = matches.filter((m) => m.group === g.id)
                if (items.length === 0) return null
                return (
                  <section key={g.id} id={`group-${g.id}`} className="scroll-mt-4">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{g.title}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{g.intro}</p>
                    <div className="mt-4 space-y-4">
                      {items.map((m) => (
                        <ModuleCard key={m.id} module={m} />
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

function moduleText(m: GuideModule): string {
  return [m.title, m.where, m.who, m.what, ...m.why, ...m.how, ...(m.tips ?? []), ...m.tasks.flatMap((t) => [t.task, ...t.steps])]
    .join(' ')
    .toLowerCase()
}

function ModuleCard({ module: m }: { module: GuideModule }) {
  return (
    <article
      id={`guide-${m.id}`}
      className="scroll-mt-4 break-inside-avoid rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <Icon name={m.icon} size={20} />
        </span>
        <div className="min-w-0">
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">{m.title}</h4>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Where: {m.where}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Who: {m.who}</span>
          </div>
        </div>
      </div>

      <Block title="What it does">
        <p>{m.what}</p>
      </Block>

      <Block title="Why use it">
        <Bullets items={m.why} />
      </Block>

      <Block title="How it works">
        <Bullets items={m.how} />
      </Block>

      <Block title="Step-by-step">
        <div className="space-y-3">
          {m.tasks.map((t) => (
            <div key={t.task} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="font-medium text-slate-800 dark:text-slate-100">{t.task}</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5">
                {t.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Block>

      {m.tips && m.tips.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <span className="font-semibold">Tip: </span>
          {m.tips.join(' ')}
        </div>
      )}
    </article>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      {children}
    </div>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ul>
  )
}

// Super Admin only: one switch per firm deciding whether that firm's admin
// can open the System Guide. Saves immediately.
function AdminAccessPanel() {
  const { firms, refreshFirms } = useFirm()
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function toggle(id: string, enabled: boolean) {
    setSaving(id)
    setError('')
    try {
      await setSystemGuideAccess(id, enabled)
      await refreshFirms()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change access.')
    } finally {
      setSaving(null)
    }
  }

  const enabledCount = firms.filter((f) => f.systemGuideEnabled).length

  return (
    <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 print:hidden dark:border-indigo-900 dark:bg-indigo-950/30">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Admin access</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Choose which firms’ admins can open this guide. When a switch is off, that admin does not see “System Guide” in their menu and cannot open it. Staff and
        employees never have access. ({enabledCount} of {firms.length} enabled)
      </p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {firms.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No firms yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-indigo-100 rounded-lg border border-indigo-100 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {firms.map((f) => {
            const on = !!f.systemGuideEnabled
            return (
              <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FirmLogo name={f.name} logoUrl={f.logoUrl} color={f.primaryColor} size={28} />
                  <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{f.name}</span>
                </div>
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm">
                  <span className={on ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}>{on ? 'Enabled' : 'Disabled'}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`System Guide access for ${f.name}'s admin`}
                    disabled={saving === f.id}
                    onClick={() => toggle(f.id, !on)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
