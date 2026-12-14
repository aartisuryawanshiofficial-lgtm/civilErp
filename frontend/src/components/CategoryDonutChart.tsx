// A small donut chart for "amount by category" breakdowns (currently Office
// Expenses). Categorical hues are the validated default order from the
// dataviz palette, assigned in that fixed order — never re-sorted by value —
// so a category keeps its color across reloads. More than 6 categories fold
// the smallest tail into a neutral "Other" slice rather than cycling hues.
import { useId, useState } from 'react'

const HUES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']
const OTHER_COLOR = '#94a3b8'
const MAX_SLICES = 6

export interface DonutDatum {
  category: string
  total: number
}

interface CategoryDonutChartProps {
  data: DonutDatum[]
  formatValue: (n: number) => string
  selected: string | null
  onSelect: (category: string | null) => void
}

interface Slice extends DonutDatum {
  color: string
  pct: number
  startAngle: number
  endAngle: number
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function donutSlicePath(cx: number, cy: number, outerR: number, innerR: number, startAngle: number, endAngle: number) {
  // Clamp a full circle just shy of 360° — the arc commands below are
  // degenerate (start === end point) at exactly 360°.
  const end = endAngle - startAngle >= 359.999 ? startAngle + 359.999 : endAngle
  const largeArc = end - startAngle > 180 ? 1 : 0
  const outerStart = polarToCartesian(cx, cy, outerR, end)
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle)
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle)
  const innerStart = polarToCartesian(cx, cy, innerR, end)
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ')
}

export default function CategoryDonutChart({ data, formatValue, selected, onSelect }: CategoryDonutChartProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const gradientId = useId()

  const grandTotal = data.reduce((sum, d) => sum + d.total, 0)
  if (grandTotal <= 0) return null

  const shown = data.slice(0, MAX_SLICES)
  const rest = data.slice(MAX_SLICES)
  const restTotal = rest.reduce((sum, d) => sum + d.total, 0)

  const parts = shown.map((d, i) => ({ ...d, color: HUES[i] }))
  if (restTotal > 0) parts.push({ category: 'Other', total: restTotal, color: OTHER_COLOR })

  const slices: Slice[] = parts.reduce<{ list: Slice[]; angle: number }>(
    (acc, d) => {
      const pct = d.total / grandTotal
      const startAngle = acc.angle
      const endAngle = startAngle + pct * 360
      return { list: [...acc.list, { ...d, pct, startAngle, endAngle }], angle: endAngle }
    },
    { list: [], angle: 0 },
  ).list

  const active = hovered ?? selected
  const activeSlice = slices.find((s) => s.category === active) ?? null
  const cx = 80
  const cy = 80
  const outerR = 70
  const innerR = 44

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
      <svg
        viewBox="0 0 160 160"
        className="h-44 w-44 shrink-0 sm:h-48 sm:w-48"
        role="img"
        aria-label="Expense breakdown by category"
      >
        <defs>
          <filter id={`${gradientId}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0f172a" floodOpacity="0.12" />
          </filter>
        </defs>
        <g>
          {slices.map((s) => {
            const isActive = active === s.category
            const pulled = isActive ? 3 : 0
            const mid = (s.startAngle + s.endAngle) / 2
            const offset = pulled ? polarToCartesian(0, 0, pulled, mid) : { x: 0, y: 0 }
            return (
              <path
                key={s.category}
                d={donutSlicePath(cx, cy, outerR, innerR, s.startAngle, s.endAngle)}
                fill={s.color}
                opacity={active && !isActive ? 0.35 : 1}
                transform={`translate(${offset.x} ${offset.y})`}
                style={{ cursor: 'pointer', transition: 'opacity 150ms, transform 150ms' }}
                filter={isActive ? `url(#${gradientId}-shadow)` : undefined}
                stroke="#ffffff"
                strokeWidth={2}
                onMouseEnter={() => setHovered(s.category)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect(selected === s.category ? null : s.category)}
              >
                <title>
                  {s.category}: {formatValue(s.total)} ({Math.round(s.pct * 100)}%)
                </title>
              </path>
            )
          })}
        </g>
        <text x={cx} y={cy - 6} textAnchor="middle" className="fill-slate-400" style={{ font: '600 9px Inter, sans-serif' }}>
          {activeSlice ? activeSlice.category : 'Total'}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" className="fill-slate-900" style={{ font: '700 15px Inter, sans-serif' }}>
          {formatValue(activeSlice ? activeSlice.total : grandTotal)}
        </text>
      </svg>

      <ul className="w-full min-w-0 space-y-1.5">
        {slices.map((s) => {
          const isActive = active === s.category
          const clickable = s.category !== 'Other'
          return (
            <li key={s.category}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onSelect(selected === s.category ? null : s.category)}
                onMouseEnter={() => setHovered(s.category)}
                onMouseLeave={() => setHovered(null)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${
                  clickable ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'
                } ${isActive ? 'bg-slate-50' : ''}`}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                <span className={`min-w-0 flex-1 truncate ${isActive ? 'font-medium text-slate-900' : 'text-slate-600'}`}>
                  {s.category}
                </span>
                <span className="shrink-0 text-xs text-slate-400">{Math.round(s.pct * 100)}%</span>
                <span className={`shrink-0 font-semibold ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                  {formatValue(s.total)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
