'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useHydratedReducedMotion } from '@/lib/use-hero-pin'

/** Drifts decorative content by `distance` px against the scroll while it crosses the screen. */
export default function Parallax({ distance = 40, className = '', children }) {
  const ref = useRef(null)
  const shouldReduceMotion = useHydratedReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance])

  return (
    <span ref={ref} className={`block ${className}`}>
      <motion.span style={shouldReduceMotion ? undefined : { y }} className="block">
        {children}
      </motion.span>
    </span>
  )
}
