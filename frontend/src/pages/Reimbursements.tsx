import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import Modal from '../components/Modal'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import OptionSelect from '../components/OptionSelect'
import { useAuth } from '../context/AuthContext'
import { useAsyncData } from '../lib/useAsyncData'
import { useOptionList } from '../lib/dropdownOptions'
import {
  REIMBURSEMENT_CATEGORIES,
  REIMBURSEMENT_PAYMENT_MODES,
  REIMBURSEMENT_STATUSES,
  RECEIPT_ACCEPT,
  approveReimbursement,
  commentOnReimbursement,
  createReimbursement,
  deleteReimbursement,
  getReimbursement,
  getReimbursementReport,
  listReimbursableStaff,
  listReimbursements,
  payReimbursement,
  receiptProblem,
  rejectReimbursement,
  updateReimbursement,
  type Reimbursement,
  type ReimbursementFilters,
  type ReimbursementStatus,
  type ReportBucket,
} from '../lib/reimbursements'

// Reimbursements — staff claim back money they spent for the firm, with a
// receipt as proof; the admin reviews, approves / rejects and pays.
// Staff (/staff/reimbursements): their own requests only.
// Admin (/admin/reimbursements): every request, on-behalf requests, the
// approval workflow, comments and the Reports tab.

const money = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const fmtDate = (s: string | null | undefined) =>
  s ? new Date(s.length === 10 ? s + 'T00:00:00' : s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const fmtDateTime = (s: string) => new Date(s).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const fmtMonth = (m: string) => new Date(m + '-01T00:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const STATUS_COLOR: Record<ReimbursementStatus, 'amber' | 'indigo' | 'red' | 'green'> = {
  Pending: 'amber',
  Approved: 'indigo',
  Rejected: 'red',
  Paid: 'green',
}

export function StatusBadge({ status }: { status: ReimbursementStatus }) {
  return <Badge color={STATUS_COLOR[status] ?? 'slate'}>{status}</Badge>
}

const isPdf = (r: Pick<Reimbursement, 'receiptType' | 'receiptUrl'>) => r.receiptType === 'application/pdf' || /\.pdf($|\?)/i.test(r.receiptUrl)

export default function Reimbursements() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [tab, setTab] = useState<'requests' | 'reports'>('requests')

  return (
    <DashboardShell title={isAdmin ? 'Admin' : 'Staff'}>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{isAdmin ? 'Reimbursements' : 'My Reimbursements'}</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Review staff expense claims with their receipts. Approve, reject with a reason, or mark them as paid — and file a claim on behalf of a staff member.'
              : 'Claim back money you spent for the firm. Attach the receipt or bill, then follow its status here: Pending → Approved → Paid (or Rejected, with the reason).'}
          </p>
        </div>
      </div>

      {isAdmin && (
        <div className="mt-4 inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(['requests', 'reports'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium ${tab === t ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {t === 'requests' ? 'Requests' : 'Reports'}
            </button>
          ))}
        </div>
      )}

      {tab === 'requests' || !isAdmin ? <RequestsView isAdmin={isAdmin} /> : <ReportsView />}
    </DashboardShell>
  )
}

// ── Requests list ───────────────────────────────────────────────────────

function useCategoryOptions() {
  return useOptionList('reimbursementCategory', REIMBURSEMENT_CATEGORIES)
}

