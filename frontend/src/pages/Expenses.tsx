import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import ConfirmDialog from '../components/ConfirmDialog'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'
import { listAllCustomers, type Customer } from '../lib/customers'
import {
  createExpense,
  deleteExpense,
  getExpenseSummary,
  listExpenseCategories,
  listExpenses,
  updateExpense,
  type Expense,
  type ExpensePeriod,
  type ExpenseSummary,
} from '../lib/expenses'
import { suggestedExpenseCategories } from '../data/expenseCategories'
import { useAsyncData } from '../lib/useAsyncData'

const PERIODS: { key: ExpensePeriod; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'half-year', label: '6 Month' },
  { key: 'year', label: 'Year' },
]

// Validated categorical palette (light mode) from the dataviz skill — fixed
// hue order, never cycled/regenerated. This app is light-theme only.
const CHART_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6']
const OTHER_COLOR = '#898781'
const MAX_SLICES = CHART_COLORS.length

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function shiftAnchor(date: string, period: ExpensePeriod, dir: 1 | -1): string {
  const [y, m, d] = date.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  switch (period) {
    case 'week':
      dt.setDate(dt.getDate() + 7 * dir)
      break
    case 'month':
      dt.setMonth(dt.getMonth() + dir)
      break
    case 'quarter':
      dt.setMonth(dt.getMonth() + 3 * dir)
      break
    case 'half-year':
      dt.setMonth(dt.getMonth() + 6 * dir)
      break
    case 'year':
      dt.setFullYear(dt.getFullYear() + dir)
      break
  }
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

function formatMoney(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

function formatDateRange(start: string, end: string): string {
  const fmt = (s: string) => {
    const [y, m, d] = s.split('-').map(Number)
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  return `${fmt(start)} – ${fmt(end)}`
}

// A customer this expense is being added for/against — set directly from a
// row in the customer list, never from a dropdown inside the form, so
// there's no way to fat-finger the wrong customer while adding an expense.
interface TargetCustomer {
  id: string
  name: string
}

export default function Expenses() {
  const { user } = useAuth()
  const [period, setPeriod] = useState<ExpensePeriod>('month')
  const [anchor, setAnchor] = useState(todayStr())
  const [customerId, setCustomerId] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [addingFor, setAddingFor] = useState<TargetCustomer | null>(null)
  const [editing, setEditing] = useState<Expense | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: customers } = useAsyncData<Customer[]>(() => listAllCustomers(), [], [])
  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers])
  // Site Expenses only applies to a "With Material" project — see
  // filteredCustomers below and the backend's matching guard on create.
  const withMaterialCustomers = useMemo(
    () => customers.filter((c) => c.materialSupply === 'With Material').sort((a, b) => a.name.localeCompare(b.name)),
    [customers],
  )
  const { data: knownCategories } = useAsyncData<string[]>(() => listExpenseCategories(), [], [])
  // Suggestions grow with real usage — anything anyone at this firm has
  // already typed shows up here too, not just the static starter list.
  const categoryOptions = useMemo(
    () => [...new Set([...suggestedExpenseCategories, ...knownCategories])].sort((a, b) => a.localeCompare(b)),
    [knownCategories],
  )

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase()
    if (!q) return withMaterialCustomers
    return withMaterialCustomers.filter((c) => c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q))
  }, [withMaterialCustomers, customerSearch])

  const {
    data: summary,
    loading: summaryLoading,
    reload: reloadSummary,
  } = useAsyncData<ExpenseSummary | null>(
    () => getExpenseSummary({ period, date: anchor, customerId: customerId || undefined }),
    [period, anchor, customerId],
    null,
  )

  const {
    data: allExpenses,
    loading: expensesLoading,
    reload: reloadExpenses,
  } = useAsyncData<Expense[]>(() => listExpenses(customerId ? { customerId } : undefined), [customerId], [])

  const periodExpenses = useMemo(() => {
    if (!summary) return []
    return allExpenses
      .filter((e) => e.date >= summary.period.start && e.date <= summary.period.end)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [allExpenses, summary])

  function reload() {
    reloadSummary()
    reloadExpenses()
  }

  async function handleDelete(id: string) {
    await deleteExpense(id)
    setDeletingId(null)
    reload()
  }

  const slices = useMemo(() => buildSlices(summary?.period.byCategory ?? []), [summary])
  const totalProfit = summary ? summary.customers.reduce((s, c) => s + c.profit, 0) : 0
  const totalContractValue = summary ? summary.customers.reduce((s, c) => s + c.contractValue, 0) : 0
  const totalAllTimeExpenses = summary ? summary.customers.reduce((s, c) => s + c.totalExpenses, 0) : 0

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <h2 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">Site Expenses</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Material, labour and site costs against each customer's project — separate from Payments, which tracks
        money received from them.
      </p>

      {/* Step 1: pick the customer — the only way into "Add Expense" is from
          their own row below, so there's never a chance of adding it against
          the wrong one. */}
      <section className="mt-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
          <h3 className="font-semibold text-slate-900 dark:text-white">Customers</h3>
          <input
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search by name or area…"
            className="input w-full sm:w-56"
          />
        </div>
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredCustomers.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {c.name} <span className="font-normal text-slate-400">· {c.area}</span>
                </p>
                <p className="text-xs text-slate-400">
                  {/* This page is admin-only, so contractValue is never actually masked (null) here */}
                  {c.materialSupply ?? 'Material supply not set'} · Contract {formatMoney(c.contractValue ?? 0)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddingFor({ id: c.id, name: c.name })}
                className="rounded-md border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-900 dark:text-indigo-400 dark:hover:bg-indigo-950"
              >
                + Add Expense
              </button>
            </div>
          ))}
          {filteredCustomers.length === 0 && <p className="p-4 text-sm text-slate-400">No customers match.</p>}
        </div>
      </section>

      {/* Step 2: filters for the report below */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                period === p.key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAnchor(shiftAnchor(anchor, period, -1))}
            className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Previous period"
          >
            <ChevronIcon direction="left" />
          </button>
          <span className="min-w-[160px] text-center text-xs font-medium text-slate-500">
            {summary ? formatDateRange(summary.period.start, summary.period.end) : '—'}
          </span>
          <button
            type="button"
            onClick={() => setAnchor(shiftAnchor(anchor, period, 1))}
            className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Next period"
          >
            <ChevronIcon direction="right" />
          </button>
          {anchor !== todayStr() && (
            <button type="button" onClick={() => setAnchor(todayStr())} className="ml-1 text-xs font-medium text-indigo-600 hover:underline">
              Today
            </button>
          )}
        </div>

        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input ml-auto w-auto">
          <option value="">Report: all customers</option>
          {withMaterialCustomers.map((c) => (
            <option key={c.id} value={c.id}>
              Report: {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Summary stats */}
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label={`Expenses this ${period === 'half-year' ? 'half-year' : period}`} value={formatMoney(summary?.period.total ?? 0)} />
        <StatCard label="Contract value (all-time)" value={formatMoney(totalContractValue)} hint={customerId ? undefined : 'Sum across filtered customers'} />
        <StatCard label="Total expenses (all-time)" value={formatMoney(totalAllTimeExpenses)} />
        <StatCard
          label="Profit / Loss (all-time)"
          value={<span className={totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>{formatMoney(totalProfit)}</span>}
          hint={totalProfit >= 0 ? 'Profit' : 'Loss'}
        />
      </div>

      {/* Pie chart + legend */}
      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold text-slate-900 dark:text-white">Expense breakdown by category</h3>
          <p className="mt-0.5 text-xs text-slate-400">This {period === 'half-year' ? '6-month period' : period}</p>
          {summaryLoading ? (
            <p className="mt-6 text-sm text-slate-400">Loading…</p>
          ) : slices.length === 0 ? (
            <p className="mt-6 text-sm text-slate-400">No expenses recorded in this period.</p>
          ) : (
            <>
              <DonutChart slices={slices} total={summary?.period.total ?? 0} />
              <ul className="mt-4 space-y-1.5">
                {slices.map((s) => (
                  <li key={s.category} className="flex items-center gap-2 text-sm">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="flex-1 truncate text-slate-600 dark:text-slate-300">{s.category}</span>
                    <span className="font-medium text-slate-900 dark:text-white">{formatMoney(s.value)}</span>
                    <span className="w-10 shrink-0 text-right text-xs text-slate-400">{s.pct.toFixed(0)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {/* Per-customer profit/loss OR the expense list for a single customer */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {!customerId ? (
            <>
              <h3 className="font-semibold text-slate-900 dark:text-white">Profit / loss by project</h3>
              <p className="mt-0.5 text-xs text-slate-400">All-time — contract value vs. every expense ever recorded</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs text-slate-400 dark:border-slate-800">
                      <th className="py-2 pr-2">Customer</th>
                      <th className="py-2 pr-2">Material</th>
                      <th className="py-2 pr-2 text-right">Contract value</th>
                      <th className="py-2 pr-2 text-right">Expenses</th>
                      <th className="py-2 text-right">Profit / Loss</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(summary?.customers ?? []).map((c) => (
                      <tr key={c.customerId} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200">{c.customerName}</td>
                        <td className="py-2 pr-2 text-xs text-slate-400">{c.materialSupply ?? '—'}</td>
                        <td className="py-2 pr-2 text-right">{formatMoney(c.contractValue)}</td>
                        <td className="py-2 pr-2 text-right">{formatMoney(c.totalExpenses)}</td>
                        <td className={`py-2 text-right font-medium ${c.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {formatMoney(c.profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(summary?.customers.length ?? 0) === 0 && <p className="py-4 text-sm text-slate-400">No expenses recorded yet.</p>}
              </div>
            </>
          ) : (
            <>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                {customerMap.get(customerId)?.name ?? 'Customer'} — profit / loss
              </h3>
              {summary?.customers[0] && (
                <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">Contract value</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{formatMoney(summary.customers[0].contractValue)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Total expenses</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{formatMoney(summary.customers[0].totalExpenses)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Profit / Loss</p>
                    <p className={`font-semibold ${summary.customers[0].profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatMoney(summary.customers[0].profit)}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Expense list for the selected period */}
      <section className="mt-6">
        <h3 className="mb-2 font-semibold text-slate-900 dark:text-white">
          Expense entries <span className="text-sm font-normal text-slate-400">({periodExpenses.length})</span>
        </h3>
        {expensesLoading ? (
          <p className="text-sm text-slate-400">Loading…</p>
        ) : (
          <div className="space-y-2">
            {periodExpenses.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {e.category} <span className="font-normal text-slate-400">· {customerMap.get(e.customerId)?.name ?? 'Unknown customer'}</span>
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {e.date} {e.description ? `· ${e.description}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-900 dark:text-white">{formatMoney(e.amount)}</span>
                  <button onClick={() => setEditing(e)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                    Edit
                  </button>
                  <button onClick={() => setDeletingId(e.id)} className="text-xs font-medium text-red-500 hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {periodExpenses.length === 0 && <p className="text-sm text-slate-400">No expenses in this period.</p>}
          </div>
        )}
      </section>

      {(addingFor || editing) && (
        <ExpenseFormModal
          target={editing ? { id: editing.customerId, name: customerMap.get(editing.customerId)?.name ?? 'Unknown customer' } : addingFor!}
          initial={editing}
          categoryOptions={categoryOptions}
          onClose={() => {
            setAddingFor(null)
            setEditing(null)
          }}
          onSave={async (data) => {
            if (editing) {
              await updateExpense(editing.id, data)
            } else {
              await createExpense({ ...data, customerId: addingFor!.id })
            }
            setAddingFor(null)
            setEditing(null)
            reload()
          }}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete this expense?"
          message="This cannot be undone."
          onConfirm={() => handleDelete(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}

interface Slice {
  category: string
  value: number
  pct: number
  color: string
  startAngle: number
  endAngle: number
}

function buildSlices(byCategory: { category: string; total: number }[]): Slice[] {
  if (byCategory.length === 0) return []
  const top = byCategory.slice(0, MAX_SLICES)
  const rest = byCategory.slice(MAX_SLICES)
  const restTotal = rest.reduce((s, c) => s + c.total, 0)
  const rows = restTotal > 0 ? [...top, { category: 'Other', total: restTotal }] : top
  const grandTotal = rows.reduce((s, r) => s + r.total, 0)

  let angle = 0
  return rows.map((r, i) => {
    const pct = grandTotal === 0 ? 0 : (r.total / grandTotal) * 100
    const span = (r.total / grandTotal) * 360
    const startAngle = angle
    const endAngle = angle + span
    angle = endAngle
    return {
      category: r.category,
      value: r.total,
      pct,
      color: r.category === 'Other' ? OTHER_COLOR : CHART_COLORS[i] ?? OTHER_COLOR,
      startAngle,
      endAngle,
    }
  })
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function ringPath(cx: number, cy: number, rOuter: number, rInner: number, start: number, end: number): string {
  const gap = end - start > 6 ? 1.5 : 0
  const s = start + gap
  const e = end - gap
  const p1 = polarToCartesian(cx, cy, rOuter, e)
  const p2 = polarToCartesian(cx, cy, rOuter, s)
  const p3 = polarToCartesian(cx, cy, rInner, s)
  const p4 = polarToCartesian(cx, cy, rInner, e)
  const largeArc = e - s > 180 ? 1 : 0
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x} ${p4.y} Z`
}

function DonutChart({ slices, total }: { slices: Slice[]; total: number }) {
  const [hovered, setHovered] = useState<string | null>(null)
  const size = 220
  const cx = size / 2
  const cy = size / 2
  const rOuter = 95
  const rInner = 58

  return (
    <div className="relative mx-auto mt-4" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s) => (
          <path
            key={s.category}
            d={ringPath(cx, cy, rOuter, rInner, s.startAngle, s.endAngle)}
            fill={s.color}
            opacity={hovered && hovered !== s.category ? 0.45 : 1}
            onMouseEnter={() => setHovered(s.category)}
            onMouseLeave={() => setHovered(null)}
            style={{ transition: 'opacity 150ms' }}
          >
            <title>
              {s.category}: {formatMoney(s.value)} ({s.pct.toFixed(1)}%)
            </title>
          </path>
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-xs text-slate-400">{hovered ?? 'Total'}</p>
        <p className="text-lg font-semibold text-slate-900 dark:text-white">
          {hovered ? formatMoney(slices.find((s) => s.category === hovered)?.value ?? 0) : formatMoney(total)}
        </p>
      </div>
    </div>
  )
}

function ExpenseFormModal({
  target,
  initial,
  categoryOptions,
  onClose,
  onSave,
}: {
  target: TargetCustomer
  initial: Expense | null
  categoryOptions: string[]
  onClose: () => void
  onSave: (data: { category: string; description?: string; amount: number; date: string }) => void
}) {
  const [category, setCategory] = useState(initial?.category ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [amount, setAmount] = useState(initial?.amount.toString() ?? '')
  const [date, setDate] = useState(initial?.date ?? todayStr())
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!category.trim()) {
      setError('Please enter or pick a category.')
      return
    }
    const amountNum = Number(amount)
    if (!amountNum || amountNum <= 0) {
      setError('Please enter a valid amount.')
      return
    }
    onSave({
      category: category.trim(),
      description: description.trim() || undefined,
      amount: amountNum,
      date,
    })
  }

  return (
    <Modal title={initial ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Fixed, not editable — set by which customer's row you clicked, so
            this can never land against the wrong one. */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/50">
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">Customer</span>
          <span className="text-sm font-semibold text-slate-900 dark:text-white">{target.name}</span>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Category</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            list="expense-category-suggestions"
            placeholder="e.g. Cement, Mistari Labour, JCB…"
            className="input"
          />
          <datalist id="expense-category-suggestions">
            {categoryOptions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <span className="mt-1 block text-xs text-slate-400">
            Pick a suggestion or type a brand new one — it'll be suggested for everyone next time too.
          </span>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Amount (₹)</span>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Notes (optional)</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Add expense'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}
