import { useState, type FormEvent, type ReactNode } from 'react'
import Modal from './Modal'
import {
  currentMonth,
  formatMonth,
  inr,
  paymentModes,
  salarySlipStatuses,
  sumLines,
  type SalaryLine,
  type SalarySlip,
  type SalarySlipStatus,
  type SlipExtras,
} from '../lib/salary'

const ALLOWANCE_SUGGESTIONS = ['HRA', 'Conveyance', 'Medical Allowance', 'Special Allowance', 'Site Allowance', 'Overtime', 'Bonus', 'Incentive']
const DEDUCTION_SUGGESTIONS = ['Provident Fund', 'ESI', 'Professional Tax', 'TDS', 'Advance Recovery', 'Loss of Pay']

type Line = { name: string; amount: string }
const toLines = (lines: SalaryLine[]): Line[] => lines.map((l) => ({ name: l.name, amount: String(l.amount) }))
const fromLines = (lines: Line[]): SalaryLine[] =>
  lines.filter((l) => l.name.trim() || l.amount).map((l) => ({ name: l.name.trim(), amount: Number(l.amount) || 0 }))

function LinesEditor({ title, lines, onChange, suggestions, listId }: { title: string; lines: Line[]; onChange: (l: Line[]) => void; suggestions: string[]; listId: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</span>
        <button
          type="button"
          onClick={() => onChange([...lines, { name: '', amount: '' }])}
          className="rounded-md border border-slate-300 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
        >
          + Add
        </button>
      </div>
      <datalist id={listId}>
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <div className="space-y-1.5">
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={line.name}
              onChange={(e) => onChange(lines.map((l, idx) => (idx === i ? { ...l, name: e.target.value } : l)))}
              list={listId}
              placeholder="Name"
              className="input min-w-0 flex-1 text-sm"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={line.amount}
              onChange={(e) => onChange(lines.map((l, idx) => (idx === i ? { ...l, amount: e.target.value } : l)))}
              placeholder="Amount"
              className="input w-28 text-sm"
            />
            <button type="button" onClick={() => onChange(lines.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-red-500" aria-label="Remove">
              ✕
            </button>
          </div>
        ))}
        {lines.length === 0 && <p className="text-xs text-slate-400">None</p>}
      </div>
    </div>
  )
}

