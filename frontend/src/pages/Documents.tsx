import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { listDocuments, deleteDocument, type DocumentCategory, type CustomerDocument } from '../lib/documents'
import { listCustomers, type Customer } from '../lib/customers'
import { useAsyncData } from '../lib/useAsyncData'
import { useOptionList } from '../lib/dropdownOptions'

const categories: (DocumentCategory | 'All')[] = [
  'All',
  '3D Layout',
  '2D Layout',
  'Permission / Approval Paperwork',
  'Progress Report',
  'Payment Receipt',
  'Other',
]

export default function Documents() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const navigate = useNavigate()
  const [category, setCategory] = useState<DocumentCategory | 'All'>('All')
  // The firm's custom document categories are filterable too.
  const categoryOptions = useOptionList('documentCategory', categories)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const canEdit = user?.role === 'admin'

  const { data: customers } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const customerName = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers])

  const {
    data: documents,
    loading,
    reload,
  } = useAsyncData<CustomerDocument[]>(() => (firm ? listDocuments(firm.id) : Promise.resolve([])), [firm], [])
  const filtered = category === 'All' ? documents : documents.filter((d) => d.category === category)

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Documents <span className="text-sm font-normal text-slate-400">({filtered.length})</span>
        </h2>
        <select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory | 'All')} className="input w-auto">
          {categoryOptions.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        All 3D/2D layouts, permission paperwork, progress reports and receipts across every customer. Upload new
        documents from a customer's own Documents tab.
      </p>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((d) => (
          <div
            key={d.id}
            onClick={() => navigate(`/customers/${d.customerId}`)}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white shadow-sm p-3 text-left hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
          >
            {d.fileUrl ? (
              <img src={d.fileUrl} alt={d.title} className="mb-2 h-24 w-full rounded-lg object-cover" />
            ) : (
              <div className="mb-2 flex h-24 w-full items-center justify-center rounded-lg bg-slate-100 text-slate-300 dark:bg-slate-800">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                </svg>
              </div>
            )}
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{d.title}</p>
            <p className="truncate text-xs text-slate-400">{customerName.get(d.customerId) ?? 'Unknown customer'}</p>
            <Badge>{d.category}</Badge>
            {canEdit && (
              <div className="mt-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setDeletingId(d.id)
                  }}
                  className="text-xs font-medium text-red-500 hover:underline"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <p className="col-span-full text-sm text-slate-400">No documents yet.</p>}
      </div>

      {deletingId && (
        <ConfirmDialog
          title="Delete this document?"
          message="This cannot be undone."
          onConfirm={async () => {
            await deleteDocument(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
