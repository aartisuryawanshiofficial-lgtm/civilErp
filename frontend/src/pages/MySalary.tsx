import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import SalarySlipModal, { slipStatusColor } from '../components/SalarySlipModal'
import NotesPanel from '../components/NotesPanel'
import { useAuth } from '../context/AuthContext'
import { EmployeeDetailRows } from './StaffDetails'
import {
  downloadSalarySlipPdf,
  formatMonth,
  getMyProfile,
  getMySalaryStructure,
  inr,
  listMySalarySlips,
  type SalarySlip,
  type SalaryStructure,
} from '../lib/salary'
import type { StaffProfile } from '../lib/staffDetails'
import { useAsyncData } from '../lib/useAsyncData'

// Salary portal for employees (/employee) and staff (/staff/my-salary): own details, current monthly salary, and every
// Issued/Paid salary slip with view, print and PDF download. The API only
// ever returns the signed-in employee's own records.
export default function MySalary() {
  const { user } = useAuth()
  const isStaff = user?.role === 'staff'
  const { data: me } = useAsyncData<{ name: string; username: string; profile: StaffProfile | null } | null>(() => getMyProfile(), [], null)
  const { data: structure, loading: structureLoading } = useAsyncData<SalaryStructure | null>(() => getMySalaryStructure(), [], null)
  const { data: slips, loading: slipsLoading } = useAsyncData<SalarySlip[]>(() => listMySalarySlips(), [], [])
  const [viewing, setViewing] = useState<SalarySlip | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [error, setError] = useState('')

  const latest = slips[0] ?? null
  const yearTotal = useMemo(() => {
    const year = String(new Date().getFullYear())
    return slips.filter((s) => s.month.startsWith(year)).reduce((sum, s) => sum + s.net, 0)
  }, [slips])

  async function pdf(slip: SalarySlip) {
    setError('')
    try {
      await downloadSalarySlipPdf(slip)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download the PDF.')
    }
  }

  const columns: DataTableColumn<SalarySlip>[] = useMemo(
    () => [
      { key: 'month', header: 'Month', sortValue: (s) => s.month, render: (s) => <span className="font-medium text-slate-900 dark:text-white">{formatMonth(s.month)}</span> },
      { key: 'slipNo', header: 'Slip no.', render: (s) => <span className="font-mono text-xs text-slate-500">{s.slipNo}</span> },
      { key: 'gross', header: 'Gross', align: 'right', sortValue: (s) => s.gross, render: (s) => inr(s.gross) },
      { key: 'ded', header: 'Deductions', align: 'right', render: (s) => <span className="text-red-600">{inr(s.totalDeductions)}</span> },
      { key: 'net', header: 'Net pay', align: 'right', sortValue: (s) => s.net, render: (s) => <span className="font-semibold">{inr(s.net)}</span> },
      { key: 'status', header: 'Status', render: (s) => <Badge color={slipStatusColor(s.status)}>{s.status}</Badge> },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (s) => (
          <div className="flex justify-end gap-3 text-xs font-medium" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setViewing(s)} className="text-slate-600 hover:underline dark:text-slate-300">
              View / Print
            </button>
            <button type="button" onClick={() => pdf(s)} className="text-indigo-600 hover:underline dark:text-indigo-400">
              Download PDF
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  const p = me?.profile

  return (
    <DashboardShell title={isStaff ? 'Staff' : 'Employee'}>
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Salary</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your monthly salary details and salary slips. Open any slip to print it or download it as a PDF.</p>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{me?.name ?? '…'}</p>
            <p className="text-xs text-slate-500">
              {[p?.employeeCode, p?.designation, p?.department].filter(Boolean).join(' · ') || 'Your profile details have not been filled in yet.'}
              {p?.dateOfJoining ? ` · Joined ${p.dateOfJoining}` : ''}
            </p>
          </div>
          <button type="button" onClick={() => setShowDetails((v) => !v)} className="text-sm font-medium text-indigo-600 hover:underline">
            {showDetails ? 'Hide my details' : 'View my details'}
          </button>
        </div>
        {showDetails && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <EmployeeDetailRows profile={p ?? null} />
            <p className="mt-3 text-xs text-slate-400">To correct any of these details, contact your admin.</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Monthly gross" value={structure ? inr(structure.gross) : '—'} />
        <StatCard label="Monthly net salary" value={structure ? inr(structure.net) : '—'} />
        <StatCard label="Latest slip" value={latest ? inr(latest.net) : '—'} hint={latest ? formatMonth(latest.month) : undefined} />
        <StatCard label={`Net received in ${new Date().getFullYear()}`} value={inr(yearTotal)} />
      </div>

      {structureLoading ? null : structure ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Breakdown title="Earnings" rows={[['Basic salary', structure.basic], ...structure.allowances.map((a) => [a.name, a.amount] as [string, number])]} total={['Gross salary', structure.gross]} />
          <Breakdown title="Deductions" rows={structure.deductions.map((d) => [d.name, d.amount] as [string, number])} total={['Total deductions', structure.totalDeductions]} negative />
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">Your salary has not been set up yet. Please contact your admin.</p>
      )}

      <h3 className="mt-6 text-base font-semibold text-slate-900 dark:text-white">Salary slips</h3>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {slipsLoading && <p className="mt-2 text-sm text-slate-400">Loading…</p>}
      <div className="mt-3">
        <DataTable
          columns={columns}
          data={slips}
          getRowKey={(s) => s.id}
          onRowClick={(s) => setViewing(s)}
          searchValue={(s) => `${formatMonth(s.month)} ${s.slipNo}`}
          searchPlaceholder="Search by month or slip no.…"
          defaultSortKey="month"
          defaultSortDir="desc"
          emptyMessage="No salary slips yet."
        />
      </div>

      {/* Staff already have notes on their dashboard; for employees this page is the dashboard. */}
      {!isStaff && <NotesPanel />}

      {viewing && <SalarySlipModal slip={viewing} onClose={() => setViewing(null)} />}
    </DashboardShell>
  )
}

function Breakdown({ title, rows, total, negative }: { title: string; rows: [string, number][]; total: [string, number]; negative?: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">{title}</p>
      <div className="space-y-1 text-sm">
        {rows.map(([name, amount], i) => (
          <div key={i} className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-300">{name}</span>
            <span className={negative ? 'text-red-600' : 'text-slate-800 dark:text-slate-100'}>{inr(amount)}</span>
          </div>
        ))}
        {rows.length === 0 && <p className="text-slate-400">None</p>}
        <div className="flex justify-between border-t border-slate-100 pt-1.5 font-semibold dark:border-slate-800">
          <span>{total[0]}</span>
          <span className={negative ? 'text-red-600' : ''}>{inr(total[1])}</span>
        </div>
      </div>
    </div>
  )
}
