'use client'

import { motion } from 'framer-motion'
import { TACTILE_SPRING } from '@/lib/motion'

/**
 * Architectural editorial button system.
 * Sharp 2px geometry, high-contrast surfaces, subtle arrow nudge, and strong focus ring.
 * Preserves all existing props and variants (`primary`, `ghost`, `chrome`, `editorial`).
 */
export default function CyberButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'right',
  onClick,
  type = 'button',
  disabled = false,
  ...props
}) {
  const sizeClasses = {
    sm: 'min-h-[40px] px-4 py-2 text-[11px] tracking-[0.16em] sm:tracking-[0.18em]',
    md: 'min-h-[46px] px-4 py-2.5 text-xs tracking-[0.14em] sm:px-6 sm:tracking-[0.18em]',
    lg: 'min-h-[52px] px-5 py-3.5 text-xs tracking-[0.16em] sm:px-8 sm:text-[13px] sm:tracking-[0.2em]',
  }[size]

  const variantClasses = {
    primary:
      'border border-brand-crimson bg-brand-crimson text-text-primary hover:border-brand-signal hover:bg-brand-signal',
    chrome:
      'border border-text-primary bg-text-primary text-bg-primary hover:border-white hover:bg-white',
    editorial:
      'border border-transparent bg-transparent text-text-primary underline decoration-brand-crimson decoration-1 underline-offset-[6px] hover:decoration-brand-signal',
    ghost:
      'border border-border-strong bg-transparent text-text-primary hover:border-text-primary hover:bg-white/[0.04]',
  }[variant] || 'border border-brand-crimson bg-brand-crimson text-text-primary'

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={TACTILE_SPRING}
      className={`group relative inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] font-tech font-bold uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-signal disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2.5 ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
        />
      )}

      <span className="text-center leading-tight sm:whitespace-nowrap">{children}</span>

      {Icon && iconPosition === 'right' && (
        <Icon
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      )}
    </motion.button>
  )
}
