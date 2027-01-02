'use client'

import { useState } from 'react'
import { easeInOut, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import {
  EDITORIAL_EASE,
  FADE_UP_VARIANTS,
  HAIRLINE_REVEAL_VARIANTS,
  MASK_REVEAL_VARIANTS,
} from '@/lib/motion'
import { useHeroPin, useHydratedReducedMotion } from '@/lib/use-hero-pin'
import { ECellLogo, KIICLogo, VentureXHeroMark } from './BrandLogos'
import CyberButton from './CyberButton'

const HERO_DATUMS = [
  { index: '01', label: 'Two Event Arenas', detail: 'Tournament + Special Event' },
  { index: '02', label: '1–10 Exact Match', detail: 'Kirti Got Latent Jackpot' },
  { index: '03', label: 'Up to ₹10 Lakhs', detail: 'Startup Mic Angel Funding' },
]

const MOTTO = ['Play', 'Compete', 'Innovate']
// Window of the pinned sequence in which each motto word is on screen
const MOTTO_BEATS = [
  [0.4, 0.48, 0.55, 0.61],
  [0.59, 0.66, 0.73, 0.79],
  [0.77, 0.85, 1, 1.01],
]

/** One oversized motto word crossing the enlarged X. Decorative: the strip holds the real text. */
function MottoBeat({ word, progress, beat }) {
  const [start, full, hold, end] = beat
  const isLast = end > 1
  const opacity = useTransform(progress, [start, full, hold, end], [0, 1, 1, isLast ? 1 : 0])
  const y = useTransform(progress, [start, full, hold, end], [70, 0, 0, isLast ? 0 : -70])

  return (
    <motion.span
      style={{ opacity, y }}
      className="absolute font-display text-[13vw] lg:text-[clamp(4rem,9.5vw,10rem)] leading-none font-black tracking-[-0.04em] text-text-primary uppercase italic"
    >
      {word}
    </motion.span>
  )
}

export default function Hero({ onExploreEvents, onJumpRegister }) {
  const shouldReduceMotion = useHydratedReducedMotion()
  const {
    trackRef,
    stageRef,
    runwayRef,
    xRef,
    pinned,
    config,
    progress,
    cover,
    centreX,
    centreY,
    stageWidth,
  } = useHeroPin()
  const [introDone, setIntroDone] = useState(false)

  // Unpinned exit (tablet, mobile, short windows)
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  })
  const exitMarkScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.91])
  const exitMarkY = useTransform(scrollYProgress, [0, 0.85], [0, -34])
  const exitMarkOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.28])
  const exitGlow = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const exitMottoY = useTransform(scrollYProgress, [0, 0.7], [0, -22])
  const exitStatementY = useTransform(scrollYProgress, [0, 0.75], [0, -14])
  const exitStatementOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0.22])
  const exitDatumOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.45])

  // Pinned sequence: copy clears -> wordmark splits -> X fills the screen -> motto -> cover
  const copyOpacity = useTransform(progress, [0.02, 0.2], [1, 0])
  const copyY = useTransform(progress, [0, 0.2], [0, 48])
  const barY = useTransform(progress, [0, 0.2], [0, -36])
  const copyVisibility = useTransform(progress, (p) => (p >= 0.2 ? 'hidden' : 'visible'))
  const travel = useTransform(progress, [0.08, 0.44], [0, 1], { ease: easeInOut })
  const scrub = {
    ventureX: useTransform(() => travel.get() * -0.45 * stageWidth.get()),
    ventureOpacity: useTransform(progress, [0.1, 0.34], [1, 0]),
    xShift: useTransform(() => travel.get() * centreX.get()),
    xLift: useTransform(() => travel.get() * centreY.get()),
    xScale: useTransform(travel, [0, 1], [1 / config.markScale, 1]),
    orbitScale: useTransform(progress, [0.06, 0.4], [1, 1.9]),
    orbitOpacity: useTransform(progress, [0.1, 0.36], [1, 0]),
    markScale: config.markScale,
    glow: config.glow,
  }
  const markDim = useTransform(progress, [0.38, 0.5], [1, 0.42])
  const coverScale = useTransform(cover, [0, 1], [1, 0.94])
  const coverOpacity = useTransform(cover, [0, 0.9], [1, 0.25])

  const pick = (whenPinned, unpinned) =>
    shouldReduceMotion ? undefined : pinned ? whenPinned : unpinned

  return (
    <section id="top" ref={trackRef} className="hero-track relative z-10 bg-bg-primary">
      <div
        ref={stageRef}
        className="hero-stage relative flex min-h-[calc(100svh-3.75rem)] flex-col justify-between overflow-x-clip bg-bg-primary pt-8 pb-10 sm:min-h-[calc(100svh-4rem)] sm:pt-12 sm:pb-12 lg:pt-14 lg:pb-14"
      >
        {/* Subtle scroll-responsive ambient spotlight (opacity-only, zero blur animation) */}
        <motion.div
          aria-hidden="true"
          style={pick({ opacity: coverOpacity }, { opacity: exitGlow })}
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 56% 42% at 50% 42%, rgba(224, 26, 40, 0.14) 0%, rgba(181, 53, 246, 0.06) 38%, transparent 72%)',
            }}
          />
        </motion.div>

        {/* Top Collaboration & Event Datum Bar */}
        <motion.div
          style={pick({ opacity: copyOpacity, y: barY, visibility: copyVisibility }, undefined)}
          className="relative z-10"
        >
          <motion.div
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            animate="visible"
            custom={0}
            className="editorial-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <ECellLogo />
              <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
              <KIICLogo />
            </div>

            <div className="flex flex-col items-start gap-1 sm:items-end sm:text-right">
              <span className="type-index text-brand-soft">E-Cell × KIIC Presents</span>
              <span className="type-index inline-flex items-center gap-2 text-text-secondary">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-primary" />
                15 January 2027 · Mumbai
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Monumental Centerpiece */}
        <div className="editorial-container relative z-10 my-auto py-10 sm:py-14 lg:py-16">
          <motion.div
            style={pick(
              { opacity: markDim },
              { scale: exitMarkScale, y: exitMarkY, opacity: exitMarkOpacity },
            )}
            className={`py-6 text-center sm:py-8 ${
              pinned && introDone ? 'overflow-visible' : 'overflow-hidden'
            }`}
          >
            <motion.div
              variants={MASK_REVEAL_VARIANTS}
              initial="hidden"
              animate="visible"
              custom={0.08}
              onAnimationComplete={() => setIntroDone(true)}
            >
              <VentureXHeroMark xRef={xRef} scrub={pinned ? scrub : null} />
            </motion.div>
          </motion.div>

          {/* Motto Strip */}
          <motion.div
            style={pick(
              { opacity: copyOpacity, y: copyY },
              { y: exitMottoY, opacity: exitStatementOpacity },
            )}
            className="mt-4 sm:mt-5"
          >
            <motion.div
              variants={FADE_UP_VARIANTS}
              initial="hidden"
              animate="visible"
              custom={0.22}
              className="flex flex-wrap items-center justify-center gap-3 font-tech text-[11px] font-semibold tracking-[0.28em] text-text-secondary uppercase sm:gap-5 sm:text-xs sm:tracking-[0.34em]"
            >
              <span>Play</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-crimson" />
              <span>Compete</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-crimson" />
              <span>Innovate</span>
            </motion.div>
          </motion.div>

          {/* Editorial Statement & Primary Actions */}
          <motion.div
            style={pick(
              { opacity: copyOpacity, y: copyY, visibility: copyVisibility },
              { y: exitStatementY, opacity: exitStatementOpacity },
            )}
            className="mt-10 lg:mt-14"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EDITORIAL_EASE }}
              className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10"
            >
              <div className="min-w-0 lg:col-span-7">
                <p className="type-statement max-w-2xl text-text-primary italic">
                  The hardest <span className="text-brand-crimson">Games</span> and{' '}
                  <span className="text-brand-crimson">Competitions</span> you will ever find.
                </p>
                <p className="type-body mt-4 text-text-secondary">
                  Take on a three-level intercollegiate tournament—from Brain Battle to The Startup
                  Mic—or command the stage in Kirti Got Latent.
                </p>
              </div>

              <div className="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:items-end lg:text-right">
                <div className="space-y-1 text-sm">
                  <p className="font-tech text-[11px] font-semibold tracking-[0.2em] text-text-muted uppercase">
                    Friday · 15th January 2027
                  </p>
                  <p className="text-text-primary">
                    Kirti M. Doongursee College, Dadar West, Mumbai
                  </p>
                </div>

                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5 lg:flex-col lg:items-end xl:flex-row xl:items-center xl:justify-end">
                  <CyberButton
                    size="lg"
                    variant="primary"
                    icon={ArrowRight}
                    onClick={() => onJumpRegister()}
                    className="w-full sm:w-auto"
                  >
                    Register For Events
                  </CyberButton>

                  <CyberButton
                    size="md"
                    variant="editorial"
                    icon={ArrowDown}
                    onClick={onExploreEvents}
                    className="w-full justify-center sm:w-auto"
                  >
                    Explore Events
                  </CyberButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Hairline Datum Strip */}
        <motion.div
          style={pick({ opacity: copyOpacity, y: copyY }, { opacity: exitDatumOpacity })}
          className="editorial-container relative z-10"
        >
          <motion.div
            variants={HAIRLINE_REVEAL_VARIANTS}
            initial="hidden"
            animate="visible"
            custom={0.38}
            className="editorial-rule origin-left"
          />

          <div className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {HERO_DATUMS.map((item, idx) => (
              <motion.div
                key={item.index}
                variants={FADE_UP_VARIANTS}
                initial="hidden"
                animate="visible"
                custom={0.42 + idx * 0.06}
                className={`flex items-baseline gap-4 py-4 sm:py-5 ${
                  idx === 0 ? 'sm:pr-6' : idx === 1 ? 'sm:px-6' : 'sm:pl-6'
                }`}
              >
                <span className="font-tech text-[11px] font-bold tracking-[0.2em] text-brand-soft">
                  {item.index}
                </span>
                <div className="min-w-0">
                  <p className="font-tech text-sm font-bold tracking-[0.14em] text-text-primary uppercase">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">{item.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Oversized motto beats, centred on the screen while the Hero is pinned */}
        {pinned && (
          <motion.div
            aria-hidden="true"
            style={{ scale: coverScale, opacity: coverOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-dvh items-center justify-center"
          >
            {MOTTO.map((word, idx) => (
              <MottoBeat key={word} word={word} progress={progress} beat={MOTTO_BEATS[idx]} />
            ))}
          </motion.div>
        )}
      </div>

      {/* Scroll distance for the pinned sequence; display:none everywhere else */}
      <div aria-hidden="true" ref={runwayRef} className="hero-runway" />
    </section>
  )
}
