import { motion } from 'framer-motion'

export function ECellLogo({ className = 'h-10' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 44 44" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M12 10C16 7 29 7 32 10C26 11 18 11 15 15C13 18 17 20 26 20C21 22 14 23 13 28C12 33 21 35 32 33C26 37 14 37 10 31C8 26 11 22 15 20C10 18 9 13 12 10Z"
          fill="url(#ecellGrad)"
        />
        <defs>
          <linearGradient id="ecellGrad" x1="10" y1="8" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#D4D4D8" />
            <stop offset="1" stopColor="#FF1E2D" />
          </linearGradient>
        </defs>
      </svg>
      <div className="leading-tight">
        <div className="font-tech text-xs font-bold tracking-[0.18em] text-white uppercase">
          E-Cell
        </div>
        <div className="text-[10px] font-medium tracking-wider text-zinc-400">
          Kirti College
        </div>
      </div>
    </div>
  )
}

export function KIICLogo({ className = 'h-10' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 44 44" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M22 5C18 12 19 18 24 22C28 25 27 32 21 37C31 35 36 27 33 18C31 12 26 8 22 5Z"
          fill="url(#kiicFlame1)"
        />
        <path
          d="M14 14C10 21 12 30 19 35C16 29 17 24 21 21C18 19 15 17 14 14Z"
          fill="url(#kiicFlame2)"
        />
        <defs>
          <linearGradient id="kiicFlame1" x1="20" y1="5" x2="30" y2="37" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6B4A" />
            <stop offset="0.55" stopColor="#FF1E2D" />
            <stop offset="1" stopColor="#8D0801" />
          </linearGradient>
          <linearGradient id="kiicFlame2" x1="12" y1="14" x2="20" y2="35" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FCA5A5" />
            <stop offset="1" stopColor="#DC2626" />
          </linearGradient>
        </defs>
      </svg>
      <div className="leading-tight">
        <div className="font-tech text-xs font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
          KIIC
        </div>
        <div className="text-[10px] font-medium tracking-wide text-zinc-400">
          Kirti Innovation &amp; Incubation
        </div>
      </div>
    </div>
  )
}

export function VentureXHeroMark() {
  return (
    <div className="relative mx-auto inline-flex select-none items-center justify-center px-4 py-4 sm:px-10 sm:py-6">
      {/* Animated Crimson Orbital Ring (SVG) */}
      <svg
        viewBox="0 0 760 220"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbitRing" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,30,45,0)" />
            <stop offset="22%" stopColor="rgba(255,30,45,0.85)" />
            <stop offset="50%" stopColor="rgba(255,140,120,0.95)" />
            <stop offset="82%" stopColor="rgba(255,30,45,0.85)" />
            <stop offset="100%" stopColor="rgba(255,30,45,0)" />
          </linearGradient>
          <filter id="redBloom" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Sweeping orbital halo around VentureX */}
        <motion.ellipse
          cx="380"
          cy="112"
          rx="345"
          ry="82"
          transform="rotate(-5 380 112)"
          stroke="url(#orbitRing)"
          strokeWidth="2.5"
          filter="url(#redBloom)"
          initial={{ pathLength: 0.25, opacity: 0.45 }}
          animate={{ pathLength: [0.35, 0.95, 0.35], opacity: [0.55, 0.95, 0.55] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Secondary fine silver-crimson arc */}
        <ellipse
          cx="380"
          cy="114"
          rx="362"
          ry="90"
          transform="rotate(-5 380 114)"
          stroke="rgba(255, 30, 45, 0.22)"
          strokeWidth="1"
          strokeDasharray="10 14"
        />
      </svg>

      {/* Main VentureX Display Typography */}
      <h1 className="relative z-10 flex items-baseline font-display text-5xl font-black tracking-tight sm:text-7xl md:text-8xl lg:text-[6.4rem]">
        <span className="text-chrome italic tracking-[-0.03em]">Venture</span>
        <span className="relative ml-1 inline-block">
          <span className="text-crimson-x italic">X</span>
          {/* Lens flare on top-right tip of the X */}
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -right-2 top-1 h-4 w-4 rounded-full bg-white shadow-[0_0_24px_8px_rgba(255,40,55,0.95)] sm:-right-3 sm:top-2 sm:h-5 sm:w-5"
          />
        </span>
      </h1>
    </div>
  )
}

