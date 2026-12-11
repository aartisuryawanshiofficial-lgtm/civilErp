import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import { useFirm } from '../context/FirmContext'
import { listCustomers, customerYear, type Customer } from '../lib/customers'
import { listPayments, type Payment } from '../lib/payments'
import { useAsyncData } from '../lib/useAsyncData'

function BarRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100)
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function Reports() {
  const { firm } = useFirm()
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
  const loading = customersLoading || paymentsLoading

  const years = Array.from(new Set(customers.map((c) => customerYear(c)))).sort((a, b) => b - a)

  const yearlyNewCustomers = years.map((y) => ({
    year: y,
    count: customers.filter((c) => customerYear(c) === y).length,
  }))

  const yearlyRevenue = years.map((y) => ({
    year: y,
    amount: payments.filter((p) => new Date(p.date).getFullYear() === y).reduce((s, p) => s + p.amount, 0),
  }))

  const byArea = Object.entries(
    customers.reduce<Record<string, number>>((acc, c) => {
      acc[c.area] = (acc[c.area] ?? 0) + 1
      return acc
    }, {}),
  ).sort((a, b) => b[1] - a[1])

  const byStatus = Object.entries(
    customers.reduce<Record<string, number>>((acc, c) => {
      acc[c.status] = (acc[c.status] ?? 0) + 1
      return acc
    }, {}),
  )

  const byWorkBasis = Object.entries(
    customers.reduce<Record<string, number>>((acc, c) => {
      c.workBasis.forEach((w) => {
        acc[w] = (acc[w] ?? 0) + 1
      })
      return acc
    }, {}),
  )

  const maxArea = Math.max(1, ...byArea.map(([, v]) => v))
  const maxStatus = Math.max(1, ...byStatus.map(([, v]) => v))
  const maxWorkBasis = Math.max(1, ...byWorkBasis.map(([, v]) => v))
  const maxRevenue = Math.max(1, ...yearlyRevenue.map((r) => r.amount))

  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0)

  return (
    <DashboardShell title="Admin">
      {loading && <p className="mt-6 text-sm text-slate-400">Loading…</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total customers" value={customers.length} />
        <StatCard label="Total revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard label="Ongoing projects" value={customers.filter((c) => c.status === 'Ongoing').length} />
        <StatCard label="Years active" value={years.length} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Yearly report — new customers</h3>
          <div className="space-y-3">
            {yearlyNewCustomers.map((r) => (
              <BarRow key={r.year} label={String(r.year)} value={r.count} max={Math.max(1, ...yearlyNewCustomers.map((x) => x.count))} />
            ))}
            {yearlyNewCustomers.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Yearly report — revenue</h3>
          <div className="space-y-3">
            {yearlyRevenue.map((r) => (
              <BarRow key={r.year} label={String(r.year)} value={r.amount} max={maxRevenue} />
            ))}
            {yearlyRevenue.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Area-wise customers</h3>
          <div className="space-y-3">
            {byArea.map(([area, count]) => (
              <BarRow key={area} label={area} value={count} max={maxArea} />
            ))}
            {byArea.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Status breakdown</h3>
          <div className="space-y-3">
            {byStatus.map(([status, count]) => (
              <BarRow key={status} label={status} value={count} max={maxStatus} />
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Work-basis breakdown</h3>
          <div className="space-y-3">
            {byWorkBasis.map(([wb, count]) => (
              <BarRow key={wb} label={wb} value={count} max={maxWorkBasis} />
            ))}
            {byWorkBasis.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </section>
      </div>
    </DashboardShell>
  )
}
