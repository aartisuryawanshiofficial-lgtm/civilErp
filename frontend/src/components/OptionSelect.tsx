import { useState, type KeyboardEvent } from 'react'
import { addDropdownOption, MAX_OPTION_LENGTH, mergeOptions, useDropdownOptions, type DropdownListKey } from '../lib/dropdownOptions'

const ADD_VALUE = '__add_custom_option__'

type Option = string | { value: string; label: string }

interface OptionSelectProps {
  // Which custom-option list this dropdown uses (shared by every dropdown of
  // the same kind, e.g. all payment-mode dropdowns).
  listKey: DropdownListKey
  // The built-in options, shown first.
  options: readonly Option[]
  value: string
  onChange: (value: string) => void
  // Adds a first option with value '' (e.g. "Not set", "Select…").
  emptyLabel?: string
  className?: string
  disabled?: boolean
  ariaLabel?: string
}

// A normal <select> plus the firm's custom options and, for the admin and
// staff with the "Add Dropdown Options" permission, a "+ Add new option…"
// entry that turns the dropdown into a small input to add a value. The new
// value is saved for the whole firm and selected right away.
export default function OptionSelect({ listKey, options, value, onChange, emptyLabel, className = 'input', disabled, ariaLabel }: OptionSelectProps) {
  const { options: custom, canAdd } = useDropdownOptions()
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const builtinValues = options.map((o) => (typeof o === 'string' ? o : o.value))
  const labelOf = (v: string) => {
    const o = options.find((x) => (typeof x === 'string' ? x : x.value) === v)
    return o === undefined || typeof o === 'string' ? v : o.label
  }
  const all = mergeOptions(
    builtinValues,
    custom.filter((o) => o.listKey === listKey).map((o) => o.value),
  )
  // Keep a saved value visible even if its custom option was removed since.
  if (value && !all.includes(value)) all.push(value)

  async function save() {
    const v = draft.trim().replace(/\s+/g, ' ')
    if (!v) return setError('Enter the new option.')
    if (v.length > MAX_OPTION_LENGTH) return setError(`At most ${MAX_OPTION_LENGTH} characters.`)
    const existing = all.find((x) => x.toLowerCase() === v.toLowerCase())
    if (existing) {
      onChange(existing)
      return close()
    }
    setSaving(true)
    setError('')
    try {
      const row = await addDropdownOption(listKey, v)
      onChange(row.value)
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the option.')
    } finally {
      setSaving(false)
    }
  }

  function close() {
    setAdding(false)
    setDraft('')
    setError('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Never submit the surrounding form from here.
    if (e.key === 'Enter') {
      e.preventDefault()
      void save()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  if (adding) {
    return (
      <div>
        <div className="flex items-center gap-1.5">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={MAX_OPTION_LENGTH}
            placeholder="New option…"
            className={`${className} min-w-0 flex-1`}
            aria-label={ariaLabel ? `New ${ariaLabel} option` : 'New option'}
          />
          <button type="button" onClick={() => void save()} disabled={saving} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? '…' : 'Add'}
          </button>
          <button type="button" onClick={close} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    )
  }

  return (
    <select
      value={value}
      onChange={(e) => (e.target.value === ADD_VALUE ? setAdding(true) : onChange(e.target.value))}
      className={className}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
      {all.map((v) => (
        <option key={v} value={v}>
          {labelOf(v)}
        </option>
      ))}
      {canAdd && <option value={ADD_VALUE}>+ Add new option…</option>}
    </select>
  )
}
