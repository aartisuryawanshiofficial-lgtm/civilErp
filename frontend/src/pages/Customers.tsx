import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import CustomerFormModal from '../components/CustomerFormModal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import {
  listCustomers,
  createCustomer,
  deleteCustomer,
  customerYear,
  type Customer,
  type CustomerStatus,
} from '../lib/customers'
import { useAsyncData } from '../lib/useAsyncData'

const statusColor: Record<CustomerStatus, 'green' | 'indigo' | 'amber' | 'slate'> = {
  Ongoing: 'indigo',
  Completed: 'green',
  'On Hold': 'amber',
  Lead: 'slate',
}

export default function Customers() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const navigate = useNavigate()
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [yearFilter, setYearFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | 'All'>('All')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const canEdit = user?.role === 'admin' || (user?.role === 'staff' && user.permissions?.editCustomers)

  const {
    data: customers,
    loading,
    reload,
  } = useAsyncData<Customer[]>(() => (firm ? listCustomers(firm.id) : Promise.resolve([])), [firm], [])

  const years = useMemo(
    () => Array.from(new Set(customers.map((c) => customerYear(c)))).sort((a, b) => b - a),
    [customers],
  )

  const filtered = customers.filter((c) => {
    if (yearFilter !== 'All' && customerYear(c) !== Number(yearFilter)) return false
    if (statusFilter !== 'All' && c.status !== statusFilter) return false
    if (search && !`${c.name} ${c.phone} ${c.area}`.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  async function handleCreate(data: Omit<Customer, 'id' | 'firmId' | 'createdAt'>) {
    if (!firm) return
    await createCustomer({ ...data, firmId: firm.id })
    setShowForm(false)
    reload()
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Customers <span className="text-sm font-normal text-slate-400">({filtered.length})</span>
        </h2>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + Add Customer
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          placeholder="Search name, phone, area..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input max-w-xs"
        />
        <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="input w-auto">
          <option value="All">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CustomerStatus | 'All')}
          className="input w-auto"
        >
          <option value="All">All statuses</option>
          {(['Lead', 'Ongoing', 'Completed', 'On Hold'] as CustomerStatus[]).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Contract Value</th>
              <th className="px-4 py-3">Year</th>
              {canEdit && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/customers/${c.id}`)}
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.phone}</p>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.area}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {c.customerTypes.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge color={statusColor[c.status]}>{c.status}</Badge>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  ₹{c.contractValue.toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{customerYear(c)}</td>
                {canEdit && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeletingId(c.id)
                      }}
                      className="text-xs font-medium text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                  No customers match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && <CustomerFormModal onClose={() => setShowForm(false)} onSave={handleCreate} />}
      {deletingId && (
        <ConfirmDialog
          title="Delete this customer?"
          message="This permanently deletes the customer and all of their documents, payments and visits."
          onConfirm={async () => {
            await deleteCustomer(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
