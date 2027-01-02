'use client'

import { useEffect, useId, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { ORBIT_DURATION_SECONDS } from '@/lib/motion'
import { useHydratedReducedMotion } from '@/lib/use-hero-pin'

const POINTER_SPRING = { stiffness: 120, damping: 24, mass: 0.6 }

export function ECellLogo({ className = '' }) {
  const gradId = useId()
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 44 44" className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" fill="none" aria-hidden="true">
        <path
          d="M12 10C16 7 29 7 32 10C26 11 18 11 15 15C13 18 17 20 26 20C21 22 14 23 13 28C12 33 21 35 32 33C26 37 14 37 10 31C8 26 11 22 15 20C10 18 9 13 12 10Z"
          fill={`url(#${gradId})`}
        />
        <defs>
          <linearGradient id={gradId} x1="10" y1="8" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="0.7" stopColor="#D4D4DC" />
            <stop offset="1" stopColor="#E01A28" />
          </linearGradient>
        </defs>
      </svg>
      <div className="leading-tight">
        <div className="font-tech text-xs font-bold tracking-[0.2em] text-text-primary uppercase">
          E-Cell
        </div>
        <div className="text-[11px] font-medium tracking-wide text-text-muted">
          Kirti College
        </div>
      </div>
    </div>
  )
}

export function KIICLogo({ className = '' }) {
  const flame1Id = useId()
  const flame2Id = useId()
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 44 44" className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" fill="none" aria-hidden="true">
        <path
          d="M22 5C18 12 19 18 24 22C28 25 27 32 21 37C31 35 36 27 33 18C31 12 26 8 22 5Z"
          fill={`url(#${flame1Id})`}
        />
        <path
          d="M14 14C10 21 12 30 19 35C16 29 17 24 21 21C18 19 15 17 14 14Z"
          fill={`url(#${flame2Id})`}
        />
        <defs>
          <linearGradient id={flame1Id} x1="20" y1="5" x2="30" y2="37" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6B5A" />
            <stop offset="0.55" stopColor="#E01A28" />
            <stop offset="1" stopColor="#8D0801" />
          </linearGradient>
          <linearGradient id={flame2Id} x1="12" y1="14" x2="20" y2="35" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FCA5A5" />
            <stop offset="1" stopColor="#DC2626" />
          </linearGradient>
        </defs>
      </svg>
      <div className="leading-tight">
        <div className="font-tech text-xs font-bold tracking-[0.2em] text-brand-soft uppercase">
          KIIC
        </div>
        <div className="text-[11px] font-medium tracking-wide text-text-muted">
          Kirti Innovation &amp; Incubation
        </div>
      </div>
    </div>
  )
}

/**
 * Hero wordmark. Always renders the complete name.
 * `scrub` (optional) carries scroll-linked motion values from the pinned Hero:
 *   ventureX, ventureOpacity, xShift, xLift, xScale, orbitScale, orbitOpacity,
 *   plus the plain numbers markScale and glow
 * `xRef` exposes the untransformed slot of the X so the Hero can measure it.
 */
