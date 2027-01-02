'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  Dices,
  FileText,
  RotateCcw,
  Users,
} from 'lucide-react'
import {
  EDITORIAL_EASE,
  FADE_UP_VARIANTS,
  HAIRLINE_REVEAL_VARIANTS,
  MASK_REVEAL_VARIANTS,
  QUICK_TRANSITION,
  STAGGER_CONTAINER_VARIANTS,
  TACTILE_SPRING,
  VIEWPORT_ONCE,
} from '@/lib/motion'
import { useScrollStage } from '@/lib/use-scroll-stage'
import CountUp from './CountUp'
import CyberButton from './CyberButton'
import MaskedHeading from './MaskedHeading'

const SCORE_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const STARTUP_STAGES = [
  {
    icon: FileText,
    index: '01',
    step: 'Register & Prep',
    title: 'Share Your Startup Vision',
    desc: 'Optionally upload or link your pitch deck (PPT, PPTX, or PDF) when registering for The Venture Tournament.',
    note: 'Optional • Up to 10 MB',
  },
  {
    icon: Users,
    index: '02',
    step: 'Level 03 Final Round',
    title: 'Pitch Live on The Startup Mic',
    desc: 'Clear Brain Battle and The Founder Face-Off to step onto the final stage in front of active angel investors.',
    note: 'Live Investor Panel',
  },
  {
    icon: BadgeIndianRupee,
    index: '03',
    step: 'Investment Unlocked',
    title: 'Up to ₹10 Lakhs Seed Funding',
    desc: 'Win investor conviction and secure up to ₹10,00,000 in backing along with KIIC incubation support.',
    note: 'Backing + Incubation',
  },
]

const STARTUP_HIGHLIGHTS = [
  { label: 'Max Funding Ask', value: '₹10 Lakhs' },
  { label: 'Stage', value: 'Level 03 Final' },
  { label: 'Pitch Deck', value: 'Optional PPT / PDF' },
]

