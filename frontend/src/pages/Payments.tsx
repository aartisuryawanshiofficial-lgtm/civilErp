import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import ReceiptModal from '../components/ReceiptModal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useFirm } from '../context/FirmContext'
import { listPayments, deletePayment, type Payment } from '../lib/payments'
import { listCustomers, type Customer } from '../lib/customers'
import { useAsyncData } from '../lib/useAsyncData'

export default function Payments() {
  const { firm } = useFirm()
  const [yearFilter, setYearFilter] = useState('All')
  const [receiptFor, setReceiptFor] = useState<Payment | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: customers } = useAsyncData<Customer[]>(
    () => (firm ? listCustomers(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )
  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers])

  const {
    data: payments,
    loading,
    reload,
  } = useAsyncData<Payment[]>(() => (firm ? listPayments(firm.id) : Promise.resolve([])), [firm], [])
  const years = useMemo(
    () => Array.from(new Set(payments.map((p) => new Date(p.date).getFullYear()))).sort((a, b) => b - a),
    [payments],
  )
  const filtered = yearFilter === 'All' ? payments : payments.filter((p) => new Date(p.date).getFullYear() === Number(yearFilter))

  const totalReceived = filtered.reduce((sum, p) => sum + p.amount, 0)
  const totalContractValue = customers.reduce((sum, c) => sum + c.contractValue, 0)
  const totalPaidAllTime = payments.reduce((sum, p) => sum + p.amount, 0)
  const outstanding = Math.max(totalContractValue - totalPaidAllTime, 0)

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Received (filtered)" value={`₹${totalReceived.toLocaleString('en-IN')}`} />
        <StatCard label="Received (all time)" value={`₹${totalPaidAllTime.toLocaleString('en-IN')}`} />
        <StatCard label="Total contract value" value={`₹${totalContractValue.toLocaleString('en-IN')}`} />
        <StatCard label="Outstanding" value={`₹${outstanding.toLocaleString('en-IN')}`} />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Payments</h2>
        <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="input w-auto">
          <option value="All">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Receipt</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered
              .slice()
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.receiptNo}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                    {customerMap.get(p.customerId)?.name ?? 'Unknown'}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    ₹{p.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.mode}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.date}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setReceiptFor(p)}
                        className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Receipt
                      </button>
                      <button
                        onClick={() => setDeletingId(p.id)}
                        className="text-xs font-medium text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                  No payments recorded yet. Record payments from a customer's Payments tab.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {receiptFor && customerMap.get(receiptFor.customerId) && (
        <ReceiptModal payment={receiptFor} customer={customerMap.get(receiptFor.customerId)!} onClose={() => setReceiptFor(null)} />
      )}
      {deletingId && (
        <ConfirmDialog
          title="Delete this payment?"
          message="This removes the payment and its receipt record. This cannot be undone."
          onConfirm={async () => {
            await deletePayment(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}
