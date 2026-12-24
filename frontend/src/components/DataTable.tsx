import { useMemo, useState, type ReactNode } from 'react'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  // Omit for an actions/non-sortable column.
  sortValue?: (row: T) => string | number
  align?: 'left' | 'right' | 'center'
  headerClassName?: string
  cellClassName?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowKey: (row: T) => string
  // Text a row matches against when the user types in the search box —
  // omit to hide the search box entirely.
  searchValue?: (row: T) => string
  searchPlaceholder?: string
  defaultSortKey?: string
  defaultSortDir?: 'asc' | 'desc'
  pageSize?: number
  emptyMessage?: string
  onRowClick?: (row: T) => void
}

const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' } as const

export default function DataTable<T>({
  columns,
  data,
  getRowKey,
  searchValue,
  searchPlaceholder = 'Search…',
  defaultSortKey,
  defaultSortDir = 'asc',
  pageSize = 10,
  emptyMessage = 'No records found.',
  onRowClick,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState(defaultSortKey)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q || !searchValue) return data
    return data.filter((row) => searchValue(row).toLowerCase().includes(q))
  }, [data, search, searchValue])

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sortKey)
    if (!col?.sortValue) return filtered
    const withSort = filtered.map((row) => ({ row, v: col.sortValue!(row) }))
    withSort.sort((a, b) => {
      if (a.v < b.v) return sortDir === 'asc' ? -1 : 1
      if (a.v > b.v) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return withSort.map((x) => x.row)
  }, [filtered, columns, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function handleSort(col: DataTableColumn<T>) {
    if (!col.sortValue) return
    if (sortKey === col.key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(col.key)
      setSortDir('asc')
    }
    setPage(1)
  }

  return (
    <div>
      {searchValue && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            className="input w-full sm:w-64"
          />
          <p className="text-xs text-slate-400">
            {sorted.length} {sorted.length === 1 ? 'row' : 'rows'}
          </p>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col)}
                  className={`px-4 py-3 ${alignClass[col.align ?? 'left']} ${col.headerClassName ?? ''} ${
                    col.sortValue ? 'cursor-pointer select-none hover:text-slate-600 dark:hover:text-slate-200' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortValue && sortKey === col.key && <SortIcon dir={sortDir} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {pageRows.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={onRowClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800' : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 ${alignClass[col.align ?? 'left']} ${col.cellClassName ?? ''}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-300 px-2.5 py-1 font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-300 px-2.5 py-1 font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SortIcon({ dir }: { dir: 'asc' | 'desc' }) {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {dir === 'asc' ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
    </svg>
  )
}
