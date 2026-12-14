import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import FirmLogo from '../components/FirmLogo'
import StatCard from '../components/StatCard'
import { useFirm } from '../context/FirmContext'
import { listCustomers, type Customer } from '../lib/customers'
import { listPayments, type Payment } from '../lib/payments'
import { getOfficeExpenseSummary, type OfficeExpenseSummary } from '../lib/officeExpenses'
import { useAsyncData } from '../lib/useAsyncData'

export default function AdminDashboard() {
  const { firm } = useFirm()
  // null features means unrestricted — see requireFeature.ts's matching
  // backend semantics and DashboardShell's own nav filter.
  const hasOfficeExpenses = !firm?.features || firm.features.includes('officeExpenses')
  const { data: customers, loading: customersLoading } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const { data: payments, loading: paymentsLoading } = useAsyncData<Payment[]>(
    () => (firm ? listPayments(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const { data: officeExpenseSummary } = useAsyncData<OfficeExpenseSummary | null>(
    () => (hasOfficeExpenses ? getOfficeExpenseSummary() : Promise.resolve(null)),
    [hasOfficeExpenses],
    null,
  )
  const loading = customersLoading || paymentsLoading
  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0)

  return (
    <DashboardShell title="Admin">
      {loading && <p className="mt-6 text-sm text-slate-400">Loading…</p>}
      {firm && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <FirmLogo name={firm.name} logoUrl={firm.logoUrl} color={firm.primaryColor} size={44} />
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-white">{firm.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {firm.email || firm.phone || 'No contact details set yet'}
              </p>
            </div>
          </div>
          <Link
            to="/admin/settings"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Edit firm profile
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Customers" value={customers.length} />
        <StatCard label="Ongoing" value={customers.filter((c) => c.status === 'Ongoing').length} />
        <StatCard label="Revenue received" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard label="Leads" value={customers.filter((c) => c.status === 'Lead').length} />
        {hasOfficeExpenses && (
          <StatCard
            label="Office expenses (this month)"
            value={`₹${Math.round(officeExpenseSummary?.month ?? 0).toLocaleString('en-IN')}`}
          />
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/customers" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          + Add Customer
        </Link>
        <Link to="/admin/prompt-library" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Generate design with AI
        </Link>
        <Link to="/admin/reports" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          View Reports
        </Link>
      </div>
    </DashboardShell>
  )
}
