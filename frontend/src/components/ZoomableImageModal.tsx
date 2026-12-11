import { useEffect, useRef, useState } from 'react'

export interface ZoomableImage {
  src: string
  title: string
  caption?: string
}

interface ZoomableImageModalProps {
  images: ZoomableImage[]
  index: number
  onClose: () => void
  onNavigate: (index: number) => void
}

const MIN_SCALE = 1
const MAX_SCALE = 4

export default function ZoomableImageModal({ images, index, onClose, onNavigate }: ZoomableImageModalProps) {
  const image = images[index]
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null)

  useEffect(() => {
    setScale(1)
    setPan({ x: 0, y: 0 })
  }, [index])

  function goPrev() {
    onNavigate((index - 1 + images.length) % images.length)
  }
  function goNext() {
    onNavigate((index + 1) % images.length)
  }

  function zoomBy(delta: number) {
    setScale((s) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((s + delta) * 100) / 100))
      if (next === MIN_SCALE) setPan({ x: 0, y: 0 })
      return next
    })
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
      if (e.key === '+' || e.key === '=') zoomBy(0.4)
      if (e.key === '-') zoomBy(-0.4)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, images.length])

  function handleWheel(e: React.WheelEvent) {
    e.preventDefault()
    zoomBy(-e.deltaY * 0.0015)
  }

  function handleImageClick() {
    if (dragRef.current?.moved) return
    if (scale > 1) {
      setScale(1)
      setPan({ x: 0, y: 0 })
    } else {
      setScale(2.4)
    }
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (scale <= 1) return
    dragRef.current = { startX: e.clientX, startY: e.clientY, originX: pan.x, originY: pan.y, moved: false }
    setDragging(true)
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true
    setPan({ x: dragRef.current.originX + dx, y: dragRef.current.originY + dy })
  }

  function endDrag() {
    dragRef.current = null
    setDragging(false)
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-950/90 backdrop-blur-sm">
      <button type="button" aria-label="Close viewer" className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 flex items-center justify-between gap-3 p-3 sm:p-4">
        <p className="truncate text-sm font-medium text-white/90">{image.title}</p>
        <div className="flex shrink-0 items-center gap-1.5">
          <ToolbarButton onClick={() => zoomBy(-0.4)} label="Zoom out">
            <MinusIcon />
          </ToolbarButton>
          <span className="w-11 text-center text-xs tabular-nums text-white/70">{Math.round(scale * 100)}%</span>
          <ToolbarButton onClick={() => zoomBy(0.4)} label="Zoom in">
            <PlusIcon />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              setScale(1)
              setPan({ x: 0, y: 0 })
            }}
            label="Reset zoom"
          >
            <ResetIcon />
          </ToolbarButton>
          <ToolbarButton onClick={onClose} label="Close">
            <CloseIcon />
          </ToolbarButton>
        </div>
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 sm:left-4"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 sm:right-4"
          >
            <ChevronIcon direction="right" />
          </button>
        </>
      )}

      <div className="relative z-10 flex flex-1 touch-none select-none items-center justify-center overflow-hidden px-4 pb-2" onWheel={handleWheel}>
        <img
          src={image.src}
          alt={image.title}
          draggable={false}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onClick={handleImageClick}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
            cursor: scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
            transition: dragging ? 'none' : 'transform 0.15s ease-out',
          }}
          className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        />
      </div>

      <p className="relative z-10 pb-4 text-center text-xs text-white/50">
        {image.caption ?? 'Click to zoom, scroll to adjust, drag to pan.'}
      </p>
    </div>
  )
}

function ToolbarButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white backdrop-blur hover:bg-white/20"
    >
      {children}
    </button>
  )
}

function MinusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
    </svg>
  )
}
function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
function ResetIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 1 3 6.7" />
      <path d="M3 21v-6h6" />
    </svg>
  )
}
function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}
function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}
