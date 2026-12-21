import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import CustomerFormModal from '../components/CustomerFormModal'
import ReceiptModal from '../components/ReceiptModal'
import AgreementPrintModal from '../components/AgreementPrintModal'
import AgreementItemsEditor from '../components/AgreementItemsEditor'
import ConfirmDialog from '../components/ConfirmDialog'
import MaskedAmount from '../components/MaskedAmount'
import { useAuth } from '../context/AuthContext'
import { getCustomer, updateCustomer, deleteCustomer, customerYear, type Customer, type AgreementItem } from '../lib/customers'
import {
  listDocumentsByCustomer,
  createDocument,
  updateDocument,
  deleteDocument,
  type DocumentCategory,
  type CustomerDocument,
} from '../lib/documents'
import {
  listPaymentsByCustomer,
  createPayment,
  updatePayment,
  deletePayment,
  totalPaidForCustomer,
  type PaymentMode,
  type Payment,
} from '../lib/payments'
import { listVisitsByCustomer, createVisit, updateVisit, deleteVisit, type VisitType, type Visit } from '../lib/visits'
import { listArtists, type Artist } from '../lib/artists'
import StarRating from '../components/StarRating'
import SiteLocationCard from '../components/SiteLocationCard'
import { useAsyncData } from '../lib/useAsyncData'

const docCategories: DocumentCategory[] = [
  '3D Layout',
  '2D Layout',
  'Permission / Approval Paperwork',
  'Progress Report',
  'Payment Receipt',
  'Agreement / Bond',
  'Other',
]
const paymentModes: PaymentMode[] = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card']
const visitTypes: VisitType[] = ['Site Visit', 'Client Meeting', 'Inspection']