export function VentureXHeroMark({ scrub = null, xRef = null }) {
  const orbitRef = useRef(null)
  const orbitGradId = useId()
  const orbitPathId = useId()
  const orbGlowId = useId()
  const reducedMotion = useHydratedReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const driftX = useSpring(pointerX, POINTER_SPRING)
  const driftY = useSpring(pointerY, POINTER_SPRING)

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!canHover || reducedMotion) return undefined

    const onMove = (event) => {
      pointerX.set((event.clientX / window.innerWidth - 0.5) * 16)
      pointerY.set((event.clientY / window.innerHeight - 0.5) * 12)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reducedMotion, pointerX, pointerY])

  // The orbit only runs while it is on screen
  useEffect(() => {
    const svg = orbitRef.current
    if (!svg || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) svg.unpauseAnimations?.()
      else svg.pauseAnimations?.()
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  // Centered ellipse path at (380, 112), rx=344, ry=80 inside rotated <g>
  const ellipsePath = 'M 36,112 A 344,80 0 1,0 724,112 A 344,80 0 1,0 36,112'
  const orbitDur = `${ORBIT_DURATION_SECONDS}s`

  return (
    <div className="relative mx-auto inline-flex max-w-full select-none items-center justify-center px-2 py-4 sm:px-10 sm:py-6">
      {/* Elliptical red orbital path behind the wordmark with travelling light point */}
      <motion.svg
        ref={orbitRef}
        viewBox="0 0 760 220"
        style={scrub ? { scale: scrub.orbitScale, opacity: scrub.orbitOpacity } : undefined}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={orbitGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(224,26,40,0.12)" />
            <stop offset="28%" stopColor="rgba(224,26,40,0.68)" />
            <stop offset="50%" stopColor="rgba(255,143,150,0.88)" />
            <stop offset="72%" stopColor="rgba(224,26,40,0.68)" />
            <stop offset="100%" stopColor="rgba(224,26,40,0.12)" />
          </linearGradient>
          <radialGradient id={orbGlowId}>
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="22%" stopColor="#ffffff" />
            <stop offset="34%" stopColor="rgba(255,59,71,0.6)" />
            <stop offset="100%" stopColor="rgba(255,59,71,0)" />
          </radialGradient>
        </defs>

        <g transform="rotate(-4.5 380 112)">
          {/* Outer faint architectural ellipse */}
          <ellipse
            cx="380"
            cy="112"
            rx="362"
            ry="92"
            stroke="rgba(244, 244, 244, 0.08)"
            strokeWidth="1"
            strokeDasharray="6 18"
          />

          {/* Primary thin red elliptical orbital track */}
          <path
            id={orbitPathId}
            d={ellipsePath}
            stroke={`url(#${orbitGradId})`}
            strokeWidth="1.4"
          />

          {/* Continuous travelling light point */}
          {!reducedMotion ? (
            <circle r="13" fill={`url(#${orbGlowId})`}>
              <animateMotion dur={orbitDur} repeatCount="indefinite">
                <mpath href={`#${orbitPathId}`} />
              </animateMotion>
            </circle>
          ) : (
            <circle cx="650" cy="56" r="13" fill={`url(#${orbGlowId})`} />
          )}
        </g>
      </motion.svg>

      <h1 className="type-monument relative z-10 inline-flex items-baseline whitespace-nowrap">
        <span className="sr-only">VentureX</span>

        <motion.span
          aria-hidden="true"
          style={scrub ? { x: scrub.ventureX, opacity: scrub.ventureOpacity } : undefined}
          className="text-chrome inline-block italic"
        >
          Venture
        </motion.span>

        <span ref={xRef} aria-hidden="true" className="relative ml-[0.07em] inline-block">
          {scrub ? (
            <>
              {/* Keeps the layout slot while the scalable copy is positioned over it */}
              <span className="invisible italic">X</span>
              {/* Painted at its largest size and scaled down, so it stays sharp when it grows */}
              <motion.span
                style={{ x: scrub.xShift, y: scrub.xLift }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.span
                  style={{ scale: scrub.xScale, fontSize: `${scrub.markScale}em` }}
                  className="block shrink-0 will-change-transform"
                >
                  <span
                    className="text-venture-x block italic"
                    style={{ '--mark-glow': `${scrub.glow * scrub.markScale}px` }}
                  >
                    X
                  </span>
                </motion.span>
              </motion.span>
            </>
          ) : (
            <motion.span style={{ x: driftX, y: driftY }} className="inline-block">
              <span className="text-venture-x inline-block italic">X</span>
            </motion.span>
          )}
        </span>
      </h1>
    </div>
  )
}

export function EventArtwork({ type, className = 'h-14 w-14' }) {
  switch (type) {
    case 'circuit-brain':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M38 18C27 18 22 26 23 34C18 37 18 47 24 51C24 58 30 63 38 62V18Z"
            fill="rgba(224,26,40,0.16)"
            stroke="#E01A28"
            strokeWidth="2"
          />
          <path
            d="M42 18C53 18 58 26 57 34C62 37 62 47 56 51C56 58 50 63 42 62V18Z"
            fill="rgba(244,244,242,0.05)"
            stroke="#F4F4F2"
            strokeWidth="2"
          />
          <path d="M18 30H8M16 42H6M20 54H10M62 30H72M64 42H74M60 54H70" stroke="#FF8F96" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="8" cy="30" r="2" fill="#E01A28" />
          <circle cx="72" cy="30" r="2" fill="#F4F4F2" />
          <circle cx="6" cy="42" r="2" fill="#E01A28" />
          <circle cx="74" cy="42" r="2" fill="#F4F4F2" />
        </svg>
      )
    case 'latent-mic':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="35" r="26" stroke="rgba(224,26,40,0.28)" strokeWidth="1.25" />
          <rect x="31" y="15" width="18" height="26" rx="9" fill="#1A0609" stroke="#E01A28" strokeWidth="2" />
          <path d="M40 41V63M31 63H49" stroke="#F4F4F2" strokeWidth="2" strokeLinecap="round" />
          <rect x="47" y="10" width="26" height="16" rx="2" fill="#E01A28" />
          <text
            x="60"
            y="21"
            textAnchor="middle"
            fill="#F4F4F2"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="Orbitron, sans-serif"
          >
            10/10
          </text>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="26" stroke="#E01A28" strokeWidth="1.8" fill="rgba(224,26,40,0.08)" />
          <path d="M40 24L45 36L58 37L48 46L51 58L40 51L29 58L32 46L22 37L35 36L40 24Z" stroke="#F4F4F2" strokeWidth="1.8" />
        </svg>
      )
  }
}
