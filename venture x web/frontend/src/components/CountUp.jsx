'use client'

import { useEffect, useRef } from 'react'

/**
 * Counts up to `to` once, when it scrolls into view. The server renders the final
 * number and its width is reserved, so nothing shifts and nothing is lost without JS.
 */
export default function CountUp({ from = 0, to, duration = 1100 }) {
  const ref = useRef(null)
  const visibleRef = useRef(null)

  useEffect(() => {
    const node = visibleRef.current
    if (
      !node ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    let frame = 0
    const run = (start) => (now) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = 1 - (1 - progress) ** 3
      node.textContent = String(Math.round(from + (to - from) * eased))
      if (progress < 1) frame = requestAnimationFrame(run(start))
    }

    node.textContent = String(from)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        frame = requestAnimationFrame(run(performance.now()))
      },
      { threshold: 0.8 },
    )
    observer.observe(ref.current)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      node.textContent = String(to)
    }
  }, [duration, from, to])

  return (
    <span ref={ref} className="relative inline-block">
      <span className="opacity-0">{to}</span>
      <span ref={visibleRef} aria-hidden="true" className="absolute inset-y-0 left-0 select-none">
        {to}
      </span>
    </span>
  )
}
