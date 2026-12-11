import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { listVisits, updateVisit, deleteVisit, type VisitStatus, type VisitType, type Visit } from '../lib/visits'
import { listCustomers, type Customer } from '../lib/customers'
import { useAsyncData } from '../lib/useAsyncData'

const visitTypes: VisitType[] = ['Site Visit', 'Client Meeting', 'Inspection']

export default function Scheduling() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const [statusFilter, setStatusFilter] = useState<VisitStatus | 'All'>('Scheduled')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editType, setEditType] = useState<VisitType>('Site Visit')
  const [editNotes, setEditNotes] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: customers } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers])

  const {
    data: visits,
    loading,
    reload,
  } = useAsyncData<Visit[]>(() => (firm ? listVisits(firm.id) : Promise.resolve([])), [firm], [])
  const filtered = (statusFilter === 'All' ? visits : visits.filter((v) => v.status === statusFilter))
    .slice()
    .sort((a, b) => (a.date > b.date ? 1 : -1))

  async function markComplete(id: string) {
    await updateVisit(id, { status: 'Completed' })
    reload()
  }

  async function markCancelled(id: string) {
    await updateVisit(id, { status: 'Cancelled' })
    reload()
  }

  function startEdit(v: Visit) {
    setEditingId(v.id)
    setEditDate(v.date)
    setEditType(v.type)
    setEditNotes(v.notes ?? '')
  }

  async function saveEdit(id: string) {
    await updateVisit(id, { date: editDate, type: editType, notes: editNotes || undefined })
    setEditingId(null)
    reload()
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Scheduling &amp; Site Visits</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as VisitStatus | 'All')} className="input w-auto">
          {(['Scheduled', 'Completed', 'Cancelled', 'All'] as const).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Schedule new visits from a customer's own Visits tab. This agenda shows every upcoming and past visit
        across all customers.
      </p>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 space-y-2">
        {filtered.map((v) => {
          const customer = customerMap.get(v.customerId)

          if (editingId === v.id) {
            return (
              <div key={v.id} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white shadow-sm p-4 dark:border-slate-800 dark:bg-slate-900">
                <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="input w-auto text-sm" />
                <select value={editType} onChange={(e) => setEditType(e.target.value as VisitType)} className="input w-auto text-sm">
                  {visitTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="input flex-1 text-sm" placeholder="Notes" />
                <button onClick={() => saveEdit(v.id)} className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
                  Save
                </button>
                <button onClick={() => setEditingId(null)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  Cancel
                </button>
              </div>
            )
          }

          return (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white shadow-sm p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  {v.date} · {v.type}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {customer?.name ?? 'Unknown customer'} {customer ? `· ${customer.area}` : ''}
                </p>
                {v.notes && <p className="mt-1 text-xs text-slate-400">{v.notes}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Badge color={v.status === 'Completed' ? 'green' : v.status === 'Cancelled' ? 'red' : 'indigo'}>
                  {v.status}
                </Badge>
                {v.status === 'Scheduled' && (
                  <>
                    <button onClick={() => markComplete(v.id)} className="text-xs font-medium text-emerald-600 hover:underline">
                      Complete
                    </button>
                    <button onClick={() => markCancelled(v.id)} className="text-xs font-medium text-red-500 hover:underline">
                      Cancel
                    </button>
                  </>
                )}
                <button onClick={() => startEdit(v)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                  Edit
                </button>
                <button onClick={() => setDeletingId(v.id)} className="text-xs font-medium text-red-500 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && <p className="text-sm text-slate-400">No visits in this view.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this visit?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteVisit(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
