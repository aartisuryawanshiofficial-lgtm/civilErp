import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import CategoryDonutChart from '../components/CategoryDonutChart'
import { useAuth } from '../context/AuthContext'
import {
  createOfficeExpense,
  deleteOfficeExpense,
  getOfficeExpenseSummary,
  listOfficeExpenseCategories,
  listOfficeExpenses,
  updateOfficeExpense,
  type OfficeExpense,
  type OfficeExpensePaymentMode,
  type OfficeExpenseSummary,
} from '../lib/officeExpenses'
import { suggestedOfficeExpenseCategories } from '../data/officeExpenseCategories'
import { useAsyncData } from '../lib/useAsyncData'

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function formatMoney(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

const PAYMENT_MODES: OfficeExpensePaymentMode[] = ['Cash', 'UPI']

export default function OfficeExpenses() {
  const { user } = useAuth()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<OfficeExpense | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [modeFilter, setModeFilter] = useState<OfficeExpensePaymentMode | 'All'>('All')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const {
    data: summary,
    loading: summaryLoading,
    reload: reloadSummary,
  } = useAsyncData<OfficeExpenseSummary | null>(() => getOfficeExpenseSummary(), [], null)

  const {
    data: expenses,
    loading: expensesLoading,
    reload: reloadExpenses,
  } = useAsyncData<OfficeExpense[]>(() => listOfficeExpenses(), [], [])

  const { data: knownCategories } = useAsyncData<string[]>(() => listOfficeExpenseCategories(), [], [])
  const categoryOptions = useMemo(
    () => [...new Set([...suggestedOfficeExpenseCategories, ...knownCategories])].sort((a, b) => a.localeCompare(b)),
    [knownCategories],
  )

  const filtered = useMemo(
    () => (modeFilter === 'All' ? expenses : expenses.filter((e) => e.paymentMode === modeFilter)),
    [expenses, modeFilter],
  )

  const thisMonth = todayStr().slice(0, 7)
  const selectedCategoryEntries = useMemo(
    () =>
      selectedCategory
        ? expenses
            .filter((e) => e.category === selectedCategory && e.date.slice(0, 7) === thisMonth)
            .sort((a, b) => (a.date < b.date ? 1 : -1))
        : [],
    [expenses, selectedCategory, thisMonth],
  )

  function reload() {
    reloadSummary()
    reloadExpenses()
  }

  async function handleDelete(id: string) {
    await deleteOfficeExpense(id)
    setDeletingId(null)
    reload()
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Office Expenses</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Day-to-day running costs for the office itself — stationery, tea, printing, equipment, electricity,
            fuel — separate from Site Expenses, which track material/labour cost against a customer's project.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Expense
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Today" value={summaryLoading ? '…' : formatMoney(summary?.today ?? 0)} />
        <StatCard label="This month" value={summaryLoading ? '…' : formatMoney(summary?.month ?? 0)} />
        <StatCard label="Entries this month" value={summaryLoading ? '…' : expenses.filter((e) => e.date.slice(0, 7) === todayStr().slice(0, 7)).length} />
      </div>

      {summary && summary.byCategory.length > 0 && (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900">This month by category</h3>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Clear selection
              </button>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Click a slice or a category to see its entries.</p>
          <div className="mt-4">
            <CategoryDonutChart
              data={summary.byCategory}
              formatValue={formatMoney}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {selectedCategory && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h4 className="text-sm font-semibold text-slate-900">
                {selectedCategory} this month
                <span className="ml-1.5 font-normal text-slate-400">({selectedCategoryEntries.length})</span>
              </h4>
              <div className="mt-2 space-y-1.5">
                {selectedCategoryEntries.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="text-slate-700">
                        {e.date} · {e.paymentMode}
                      </p>
                      {e.description && <p className="truncate text-xs text-slate-400">{e.description}</p>}
                    </div>
                    <span className="shrink-0 font-semibold text-slate-900">{formatMoney(e.amount)}</span>
                  </div>
                ))}
                {selectedCategoryEntries.length === 0 && (
                  <p className="text-sm text-slate-400">No entries loaded for this category yet.</p>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="mt-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Expense entries <span className="text-sm font-normal text-slate-400">({filtered.length})</span>
          </h3>
          <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
            {(['All', ...PAYMENT_MODES] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  modeFilter === m
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {expensesLoading ? (
          <p className="text-sm text-slate-400">Loading…</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">{e.category}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {e.date} · {e.paymentMode} {e.description ? `· ${e.description}` : ''}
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
            {filtered.length === 0 && <p className="text-sm text-slate-400">No office expenses recorded yet.</p>}
          </div>
        )}
      </section>

      {(adding || editing) && (
        <OfficeExpenseFormModal
          initial={editing}
          categoryOptions={categoryOptions}
          onClose={() => {
            setAdding(false)
            setEditing(null)
          }}
          onSave={async (data) => {
            if (editing) {
              await updateOfficeExpense(editing.id, data)
            } else {
              await createOfficeExpense(data)
            }
            setAdding(false)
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

function OfficeExpenseFormModal({
  initial,
  categoryOptions,
  onClose,
  onSave,
}: {
  initial: OfficeExpense | null
  categoryOptions: string[]
  onClose: () => void
  onSave: (data: { category: string; description?: string; amount: number; paymentMode: OfficeExpensePaymentMode; date: string }) => void
}) {
  const [category, setCategory] = useState(initial?.category ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [amount, setAmount] = useState(initial?.amount.toString() ?? '')
  const [paymentMode, setPaymentMode] = useState<OfficeExpensePaymentMode>(initial?.paymentMode ?? 'Cash')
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
      paymentMode,
      date,
    })
  }

  return (
    <Modal title={initial ? 'Edit Office Expense' : 'Add Office Expense'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Category</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            list="office-expense-category-suggestions"
            placeholder="e.g. Tea & Refreshments, Printing, Fuel…"
            className="input"
          />
          <datalist id="office-expense-category-suggestions">
            {categoryOptions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <span className="mt-1 block text-xs text-slate-400">
            Pick a suggestion or type a brand new one — it'll be suggested for everyone next time too.
          </span>
        </label>

        <div className="grid grid-cols-2 gap-4">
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
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Paid via</span>
          <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as OfficeExpensePaymentMode)} className="input w-auto">
            {PAYMENT_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>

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
