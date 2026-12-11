import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import FirmLogo from '../components/FirmLogo'
import { useFirm } from '../context/FirmContext'
import { listAllCustomers, type Customer } from '../lib/customers'
import { listAllPayments, type Payment } from '../lib/payments'
import { useAsyncData } from '../lib/useAsyncData'

export default function PlatformReports() {
  const { firms } = useFirm()
  const { data: customers, loading: customersLoading } = useAsyncData<Customer[]>(() => listAllCustomers(), [], [])
  const { data: payments, loading: paymentsLoading } = useAsyncData<Payment[]>(() => listAllPayments(), [], [])
  const loading = customersLoading || paymentsLoading

  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0)

  return (
    <DashboardShell title="Super Admin">
      {loading && <p className="mt-6 text-sm text-slate-400">Loading…</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Firms on platform" value={firms.length} />
        <StatCard label="Total customers" value={customers.length} />
        <StatCard label="Platform-wide revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard label="Total payments recorded" value={payments.length} />
      </div>

      <h2 className="mt-8 text-lg font-semibold text-slate-900 dark:text-white">Per-firm breakdown</h2>
      <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {firms.map((firm) => {
          const firmCustomers = customers.filter((c) => c.firmId === firm.id)
          const firmRevenue = payments.filter((p) => p.firmId === firm.id).reduce((s, p) => s + p.amount, 0)
          return (
            <div key={firm.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <FirmLogo name={firm.name} logoUrl={firm.logoUrl} color={firm.primaryColor} size={36} />
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{firm.name}</p>
              </div>
              <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400">
                <span>{firmCustomers.length} customers</span>
                <span>₹{firmRevenue.toLocaleString('en-IN')} revenue</span>
              </div>
            </div>
          )
        })}
        {firms.length === 0 && <p className="p-4 text-sm text-slate-400">No firms yet.</p>}
      </div>
    </DashboardShell>
  )
}
