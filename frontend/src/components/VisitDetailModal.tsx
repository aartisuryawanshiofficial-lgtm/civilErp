import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import Badge from './Badge'
import SiteLocationCard from './SiteLocationCard'
import VisitPhotosCard from './VisitPhotosCard'
import type { Visit, VisitStatus, VisitType } from '../lib/visits'
import type { Customer } from '../lib/customers'

const visitTypes: VisitType[] = ['Site Visit', 'Client Meeting', 'Inspection']
const visitStatuses: VisitStatus[] = ['Scheduled', 'Completed', 'Cancelled']
const paymentModes = [
  { value: 'Cash', label: 'Cash' },
  { value: 'UPI', label: 'PhonePe / UPI' },
] as const

export interface VisitSubmitData {
  date: string
  type: VisitType
  status: VisitStatus
  notes: string
  payment: { amount: number; mode: 'Cash' | 'UPI' } | null
}

interface VisitDetailModalProps {
  visit: Visit
  customer?: Customer
  visitHistory: Visit[]
  onClose: () => void
  onSubmit: (data: VisitSubmitData) => Promise<void>
  onDelete: () => void
  onLocationSaved: () => void
}

export default function VisitDetailModal({ visit, customer, visitHistory, onClose, onSubmit, onDelete, onLocationSaved }: VisitDetailModalProps) {
  const [date, setDate] = useState(visit.date)
  const [type, setType] = useState<VisitType>(visit.type)
  const [status, setStatus] = useState<VisitStatus>(visit.status)
  const [notes, setNotes] = useState(visit.notes ?? '')
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState<'Cash' | 'UPI'>('Cash')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    let payment: VisitSubmitData['payment'] = null
    if (payAmount.trim()) {
      const amount = Number(payAmount)
      if (!amount || amount <= 0) {
        setError('Enter a valid payment amount, or leave it blank.')
        return
      }
      payment = { amount, mode: payMode }
    }
    setSubmitting(true)
    try {
      await onSubmit({ date, type, status, notes: notes.trim(), payment })
      setPayAmount('')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the visit.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal title={customer?.name ?? 'Visit'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">{customer ? `${customer.area} · ${customer.phone}` : 'Unknown customer'}</p>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Visit history (oldest to today)</p>
          {visitHistory.length === 0 ? (
            <p className="mt-1 text-slate-400">No earlier visits recorded for this customer.</p>
          ) : (
            <div className="mt-1 max-h-32 space-y-1.5 overflow-y-auto pr-1">
              {visitHistory.map((v) => (
                <div key={v.id} className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-slate-700 dark:text-slate-200">
                      {new Date(`${v.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
                      <span className={v.status === 'Completed' ? 'text-emerald-600 dark:text-emerald-400' : v.status === 'Cancelled' ? 'text-red-500 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}>
                        {v.status === 'Completed' ? 'Implemented' : v.status === 'Cancelled' ? 'Cancelled' : 'Still pending'}
                      </span>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{v.notes || 'No note was left.'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input text-sm" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Type</span>
            <select value={type} onChange={(e) => setType(e.target.value as VisitType)} className="input text-sm">
              {visitTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as VisitStatus)} className="input text-sm">
              {visitStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <Badge color={status === 'Completed' ? 'green' : status === 'Cancelled' ? 'red' : 'indigo'}>{status}</Badge>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Visit note</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="input w-full"
            placeholder="What was discussed / done on this visit…"
          />
        </div>

        {customer && (
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <SiteLocationCard customer={customer} onSaved={onLocationSaved} />
          </div>
        )}

        <VisitPhotosCard visitId={visit.id} />

        <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Payment received on this visit (optional)</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="Amount"
              className="input w-28 text-sm"
            />
            <select value={payMode} onChange={(e) => setPayMode(e.target.value as 'Cash' | 'UPI')} className="input w-auto text-sm">
              {paymentModes.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-emerald-600">Visit saved.</p>}

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <button type="button" onClick={onDelete} className="text-xs font-medium text-red-500 hover:underline">
            Delete visit
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Saving…' : 'Submit'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
