import { useEffect, useRef, useState } from 'react'
import {
  addCatalogMaterial,
  deleteCatalogMaterial,
  renameCatalogMaterial,
  type MaterialCatalogItem,
} from '../lib/vendors'

interface MaterialNameSelectProps {
  value: string
  onChange: (name: string) => void
  /** The firm's editable material list. */
  catalog: MaterialCatalogItem[]
  /** Called after the list changed, so the parent can reload it. */
  onCatalogChanged: (change?: { renamedFrom: string; renamedTo: string }) => void
  /** Names typed elsewhere in the same form, not saved to the list yet. */
  extraOptions?: string[]
  placeholder?: string
  className?: string
}

// Typeable material dropdown backed by the firm's own material list:
// pick a material, add a custom one ("+ Add custom material", always
// visible), or rename / remove any material in the list.
export default function MaterialNameSelect({
  value,
  onChange,
  catalog,
  onCatalogChanged,
  extraOptions = [],
  placeholder,
  className,
}: MaterialNameSelectProps) {
  const [query, setQuery] = useState(value)
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => setQuery(value), [value])

  function close() {
    setOpen(false)
    setAdding(false)
    setEditingId(null)
    setError('')
  }

  useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        // Keep a typed custom name rather than throwing it away.
        const typed = query.trim()
        if (typed && typed !== value) onChange(typed)
        else setQuery(value)
        close()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open, query, value, onChange])

  const q = query.trim().toLowerCase()
  const catalogNames = new Set(catalog.map((c) => c.name.toLowerCase()))
  const extras = [...new Set(extraOptions.map((n) => n.trim()).filter((n) => n && !catalogNames.has(n.toLowerCase())))]
  const matches = (name: string) => !q || name.toLowerCase().includes(q)
  const filteredCatalog = catalog.filter((c) => matches(c.name))
  const filteredExtras = extras.filter(matches)
  const exactMatch = catalogNames.has(q) || extras.some((n) => n.toLowerCase() === q)

  function pick(name: string) {
    onChange(name)
    setQuery(name)
    close()
  }

  async function run(action: () => Promise<void>, fallback: string) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback)
    } finally {
      setBusy(false)
    }
  }

  function startAdding() {
    setEditingId(null)
    setAdding(true)
    setNewName(exactMatch ? '' : query.trim())
    setError('')
  }

  function saveNew() {
    const name = newName.trim()
    if (!name) return setError('Enter a material name.')
    void run(async () => {
      const item = await addCatalogMaterial(name)
      onCatalogChanged()
      pick(item.name)
    }, 'Could not add the material.')
  }

  function startEdit(item: MaterialCatalogItem) {
    setAdding(false)
    setEditingId(item.id)
    setEditName(item.name)
    setError('')
  }

  function saveEdit(item: MaterialCatalogItem) {
    const name = editName.trim()
    if (!name) return setError('Enter a material name.')
    if (name === item.name) return setEditingId(null)
    void run(async () => {
      await renameCatalogMaterial(item.id, name)
      setEditingId(null)
      // The parent switches any row showing the old name to the new one.
      onCatalogChanged({ renamedFrom: item.name, renamedTo: name })
    }, 'Could not rename the material.')
  }

  function remove(item: MaterialCatalogItem) {
    if (!window.confirm(`Remove "${item.name}" from the material list?\n\nVendors that already list it keep it.`)) return
    void run(async () => {
      await deleteCatalogMaterial(item.id)
      onCatalogChanged()
    }, 'Could not remove the material.')
  }

  const iconBtn = 'shrink-0 rounded px-1.5 py-0.5 text-xs disabled:opacity-50'

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`}>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setQuery(value)
            close()
          } else if (e.key === 'Enter') {
            e.preventDefault()
            const exact = [...catalog.map((c) => c.name), ...extras].find((n) => n.toLowerCase() === q)
            if (exact) pick(exact)
            else if (filteredCatalog[0]) pick(filteredCatalog[0].name)
            else if (query.trim()) pick(query.trim())
          }
        }}
        placeholder={placeholder}
        className="input w-full text-sm"
      />
      {open && (
        <div className="absolute z-20 mt-1 w-full min-w-[260px] rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <div className="max-h-56 overflow-y-auto py-1">
            {filteredCatalog.map((item) =>
              editingId === item.id ? (
                <div key={item.id} className="flex items-center gap-1 px-2 py-1">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        saveEdit(item)
                      } else if (e.key === 'Escape') setEditingId(null)
                    }}
                    className="input min-w-0 flex-1 py-1 text-sm"
                    autoFocus
                  />
                  <button type="button" disabled={busy} onClick={() => saveEdit(item)} className={`${iconBtn} bg-indigo-600 font-semibold text-white hover:bg-indigo-700`}>
                    Save
                  </button>
                  <button type="button" disabled={busy} onClick={() => setEditingId(null)} className={`${iconBtn} text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700`}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div key={item.id} className="group flex items-center hover:bg-indigo-50 dark:hover:bg-slate-700">
                  <button
                    type="button"
                    onClick={() => pick(item.name)}
                    className="min-w-0 flex-1 truncate px-3 py-1.5 text-left text-sm text-slate-700 dark:text-slate-200"
                  >
                    {item.name}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startEdit(item)}
                    title={`Edit "${item.name}"`}
                    aria-label={`Edit ${item.name}`}
                    className={`${iconBtn} text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-slate-600`}
                  >
                    ✎ Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(item)}
                    title={`Remove "${item.name}"`}
                    aria-label={`Remove ${item.name}`}
                    className={`${iconBtn} mr-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-slate-600`}
                  >
                    ✕
                  </button>
                </div>
              ),
            )}
            {filteredExtras.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => pick(name)}
                className="block w-full truncate px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {name} <span className="text-xs text-slate-400">(new)</span>
              </button>
            ))}
            {filteredCatalog.length === 0 && filteredExtras.length === 0 && (
              <p className="px-3 py-1.5 text-sm text-slate-400">{q ? 'No matching material.' : 'No materials in the list yet.'}</p>
            )}
          </div>

          <div className="border-t border-slate-100 p-2 dark:border-slate-700">
            {adding ? (
              <div className="flex items-center gap-1">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      saveNew()
                    } else if (e.key === 'Escape') setAdding(false)
                  }}
                  placeholder="New material name"
                  className="input min-w-0 flex-1 py-1 text-sm"
                  autoFocus
                />
                <button type="button" disabled={busy} onClick={saveNew} className={`${iconBtn} bg-indigo-600 font-semibold text-white hover:bg-indigo-700`}>
                  Add
                </button>
                <button type="button" disabled={busy} onClick={() => setAdding(false)} className={`${iconBtn} text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700`}>
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startAdding}
                className="w-full rounded-md px-2 py-1.5 text-left text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-700"
              >
                {query.trim() && !exactMatch ? `+ Add "${query.trim()}" as a custom material` : '+ Add custom material'}
              </button>
            )}
            {error && <p className="mt-1 px-1 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
