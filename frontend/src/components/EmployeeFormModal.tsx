import { useState, type FormEvent, type ReactNode } from 'react'
import Modal from './Modal'
import { employeeStatuses, employmentTypes, type Employee, type PersonInput, type PersonKind, type StaffProfile } from '../lib/staffDetails'
import OptionSelect from './OptionSelect'
import type { DropdownListKey } from '../lib/dropdownOptions'

interface EmployeeFormModalProps {
  kind: PersonKind
  initial?: Employee | null
  onClose: () => void
  onSave: (data: PersonInput & { name: string; username: string; password: string }) => Promise<void>
}

const PROFILE_KEYS: (keyof StaffProfile)[] = [
  'employeeCode', 'designation', 'department', 'employmentType', 'status', 'dateOfJoining', 'dateOfBirth', 'gender',
  'bloodGroup', 'phone', 'alternatePhone', 'email', 'address', 'city', 'state', 'pincode', 'emergencyContactName',
  'emergencyContactPhone', 'emergencyContactRelation', 'panNumber', 'aadhaarNumber', 'bankName', 'bankAccountNumber',
  'bankIfsc', 'notes',
]

// Add / edit a staff member or an employee: login (name, username,
// password) plus their personal, contact, job, ID and bank details.
// Employees also get their "Send note" switch here.
export default function EmployeeFormModal({ kind, initial, onClose, onSave }: EmployeeFormModalProps) {
  const noun = kind === 'employee' ? 'Employee' : 'Staff Member'
  const [sendNotes, setSendNotes] = useState(initial?.sendNotes ?? true)
  const [name, setName] = useState(initial?.name ?? '')
  const [username, setUsername] = useState(initial?.username ?? '')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState<Record<string, string>>(() => {
    const p: Record<string, string> = {}
    for (const k of PROFILE_KEYS) p[k] = (initial?.profile?.[k] as string | null) ?? ''
    if (!p.status) p.status = 'Active'
    return p
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (key: keyof StaffProfile) => (value: string) => setProfile((p) => ({ ...p, [key]: value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (!name.trim() || !username.trim()) return setError('Name and login username are required.')
    if (!initial && password.length < 6) return setError(`Set a password of at least 6 characters for the ${noun.toLowerCase()} login.`)
    if (initial && password && password.length < 6) return setError('The new password must be at least 6 characters.')
    setSaving(true)
    setError('')
    try {
      await onSave({ ...profile, name: name.trim(), username: username.trim(), password, ...(kind === 'employee' ? { sendNotes } : {}) })
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not save the ${noun.toLowerCase()}.`)
      setSaving(false)
    }
  }

  const field = (key: keyof StaffProfile, label: string, props: { type?: string; placeholder?: string } = {}) => (
    <Field label={label}>
      <input type={props.type ?? 'text'} value={profile[key]} onChange={(e) => set(key)(e.target.value)} placeholder={props.placeholder} className="input" />
    </Field>
  )
  // With a listKey the dropdown also offers the firm's custom options and
  // "+ Add new option…" (see OptionSelect). Status stays a fixed list.
  const select = (key: keyof StaffProfile, label: string, options: readonly string[], listKey?: DropdownListKey, empty = 'Select…') => (
    <Field label={label}>
      {listKey ? (
        <OptionSelect listKey={listKey} options={options} value={profile[key]} onChange={set(key)} emptyLabel={empty} ariaLabel={label} />
      ) : (
      <select value={profile[key]} onChange={(e) => set(key)(e.target.value)} className="input">
        {key !== 'status' && <option value="">{empty}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      )}
    </Field>
  )

  return (
    <Modal title={initial ? `Edit ${noun} · ${initial.name}` : `Add ${noun}`} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[72vh] space-y-5 overflow-y-auto pr-1">
        <Section title="Login access">
          <Field label="Full name *">
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Ravi Kumar" />
          </Field>
          <Field label="Login username *">
            <input value={username} onChange={(e) => setUsername(e.target.value)} className="input" placeholder="e.g. ravi or ravi@firm.com" autoComplete="off" />
          </Field>
          <Field label={initial ? 'New password (leave blank to keep)' : 'Password *'}>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" />
          </Field>
          {select('status', 'Status', employeeStatuses)}
          {kind === 'employee' && (
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2 dark:text-slate-300">
              <input type="checkbox" checked={sendNotes} onChange={(e) => setSendNotes(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
              Can send notes to the admin from their portal
            </label>
          )}
        </Section>
        {kind === 'employee' && !initial && (
          <p className="-mt-3 text-xs text-slate-400">This login opens only the employee's own salary portal: their salary slips (view, print, download) and notes.</p>
        )}

        <Section title="Job details">
          {field('employeeCode', 'Employee code', { placeholder: 'e.g. EMP001' })}
          {field('designation', 'Designation', { placeholder: 'e.g. Site Engineer' })}
          {field('department', 'Department', { placeholder: 'e.g. Projects' })}
          {select('employmentType', 'Employment type', employmentTypes, 'employmentType')}
          {field('dateOfJoining', 'Date of joining', { type: 'date' })}
        </Section>

        <Section title="Personal details">
          {field('dateOfBirth', 'Date of birth', { type: 'date' })}
          {select('gender', 'Gender', ['Male', 'Female', 'Other'], 'gender')}
          {select('bloodGroup', 'Blood group', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], 'bloodGroup')}
        </Section>

        <Section title="Contact details">
          {field('phone', 'Mobile number', { placeholder: 'e.g. 9876543210' })}
          {field('alternatePhone', 'Alternate number')}
          {field('email', 'Email', { type: 'email' })}
          {field('address', 'Address')}
          {field('city', 'City')}
          {field('state', 'State')}
          {field('pincode', 'PIN code')}
        </Section>

        <Section title="Emergency contact">
          {field('emergencyContactName', 'Name')}
          {field('emergencyContactPhone', 'Phone')}
          {field('emergencyContactRelation', 'Relation', { placeholder: 'e.g. Father' })}
        </Section>

        <Section title="ID & bank details">
          {field('panNumber', 'PAN')}
          {field('aadhaarNumber', 'Aadhaar number')}
          {field('bankName', 'Bank name')}
          {field('bankAccountNumber', 'Bank account number')}
          {field('bankIfsc', 'IFSC code')}
        </Section>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Notes</span>
          <textarea value={profile.notes} onChange={(e) => set('notes')(e.target.value)} rows={2} className="input" />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? 'Saving…' : initial ? 'Save changes' : `Add ${noun.toLowerCase()}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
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
