'use client'

import { motion } from 'framer-motion'
import {
  INDEX_REVEAL_VARIANTS,
  MASK_REVEAL_VARIANTS,
  VIEWPORT_ONCE,
} from '@/lib/motion'

/**
 * Shared editorial section heading with index eyebrow, accent dot,
 * and clipped line-by-line mask reveal.
 */
export default function MaskedHeading({
  indexLabel,
  dotColor = 'bg-accent-primary',
  lines = [],
  headingClassName = 'type-chapter mt-4 text-text-primary uppercase',
  className = '',
  as: Tag = 'h2',
}) {
  return (
    <div className={className}>
      {indexLabel && (
        <motion.p
          variants={INDEX_REVEAL_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          custom={0}
          className="type-index inline-flex items-center gap-2 text-text-secondary"
        >
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
          {indexLabel}
        </motion.p>
      )}

      <Tag className={headingClassName}>
        {lines.map((line, idx) => (
          // The clipping wrapper is the in-view trigger: the line itself starts fully
          // clipped, so an IntersectionObserver on it would never fire.
          <motion.span
            key={idx}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="block overflow-hidden py-0.5"
          >
            <motion.span
              variants={MASK_REVEAL_VARIANTS}
              custom={0.05 + idx * 0.08}
              className="block"
            >
              {line}
            </motion.span>
          </motion.span>
        ))}
      </Tag>
    </div>
  )
}
