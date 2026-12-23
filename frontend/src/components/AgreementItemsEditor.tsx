import type { AgreementItem } from '../lib/customers'
import { listAgreementItemNames } from '../lib/customers'
import { agreementSections, suggestedAgreementItems } from '../data/agreementItems'
import SearchableSelect from './SearchableSelect'
import { useAsyncData } from '../lib/useAsyncData'
import OptionSelect from './OptionSelect'

interface AgreementItemsEditorProps {
  items: AgreementItem[]
  onChange: (items: AgreementItem[]) => void
}

export default function AgreementItemsEditor({ items, onChange }: AgreementItemsEditorProps) {
  // Item names anyone at this firm has typed before, per section — merged
  // with the static starter suggestions so a brand new one (typed via
  // SearchableSelect's "+ Add" option and saved with the customer) shows up
  // for everyone next time, exactly like Expenses' category suggestions.
  const { data: usedNames } = useAsyncData<Record<string, string[]>>(() => listAgreementItemNames(), [], {})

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
      {items.map((item, i) => {
        const starter = suggestedAgreementItems[item.section as keyof typeof suggestedAgreementItems] ?? []
        const used = usedNames[item.section] ?? []
        // Names typed into OTHER rows of this same form, same section — so
        // a brand new item added on one line is immediately pickable on the
        // next line too, without waiting on a save + reload round-trip.
        const inProgress = items
          .filter((other, idx) => idx !== i && other.section === item.section && other.name.trim())
          .map((other) => other.name.trim())
        const suggestions = [...new Set([...starter, ...used, ...inProgress])].sort((a, b) => a.localeCompare(b))

        return (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <div className="w-auto">
              <OptionSelect
                listKey="agreementSection"
                options={agreementSections}
                value={item.section}
                onChange={(section) => updateItem(i, { section, name: '' })}
                className="input w-auto text-sm"
                ariaLabel="Section"
              />
            </div>

            <SearchableSelect
              value={item.name}
              onChange={(name) => updateItem(i, { name })}
              options={suggestions}
              placeholder="Search or add an item…"
              className="min-w-[160px] flex-1"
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
        )
      })}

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