function Totals({ basic, allowances, deductions }: { basic: number; allowances: Line[]; deductions: Line[] }) {
  const gross = basic + sumLines(fromLines(allowances))
  const ded = sumLines(fromLines(deductions))
  return (
    <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center text-sm dark:bg-slate-800">
      <div>
        <p className="text-xs text-slate-400">Gross</p>
        <p className="font-semibold text-slate-900 dark:text-white">{inr(gross)}</p>
      </div>
      <div>
        <p className="text-xs text-slate-400">Deductions</p>
        <p className="font-semibold text-red-600">{inr(ded)}</p>
      </div>
      <div>
        <p className="text-xs text-slate-400">Net salary</p>
        <p className={`font-semibold ${gross - ded < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{inr(gross - ded)}</p>
      </div>
    </div>
  )
}

function Buttons({ saving, label, onClose }: { saving: boolean; label: string; onClose: () => void }) {
  return (
    <div className="flex justify-end gap-2 pt-1">
      <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
        Cancel
      </button>
      <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
        {saving ? 'Saving…' : label}
      </button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      {children}
    </label>
  )
}

async function guarded(setSaving: (b: boolean) => void, setError: (s: string) => void, action: () => Promise<void>) {
  setSaving(true)
  setError('')
  try {
    await action()
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Could not save.')
    setSaving(false)
  }
}

// ---------- Salary structure (an employee's monthly salary) ----------

export function SalaryStructureModal({
  employeeName,
  initial,
  onClose,
  onSave,
}: {
  employeeName: string
  initial: { basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] } | null
  onClose: () => void
  onSave: (data: { basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] }) => Promise<void>
}) {
  const [basic, setBasic] = useState(initial ? String(initial.basic) : '')
  const [allowances, setAllowances] = useState<Line[]>(initial ? toLines(initial.allowances) : [{ name: 'HRA', amount: '' }])
  const [deductions, setDeductions] = useState<Line[]>(initial ? toLines(initial.deductions) : [{ name: 'Provident Fund', amount: '' }])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (fromLines(allowances).some((l) => !l.name) || fromLines(deductions).some((l) => !l.name)) return setError('Give every allowance and deduction a name.')
    void guarded(setSaving, setError, () => onSave({ basic: Number(basic) || 0, allowances: fromLines(allowances), deductions: fromLines(deductions) }))
  }

  return (
    <Modal title={`Salary · ${employeeName}`} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[72vh] space-y-4 overflow-y-auto pr-1">
        <Field label="Basic salary (₹ per month)">
          <input type="number" min="0" step="0.01" value={basic} onChange={(e) => setBasic(e.target.value)} className="input" autoFocus />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <LinesEditor title="Allowances" lines={allowances} onChange={setAllowances} suggestions={ALLOWANCE_SUGGESTIONS} listId="allowance-names" />
          <LinesEditor title="Deductions" lines={deductions} onChange={setDeductions} suggestions={DEDUCTION_SUGGESTIONS} listId="deduction-names" />
        </div>
        <Totals basic={Number(basic) || 0} allowances={allowances} deductions={deductions} />
        <p className="text-xs text-slate-400">New salary slips use this salary. Slips already generated keep their own amounts.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Buttons saving={saving} label="Save salary" onClose={onClose} />
      </form>
    </Modal>
  )
}

// ---------- Create / edit a single salary slip ----------

export function SlipFormModal({
  employees,
  initial,
  defaults,
  onClose,
  onSave,
}: {
  employees: { id: string; name: string; structure: { basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] } | null }[]
  initial?: SalarySlip | null
  defaults?: { month?: string }
  onClose: () => void
  onSave: (data: { userId: string; month: string; basic: number; allowances: SalaryLine[]; deductions: SalaryLine[] } & SlipExtras) => Promise<void>
}) {
  const [userId, setUserId] = useState(initial?.userId ?? '')
  const [month, setMonth] = useState(initial?.month ?? defaults?.month ?? currentMonth())
  const [basic, setBasic] = useState(initial ? String(initial.basic) : '')
  const [allowances, setAllowances] = useState<Line[]>(initial ? toLines(initial.allowances) : [])
  const [deductions, setDeductions] = useState<Line[]>(initial ? toLines(initial.deductions) : [])
  const [workingDays, setWorkingDays] = useState(initial?.workingDays != null ? String(initial.workingDays) : '')
  const [paidDays, setPaidDays] = useState(initial?.paidDays != null ? String(initial.paidDays) : '')
  const [status, setStatus] = useState<SalarySlipStatus>(initial?.status ?? 'Issued')
  const [paymentDate, setPaymentDate] = useState(initial?.paymentDate ?? '')
  const [paymentMode, setPaymentMode] = useState(initial?.paymentMode ?? '')
  const [remarks, setRemarks] = useState(initial?.remarks ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Picking an employee for a new slip pre-fills their current salary.
  function pickEmployee(id: string) {
    setUserId(id)
    const s = employees.find((e) => e.id === id)?.structure
    if (s && !initial) {
      setBasic(String(s.basic))
      setAllowances(toLines(s.allowances))
      setDeductions(toLines(s.deductions))
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (!userId) return setError('Choose an employee.')
    if (!month) return setError('Choose a month.')
    if (fromLines(allowances).some((l) => !l.name) || fromLines(deductions).some((l) => !l.name)) return setError('Give every allowance and deduction a name.')
    void guarded(setSaving, setError, () =>
      onSave({
        userId,
        month,
        basic: Number(basic) || 0,
        allowances: fromLines(allowances),
        deductions: fromLines(deductions),
        workingDays: workingDays === '' ? null : Number(workingDays),
        paidDays: paidDays === '' ? null : Number(paidDays),
        status,
        paymentDate: paymentDate || null,
        paymentMode: paymentMode || null,
        remarks: remarks || null,
      }),
    )
  }

  return (
    <Modal title={initial ? `Edit Slip · ${initial.employeeName} · ${formatMonth(initial.month)}` : 'New Salary Slip'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[72vh] space-y-4 overflow-y-auto pr-1">
        {!initial && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Employee / staff member">
              <select value={userId} onChange={(e) => pickEmployee(e.target.value)} className="input">
                <option value="">Select…</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Month">
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="input" />
            </Field>
          </div>
        )}
        <Field label="Basic salary (₹)">
          <input type="number" min="0" step="0.01" value={basic} onChange={(e) => setBasic(e.target.value)} className="input" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <LinesEditor title="Allowances" lines={allowances} onChange={setAllowances} suggestions={ALLOWANCE_SUGGESTIONS} listId="slip-allowance-names" />
          <LinesEditor title="Deductions" lines={deductions} onChange={setDeductions} suggestions={DEDUCTION_SUGGESTIONS} listId="slip-deduction-names" />
        </div>
        <Totals basic={Number(basic) || 0} allowances={allowances} deductions={deductions} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Working days">
            <input type="number" min="0" max="31" value={workingDays} onChange={(e) => setWorkingDays(e.target.value)} className="input" />
          </Field>
          <Field label="Paid days">
            <input type="number" min="0" max="31" step="0.5" value={paidDays} onChange={(e) => setPaidDays(e.target.value)} className="input" />
          </Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as SalarySlipStatus)} className="input">
              {salarySlipStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Payment date">
            <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="input" />
          </Field>
          <Field label="Payment mode">
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="input">
              <option value="">Not set</option>
              {paymentModes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Remarks">
            <input value={remarks} onChange={(e) => setRemarks(e.target.value)} className="input" />
          </Field>
        </div>
        <p className="text-xs text-slate-400">Draft slips are visible to admins only. Issued and Paid slips appear in the employee's salary portal.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Buttons saving={saving} label={initial ? 'Save changes' : 'Create slip'} onClose={onClose} />
      </form>
    </Modal>
  )
}

// ---------- Generate a month's slips for all (or chosen) employees ----------

export function GenerateSlipsModal({
  employees,
  onClose,
  onGenerate,
}: {
  employees: { id: string; name: string; structure: unknown; profile: { status?: string } | null }[]
  onClose: () => void
  onGenerate: (data: { month: string; userIds?: string[] } & SlipExtras) => Promise<void>
}) {
  const eligible = employees.filter((e) => e.structure && (e.profile?.status ?? 'Active') === 'Active')
  const [month, setMonth] = useState(currentMonth())
  const [selected, setSelected] = useState<string[]>(eligible.map((e) => e.id))
  const [workingDays, setWorkingDays] = useState('')
  const [status, setStatus] = useState<SalarySlipStatus>('Issued')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (selected.length === 0) return setError('Select at least one employee.')
    const days = workingDays === '' ? null : Number(workingDays)
    void guarded(setSaving, setError, () => onGenerate({ month, userIds: selected, workingDays: days, paidDays: days, status }))
  }

  return (
    <Modal title="Generate Salary Slips" onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Month">
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="input" />
          </Field>
          <Field label="Working days (optional)">
            <input type="number" min="0" max="31" value={workingDays} onChange={(e) => setWorkingDays(e.target.value)} className="input" />
          </Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as SalarySlipStatus)} className="input">
              {salarySlipStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Employees & staff ({selected.length} selected)</span>
            <button type="button" onClick={() => setSelected(selected.length === eligible.length ? [] : eligible.map((e) => e.id))} className="text-xs font-medium text-indigo-600 hover:underline">
              {selected.length === eligible.length ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            {eligible.map((e) => (
              <label key={e.id} className="flex items-center gap-2 rounded px-1 py-0.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">
                <input type="checkbox" checked={selected.includes(e.id)} onChange={() => setSelected((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))} />
                {e.name}
              </label>
            ))}
            {eligible.length === 0 && <p className="text-sm text-slate-400">No active employees or staff with a salary set yet. Set salaries in the “Salary structure” tab first.</p>}
          </div>
        </div>
        <p className="text-xs text-slate-400">Slips use each employee's current salary. Anyone who already has a slip for this month is skipped, never overwritten.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Buttons saving={saving} label="Generate slips" onClose={onClose} />
      </form>
    </Modal>
  )
}
