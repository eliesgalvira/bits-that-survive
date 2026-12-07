import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

/**
 * The content-box width of an element, kept current with a ResizeObserver.
 * Figures lay out in CSS pixels from this width, so labels keep one size on
 * every screen. Server rendering and the first paint use `fallback`.
 */
export function useWidth<T extends HTMLElement>(
  fallback: number,
): [RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(fallback)
  useLayoutEffect(() => {
    const el = ref.current
    if (el === null) return
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w !== undefined && w > 0) setWidth(Math.round(w))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}
