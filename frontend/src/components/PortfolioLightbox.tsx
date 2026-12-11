import { useEffect } from 'react'
import type { GalleryItem } from '../lib/gallery'

interface PortfolioLightboxProps {
  item: GalleryItem
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

const TAG_ROWS: { key: keyof GalleryItem['tags']; label: string }[] = [
  { key: 'usageType', label: 'Usage' },
  { key: 'bhk', label: 'BHK' },
  { key: 'floors', label: 'Floors' },
  { key: 'sqftRange', label: 'Built-up area' },
  { key: 'structureType', label: 'Structure' },
  { key: 'plotType', label: 'Plot type' },
  { key: 'plotSize', label: 'Plot size' },
  { key: 'viewType', label: 'View' },
]

export default function PortfolioLightbox({ item, onClose, onPrev, onNext }: PortfolioLightboxProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  const facts = TAG_ROWS.filter((row) => item.tags[row.key])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <button type="button" aria-label="Close viewer" className="absolute inset-0" onClick={onClose} />

      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous image"
        className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 sm:left-4"
      >
        <ChevronIcon direction="left" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next image"
        className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 sm:right-4"
      >
        <ChevronIcon direction="right" />
      </button>

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/95 shadow-2xl backdrop-blur dark:bg-slate-900/95 md:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 rounded-full bg-black/30 p-1.5 text-white hover:bg-black/50"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="flex max-h-[50vh] items-center justify-center bg-slate-100 dark:bg-slate-950 md:max-h-[90vh] md:w-2/3">
          <img src={item.imageUrl} alt={item.title} className="max-h-[50vh] w-full object-contain md:max-h-[90vh]" />
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">
            {item.tags.workType} Render{item.tags.viewType ? ` · ${item.tags.viewType}` : ''}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{item.title}</h3>

          <dl className="mt-5 space-y-2.5 text-sm">
            {facts.map((row) => (
              <div key={row.key} className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{item.tags[row.key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}