export default function SpotlightFeatures({ onQuickSelectEvent }) {
  const [selfScore, setSelfScore] = useState(8)
  const [judgeScore, setJudgeScore] = useState(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [matches, setMatches] = useState(0)
  const {
    ref: stagesRef,
    active: activeStage,
    select: selectStage,
    railScale,
  } = useScrollStage(STARTUP_STAGES.length)
  const spinIntervalRef = useRef(null)

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current)
      }
    }
  }, [])

  const updateSelfScore = (value) => {
    if (isSpinning) return
    setSelfScore(value)
    setJudgeScore(null)
  }

  const simulateJudges = () => {
    if (isSpinning) return
    if (spinIntervalRef.current) {
      clearInterval(spinIntervalRef.current)
    }

    setIsSpinning(true)
    let ticks = 0
    spinIntervalRef.current = setInterval(() => {
      ticks += 1
      setJudgeScore(Math.floor(Math.random() * 10) + 1)

      if (ticks >= 12) {
        clearInterval(spinIntervalRef.current)
        spinIntervalRef.current = null
        // Weighted slightly so visitors can experience both match & near-miss outcomes
        const finalScore = Math.random() < 0.35 ? selfScore : Math.floor(Math.random() * 10) + 1
        setJudgeScore(finalScore)
        setIsSpinning(false)
        setAttempts((prev) => prev + 1)
        if (finalScore === selfScore) {
          setMatches((prev) => prev + 1)
        }
      }
    }, 60)
  }

  const hasResult = judgeScore !== null && !isSpinning
  const isMatch = hasResult && judgeScore === selfScore
  const scoreDiff = hasResult ? Math.abs(judgeScore - selfScore) : null

  return (
    <section
      id="spotlights"
      className="relative z-10 scroll-mt-20 overflow-x-clip flow flow-spotlights py-20 sm:py-28 lg:py-32"
    >
      <div className="editorial-container">
        {/* Section Heading */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <MaskedHeading
              indexLabel="03 / Signature Highlights"
              dotColor="bg-accent-primary"
              lines={[
                <>
                  Event <span className="text-brand-crimson">Spotlights</span>
                </>,
              ]}
            />
          </div>
          <motion.p
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            custom={0.12}
            className="type-body text-text-secondary lg:max-w-md lg:text-right"
          >
            Explore the three-stage path to pitching live on The Startup Mic and preview Kirti Got
            Latent’s 1–10 score-match twist.
          </motion.p>
        </div>

        {/* SPREAD 01 — THE STARTUP MIC */}
        <div className="relative mt-14 pt-12 sm:mt-16 sm:pt-14">
          <motion.div
            variants={HAIRLINE_REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="editorial-rule absolute inset-x-0 top-0 origin-left"
          />

          <motion.div
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            custom={0.05}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
          >
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="type-index text-accent-primary">The Startup Mic</span>
                <span aria-hidden="true" className="h-px w-5 bg-border-strong" />
                <span className="type-index text-text-muted">Grand Final Arena</span>
              </div>

              <motion.h3
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="mt-4 font-display text-3xl font-black leading-[0.98] tracking-tight text-text-primary uppercase sm:text-5xl lg:text-[3.75rem]"
              >
                <span className="block overflow-hidden py-0.5">
                  <motion.span variants={MASK_REVEAL_VARIANTS} custom={0} className="block">
                    Pitch for up to
                  </motion.span>
                </span>
                <span className="block overflow-hidden py-0.5">
                  <motion.span
                    variants={MASK_REVEAL_VARIANTS}
                    custom={0.1}
                    className="block whitespace-nowrap text-accent-primary"
                  >
                    ₹<CountUp to={10} /> Lakhs
                  </motion.span>
                </span>
              </motion.h3>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5 lg:items-end lg:text-right">
              <p className="type-body text-text-secondary">
                Building a venture worth backing? Advance through The Venture Tournament to pitch
                live in the final round for real seed capital and KIIC incubation support.
              </p>

              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5 lg:flex-col lg:items-end xl:flex-row xl:items-center xl:justify-end">
                <CyberButton
                  size="md"
                  variant="chrome"
                  icon={ArrowRight}
                  onClick={() => onQuickSelectEvent('venture-tournament')}
                  className="w-full sm:w-auto"
                >
                  Join Venture Tournament
                </CyberButton>
                <span className="type-index text-center whitespace-nowrap text-text-muted sm:text-left">
                  3 Levels · Grand Final
                </span>
              </div>
            </div>
          </motion.div>

          {/* Compact Telemetry Row */}
          <motion.dl
            variants={STAGGER_CONTAINER_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-10 grid grid-cols-1 divide-y divide-border-subtle border-y border-border-subtle sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            {STARTUP_HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.label}
                variants={FADE_UP_VARIANTS}
                className={`flex items-baseline justify-between gap-4 py-4 sm:flex-col sm:justify-start sm:gap-1 sm:py-5 ${
                  idx === 0 ? 'sm:pr-6' : idx === 1 ? 'sm:px-6' : 'sm:pl-6'
                }`}
              >
                <dt className="type-index text-text-muted">{item.label}</dt>
                <dd
                  className={`font-display text-sm font-bold uppercase sm:text-base ${
                    idx === 0 ? 'text-accent-primary' : 'text-text-primary'
                  }`}
                >
                  {item.value}
                </dd>
              </motion.div>
            ))}
          </motion.dl>

          {/* Interactive 3-Stage Horizontal Progression */}
          <div ref={stagesRef} className="mt-8">
            <div aria-hidden="true" className="mb-3 h-px w-full overflow-hidden bg-border-subtle">
              <motion.div
                style={{ scaleX: railScale }}
                className="h-full w-full origin-left bg-accent-primary"
              />
            </div>
            <div
              role="group"
              aria-label="Startup Mic three-stage progression"
              className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-px md:bg-border-subtle"
            >
              {STARTUP_STAGES.map((stage, index) => {
                const StageIcon = stage.icon
                const isActive = activeStage === index
                return (
                  <motion.button
                    key={stage.index}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => selectStage(index)}
                    onFocus={() => selectStage(index)}
                    variants={FADE_UP_VARIANTS}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT_ONCE}
                    custom={index * 0.08}
                    className={`group relative flex cursor-pointer flex-col justify-between border border-border-subtle p-5 text-left transition-colors duration-200 md:border-0 md:p-6 ${
                      isActive ? 'bg-bg-elevated' : 'bg-bg-secondary/90 hover:bg-bg-elevated/80'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="spotlight-stage-indicator"
                        transition={TACTILE_SPRING}
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-accent-primary"
                      />
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-tech text-[11px] font-bold tracking-[0.18em] uppercase transition-colors ${
                            isActive ? 'text-accent-primary' : 'text-text-muted'
                          }`}
                        >
                          Stage {stage.index} · {stage.step}
                        </span>
                        <StageIcon
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 transition duration-300 ${
                            isActive ? 'scale-125 text-accent-primary' : 'text-text-muted'
                          }`}
                        />
                      </div>

                      <h4 className="mt-3 font-display text-base font-bold tracking-tight text-text-primary sm:text-lg">
                        {stage.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        {stage.desc}
                      </p>
                    </div>

                    <p className="mt-5 border-t border-border-subtle pt-3 font-tech text-[11px] font-semibold tracking-[0.16em] text-text-muted uppercase">
                      {stage.note}
                    </p>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>

        {/* SPREAD 02 — KIRTI GOT LATENT (1–10 MATCH SIMULATOR) */}
        <div className="relative mt-20 pt-14 sm:mt-24 sm:pt-16">
          <motion.div
            variants={HAIRLINE_REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="editorial-rule absolute inset-x-0 top-0 origin-left"
          />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            {/* Editorial Pitch Column */}
            <motion.div
              variants={FADE_UP_VARIANTS}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={0.04}
              className="lg:col-span-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="type-index text-accent-primary">Kirti Got Latent</span>
                <span aria-hidden="true" className="h-px w-5 bg-border-strong" />
                <span className="type-index text-text-muted">Rule Preview</span>
              </div>

              <motion.h3
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="mt-4 font-display text-2xl font-black leading-[1.04] tracking-tight text-text-primary uppercase sm:text-4xl"
              >
                <span className="block overflow-hidden py-0.5">
                  <motion.span variants={MASK_REVEAL_VARIANTS} custom={0} className="block">
                    Match the judges.
                  </motion.span>
                </span>
                <span className="block overflow-hidden py-0.5">
                  <motion.span
                    variants={MASK_REVEAL_VARIANTS}
                    custom={0.1}
                    className="block text-brand-crimson"
                  >
                    Take the pot.
                  </motion.span>
                </span>
              </motion.h3>

              <p className="type-body mt-4 text-text-secondary">
                Perform any talent, lock your own self-rating from{' '}
                <strong className="font-semibold text-text-primary">1 to 10</strong>, and reveal
                what the judges score you. Hit an exact match to win—multiple winners split the
                prize pot equally.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5 lg:flex-col lg:items-start xl:flex-row xl:items-center">
                <CyberButton
                  size="md"
                  variant="primary"
                  icon={ArrowRight}
                  onClick={() => onQuickSelectEvent('kirti-got-latent')}
                  className="w-full sm:w-auto"
                >
                  Enter Kirti Got Latent
                </CyberButton>
                <span className="type-index text-center whitespace-nowrap text-text-muted sm:text-left">
                  Solo Act · 3 Min
                </span>
              </div>
            </motion.div>

            {/* Instrument-Grade Interactive Simulator */}
            <motion.div
              variants={FADE_UP_VARIANTS}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={0.1}
              className="border border-border-subtle bg-bg-secondary lg:col-span-7"
            >
              {/* Top Instrument Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-5 py-3.5 sm:px-7">
                <span className="type-index text-text-muted">1–10 Exact Match Simulator</span>
                {attempts > 0 ? (
                  <span className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-secondary uppercase">
                    Matches: <span className="text-accent-primary">{matches}</span> / {attempts}
                  </span>
                ) : (
                  <span className="type-index text-text-muted">Interactive Demo</span>
                )}
              </div>

              {/* Split Monumental Scoreboard */}
              <div className="grid grid-cols-2 divide-x divide-border-subtle border-b border-border-subtle">
                <div className="px-3 py-6 text-center sm:px-8 sm:py-9">
                  <p className="type-index text-accent-primary">Your Lock</p>
                  <p className="mt-2 whitespace-nowrap font-display text-3xl font-black tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
                    <motion.span
                      key={selfScore}
                      initial={{ y: 10, opacity: 0.3 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={QUICK_TRANSITION}
                      className="inline-block"
                    >
                      {String(selfScore).padStart(2, '0')}
                    </motion.span>
                    <span className="ml-0.5 text-sm font-semibold text-text-muted sm:ml-1 sm:text-lg">
                      /10
                    </span>
                  </p>
                </div>

                <div
                  className={`px-3 py-6 text-center transition-colors duration-300 sm:px-8 sm:py-9 ${
                    isMatch ? 'bg-status-ok/10' : ''
                  }`}
                >
                  <p className="type-index text-text-muted">Judges’ Score</p>
                  <motion.p
                    key={isSpinning ? 'spinning' : `${attempts}-${judgeScore ?? 'idle'}`}
                    initial={isSpinning ? false : { scale: 0.92, opacity: 0.65 }}
                    animate={{ scale: isMatch ? [0.92, 1.14, 1] : 1, opacity: 1 }}
                    transition={
                      isMatch ? { duration: 0.5, ease: EDITORIAL_EASE } : QUICK_TRANSITION
                    }
                    className={`mt-2 whitespace-nowrap font-display text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl ${
                      isMatch
                        ? 'text-status-ok'
                        : isSpinning
                          ? 'text-brand-soft'
                          : judgeScore === null
                            ? 'text-text-muted'
                            : 'text-text-primary'
                    }`}
                  >
                    {judgeScore === null ? (
                      '--'
                    ) : (
                      <>
                        {String(judgeScore).padStart(2, '0')}
                        <span className="ml-0.5 text-sm font-semibold text-text-muted sm:ml-1 sm:text-lg">
                          /10
                        </span>
                      </>
                    )}
                  </motion.p>
                </div>
              </div>

              {/* Scale Controls */}
              <div className="px-5 py-6 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="spotlight-latent-slider"
                    className="type-index text-text-secondary"
                  >
                    Select Self-Rating
                  </label>
                  <span className="font-tech text-xs font-bold tracking-[0.14em] text-accent-primary uppercase">
                    {selfScore} / 10
                  </span>
                </div>

                <input
                  id="spotlight-latent-slider"
                  type="range"
                  min={1}
                  max={10}
                  value={selfScore}
                  disabled={isSpinning}
                  onChange={(e) => updateSelfScore(Number(e.target.value))}
                  className="mt-4 h-1.5 w-full cursor-pointer appearance-none bg-white/15 accent-[var(--color-accent-primary)] disabled:cursor-wait"
                />

                <div
                  className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-10"
                  role="group"
                  aria-label="Quick select self rating from 1 to 10"
                >
                  {SCORE_OPTIONS.map((num) => {
                    const active = num === selfScore
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isSpinning}
                        aria-pressed={active}
                        onClick={() => updateSelfScore(num)}
                        className={`relative min-h-[40px] cursor-pointer rounded-[2px] border font-tech text-xs font-bold transition-colors disabled:cursor-wait ${
                          active
                            ? 'border-accent-primary bg-bg-primary text-bg-primary'
                            : 'border-border-subtle bg-bg-primary text-text-secondary hover:border-border-strong hover:text-text-primary'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="spotlight-score-highlight"
                            transition={TACTILE_SPRING}
                            aria-hidden="true"
                            className="absolute -inset-px rounded-[2px] bg-accent-primary"
                          />
                        )}
                        <span className="relative">{num}</span>
                        {/* The judges' pick hunts along the scale, then settles on their score */}
                        {judgeScore === num && (
                          <motion.span
                            layoutId="spotlight-judge-marker"
                            transition={{ type: 'spring', stiffness: 700, damping: 42 }}
                            aria-hidden="true"
                            className={`absolute -inset-[5px] z-10 rounded-[4px] border-2 ${
                              isMatch ? 'border-status-ok' : 'border-brand-signal'
                            }`}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Outcome & Action Footer */}
                <div className="mt-6 flex flex-col gap-4 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div aria-live="polite" className="flex min-h-[2.25rem] items-center">
                    <AnimatePresence mode="wait">
                      {isSpinning ? (
                        <motion.span
                          key="spinning"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                          className="type-index text-brand-soft"
                        >
                          Judges are locking scores…
                        </motion.span>
                      ) : isMatch ? (
                        <motion.span
                          key="match"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                          className="inline-flex items-center gap-2 font-tech text-xs font-bold tracking-[0.14em] text-status-ok uppercase"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          Exact match — you take the pot
                        </motion.span>
                      ) : hasResult ? (
                        <motion.span
                          key="miss"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                          className="font-tech text-xs font-bold tracking-[0.14em] text-brand-soft uppercase"
                        >
                          Off by {scoreDiff} — lock another score &amp; retry
                        </motion.span>
                      ) : (
                        <motion.span
                          key="idle"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs leading-relaxed text-text-muted"
                        >
                          Simulated preview only. Your official score lock is submitted during
                          registration.
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  <CyberButton
                    size="sm"
                    variant="ghost"
                    icon={hasResult ? RotateCcw : Dices}
                    onClick={simulateJudges}
                    disabled={isSpinning}
                    className="w-full shrink-0 sm:w-auto"
                  >
                    {isSpinning ? 'Scoring…' : hasResult ? 'Reveal Again' : 'Reveal Score'}
                  </CyberButton>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
