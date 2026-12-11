import { useEffect, useRef } from 'react'

// Shared scroll ticker: every parallax element subscribes to this single
// window scroll listener (coalesced into one requestAnimationFrame per
// frame) instead of each mounting its own — keeps N parallax layers on a
// page down to one real listener.
const subscribers = new Set<() => void>()
let rafScheduled = false
let listenerAttached = false

function tick() {
  rafScheduled = false
  subscribers.forEach((cb) => cb())
}

function schedule() {
  if (rafScheduled) return
  rafScheduled = true
  requestAnimationFrame(tick)
}

function ensureListener() {
  if (listenerAttached || typeof window === 'undefined') return
  listenerAttached = true
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
}

/**
 * Returns a ref to attach to a purely decorative element (no other
 * `transform`/`animate-*` classes — those would fight this one, since
 * whichever sets `style.transform` last wins). As the page scrolls, the
 * element drifts vertically relative to how far it is from the viewport
 * center, scaled by `speed` (positive drifts down as it approaches from
 * below, negative drifts up) — bounded and independent of absolute scroll
 * position, so it works the same whether the element sits in the hero or
 * far down the page.
 */
export function useParallax<T extends HTMLElement>(speed: number) {
  const ref = useRef<T>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    ensureListener()
    const update = () => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const viewportCenter = window.innerHeight / 2
      const elementCenter = rect.top + rect.height / 2
      const offset = (viewportCenter - elementCenter) * speed
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`
    }
    subscribers.add(update)
    update()
    return () => {
      subscribers.delete(update)
    }
  }, [speed])

  return ref
}