type Tab = 'overview' | 'agreement' | 'documents' | 'payments' | 'visits'

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('overview')
  const [showEdit, setShowEdit] = useState(false)
  const [showDeleteCustomer, setShowDeleteCustomer] = useState(false)
  const [receiptFor, setReceiptFor] = useState<Payment | null>(null)
  const [printingAgreement, setPrintingAgreement] = useState(false)

  const {
    data: customer,
    loading: customerLoading,
    reload: reloadCustomer,
  } = useAsyncData<Customer | null>(() => (id ? getCustomer(id) : Promise.resolve(null)), [id], null)
  // null means the backend masked it — see Customer.contractValue's doc
  // comment — never a real customer worth ₹0. Skip even asking for payments
  // in that case; the backend would just 403 it anyway.
  const canSeeMoney = customer?.contractValue !== null
  const {
    data: documents,
    loading: documentsLoading,
    reload: reloadDocuments,
  } = useAsyncData<CustomerDocument[]>(() => (id ? listDocumentsByCustomer(id) : Promise.resolve([])), [id], [])
  const {
    data: payments,
    loading: paymentsLoading,
    reload: reloadPayments,
  } = useAsyncData<Payment[]>(() => (id && canSeeMoney ? listPaymentsByCustomer(id) : Promise.resolve([])), [id, canSeeMoney], [])
  const {
    data: visits,
    loading: visitsLoading,
    reload: reloadVisits,
  } = useAsyncData<Visit[]>(() => (id ? listVisitsByCustomer(id) : Promise.resolve([])), [id], [])

  const isAdminRole = user?.role === 'admin' || user?.role === 'super_admin'
  const { data: suggestedArtists } = useAsyncData<Artist[]>(
    () => (isAdminRole && customer?.area ? listArtists(customer.area) : Promise.resolve([])),
    [isAdminRole, customer?.area],
    [],
  )

  const loading = customerLoading || documentsLoading || paymentsLoading || visitsLoading
  const totalPaid = totalPaidForCustomer(payments)

  function reloadAll() {
    reloadCustomer()
    reloadDocuments()
    reloadPayments()
    reloadVisits()
  }

  const canEdit = user?.role === 'admin'

  if (loading) {
    return (
      <DashboardShell title="Admin">
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      </DashboardShell>
    )
  }

  if (!customer) {
    return (
      <DashboardShell title="Admin">
        <p className="mt-6 text-sm text-slate-500">Customer not found.</p>
      </DashboardShell>
    )
  }

  async function handleEditSave(data: Omit<Customer, 'id' | 'firmId' | 'createdAt'>) {
    if (!customer) return
    await updateCustomer(customer.id, data)
    setShowEdit(false)
    reloadCustomer()
  }

  async function handleDeleteCustomer() {
    if (!customer) return
    await deleteCustomer(customer.id)
    navigate('/customers', { replace: true })
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mt-4 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        ← Back to customers
      </button>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{customer.name}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {customer.phone} · {customer.area} · {customerYear(customer)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {customer.customerTypes.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
            <Badge color="indigo">{customer.status}</Badge>
          </div>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowEdit(true)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Edit customer
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteCustomer(true)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-1 border-b border-slate-200 dark:border-slate-800">
        {(
          customer.materialSupply === 'With Material'
            ? (['overview', 'agreement', 'documents', 'payments', 'visits'] as Tab[])
            : (['overview', 'documents', 'payments', 'visits'] as Tab[])
        )
          .filter((t) => t !== 'payments' || canSeeMoney)
          .map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium capitalize ${
              tab === t
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-4 grid grid-cols-2 gap-4">
          <InfoRow label="Plot address" value={customer.plotAddress} />
          <InfoRow label="Plot size" value={customer.plotSize} />
          <InfoRow label="Work basis" value={customer.workBasis.join(', ') || '—'} />
          {customer.contractValue !== null ? (
            <>
              <InfoRow label="Contract value" value={`₹${customer.contractValue.toLocaleString('en-IN')}`} />
              <InfoRow label="Amount paid" value={`₹${totalPaid.toLocaleString('en-IN')}`} />
              <InfoRow label="Outstanding" value={`₹${Math.max(customer.contractValue - totalPaid, 0).toLocaleString('en-IN')}`} />
            </>
          ) : (
            <>
              <InfoRow label="Contract value" masked />
              <InfoRow label="Amount paid" masked />
              <InfoRow label="Outstanding" masked />
            </>
          )}
          <InfoRow label="Start date" value={customer.startDate} />
          <InfoRow label="Expected completion" value={customer.expectedCompletionDate} />
          <InfoRow label="Notes" value={customer.notes} full />
          <div className="col-span-2">
            <SiteLocationCard customer={customer} onSaved={reloadCustomer} />
          </div>
        </div>
      )}

      {tab === 'overview' && isAdminRole && suggestedArtists.length > 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Suggested artists for {customer.area}</h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Artists who cover this area, best-rated first — see the full directory under Artists.
          </p>
          <div className="mt-3 space-y-2">
            {suggestedArtists.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{a.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {a.phone}
                    {a.expertise ? ` · ${a.expertise}` : ''}
                  </p>
                </div>
                {a.avgRating != null ? (
                  <StarRating value={a.avgRating} showNumber />
                ) : (
                  <span className="text-xs text-slate-400">No ratings yet</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'agreement' && (
        <AgreementTab
          customer={customer}
          canEdit={canEdit}
          canPrint={canSeeMoney}
          onChange={reloadAll}
          onPrint={() => setPrintingAgreement(true)}
        />
      )}

      {tab === 'documents' && (
        <DocumentsTab
          customerId={customer.id}
          firmId={customer.firmId}
          documents={documents}
          canEdit={canEdit}
          onChange={reloadAll}
        />
      )}

      {tab === 'payments' && (
        <PaymentsTab
          customerId={customer.id}
          firmId={customer.firmId}
          payments={payments}
          canEdit={canEdit}
          onChange={reloadAll}
          onViewReceipt={setReceiptFor}
        />
      )}

      {tab === 'visits' && (
        <VisitsTab
          customerId={customer.id}
          firmId={customer.firmId}
          visits={visits}
          canEdit={canEdit}
          onChange={reloadAll}
        />
      )}

      {showEdit && <CustomerFormModal initial={customer} onClose={() => setShowEdit(false)} onSave={handleEditSave} />}
      {receiptFor && <ReceiptModal payment={receiptFor} customer={customer} onClose={() => setReceiptFor(null)} />}
      {printingAgreement && <AgreementPrintModal customer={customer} onClose={() => setPrintingAgreement(false)} />}
      {showDeleteCustomer && (
        <ConfirmDialog
          title="Delete this customer?"
          message={`This permanently deletes ${customer.name} and all of their documents, payments and visits.`}
          onConfirm={handleDeleteCustomer}
          onCancel={() => setShowDeleteCustomer(false)}
        />
      )}
    </DashboardShell>
  )
}

function InfoRow({ label, value, full, masked }: { label: string; value?: string; full?: boolean; masked?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">
        {masked ? <MaskedAmount /> : value || '—'}
      </p>
    </div>
  )
}

function AgreementTab({
  customer,
  canEdit,
  canPrint,
  onChange,
  onPrint,
}: {
  customer: Customer
  canEdit: boolean
  canPrint: boolean
  onChange: () => void
  onPrint: () => void
}) {
  const [items, setItems] = useState<AgreementItem[]>(customer.agreementItems)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateCustomer(customer.id, { agreementItems: items.filter((i) => i.name.trim()) })
      onChange()
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Every construction, interior or furniture item this agreement covers, with its agreed value/spec. Upload
          the signed agreement/bond itself under the Documents tab.
        </p>
        {canPrint && (
          <button
            type="button"
            onClick={onPrint}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Print agreement
          </button>
        )}
      </div>

      {canEdit ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <AgreementItemsEditor items={items} onChange={setItems} />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <span className="text-sm text-emerald-600">Saved.</span>}
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {items.map((item, i) => (
            <div key={item.id ?? i} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
                <p className="text-xs text-slate-400">{item.section}</p>
              </div>
              <span className="text-slate-500 dark:text-slate-400">{item.value || '—'}</span>
            </div>
          ))}
          {items.length === 0 && <p className="p-4 text-sm text-slate-400">No scope-of-work items recorded yet.</p>}
        </div>
      )}
    </div>
  )
}

function DocumentsTab({
  customerId,
  firmId,
  documents,
  canEdit,
  onChange,
}: {
  customerId: string
  firmId: string
  documents: CustomerDocument[]
  canEdit: boolean
  onChange: () => void
}) {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DocumentCategory>('3D Layout')
  const [file, setFile] = useState<File | undefined>()
  const [titleError, setTitleError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editCategory, setEditCategory] = useState<DocumentCategory>('3D Layout')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0])
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('Please enter a title before uploading.')
      return
    }
    setTitleError('')
    await createDocument({ firmId, customerId, category, title, file, uploadedBy: user?.name ?? 'Unknown' })
    setTitle('')
    setFile(undefined)
    onChange()
  }

  function startEdit(d: CustomerDocument) {
    setEditingId(d.id)
    setEditTitle(d.title)
    setEditCategory(d.category)
  }

  async function saveEdit(id: string) {
    await updateDocument(id, { title: editTitle, category: editCategory })
    setEditingId(null)
    onChange()
  }

  return (
    <div className="mt-4">
      {canEdit && (
        <form onSubmit={handleAdd} className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white shadow-sm p-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Title</span>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (titleError) setTitleError('')
              }}
              className={`input ${titleError ? 'border-red-400 focus:border-red-400' : ''}`}
              placeholder="e.g. Ground floor 3D render"
            />
            {titleError && <p className="mt-1 text-xs text-red-600">{titleError}</p>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)} className="input w-auto">
              {docCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">File (optional)</span>
            <input type="file" onChange={handleFile} className="text-xs" />
          </label>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Upload
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {documents.map((d) => (
          <div key={d.id} className="rounded-xl border border-slate-200 bg-white shadow-sm p-3 dark:border-slate-800 dark:bg-slate-900">
            {d.fileUrl ? (
              <img src={d.fileUrl} alt={d.title} className="mb-2 h-28 w-full rounded-lg object-cover" />
            ) : (
              <div className="mb-2 flex h-28 w-full items-center justify-center rounded-lg bg-slate-100 text-slate-300 dark:bg-slate-800">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                </svg>
              </div>
            )}

            {editingId === d.id ? (
              <div className="space-y-2">
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="input text-sm" />
                <select value={editCategory} onChange={(e) => setEditCategory(e.target.value as DocumentCategory)} className="input text-sm">
                  {docCategories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(d.id)} className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-700">
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{d.title}</p>
                <Badge>{d.category}</Badge>
                {canEdit && (
                  <div className="mt-2 flex gap-3 text-xs">
                    <button onClick={() => startEdit(d)} className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                      Edit
                    </button>
                    <button onClick={() => setDeletingId(d.id)} className="font-medium text-red-500 hover:underline">
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        {documents.length === 0 && <p className="col-span-full text-sm text-slate-400">No documents yet.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this document?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteDocument(deletingId)
            setDeletingId(null)
            onChange()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  )
}

function PaymentsTab({
  customerId,
  firmId,
  payments,
  canEdit,
  onChange,
  onViewReceipt,
}: {
  customerId: string
  firmId: string
  payments: Payment[]
  canEdit: boolean
  onChange: () => void
  onViewReceipt: (p: Payment) => void
}) {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [mode, setMode] = useState<PaymentMode>('UPI')
  const [milestone, setMilestone] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editAmount, setEditAmount] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editMode, setEditMode] = useState<PaymentMode>('UPI')
  const [editMilestone, setEditMilestone] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (!amount || Number(amount) <= 0) {
      setError('Enter an amount greater than 0.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await createPayment({ firmId, customerId, amount: Number(amount), date, mode, milestone: milestone || undefined })
      setAmount('')
      setMilestone('')
      onChange()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the payment.')
    } finally {
      setSaving(false)
    }
  }

  function startEdit(p: Payment) {
    setEditingId(p.id)
    setEditAmount(String(p.amount))
    setEditDate(p.date)
    setEditMode(p.mode)
    setEditMilestone(p.milestone ?? '')
  }

  async function saveEdit(id: string) {
    await updatePayment(id, { amount: Number(editAmount), date: editDate, mode: editMode, milestone: editMilestone || undefined })
    setEditingId(null)
    onChange()
  }

  return (
    <div className="mt-4">
      {canEdit && (
        <form onSubmit={handleAdd} className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white shadow-sm p-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Amount (₹)</span>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="input w-32" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input w-auto" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Mode</span>
            <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className="input w-auto">
              {paymentModes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Milestone</span>
            <input value={milestone} onChange={(e) => setMilestone(e.target.value)} className="input" placeholder="e.g. Advance" />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Record payment'}
          </button>
          {error && <span className="basis-full text-sm text-red-600">{error}</span>}
        </form>
      )}

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {payments.map((p) =>
          editingId === p.id ? (
            <div key={p.id} className="flex flex-wrap items-end gap-3 p-3">
              <input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} className="input w-28 text-sm" />
              <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="input w-auto text-sm" />
              <select value={editMode} onChange={(e) => setEditMode(e.target.value as PaymentMode)} className="input w-auto text-sm">
                {paymentModes.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <input value={editMilestone} onChange={(e) => setEditMilestone(e.target.value)} className="input text-sm" placeholder="Milestone" />
              <button onClick={() => saveEdit(p.id)} className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
                Save
              </button>
              <button onClick={() => setEditingId(null)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                Cancel
              </button>
            </div>
          ) : (
            <div key={p.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-100">
                  ₹{p.amount.toLocaleString('en-IN')} · {p.mode}
                </p>
                <p className="text-xs text-slate-400">
                  {p.date} {p.milestone ? `· ${p.milestone}` : ''} · {p.receiptNo}
                </p>
                {p.remarks && <p className="mt-0.5 text-xs text-slate-400">{p.remarks}</p>}
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onViewReceipt(p)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                  Receipt
                </button>
                {canEdit && (
                  <>
                    <button onClick={() => startEdit(p)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                      Edit
                    </button>
                    <button onClick={() => setDeletingId(p.id)} className="text-xs font-medium text-red-500 hover:underline">
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ),
        )}
        {payments.length === 0 && <p className="p-4 text-sm text-slate-400">No payments recorded yet.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this payment?"
          message="This removes the payment and its receipt record. This cannot be undone."
          onConfirm={async () => {
            await deletePayment(deletingId)
            setDeletingId(null)
            onChange()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  )
}

function VisitsTab({
  customerId,
  firmId,
  visits,
  canEdit,
  onChange,
}: {
  customerId: string
  firmId: string
  visits: Visit[]
  canEdit: boolean
  onChange: () => void
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [type, setType] = useState<VisitType>('Site Visit')
  const [notes, setNotes] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editType, setEditType] = useState<VisitType>('Site Visit')
  const [editNotes, setEditNotes] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    await createVisit({ firmId, customerId, date, type, status: 'Scheduled', notes: notes || undefined })
    setNotes('')
    onChange()
  }

  async function markComplete(id: string) {
    await updateVisit(id, { status: 'Completed' })
    onChange()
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
    onChange()
  }

  return (
    <div className="mt-4">
      <form onSubmit={handleAdd} className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white shadow-sm p-4 dark:border-slate-800 dark:bg-slate-900">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input w-auto" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value as VisitType)} className="input w-auto">
            {visitTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block flex-1">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Notes</span>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input" />
        </label>
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Schedule
        </button>
      </form>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {visits.map((v) =>
          editingId === v.id ? (
            <div key={v.id} className="flex flex-wrap items-end gap-3 p-3">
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
          ) : (
            <div key={v.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-100">
                  {v.date} · {v.type}
                </p>
                {v.notes && <p className="text-xs text-slate-400">{v.notes}</p>}
              </div>
              <div className="flex items-center gap-3">
                <Badge color={v.status === 'Completed' ? 'green' : v.status === 'Cancelled' ? 'red' : 'indigo'}>
                  {v.status}
                </Badge>
                {v.status === 'Scheduled' && (
                  <button onClick={() => markComplete(v.id)} className="text-xs font-medium text-emerald-600 hover:underline">
                    Complete
                  </button>
                )}
                {canEdit && (
                  <>
                    <button onClick={() => startEdit(v)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                      Edit
                    </button>
                    <button onClick={() => setDeletingId(v.id)} className="text-xs font-medium text-red-500 hover:underline">
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ),
        )}
        {visits.length === 0 && <p className="p-4 text-sm text-slate-400">No visits scheduled yet.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this visit?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteVisit(deletingId)
            setDeletingId(null)
            onChange()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  )
}
