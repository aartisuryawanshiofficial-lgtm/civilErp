import { useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import ConfirmDialog from '../components/ConfirmDialog'
import { addDropdownOption, deleteDropdownOption, MAX_OPTION_LENGTH, useDropdownOptions, type DropdownOptionRow } from '../lib/dropdownOptions'

// Admin > Dropdown Options: every custom value the firm has added to its
// dropdowns, grouped by dropdown. New values are normally added right from
// the dropdown ("+ Add new option…"); here the admin can also add one ahead
// of time, or remove one that was added by mistake.
export default function DropdownOptions() {
  const { options, lists } = useDropdownOptions()
  const [deleting, setDeleting] = useState<DropdownOptionRow | null>(null)
  const [error, setError] = useState('')

  const total = options.length

  return (
    <DashboardShell title="Admin">
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Dropdown Options</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Custom values added to the system's dropdowns ({total}). Anyone allowed can add one from the dropdown itself with “+ Add new option…”. Staff need the
          “Add Dropdown Options” permission in the{' '}
          <Link to="/admin/permissions" className="font-medium text-indigo-600 hover:underline">
            Permission Matrix
          </Link>
          . Removing an option only stops it being offered; records that already use it keep their value.
        </p>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {Object.entries(lists).map(([listKey, label]) => (
          <ListCard
            key={listKey}
            listKey={listKey}
            label={label}
            rows={options.filter((o) => o.listKey === listKey)}
            onDelete={(row) => {
              setError('')
              setDeleting(row)
            }}
          />
        ))}
      </div>

      {deleting && (
        <ConfirmDialog
          title={`Remove “${deleting.value}”?`}
          message="It will no longer be offered in this dropdown. Records that already use it keep their value."
          confirmLabel="Remove"
          onConfirm={async () => {
            try {
              await deleteDropdownOption(deleting.id)
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Could not remove the option.')
            }
            setDeleting(null)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </DashboardShell>
  )
}

function ListCard({ listKey, label, rows, onDelete }: { listKey: string; label: string; rows: DropdownOptionRow[]; onDelete: (row: DropdownOptionRow) => void }) {
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function add() {
    const v = draft.trim()
    if (!v) return
    setSaving(true)
    setError('')
    try {
      await addDropdownOption(listKey, v)
      setDraft('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the option.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {rows.map((row) => (
          <span key={row.id} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {row.value}
            <button type="button" onClick={() => onDelete(row)} className="text-indigo-400 hover:text-red-600" aria-label={`Remove ${row.value}`}>
              ✕
            </button>
          </span>
        ))}
        {rows.length === 0 && <span className="text-xs text-slate-400">No custom options yet.</span>}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void add()
        }}
      >
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={MAX_OPTION_LENGTH} placeholder="Add an option…" className="input flex-1 text-sm" aria-label={`New ${label} option`} />
        <button type="submit" disabled={saving || !draft.trim()} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
          Add
        </button>
      </form>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
