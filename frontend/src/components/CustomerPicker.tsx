import { useMemo, useState } from 'react'
import type { Customer } from '../lib/customers'

interface CustomerPickerProps {
  customers: Customer[]
  value: string
  onChange: (customerId: string) => void
  placeholder?: string
  optional?: boolean
}

// Search-then-pick list of customers — same interaction used wherever a
// form needs to attach a specific customer (scheduling a visit, rating an
// artist for their work on a project).
export default function CustomerPicker({ customers, value, onChange, placeholder = 'Search by name or area…', optional }: CustomerPickerProps) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const sorted = customers.slice().sort((a, b) => a.name.localeCompare(b.name))
    if (!q) return sorted
    return sorted.filter((c) => c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q))
  }, [customers, search])

  const selected = customers.find((c) => c.id === value)

  return (
    <div>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={placeholder} className="input" />
      <div className="mt-2 max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
        {optional && (
          <button
            type="button"
            onClick={() => onChange('')}
            className={`block w-full truncate px-3 py-1.5 text-left text-sm ${
              value === '' ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            None / not tied to a project
          </button>
        )}
        {filtered.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onChange(c.id)}
            className={`block w-full truncate px-3 py-1.5 text-left text-sm ${
              value === c.id
                ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {c.name} · {c.area}
          </button>
        ))}
        {filtered.length === 0 && <p className="px-3 py-2 text-sm text-slate-400">No customers match.</p>}
      </div>
      {selected && <p className="mt-1 text-xs text-emerald-600">Selected: {selected.name}</p>}
    </div>
  )
}