function FilterBar({
  isAdmin,
  filters,
  setFilters,
  staff,
  categories,
  showStatus,
}: {
  isAdmin: boolean
  filters: ReimbursementFilters
  setFilters: (f: ReimbursementFilters) => void
  staff: { id: string; name: string }[]
  categories: string[]
  showStatus?: boolean
}) {
  const set = (patch: Partial<ReimbursementFilters>) => setFilters({ ...filters, ...patch })
  const active = Object.values(filters).some(Boolean)
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">
      <label className="col-span-2 text-xs font-medium text-slate-500 sm:col-span-3 lg:col-span-2">
        Search
        <input className="input mt-1" placeholder="Title, description or category…" value={filters.q ?? ''} onChange={(e) => set({ q: e.target.value })} />
      </label>
      {isAdmin && (
        <label className="text-xs font-medium text-slate-500">
          Staff member
          <select className="input mt-1" value={filters.userId ?? ''} onChange={(e) => set({ userId: e.target.value })}>
            <option value="">All staff</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="text-xs font-medium text-slate-500">
        Category
        <select className="input mt-1" value={filters.category ?? ''} onChange={(e) => set({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      {showStatus && (
        <label className="text-xs font-medium text-slate-500">
          Status
          <select className="input mt-1" value={filters.status ?? ''} onChange={(e) => set({ status: e.target.value })}>
            <option value="">All statuses</option>
            {REIMBURSEMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="text-xs font-medium text-slate-500">
        From
        <input type="date" className="input mt-1" value={filters.from ?? ''} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} />
      </label>
      <label className="text-xs font-medium text-slate-500">
        To
        <input type="date" className="input mt-1" value={filters.to ?? ''} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} />
      </label>
      {active && (
        <div className="col-span-2 flex items-end sm:col-span-3 lg:col-span-6">
          <button type="button" onClick={() => setFilters({})} className="text-xs font-medium text-indigo-600 hover:underline">
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}

function RequestsView({ isAdmin }: { isAdmin: boolean }) {
  const [filters, setFilters] = useState<ReimbursementFilters>({})
  const [status, setStatus] = useState<ReimbursementStatus | 'All'>('All')
  const [creating, setCreating] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const categories = useCategoryOptions()
  const { data: staff } = useAsyncData(() => (isAdmin ? listReimbursableStaff() : Promise.resolve([])), [isAdmin], [])

  // The status is filtered here, not on the server, so the cards and tabs
  // can show counts for every status under the other filters.
  const key = JSON.stringify(filters)
  const { data: rows, loading, error, reload } = useAsyncData(() => listReimbursements(filters), [key], [])
  const shown = status === 'All' ? rows : rows.filter((r) => r.status === status)

  const sums = useMemo(() => {
    const s = Object.fromEntries(REIMBURSEMENT_STATUSES.map((k) => [k, { count: 0, amount: 0 }])) as Record<ReimbursementStatus, { count: number; amount: number }>
    for (const r of rows) {
      s[r.status].count++
      s[r.status].amount += r.amount
    }
    return s
  }, [rows])

  const columns: DataTableColumn<Reimbursement>[] = [
    { key: 'date', header: 'Expense date', render: (r) => fmtDate(r.expenseDate), sortValue: (r) => r.expenseDate },
    ...(isAdmin ? [{ key: 'staff', header: 'Staff', render: (r: Reimbursement) => <span className="font-medium">{r.staffName}</span>, sortValue: (r: Reimbursement) => r.staffName }] : []),
    {
      key: 'title',
      header: 'Expense',
      render: (r) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{r.title}</p>
          <p className="text-xs text-slate-500">{r.category}</p>
        </div>
      ),
      sortValue: (r) => r.title.toLowerCase(),
    },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="font-semibold">{money(r.amount)}</span>, sortValue: (r) => r.amount },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} />, sortValue: (r) => r.status },
    { key: 'submitted', header: 'Submitted', render: (r) => <span className="text-xs text-slate-500">{fmtDate(r.createdAt)}</span>, sortValue: (r) => r.createdAt },
    {
      key: 'view',
      header: '',
      align: 'right',
      render: (r) => (
        <button type="button" onClick={() => setOpenId(r.id)} className="text-sm font-medium text-indigo-600 hover:underline">
          View
        </button>
      ),
    },
  ]

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['All', ...REIMBURSEMENT_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-full border px-3 py-1 text-sm ${status === s ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
            >
              {s} <span className="opacity-70">({s === 'All' ? rows.length : sums[s].count})</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setCreating(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          + New Request
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pending" value={money(sums.Pending.amount)} hint={`${sums.Pending.count} awaiting review`} />
        <StatCard label="Approved (to be paid)" value={money(sums.Approved.amount)} hint={`${sums.Approved.count} request(s)`} />
        <StatCard label="Paid" value={money(sums.Paid.amount)} hint={`${sums.Paid.count} request(s)`} />
        <StatCard label="Rejected" value={money(sums.Rejected.amount)} hint={`${sums.Rejected.count} request(s)`} />
      </div>

      <FilterBar isAdmin={isAdmin} filters={filters} setFilters={setFilters} staff={staff} categories={categories} />

      <div className="mt-4">
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        {loading && rows.length === 0 ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <DataTable
            columns={columns}
            data={shown}
            getRowKey={(r) => r.id}
            defaultSortKey="submitted"
            defaultSortDir="desc"
            onRowClick={(r) => setOpenId(r.id)}
            emptyMessage={
              rows.length === 0 && !Object.values(filters).some(Boolean)
                ? isAdmin
                  ? 'No reimbursement requests yet.'
                  : 'You have not submitted any reimbursement requests yet. Use “+ New Request” to claim an expense.'
                : 'No requests match these filters.'
            }
          />
        )}
      </div>

      {creating && (
        <RequestFormModal
          isAdmin={isAdmin}
          staff={staff}
          categories={categories}
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false)
            reload()
          }}
        />
      )}
      {openId && <DetailModal id={openId} isAdmin={isAdmin} categories={categories} staff={staff} onClose={() => setOpenId(null)} onChanged={reload} />}
    </>
  )
}

// ── Create / edit form ──────────────────────────────────────────────────

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-1 block text-xs font-normal text-slate-400">{hint}</span>}
    </label>
  )
}

