import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { deleteLead, listLeads, updateLeadStatus, type Lead, type LeadStatus } from '../lib/leads'
import { useAsyncData } from '../lib/useAsyncData'

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Converted', 'Closed']

const badgeColor: Record<LeadStatus, 'indigo' | 'amber' | 'green' | 'slate'> = {
  New: 'indigo',
  Contacted: 'amber',
  Converted: 'green',
  Closed: 'slate',
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

const VALID_STATUSES = new Set<string>(['New', 'Contacted', 'Converted', 'Closed'])

export default function Leads() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  // Lets DashboardShell's "new leads" notification link straight to the
  // unhandled ones (e.g. /admin/leads?status=New) instead of just the inbox.
  const statusParam = searchParams.get('status')
  const statusFilter: LeadStatus | 'All' = statusParam && VALID_STATUSES.has(statusParam) ? (statusParam as LeadStatus) : 'All'
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function setStatusFilter(status: LeadStatus | 'All') {
    setSearchParams(status === 'All' ? {} : { status })
  }

  const {
    data: leads,
    loading,
    reload,
  } = useAsyncData<Lead[]>(() => listLeads(statusFilter), [statusFilter], [])

  async function changeStatus(id: string, status: LeadStatus) {
    await updateLeadStatus(id, status)
    reload()
  }

  const newCount = leads.filter((l) => l.status === 'New').length

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Leads</h2>
          {newCount > 0 && <Badge color="indigo">{newCount} new</Badge>}
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as LeadStatus | 'All')}
          className="input w-auto"
        >
          {(['All', ...STATUSES] as const).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Enquiries submitted through the Contact form on your public website.
      </p>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 space-y-2">
        {leads.map((lead) => (
          <div
            key={lead.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-slate-900 dark:text-white">{lead.name}</p>
                <Badge color={badgeColor[lead.status]}>{lead.status}</Badge>
              </div>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {[lead.phone, lead.email].filter(Boolean).join(' · ') || 'No contact details'} · {timeAgo(lead.createdAt)}
              </p>
              {lead.message && <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">{lead.message}</p>}
            </div>

            <div className="flex items-center gap-2">
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                  Call
                </a>
              )}
              <select
                value={lead.status}
                onChange={(e) => changeStatus(lead.id, e.target.value as LeadStatus)}
                className="input w-auto text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button onClick={() => setDeletingId(lead.id)} className="text-xs font-medium text-red-500 hover:underline">
                Delete
              </button>
            </div>
          </div>
        ))}
        {!loading && leads.length === 0 && <p className="text-sm text-slate-400">No leads in this view.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this lead?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteLead(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
