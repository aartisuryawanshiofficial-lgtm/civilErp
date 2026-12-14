import { useMemo, useState, type FormEvent } from 'react'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Calendar from '../components/Calendar'
import VisitDetailModal from '../components/VisitDetailModal'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import {
  listVisits,
  listVisitsByCustomer,
  createVisit,
  updateVisit,
  deleteVisit,
  type VisitStatus,
  type VisitType,
  type Visit,
} from '../lib/visits'
import { listCustomers, type Customer } from '../lib/customers'
import { createPayment } from '../lib/payments'
import { useAsyncData } from '../lib/useAsyncData'

const visitTypes: VisitType[] = ['Site Visit', 'Client Meeting', 'Inspection']

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Scheduling() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const isAdmin = user?.role === 'admin'
  const [statusFilter, setStatusFilter] = useState<VisitStatus | 'All'>('Scheduled')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [jumpDate, setJumpDate] = useState('')
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [detailVisitId, setDetailVisitId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: customers, reload: reloadCustomers } = useAsyncData<Customer[]>(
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

  // What shows on each calendar cell respects the status filter — e.g.
  // filter to "Scheduled" to see at a glance which days still have
  // upcoming visits.
  const dotFiltered = statusFilter === 'All' ? visits : visits.filter((v) => v.status === statusFilter)
  const visitsByDate = useMemo(() => {
    const map = new Map<string, Visit[]>()
    for (const v of dotFiltered) {
      if (!map.has(v.date)) map.set(v.date, [])
      map.get(v.date)!.push(v)
    }
    return map
  }, [dotFiltered])

  // The day modal always shows everything scheduled that day, regardless of
  // the filter above — clicking a date is a deliberate drill-down.
  const dayVisits = (selectedDate ? visits.filter((v) => v.date === selectedDate) : [])
    .slice()
    .sort((a, b) => a.type.localeCompare(b.type))

  function jumpToDate(dateStr: string) {
    setJumpDate(dateStr)
    setSelectedDate(dateStr)
  }

  const detailVisit = detailVisitId ? (visits.find((v) => v.id === detailVisitId) ?? null) : null

  const { data: detailCustomerVisits } = useAsyncData<Visit[]>(
    () => (detailVisit ? listVisitsByCustomer(detailVisit.customerId) : Promise.resolve([])),
    [detailVisit?.customerId],
    [],
  )
  // Every other visit to this customer up to today, oldest first, so the
  // engineer can review the full history from the beginning through today.
  const visitHistory = useMemo(() => {
    if (!detailVisit) return []
    const today = todayStr()
    return detailCustomerVisits
      .filter((v) => v.id !== detailVisit.id && v.date <= today)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [detailCustomerVisits, detailVisit])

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

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Jump to a date</span>
          <input type="date" value={jumpDate} onChange={(e) => e.target.value && jumpToDate(e.target.value)} className="input w-auto" />
        </label>
        <button
          type="button"
          onClick={() => jumpToDate(todayStr())}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          View today's meetings
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowScheduleModal(true)}
            className="ml-auto rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + Schedule Visit
          </button>
        )}
      </div>

      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Click any date to see everything scheduled that day. Sundays are tinted as holidays, but a meeting can
        still be scheduled on one.
      </p>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4">
        <Calendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          focusDate={jumpDate || undefined}
          renderDay={(dateStr) => {
            const dayVisitsForCell = visitsByDate.get(dateStr)
            if (!dayVisitsForCell || dayVisitsForCell.length === 0) return null
            const shown = dayVisitsForCell.slice(0, 2)
            const extra = dayVisitsForCell.length - shown.length
            return (
              <div className="flex w-full flex-col items-start gap-0.5">
                {shown.map((v) => (
                  <span
                    key={v.id}
                    className={`block w-full truncate text-left text-[11px] font-medium underline-offset-2 hover:underline ${
                      v.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : v.status === 'Cancelled'
                          ? 'text-red-500 dark:text-red-400'
                          : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {customerMap.get(v.customerId)?.name ?? v.type}
                  </span>
                ))}
                {extra > 0 && <span className="text-[11px] text-slate-400">+{extra} more</span>}
              </div>
            )
          }}
        />
      </div>

      {selectedDate && (
        <Modal
          title={new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          onClose={() => setSelectedDate(null)}
          wide
        >
          {isAdmin && (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => setShowScheduleModal(true)}
                className="rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
              >
                + Schedule for this day
              </button>
            </div>
          )}
          <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            {dayVisits.length === 0 ? 'Nothing scheduled on this day.' : `${dayVisits.length} meeting${dayVisits.length === 1 ? '' : 's'} scheduled`}
          </p>
          <div className="space-y-2">
            {dayVisits.map((v) => {
              const customer = customerMap.get(v.customerId)
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setDetailVisitId(v.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30"
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{customer?.name ?? 'Unknown customer'}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {v.type} {customer ? `· ${customer.area}` : ''}
                    </p>
                  </div>
                  <Badge color={v.status === 'Completed' ? 'green' : v.status === 'Cancelled' ? 'red' : 'indigo'}>{v.status}</Badge>
                </button>
              )
            })}
          </div>
        </Modal>
      )}

      {/* Rendered after the day Modal above so it stacks on top of it — modals share a z-index, so later in the DOM wins. */}
      {detailVisit && (
        <VisitDetailModal
          visit={detailVisit}
          customer={customerMap.get(detailVisit.customerId)}
          visitHistory={visitHistory}
          onClose={() => setDetailVisitId(null)}
          onDelete={() => setDeletingId(detailVisit.id)}
          onLocationSaved={reloadCustomers}
          onSubmit={async ({ date, type, status, notes, payment }) => {
            await updateVisit(detailVisit.id, { date, type, status, notes: notes || undefined })
            if (payment && firm) {
              await createPayment({
                firmId: firm.id,
                customerId: detailVisit.customerId,
                amount: payment.amount,
                date,
                mode: payment.mode,
                remarks: 'Collected during site visit',
              })
            }
            reload()
          }}
        />
      )}

      {isAdmin && showScheduleModal && firm && (
        <ScheduleVisitModal
          customers={customers}
          defaultDate={selectedDate ?? todayStr()}
          onClose={() => setShowScheduleModal(false)}
          onSave={async (data) => {
            await createVisit({ firmId: firm.id, ...data, status: 'Scheduled' })
            setShowScheduleModal(false)
            setSelectedDate(data.date)
            reload()
          }}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete this visit?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteVisit(deletingId)
            setDeletingId(null)
            if (detailVisitId === deletingId) setDetailVisitId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}

function ScheduleVisitModal({
  customers,
  defaultDate,
  onClose,
  onSave,
}: {
  customers: Customer[]
  defaultDate: string
  onClose: () => void
  onSave: (data: { customerId: string; date: string; type: VisitType; notes?: string }) => void
}) {
  const [customerId, setCustomerId] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [date, setDate] = useState(defaultDate)
  const [type, setType] = useState<VisitType>('Site Visit')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase()
    const sorted = customers.slice().sort((a, b) => a.name.localeCompare(b.name))
    if (!q) return sorted
    return sorted.filter((c) => c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q))
  }, [customers, customerSearch])

  const selectedCustomer = customers.find((c) => c.id === customerId)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!customerId) {
      setError('Please pick a customer.')
      return
    }
    onSave({ customerId, date, type, notes: notes.trim() || undefined })
  }

  return (
    <Modal title="Schedule a Visit / Meeting" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Customer</span>
          <input
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search by name or area…"
            className="input"
          />
          <div className="mt-2 max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
            {filteredCustomers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCustomerId(c.id)
                  setError('')
                }}
                className={`block w-full truncate px-3 py-1.5 text-left text-sm ${
                  customerId === c.id
                    ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {c.name} · {c.area}
              </button>
            ))}
            {filteredCustomers.length === 0 && <p className="px-3 py-2 text-sm text-slate-400">No customers match.</p>}
          </div>
          {selectedCustomer && <p className="mt-1 text-xs text-emerald-600">Selected: {selectedCustomer.name}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Type</span>
            <select value={type} onChange={(e) => setType(e.target.value as VisitType)} className="input">
              {visitTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Notes (optional)</span>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input" />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Schedule
          </button>
        </div>
      </form>
    </Modal>
  )
}
