import { motion } from 'framer-motion'

/**
 * High-craft cybernetic chamfered button with animated laser sweep,
 * magnetic bracket corners, and crimson/chrome plasma glow.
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
    sm: 'px-4 py-2 text-xs tracking-[0.16em]',
    md: 'px-6 py-3 text-sm tracking-[0.18em]',
    lg: 'px-8 py-4 text-sm sm:text-base tracking-[0.2em]',
  }[size]

  const isPrimary = variant === 'primary'
  const isChrome = variant === 'chrome'

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className={`group relative inline-flex cursor-pointer items-center justify-center font-tech font-bold uppercase transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {/* Ambient Plasma Glow Behind Button */}
      <span
        className={`pointer-events-none absolute -inset-0.5 rounded-sm opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100 ${
          isPrimary
            ? 'bg-gradient-to-r from-[#ff1e2d] via-[#ff5940] to-[#ff1e2d]'
            : isChrome
              ? 'bg-gradient-to-r from-zinc-300/60 via-white/70 to-zinc-300/60'
              : 'bg-[#ff1e2d]/50'
        }`}
      />

      {/* Outer Chamfered Border Shell */}
      <span
        className={`cyber-chamfer-sm relative flex w-full items-center justify-center p-[1.5px] transition-colors duration-300 ${
          isPrimary
            ? 'bg-gradient-to-r from-[#ff4d58] via-[#ff1e2d] to-[#9b0812]'
            : isChrome
              ? 'bg-gradient-to-r from-zinc-400 via-white to-zinc-500'
              : 'bg-gradient-to-r from-[#ff1e2d]/65 via-zinc-500/40 to-[#ff1e2d]/65 group-hover:from-[#ff1e2d] group-hover:via-[#ff4d58] group-hover:to-[#ff1e2d]'
        }`}
      >
        {/* Inner Button Surface */}
        <span
          className={`cyber-chamfer-sm btn-shine-sweep relative flex w-full items-center justify-center gap-2.5 ${sizeClasses} ${
            isPrimary
              ? 'bg-gradient-to-br from-[#c90818] via-[#910410] to-[#3f0208] text-white group-hover:from-[#ff1e2d] group-hover:via-[#b80716] group-hover:to-[#59030b]'
              : isChrome
                ? 'bg-gradient-to-b from-zinc-100 via-zinc-300 to-zinc-400 text-zinc-950 group-hover:from-white group-hover:to-zinc-200'
                : 'bg-[#0b0b10]/95 text-zinc-100 group-hover:bg-[#16070a] group-hover:text-white'
          }`}
        >
          {/* Top-left & Bottom-right Micro Target Brackets */}
          <span className="pointer-events-none absolute left-1.5 top-1.5 h-1.5 w-1.5 border-l border-t border-white/40 transition-all duration-300 group-hover:left-2 group-hover:top-2 group-hover:border-white" />
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-1.5 w-1.5 border-b border-r border-white/40 transition-all duration-300 group-hover:bottom-2 group-hover:right-2 group-hover:border-white" />

          {Icon && iconPosition === 'left' && (
            <Icon className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5" />
          )}

          <span className="relative z-10">{children}</span>

          {Icon && iconPosition === 'right' && (
            <Icon className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          )}
        </span>
      </span>
    </motion.button>
  )
}
