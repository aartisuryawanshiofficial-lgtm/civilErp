import { useEffect, useRef, useState } from 'react'

interface SearchableSelectProps {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
  className?: string
}

// A typeable dropdown: type to filter the suggestion list, click one to pick
// it, or — if nothing matches — pick "+ Add '<text>'" to use exactly what
// was typed as a brand new option. Closes on outside click or Escape.
export default function SearchableSelect({ value, onChange, options, placeholder, className }: SearchableSelectProps) {
  const [query, setQuery] = useState(value)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => setQuery(value), [value])

  useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        // Keep what was typed (a custom value) instead of silently throwing
        // it away when the user clicks elsewhere without picking "+ Add".
        const typed = query.trim()
        if (typed && typed !== value) onChange(typed)
        else setQuery(value)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open, value, query, onChange])

  const q = query.trim().toLowerCase()
  const filtered = q ? options.filter((o) => o.toLowerCase().includes(q)) : options
  const exactMatch = options.some((o) => o.toLowerCase() === q)

  function pick(v: string) {
    onChange(v)
    setQuery(v)
    setOpen(false)
  }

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
            setOpen(false)
            setQuery(value)
          } else if (e.key === 'Enter') {
            e.preventDefault()
            if (filtered[0]) pick(filtered[0])
            else if (query.trim()) pick(query.trim())
          }
        }}
        placeholder={placeholder}
        className="input w-full text-sm"
      />
      {open && (
        <div className="absolute z-20 mt-1 max-h-56 w-full min-w-[180px] overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          {filtered.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => pick(o)}
              className="block w-full truncate px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {o}
            </button>
          ))}
          {query.trim() && !exactMatch && (
            <button
              type="button"
              onClick={() => pick(query.trim())}
              className="block w-full truncate px-3 py-1.5 text-left text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-700"
            >
              + Add "{query.trim()}"
            </button>
          )}
          {filtered.length === 0 && !query.trim() && <p className="px-3 py-1.5 text-sm text-slate-400">No suggestions — start typing.</p>}
        </div>
      )}
    </div>
  )
}
