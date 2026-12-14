import { useEffect, useState, type ReactNode } from 'react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function startOfMonth(dateStr: string): Date {
  const [y, m] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, 1)
}

interface CalendarProps {
  selectedDate?: string | null
  onSelectDate: (dateStr: string) => void
  // Extra content rendered under the day number — e.g. a meeting link list.
  // Receives the cell's date and whether it falls in the currently displayed
  // month.
  renderDay?: (dateStr: string, inCurrentMonth: boolean) => ReactNode
  // Set this (e.g. from a "jump to date" search box) to move the displayed
  // month to wherever that date falls, even though the month itself is
  // otherwise just internal state.
  focusDate?: string | null
}

// A plain month-grid calendar. Sundays are tinted red as a holiday cue only
// — nothing here stops a meeting from being scheduled on one.
export default function Calendar({ selectedDate, onSelectDate, renderDay, focusDate }: CalendarProps) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  useEffect(() => {
    if (focusDate) setCursor(startOfMonth(focusDate))
  }, [focusDate])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = firstOfMonth.getDay() // 0 = Sunday
  const gridStart = new Date(year, month, 1 - startOffset)

  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
    return { date: d, dateStr: toDateStr(d), inCurrentMonth: d.getMonth() === month, isSunday: d.getDay() === 0 }
  })

  const now = new Date()
  const today = toDateStr(now)
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth()

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          aria-label="Previous month"
        >
          <ChevronIcon direction="left" />
        </button>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            {firstOfMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </h3>
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Today
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          aria-label="Next month"
        >
          <ChevronIcon direction="right" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {WEEKDAYS.map((w) => (
          <div key={w} className={`py-1 ${w === 'Sun' ? 'text-red-400 dark:text-red-500' : ''}`}>
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map(({ date, dateStr, inCurrentMonth, isSunday }) => (
          <button
            key={dateStr}
            type="button"
            onClick={() => onSelectDate(dateStr)}
            className={`flex min-h-[76px] flex-col items-start gap-0.5 overflow-hidden rounded-lg border p-1.5 text-sm transition-colors ${
              !inCurrentMonth
                ? 'border-transparent text-slate-300 dark:text-slate-700'
                : dateStr === selectedDate
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950'
                  : isSunday
                    ? 'border-red-100 bg-red-50/60 hover:bg-red-50 dark:border-red-950 dark:bg-red-950/20 dark:hover:bg-red-950/30'
                    : dateStr === today
                      ? 'border-indigo-200 bg-white hover:bg-slate-50 dark:border-indigo-900 dark:bg-slate-900 dark:hover:bg-slate-800'
                      : 'border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
            }`}
          >
            <span
              className={`self-center ${
                dateStr === today
                  ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                  : isSunday && inCurrentMonth
                    ? 'font-medium text-red-500 dark:text-red-400'
                    : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {date.getDate()}
            </span>
            {inCurrentMonth && <div className="w-full flex-1">{renderDay?.(dateStr, inCurrentMonth)}</div>}
          </button>
        ))}
      </div>
    </div>
  )
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}
