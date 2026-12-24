import { useState } from 'react'
import Modal from './Modal'
import Badge from './Badge'
import { useFirm } from '../context/FirmContext'
import { downloadSalarySlipPdf, formatMonth, inr, openSalarySlipPdf, type SalarySlip } from '../lib/salary'

export const slipStatusColor = (s: string) => (s === 'Paid' ? 'green' : s === 'Draft' ? 'amber' : 'indigo')

// On-screen salary slip with Print (browser print of this view) and
// Download PDF (the server-generated PDF). Used by both the admin and the
// employee's own salary portal.
export default function SalarySlipModal({ slip, onClose }: { slip: SalarySlip; onClose: () => void }) {
  const { firm } = useFirm()
  const [busy, setBusy] = useState<'' | 'download' | 'open'>('')
  const [error, setError] = useState('')

  async function run(kind: 'download' | 'open') {
    setBusy(kind)
    setError('')
    try {
      await (kind === 'download' ? downloadSalarySlipPdf(slip) : openSalarySlipPdf(slip))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get the PDF.')
    } finally {
      setBusy('')
    }
  }

  const earnings: [string, number][] = [['Basic Salary', slip.basic], ...slip.allowances.map((a) => [a.name, a.amount] as [string, number])]
  const rows = Math.max(earnings.length, slip.deductions.length)

  return (
    <Modal title={`Salary Slip · ${formatMonth(slip.month)}`} onClose={onClose} wide>
      <div className="printable max-h-[65vh] overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 text-slate-800 print:max-h-none print:overflow-visible print:border-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {firm?.logoUrl && <img src={firm.logoUrl} alt="" className="h-12 w-12 rounded object-contain" />}
            <div>
              <p className="text-lg font-bold text-slate-900">{firm?.name ?? 'Civil ERP'}</p>
              {firm?.address && <p className="text-xs text-slate-500">{firm.address}</p>}
              {(firm?.phone || firm?.email) && <p className="text-xs text-slate-500">{[firm?.phone, firm?.email].filter(Boolean).join(' | ')}</p>}
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p className="font-mono font-medium text-slate-700">{slip.slipNo}</p>
            <Badge color={slipStatusColor(slip.status)}>{slip.status}</Badge>
          </div>
        </div>

        <p className="mt-4 rounded bg-indigo-700 py-1.5 text-center text-sm font-semibold tracking-wide text-white print:border print:border-indigo-700 print:text-indigo-700">
          SALARY SLIP — {formatMonth(slip.month).toUpperCase()}
        </p>

        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 rounded border border-slate-200 p-3 text-sm sm:grid-cols-2 print:grid-cols-2">
          {(
            [
              ['Employee', slip.employeeName],
              ['Employee code', slip.employeeCode],
              ['Designation', slip.designation],
              ['Department', slip.department],
              ['Working days', slip.workingDays],
              ['Paid days', slip.paidDays],
            ] as [string, string | number | null][]
          ).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <dt className="text-slate-500">{k}</dt>
              <dd className="font-medium">{v ?? '—'}</dd>
            </div>
          ))}
        </dl>

        <table className="mt-3 w-full border border-slate-200 text-sm">
          <thead className="bg-indigo-50 text-indigo-800">
            <tr>
              <th className="px-3 py-1.5 text-left">Earnings</th>
              <th className="px-3 py-1.5 text-right">Amount</th>
              <th className="border-l border-slate-200 px-3 py-1.5 text-left">Deductions</th>
              <th className="px-3 py-1.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i}>
                <td className="px-3 py-1">{earnings[i]?.[0] ?? ''}</td>
                <td className="px-3 py-1 text-right">{earnings[i] ? inr(earnings[i][1]) : ''}</td>
                <td className="border-l border-slate-200 px-3 py-1">{slip.deductions[i]?.name ?? (i === 0 ? <span className="text-slate-400">None</span> : '')}</td>
                <td className="px-3 py-1 text-right">{slip.deductions[i] ? inr(slip.deductions[i].amount) : ''}</td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
              <td className="px-3 py-1.5">Gross Earnings</td>
              <td className="px-3 py-1.5 text-right">{inr(slip.gross)}</td>
              <td className="border-l border-slate-200 px-3 py-1.5">Total Deductions</td>
              <td className="px-3 py-1.5 text-right">{inr(slip.totalDeductions)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-3 flex items-center justify-between rounded bg-indigo-700 px-4 py-3 text-white print:border print:border-indigo-700 print:text-indigo-700">
          <span className="font-semibold">NET PAY</span>
          <span className="text-xl font-bold">{inr(slip.net)}</span>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {[slip.paymentDate && `Paid on ${slip.paymentDate}`, slip.paymentMode && `via ${slip.paymentMode}`].filter(Boolean).join(' ')}
          {slip.remarks ? ` · ${slip.remarks}` : ''}
        </p>
        <p className="mt-4 text-center text-[11px] text-slate-400">This is a computer-generated salary slip and does not require a signature.</p>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-4 flex flex-wrap justify-end gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Print
        </button>
        <button type="button" disabled={!!busy} onClick={() => run('open')} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          {busy === 'open' ? 'Opening…' : 'Open PDF'}
        </button>
        <button type="button" disabled={!!busy} onClick={() => run('download')} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {busy === 'download' ? 'Downloading…' : 'Download PDF'}
        </button>
      </div>
    </Modal>
  )
}