function RequestFormModal({
  isAdmin,
  staff,
  categories,
  initial,
  onClose,
  onSaved,
}: {
  isAdmin: boolean
  staff: { id: string; name: string }[]
  categories: string[]
  initial?: Reimbursement
  onClose: () => void
  onSaved: (r: Reimbursement) => void
}) {
  const [userId, setUserId] = useState(initial?.userId ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [expenseDate, setExpenseDate] = useState(initial?.expenseDate ?? todayStr())
  const [description, setDescription] = useState(initial?.description ?? '')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (isAdmin && !initial && !userId) return setError('Choose the staff member this request is for.')
    if (!title.trim()) return setError('Expense title is required.')
    if (!category) return setError('Choose a category.')
    const amt = Number(amount)
    if (!Number.isFinite(amt) || amt <= 0) return setError('Enter an amount more than 0.')
    if (!expenseDate) return setError('Choose the expense date.')
    if (expenseDate > todayStr()) return setError('Expense date cannot be in the future.')
    if (!initial && !receipt) return setError('Please attach the receipt / bill.')
    if (receipt) {
      const problem = receiptProblem(receipt)
      if (problem) return setError(problem)
    }
    setSaving(true)
    try {
      const data = { title: title.trim(), category, amount: amt, expenseDate, description: description.trim() }
      const saved = initial
        ? await updateReimbursement(initial.id, data, receipt)
        : await createReimbursement({ ...data, ...(isAdmin ? { userId } : {}) }, receipt!)
      onSaved(saved)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the request.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={initial ? 'Edit Reimbursement Request' : isAdmin ? 'New Request on Behalf of Staff' : 'New Reimbursement Request'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        {isAdmin && !initial && (
          <Field label="Staff member *">
            <select className="input" value={userId} onChange={(e) => setUserId(e.target.value)} required>
              <option value="">Select…</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {initial && isAdmin && <p className="text-sm text-slate-500">Staff member: <span className="font-medium text-slate-700">{initial.staffName}</span></p>}
        <Field label="Expense title *">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} placeholder="e.g. Fuel for site visit to Wakad" required />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Category *">
            <OptionSelect listKey="reimbursementCategory" options={categories} value={category} onChange={setCategory} emptyLabel="Select…" />
          </Field>
          <Field label="Amount (₹) *">
            <input className="input" type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </Field>
          <Field label="Expense date *">
            <input className="input" type="date" value={expenseDate} max={todayStr()} onChange={(e) => setExpenseDate(e.target.value)} required />
          </Field>
        </div>
        <Field label="Description">
          <textarea className="input min-h-[80px]" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} placeholder="What was this expense for?" />
        </Field>
        <Field label={initial ? 'Replace receipt / bill (optional)' : 'Receipt / bill *'} hint="JPG, JPEG, PNG or PDF, up to 15 MB.">
          <input
            type="file"
            accept={RECEIPT_ACCEPT}
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null
              setReceipt(f)
              setError(f ? (receiptProblem(f) ?? '') : '')
            }}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
          {initial && !receipt && <span className="mt-1 block text-xs text-slate-500">Current: {initial.receiptName ?? 'receipt'}</span>}
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Submit request'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── Detail: receipt, history and the admin workflow ─────────────────────

const ACTION_TEXT: Record<string, string> = {
  created: 'Submitted the request',
  updated: 'Edited the request',
  approved: 'Approved',
  rejected: 'Rejected',
  paid: 'Marked as Paid',
  reopened: 'Reopened',
  comment: 'Comment',
}

function DetailModal({
  id,
  isAdmin,
  categories,
  staff,
  onClose,
  onChanged,
}: {
  id: string
  isAdmin: boolean
  categories: string[]
  staff: { id: string; name: string }[]
  onClose: () => void
  onChanged: () => void
}) {
  const { data: loaded, loading, error: loadError, setData } = useAsyncData<Reimbursement | null>(() => getReimbursement(id), [id], null)
  const [action, setAction] = useState<'approve' | 'reject' | 'pay' | 'comment' | null>(null)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  const r = loaded

  function updated(next: Reimbursement) {
    setData(next)
    setAction(null)
    setError('')
    onChanged()
  }

  if (editing && r) {
    return (
      <RequestFormModal
        isAdmin={isAdmin}
        staff={staff}
        categories={categories}
        initial={r}
        onClose={() => setEditing(false)}
        onSaved={(next) => {
          setEditing(false)
          updated(next)
        }}
      />
    )
  }

  const canEdit = !!r && (isAdmin ? r.status !== 'Paid' : r.status === 'Pending')
  const canDelete = !!r && (isAdmin || r.status === 'Pending')

  return (
    <Modal title="Reimbursement Request" onClose={onClose} wide>
      {loading && !r && <p className="text-sm text-slate-500">Loading…</p>}
      {loadError && <p className="text-sm text-red-600">{loadError}</p>}
      {r && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{r.title}</h3>
              <p className="text-sm text-slate-500">
                {r.category} · {fmtDate(r.expenseDate)}
                {isAdmin && <> · {r.staffName}</>}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold text-slate-900 dark:text-white">{money(r.amount)}</p>
              <StatusBadge status={r.status} />
            </div>
          </div>

          {r.status === 'Rejected' && r.rejectionReason && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <span className="font-semibold">Rejection reason: </span>
              {r.rejectionReason}
            </div>
          )}
          {r.status === 'Paid' && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              Paid on <span className="font-semibold">{fmtDate(r.paidDate)}</span> by {r.paymentMode}
              {r.paymentReference && <> · Ref: {r.paymentReference}</>}
            </div>
          )}

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {isAdmin && <Info label="Staff member" value={r.staffName} />}
            <Info label="Submitted" value={`${fmtDateTime(r.createdAt)}${r.submittedBy && r.submittedBy !== r.userId ? ` by ${r.submittedByName ?? 'admin'} (on behalf)` : ''}`} />
            <div className="sm:col-span-2">
              <Info label="Description" value={r.description || '—'} />
            </div>
          </dl>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Receipt / bill</p>
            {isPdf(r) ? (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                <span className="rounded bg-red-50 px-2 py-1 text-xs font-bold text-red-600">PDF</span>
                <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{r.receiptName ?? 'Receipt.pdf'}</span>
                <a href={r.receiptUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline">
                  Open
                </a>
              </div>
            ) : (
              <a href={r.receiptUrl} target="_blank" rel="noreferrer" title="Open full size">
                <img src={r.receiptUrl} alt={`Receipt for ${r.title}`} className="max-h-72 w-full rounded-lg border border-slate-200 bg-slate-50 object-contain" />
              </a>
            )}
          </div>

          {/* History */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">History & comments</p>
            <ol className="space-y-2 border-l-2 border-slate-100 pl-4">
              {(r.events ?? []).map((e) => (
                <li key={e.id} className="text-sm">
                  <p className="text-slate-700 dark:text-slate-200">
                    <span className="font-medium">{ACTION_TEXT[e.action] ?? e.action}</span>
                    {e.userName && <span className="text-slate-500"> — {e.userName}</span>}
                    <span className="ml-1 text-xs text-slate-400">{fmtDateTime(e.createdAt)}</span>
                  </p>
                  {e.note && <p className={`mt-0.5 whitespace-pre-wrap ${e.action === 'comment' ? 'rounded-md bg-slate-50 p-2 text-slate-700' : 'text-slate-500'}`}>{e.note}</p>}
                </li>
              ))}
            </ol>
          </div>

          {/* Actions */}
          {action ? (
            <ActionForm r={r} action={action} onCancel={() => setAction(null)} onDone={updated} />
          ) : (
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {isAdmin && (r.status === 'Pending' || r.status === 'Rejected') && (
                <ActionButton color="green" onClick={() => setAction('approve')}>
                  Approve
                </ActionButton>
              )}
              {isAdmin && (r.status === 'Pending' || r.status === 'Approved') && (
                <ActionButton color="red" onClick={() => setAction('reject')}>
                  Reject
                </ActionButton>
              )}
              {isAdmin && r.status === 'Approved' && (
                <ActionButton color="indigo" onClick={() => setAction('pay')}>
                  Mark as Paid
                </ActionButton>
              )}
              {isAdmin && <ActionButton onClick={() => setAction('comment')}>Add comment</ActionButton>}
              {canEdit && <ActionButton onClick={() => setEditing(true)}>Edit</ActionButton>}
              {canDelete && (
                <ActionButton onClick={() => setConfirmDelete(true)} subtle>
                  Delete
                </ActionButton>
              )}
            </div>
          )}
          {!isAdmin && r.status !== 'Pending' && (
            <p className="text-xs text-slate-400">This request has been reviewed, so it can no longer be edited. Contact your admin for changes.</p>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}

      {confirmDelete && r && (
        <ConfirmDialog
          title="Delete this request?"
          message={r.status === 'Paid' ? 'This request is already Paid. Deleting it removes it and its receipt from the records and reports. This cannot be undone.' : 'The request and its receipt will be removed. This cannot be undone.'}
          confirmLabel="Delete"
          danger
          onConfirm={async () => {
            try {
              await deleteReimbursement(r.id)
              setConfirmDelete(false)
              onChanged()
              onClose()
            } catch (err) {
              setConfirmDelete(false)
              setError(err instanceof Error ? err.message : 'Could not delete the request.')
            }
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </Modal>
  )
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-400">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-slate-700 dark:text-slate-200">{value}</dd>
    </div>
  )
}

function ActionButton({ children, onClick, color, subtle }: { children: ReactNode; onClick: () => void; color?: 'green' | 'red' | 'indigo'; subtle?: boolean }) {
  const cls = color
    ? { green: 'bg-emerald-600 text-white hover:bg-emerald-700', red: 'bg-red-600 text-white hover:bg-red-700', indigo: 'bg-indigo-600 text-white hover:bg-indigo-700' }[color]
    : subtle
      ? 'border border-slate-300 text-red-600 hover:bg-red-50'
      : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
  return (
    <button type="button" onClick={onClick} className={`rounded-lg px-4 py-2 text-sm font-medium ${cls}`}>
      {children}
    </button>
  )
}

function ActionForm({ r, action, onCancel, onDone }: { r: Reimbursement; action: 'approve' | 'reject' | 'pay' | 'comment'; onCancel: () => void; onDone: (r: Reimbursement) => void }) {
  const [note, setNote] = useState('')
  const [paidDate, setPaidDate] = useState(todayStr())
  const [paymentMode, setPaymentMode] = useState('')
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const label = { approve: 'Approve request', reject: 'Reject request', pay: 'Confirm payment', comment: 'Add comment' }[action]

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (action === 'reject' && !note.trim()) return setError('Please give a reason for rejecting this request.')
    if (action === 'comment' && !note.trim()) return setError('Write a comment first.')
    if (action === 'pay' && !paymentMode) return setError('Choose the payment mode.')
    setSaving(true)
    try {
      const next =
        action === 'approve'
          ? await approveReimbursement(r.id, note.trim())
          : action === 'reject'
            ? await rejectReimbursement(r.id, note.trim())
            : action === 'pay'
              ? await payReimbursement(r.id, { paidDate, paymentMode, paymentReference: reference.trim(), comment: note.trim() })
              : await commentOnReimbursement(r.id, note.trim())
      onDone(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
      {action === 'pay' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Paid on *">
            <input type="date" className="input" value={paidDate} onChange={(e) => setPaidDate(e.target.value)} required />
          </Field>
          <Field label="Payment mode *">
            <OptionSelect listKey="paymentMode" options={REIMBURSEMENT_PAYMENT_MODES} value={paymentMode} onChange={setPaymentMode} emptyLabel="Select…" />
          </Field>
          <Field label="Reference (optional)">
            <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} maxLength={100} placeholder="UTR / cheque no." />
          </Field>
        </div>
      )}
      <Field label={action === 'reject' ? 'Rejection reason *' : action === 'comment' ? 'Comment *' : 'Comment (optional)'}>
        <textarea
          className="input min-h-[70px]"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          placeholder={action === 'reject' ? 'e.g. Receipt is not readable — please upload a clear photo.' : 'Visible to the staff member.'}
        />
      </Field>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${action === 'reject' ? 'bg-red-600 hover:bg-red-700' : action === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
        >
          {saving ? 'Saving…' : label}
        </button>
      </div>
    </form>
  )
}

// ── Reports (admin) ─────────────────────────────────────────────────────

function ReportsView() {
  const [filters, setFilters] = useState<ReimbursementFilters>({})
  const categories = useCategoryOptions()
  const { data: staff } = useAsyncData(() => listReimbursableStaff(), [], [])
  const key = JSON.stringify(filters)
  const { data: report, loading, error } = useAsyncData(() => getReimbursementReport(filters), [key], null)
  const { data: rows } = useAsyncData(() => listReimbursements(filters), [key], [])

  function exportCsv() {
    const header = ['Expense date', 'Staff', 'Title', 'Category', 'Amount', 'Status', 'Rejection reason', 'Paid date', 'Payment mode', 'Payment reference', 'Submitted on', 'Receipt']
    const esc = (v: unknown) => {
      const s = v === null || v === undefined ? '' : String(v)
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const lines = [header, ...rows.map((r) => [r.expenseDate, r.staffName, r.title, r.category, r.amount, r.status, r.rejectionReason, r.paidDate, r.paymentMode, r.paymentReference, r.createdAt.slice(0, 10), r.receiptUrl])]
    const blob = new Blob(['\ufeff' + lines.map((l) => l.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `reimbursements-${todayStr()}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <>
      <FilterBar isAdmin filters={filters} setFilters={setFilters} staff={staff} categories={categories} showStatus />
      <div className="mt-4 flex flex-wrap justify-end gap-2 print:hidden">
        <button type="button" onClick={exportCsv} disabled={!rows.length} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">
          Export CSV
        </button>
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
          Print report
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {loading && !report && <p className="mt-4 text-sm text-slate-500">Loading…</p>}
      {report && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <StatCard label="Total claimed" value={money(report.totals.claimed)} hint={`${report.totals.count} request(s)`} />
            <StatCard label="Paid to staff" value={money(report.byStatus.Paid.amount)} hint={`${report.byStatus.Paid.count} request(s)`} />
            <StatCard label="Approved, still to pay" value={money(report.totals.outstanding)} hint={`${report.byStatus.Approved.count} request(s)`} />
            <StatCard label="Pending review" value={money(report.byStatus.Pending.amount)} hint={`${report.byStatus.Pending.count} request(s)`} />
            <StatCard label="Rejected" value={money(report.byStatus.Rejected.amount)} hint={`${report.byStatus.Rejected.count} request(s)`} />
          </div>

          {report.totals.count === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No reimbursement requests for these filters.</p>
          ) : (
            <div className="mt-6 space-y-6">
              <BreakdownTable title="By staff member" firstHeader="Staff member" rows={report.byStaff.map((b) => ({ label: b.name, ...b }))} />
              <BreakdownTable title="By category" firstHeader="Category" rows={report.byCategory.map((b) => ({ label: b.category, ...b }))} />
              <BreakdownTable title="By month (expense date)" firstHeader="Month" rows={report.byMonth.map((b) => ({ label: fmtMonth(b.month), ...b }))} />
            </div>
          )}
        </>
      )}
    </>
  )
}

function BreakdownTable({ title, firstHeader, rows }: { title: string; firstHeader: string; rows: (ReportBucket & { label: string })[] }) {
  const total = rows.reduce(
    (t, r) => ({ count: t.count + r.count, total: t.total + r.total, pending: t.pending + r.pending, approved: t.approved + r.approved, paid: t.paid + r.paid, rejected: t.rejected + r.rejected }),
    { count: 0, total: 0, pending: 0, approved: 0, paid: 0, rejected: 0 },
  )
  const th = 'px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500'
  const td = 'px-4 py-2 text-right'
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="border-b border-slate-100 px-4 py-3 font-semibold text-slate-900 dark:border-slate-800 dark:text-white">{title}</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <tr>
              <th className={`${th} text-left`}>{firstHeader}</th>
              <th className={th}>Requests</th>
              <th className={th}>Claimed</th>
              <th className={th}>Pending</th>
              <th className={th}>Approved</th>
              <th className={th}>Paid</th>
              <th className={th}>Rejected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="px-4 py-2 font-medium text-slate-800 dark:text-slate-100">{r.label}</td>
                <td className={td}>{r.count}</td>
                <td className={`${td} font-semibold`}>{money(r.total)}</td>
                <td className={td}>{money(r.pending)}</td>
                <td className={td}>{money(r.approved)}</td>
                <td className={`${td} text-emerald-700`}>{money(r.paid)}</td>
                <td className={`${td} text-red-600`}>{money(r.rejected)}</td>
              </tr>
            ))}
          </tbody>
          {rows.length > 1 && (
            <tfoot className="bg-slate-50 font-semibold dark:bg-slate-800/50">
              <tr>
                <td className="px-4 py-2">Total</td>
                <td className={td}>{total.count}</td>
                <td className={td}>{money(total.total)}</td>
                <td className={td}>{money(total.pending)}</td>
                <td className={td}>{money(total.approved)}</td>
                <td className={td}>{money(total.paid)}</td>
                <td className={td}>{money(total.rejected)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}
