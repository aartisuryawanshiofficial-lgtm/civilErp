import type { AgreementItem } from '../lib/customers'
import { agreementSections, suggestedAgreementItems } from '../data/agreementItems'

// Shared by CustomerFormModal (while registering) and CustomerDetail's
// Agreement tab (adding more later) — a fully dynamic list of scope-of-work
// items. Both the section and the name are freely editable, so a brand new
// line never waits on a code change.
const allSuggestions = [...new Set(agreementSections.flatMap((s) => suggestedAgreementItems[s]))]

interface AgreementItemsEditorProps {
  items: AgreementItem[]
  onChange: (items: AgreementItem[]) => void
}

export default function AgreementItemsEditor({ items, onChange }: AgreementItemsEditorProps) {
  function updateItem(i: number, patch: Partial<AgreementItem>) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  }
  function addItem() {
    onChange([...items, { section: items[items.length - 1]?.section ?? 'Construction', name: '', value: '' }])
  }
  function removeItem(i: number) {
    onChange(items.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-2">
      <datalist id="agreement-item-suggestions">
        {allSuggestions.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {items.map((item, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
          <select
            value={item.section}
            onChange={(e) => updateItem(i, { section: e.target.value })}
            className="input w-auto text-sm"
          >
            {agreementSections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            value={item.name}
            onChange={(e) => updateItem(i, { name: e.target.value })}
            list="agreement-item-suggestions"
            placeholder="Item, e.g. Column work"
            className="input min-w-[140px] flex-1 text-sm"
          />
          <input
            value={item.value ?? ''}
            onChange={(e) => updateItem(i, { value: e.target.value })}
            placeholder="Value / spec, e.g. RCC M20"
            className="input w-40 text-sm"
          />
          <button type="button" onClick={() => removeItem(i)} className="shrink-0 text-slate-400 hover:text-red-500" aria-label="Remove item">
            ✕
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        + Add item
      </button>
      {items.length === 0 && <p className="text-xs text-slate-400">No scope-of-work items yet — add as many as this agreement needs.</p>}
    </div>
  )
}
