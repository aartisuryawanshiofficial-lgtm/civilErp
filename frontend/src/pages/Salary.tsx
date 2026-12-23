import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import SalarySlipModal, { slipStatusColor } from '../components/SalarySlipModal'
import { GenerateSlipsModal, SalaryStructureModal, SlipFormModal } from '../components/SalaryForms'
import {
  createSalarySlip,
  deleteSalarySlip,
  downloadSalarySlipPdf,
  formatMonth,
  generateSalarySlips,
  inr,
  listSalarySlips,
  listSalaryStructures,
  saveSalaryStructure,
  sumLines,
  updateSalarySlip,
  type EmployeeSalary,
  type SalarySlip,
} from '../lib/salary'
import { useAsyncData } from '../lib/useAsyncData'

type Tab = 'slips' | 'structure'
type PeopleType = '' | 'employee' | 'staff'

const StaffTag = ({ role }: { role?: string | null }) =>
  role === 'staff' ? <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-700">Staff</span> : null

// Admin: salary structures and monthly salary slips for every employee and
// staff member. Employees and staff see only their own
// slips, on their My Salary page (pages/MySalary.tsx).
export default function Salary() {
  const [tab, setTab] = useState<Tab>('slips')
  const [monthFilter, setMonthFilter] = useState('')
  const [employeeFilter, setEmployeeFilter] = useState('')
  const [peopleType, setPeopleType] = useState<PeopleType>('')
  const [viewing, setViewing] = useState<SalarySlip | null>(null)
  const [editingSlip, setEditingSlip] = useState<SalarySlip | null>(null)
  const [creatingSlip, setCreatingSlip] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [deleting, setDeleting] = useState<SalarySlip | null>(null)
  const [editingSalary, setEditingSalary] = useState<EmployeeSalary | null>(null)
  const [notice, setNotice] = useState('')
  const [rowError, setRowError] = useState('')

  const { data: allPeople, loading: empLoading, reload: reloadEmployees } = useAsyncData<EmployeeSalary[]>(() => listSalaryStructures(), [], [])
  const employees = useMemo(() => allPeople.filter((e) => !peopleType || e.role === peopleType), [allPeople, peopleType])
  // For the slip forms: everyone, with staff marked.
  const payees = useMemo(() => allPeople.map((e) => (e.role === 'staff' ? { ...e, name: `${e.name} (Staff)` } : e)), [allPeople])
  const { data: allSlips, loading: slipsLoading, reload: reloadSlips } = useAsyncData<SalarySlip[]>(
    () => listSalarySlips({ month: monthFilter || undefined, userId: employeeFilter || undefined }),
    [monthFilter, employeeFilter],
    [],
  )
  const slips = useMemo(() => allSlips.filter((s) => !peopleType || s.role === peopleType), [allSlips, peopleType])

  const totals = useMemo(
    () => ({
      gross: slips.reduce((s, x) => s + x.gross, 0),
      deductions: slips.reduce((s, x) => s + x.totalDeductions, 0),
      net: slips.reduce((s, x) => s + x.net, 0),
    }),
    [slips],
  )

  async function pdf(slip: SalarySlip) {
    setRowError('')
    try {
      await downloadSalarySlipPdf(slip)
    } catch (err) {
      setRowError(err instanceof Error ? err.message : 'Could not download the PDF.')
    }
  }

  const slipColumns: DataTableColumn<SalarySlip>[] = useMemo(
    () => [
      { key: 'slipNo', header: 'Slip no.', sortValue: (s) => s.slipNo, render: (s) => <span className="font-mono text-xs text-slate-500">{s.slipNo}</span> },
      {
        key: 'employee',
        header: 'Employee / staff',
        sortValue: (s) => s.employeeName,
        render: (s) => (
          <div>
            <p className="font-medium text-slate-900 dark:text-white">
              {s.employeeName}
              <StaffTag role={s.role} />
            </p>
            {s.designation && <p className="text-xs text-slate-400">{s.designation}</p>}
          </div>
        ),
      },
      { key: 'month', header: 'Month', sortValue: (s) => s.month, render: (s) => <span className="text-slate-600 dark:text-slate-300">{formatMonth(s.month)}</span> },
      { key: 'gross', header: 'Gross', align: 'right', sortValue: (s) => s.gross, render: (s) => <span className="text-slate-600 dark:text-slate-300">{inr(s.gross)}</span> },
      { key: 'ded', header: 'Deductions', align: 'right', sortValue: (s) => s.totalDeductions, render: (s) => <span className="text-red-600">{inr(s.totalDeductions)}</span> },
      { key: 'net', header: 'Net pay', align: 'right', sortValue: (s) => s.net, render: (s) => <span className="font-semibold text-slate-900 dark:text-white">{inr(s.net)}</span> },
      { key: 'status', header: 'Status', sortValue: (s) => s.status, render: (s) => <Badge color={slipStatusColor(s.status)}>{s.status}</Badge> },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (s) => (
          <div className="flex justify-end gap-3 whitespace-nowrap text-xs font-medium" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setViewing(s)} className="text-slate-600 hover:underline dark:text-slate-300">
              View
            </button>
            <button type="button" onClick={() => pdf(s)} className="text-slate-600 hover:underline dark:text-slate-300">
              PDF
            </button>
            <button type="button" onClick={() => setEditingSlip(s)} className="text-indigo-600 hover:underline dark:text-indigo-400">
              Edit
            </button>
            <button type="button" onClick={() => setDeleting(s)} className="text-red-500 hover:underline">
              Delete
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  const structureColumns: DataTableColumn<EmployeeSalary>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Employee / staff',
        sortValue: (e) => e.name,
        render: (e) => (
          <div>
            <p className="font-medium text-slate-900 dark:text-white">
              {e.name}
              <StaffTag role={e.role} />
            </p>
            <p className="text-xs text-slate-400">{[e.profile?.employeeCode, e.profile?.designation].filter(Boolean).join(' · ') || e.username}</p>
          </div>
        ),
      },
      { key: 'status', header: 'Status', sortValue: (e) => e.profile?.status ?? 'Active', render: (e) => <span className="text-slate-600 dark:text-slate-300">{e.profile?.status ?? 'Active'}</span> },
      { key: 'basic', header: 'Basic', align: 'right', sortValue: (e) => e.structure?.basic ?? -1, render: (e) => <span>{e.structure ? inr(e.structure.basic) : '—'}</span> },
      { key: 'allow', header: 'Allowances', align: 'right', render: (e) => <span>{e.structure ? inr(sumLines(e.structure.allowances)) : '—'}</span> },
      { key: 'gross', header: 'Gross', align: 'right', sortValue: (e) => e.structure?.gross ?? -1, render: (e) => <span>{e.structure ? inr(e.structure.gross) : '—'}</span> },
      { key: 'ded', header: 'Deductions', align: 'right', render: (e) => <span className="text-red-600">{e.structure ? inr(e.structure.totalDeductions) : '—'}</span> },
      { key: 'net', header: 'Net salary', align: 'right', sortValue: (e) => e.structure?.net ?? -1, render: (e) => <span className="font-semibold">{e.structure ? inr(e.structure.net) : '—'}</span> },
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (e) => (
          <button type="button" onClick={() => setEditingSalary(e)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            {e.structure ? 'Edit salary' : 'Set salary'}
          </button>
        ),
      },
    ],
    [],
  )

  const tabBtn = (t: Tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(t)}
      className={`rounded-md px-4 py-1.5 text-sm font-medium ${tab === t ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
    >
      {label}
    </button>
  )

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Salary & Payslips</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Set the salary of each employee and staff member, generate monthly salary slips, and download them as PDF. Each person can see only their own salary slips.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/employees" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Employees
          </Link>
          <Link to="/admin/staff-details" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Staff Details
          </Link>
          <button type="button" onClick={() => setCreatingSlip(true)} className="rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
            + New slip
          </button>
          <button type="button" onClick={() => setGenerating(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Generate slips
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {tabBtn('slips', 'Salary slips')}
          {tabBtn('structure', 'Salary structure')}
        </div>
        <select
          value={peopleType}
          onChange={(e) => {
            setPeopleType(e.target.value as PeopleType)
            setEmployeeFilter('')
          }}
          className="input w-auto"
          aria-label="Show"
        >
          <option value="">Employees & staff</option>
          <option value="employee">Employees only</option>
          <option value="staff">Staff only</option>
        </select>
      </div>

      {notice && (
        <div className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <span className="whitespace-pre-line">{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-emerald-600" aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
      {rowError && <p className="mt-3 text-sm text-red-600">{rowError}</p>}

      {tab === 'slips' ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="input w-auto" aria-label="Month" />
            {monthFilter && (
              <button type="button" onClick={() => setMonthFilter('')} className="text-xs font-medium text-indigo-600 hover:underline">
                All months
              </button>
            )}
            <select value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)} className="input w-auto">
              <option value="">Everyone</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                  {e.role === 'staff' ? ' (Staff)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Slips" value={slips.length} />
            <StatCard label="Total gross" value={inr(totals.gross)} />
            <StatCard label="Total deductions" value={inr(totals.deductions)} />
            <StatCard label="Total net pay" value={inr(totals.net)} />
          </div>
          {slipsLoading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}
          <div className="mt-4">
            <DataTable
              columns={slipColumns}
              data={slips}
              getRowKey={(s) => s.id}
              onRowClick={(s) => setViewing(s)}
              searchValue={(s) => `${s.slipNo} ${s.employeeName} ${s.employeeCode ?? ''} ${formatMonth(s.month)} ${s.status}`}
              searchPlaceholder="Search by slip no., employee, month or status…"
              defaultSortKey="month"
              defaultSortDir="desc"
              emptyMessage="No salary slips yet. Set salaries in the “Salary structure” tab, then use “Generate slips”."
            />
          </div>
        </>
      ) : (
        <>
          {empLoading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}
          <div className="mt-4">
            <DataTable
              columns={structureColumns}
              data={employees}
              getRowKey={(e) => e.id}
              searchValue={(e) => `${e.name} ${e.username} ${e.profile?.employeeCode ?? ''} ${e.profile?.designation ?? ''}`}
              searchPlaceholder="Search employees and staff…"
              defaultSortKey="name"
              defaultSortDir="asc"
              emptyMessage="Nobody here yet. Add people on the Employees or Staff Details page first."
            />
          </div>
        </>
      )}

      {editingSalary && (
        <SalaryStructureModal
          employeeName={editingSalary.name}
          initial={editingSalary.structure}
          onClose={() => setEditingSalary(null)}
          onSave={async (data) => {
            await saveSalaryStructure(editingSalary.id, data)
            setEditingSalary(null)
            reloadEmployees()
          }}
        />
      )}
      {generating && (
        <GenerateSlipsModal
          employees={payees}
          onClose={() => setGenerating(false)}
          onGenerate={async (data) => {
            const result = await generateSalarySlips(data)
            setGenerating(false)
            setNotice(
              `${result.created.length} salary slip${result.created.length === 1 ? '' : 's'} generated for ${formatMonth(data.month)}.` +
                (result.skipped.length ? `\nSkipped: ${result.skipped.map((s) => `${s.name} (${s.reason})`).join(', ')}` : ''),
            )
            setTab('slips')
            setMonthFilter(data.month)
            reloadSlips()
          }}
        />
      )}
      {creatingSlip && (
        <SlipFormModal
          employees={payees}
          defaults={{ month: monthFilter || undefined }}
          onClose={() => setCreatingSlip(false)}
          onSave={async (data) => {
            await createSalarySlip(data)
            setCreatingSlip(false)
            reloadSlips()
          }}
        />
      )}
      {editingSlip && (
        <SlipFormModal
          employees={payees}
          initial={editingSlip}
          onClose={() => setEditingSlip(null)}
          onSave={async ({ userId: _u, month: _m, ...data }) => {
            await updateSalarySlip(editingSlip.id, data)
            setEditingSlip(null)
            reloadSlips()
          }}
        />
      )}
      {viewing && <SalarySlipModal slip={viewing} onClose={() => setViewing(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete slip ${deleting.slipNo}?`}
          message={`This removes ${deleting.employeeName}'s salary slip for ${formatMonth(deleting.month)}, also from their salary portal. This cannot be undone.`}
          onConfirm={async () => {
            await deleteSalarySlip(deleting.id)
            setDeleting(null)
            reloadSlips()
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </DashboardShell>
  )
}
