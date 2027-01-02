'use client'

import { useRef, useState } from 'react'
import { useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { SCROLL_SPRING } from './motion'
import { useHydratedReducedMotion } from './use-hero-pin'

/**
 * Advances an active stage as `ref` scrolls through the screen.
 * Once someone picks a stage by click or focus, scrolling stops changing it.
 */
export function useScrollStage(count) {
  const ref = useRef(null)
  const pickedRef = useRef(false)
  const [active, setActive] = useState(0)
  const shouldReduceMotion = useHydratedReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 82%', 'end 38%'] })
  const smooth = useSpring(scrollYProgress, SCROLL_SPRING)

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (shouldReduceMotion || pickedRef.current) return
    setActive(Math.min(count - 1, Math.floor(value * count)))
  })

  const select = (index) => {
    pickedRef.current = true
    setActive(index)
  }

  return { ref, active, select, railScale: shouldReduceMotion ? 1 : smooth }
}