export function EventArtwork({ type, className = 'h-14 w-14' }) {
  switch (type) {
    case 'star-ai':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <polygon
            points="40,6 49,28 73,29 54,44 61,68 40,54 19,68 26,44 7,29 31,28"
            stroke="#FF1E2D"
            strokeWidth="2.5"
            fill="rgba(255,30,45,0.14)"
          />
          <circle cx="40" cy="31" r="6" fill="#F4F4F5" />
          <path d="M26 54C29 44 34 40 40 40C46 40 51 44 54 54" fill="#F4F4F5" />
          <path d="M16 24L25 32M64 24L55 32" stroke="#FF7A85" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'mystery-box':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect
            x="16"
            y="22"
            width="48"
            height="42"
            rx="4"
            fill="#140709"
            stroke="#FF1E2D"
            strokeWidth="2.4"
          />
          <path d="M14 26L40 13L66 26L40 36L14 26Z" fill="#28090E" stroke="#FF4D58" strokeWidth="2" />
          <text
            x="40"
            y="55"
            textAnchor="middle"
            fill="#FF1E2D"
            fontSize="24"
            fontWeight="900"
            fontFamily="Orbitron, sans-serif"
          >
            ?
          </text>
          <circle cx="24" cy="14" r="2" fill="#FF7A85" />
          <circle cx="58" cy="15" r="2" fill="#FF7A85" />
        </svg>
      )
    case 'circuit-brain':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M38 18C27 18 22 26 23 34C18 37 18 47 24 51C24 58 30 63 38 62V18Z"
            fill="rgba(255,30,45,0.22)"
            stroke="#FF1E2D"
            strokeWidth="2.2"
          />
          <path
            d="M42 18C53 18 58 26 57 34C62 37 62 47 56 51C56 58 50 63 42 62V18Z"
            fill="rgba(255,255,255,0.08)"
            stroke="#E4E4E7"
            strokeWidth="2.2"
          />
          <path d="M18 30H8M16 42H6M20 54H10M62 30H72M64 42H74M60 54H70" stroke="#FF4D58" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="30" r="2.2" fill="#FF1E2D" />
          <circle cx="72" cy="30" r="2.2" fill="#FFFFFF" />
          <circle cx="6" cy="42" r="2.2" fill="#FF1E2D" />
          <circle cx="74" cy="42" r="2.2" fill="#FFFFFF" />
        </svg>
      )
    case 'tech-mic':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="32" r="22" stroke="rgba(255,30,45,0.35)" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="30" y="14" width="20" height="28" rx="10" fill="#18181B" stroke="#E4E4E7" strokeWidth="2.3" />
          <path d="M32 23H48M32 29H48M32 35H48" stroke="#FF1E2D" strokeWidth="1.8" />
          <path d="M24 34C24 44 31 50 40 50C49 50 56 44 56 34" stroke="#FF4D58" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 50V64M30 64H50" stroke="#E4E4E7" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'latent-mic':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="35" r="26" stroke="rgba(255,30,45,0.3)" strokeWidth="1.5" />
          <rect x="31" y="15" width="18" height="26" rx="9" fill="#27090D" stroke="#FF1E2D" strokeWidth="2.4" />
          <path d="M40 41V63M31 63H49" stroke="#F4F4F5" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="47" y="10" width="26" height="16" rx="3" fill="#FF1E2D" />
          <text
            x="60"
            y="21"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="800"
            fontFamily="Orbitron, sans-serif"
          >
            10/10
          </text>
        </svg>
      )
    case 'rocket-mic':
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M40 10C48 20 51 33 49 48H31C29 33 32 20 40 10Z"
            fill="url(#rocketBody)"
            stroke="#F4F4F5"
            strokeWidth="2"
          />
          <circle cx="40" cy="29" r="5" fill="#FF1E2D" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M31 38L22 48L31 48M49 38L58 48L49 48" fill="#B80415" stroke="#FF4D58" strokeWidth="1.6" />
          <path d="M35 50L40 69L45 50Z" fill="#FF4D58" />
          <path d="M38 50L40 62L42 50Z" fill="#FEF08A" />
          <defs>
            <linearGradient id="rocketBody" x1="31" y1="10" x2="49" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#71717A" />
            </linearGradient>
          </defs>
        </svg>
      )
  }
}
