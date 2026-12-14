import { useState } from 'react'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  size?: number
  showNumber?: boolean
}

// Read-only (no onChange) shows `value` as filled/half-ish stars (rounded to
// the nearest star, since avgRating can be fractional). Interactive (with
// onChange) is a 1-5 click-to-rate input.
export default function StarRating({ value, onChange, size = 16, showNumber }: StarRatingProps) {
  const [hover, setHover] = useState(0)
  const interactive = !!onChange
  const display = interactive && hover > 0 ? hover : Math.round(value)

  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => interactive && setHover(n)}
          onMouseLeave={() => interactive && setHover(0)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={n <= display ? '#f59e0b' : 'none'}
            stroke={n <= display ? '#f59e0b' : '#cbd5e1'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8l-6.2 3.3 1.2-6.9-5-4.9 6.9-1L12 2Z" />
          </svg>
        </button>
      ))}
      {showNumber && <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">{value.toFixed(1)}</span>}
    </span>
  )
}
