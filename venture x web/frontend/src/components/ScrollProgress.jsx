'use client'

import { motion, useScroll, useSpring } from 'framer-motion'
import { SCROLL_SPRING } from '@/lib/motion'
import { useHydratedReducedMotion } from '@/lib/use-hero-pin'

/** Page progress hairline. Stays visible while the navbar is hidden. */
export default function ScrollProgress() {
  const shouldReduceMotion = useHydratedReducedMotion()
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, SCROLL_SPRING)

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: shouldReduceMotion ? scrollYProgress : smooth }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent-primary"
    />
  )
}
