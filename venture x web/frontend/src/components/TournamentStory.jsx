'use client'

import { useRef, useState } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { TOURNAMENT_STORY } from '@/lib/motion'

const PANEL_SURFACES = ['bg-bg-primary', 'bg-bg-elevated', 'bg-bg-oxblood']

function StoryPanel({ level, index, progress }) {
  const enter = TOURNAMENT_STORY.transitions[index - 1]
  const leave = TOURNAMENT_STORY.transitions[index]

  // Wipes up over the previous panel, then recedes while the next one covers it
  const hiddenPct = useTransform(progress, enter ?? [0, 1], enter ? [100, 0] : [0, 0])
  const clipPath = useMotionTemplate`inset(${hiddenPct}% 0% 0% 0%)`
  const scale = useTransform(progress, leave ?? [0, 1], leave ? [1, 0.94] : [1, 1])
  const opacity = useTransform(progress, leave ?? [0, 1], leave ? [1, 0.35] : [1, 1])
  const numeralY = useTransform(
    progress,
    [enter?.[0] ?? 0, leave?.[1] ?? 1],
    [enter ? 90 : 0, leave ? -60 : 0],
  )
  const copyY = useTransform(progress, enter ?? [0, 1], enter ? [70, 0] : [0, 0])

  return (
    <motion.li
      style={{ clipPath, scale, opacity }}
      className={`absolute inset-0 flex flex-col justify-end overflow-hidden border border-border-subtle p-8 xl:p-12 ${PANEL_SURFACES[index]}`}
    >
      <motion.span
        aria-hidden="true"
        style={{ y: numeralY }}
        className="absolute -top-[0.08em] right-6 font-display text-[min(52vh,30vw)] leading-none font-black tracking-tighter text-text-primary/[0.06] xl:right-10"
      >
        {index + 1}
      </motion.span>

      <motion.div style={{ y: copyY }} className="relative">
        <p className="type-index text-accent-primary">{level.number}</p>
        <h4 className="mt-4 max-w-[14ch] font-display text-[min(4.6vw,9vh,4.75rem)] leading-[0.98] font-black tracking-[-0.03em] text-text-primary uppercase">
          {level.title}
        </h4>
        <p className="mt-5 font-tech text-sm font-semibold tracking-[0.18em] text-brand-soft uppercase">
          {level.tagline}
        </p>
        <p className="type-body mt-4 text-text-secondary">{level.description}</p>
      </motion.div>
    </motion.li>
  )
}

/**
 * Pinned three-stage tournament sequence.
 * Displayed only where `.tournament-story` is enabled in index.css; every other
 * context shows TournamentStack or TournamentLadder instead.
 */
export default function TournamentStory({ levels }) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = TOURNAMENT_STORY.transitions.filter(
      ([from, to]) => value >= (from + to) / 2,
    ).length
    setActive((prev) => (prev === next ? prev : next))
  })

  const jumpTo = (index) => {
    const track = trackRef.current
    if (!track) return
    const top = track.getBoundingClientRect().top + window.scrollY
    const distance = track.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + distance * TOURNAMENT_STORY.rests[index], behavior: 'smooth' })
  }

  return (
    <div ref={trackRef} className="tournament-story mt-12">
      <div className="sticky top-0 grid h-svh grid-cols-[minmax(0,15rem)_minmax(0,1fr)] gap-10 pt-20 pb-8 xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] xl:gap-14">
        <div className="flex min-w-0 flex-col justify-between">
          <div>
            <p className="type-index text-text-muted">Tournament Path</p>
            <p className="mt-4 font-display text-6xl leading-none font-black tracking-tighter text-text-primary">
              0{active + 1}
              <span className="ml-2 text-xl font-bold tracking-normal text-text-muted">
                / 0{levels.length}
              </span>
            </p>
          </div>

          <div className="relative pl-6">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-px overflow-hidden bg-border-subtle"
            >
              <motion.span
                style={{ scaleY: scrollYProgress }}
                className="block h-full w-full origin-top bg-accent-primary"
              />
            </span>
            {levels.map((level, index) => (
              <button
                key={level.number}
                type="button"
                aria-current={active === index ? 'step' : undefined}
                onClick={() => jumpTo(index)}
                className={`flex min-h-[44px] w-full cursor-pointer items-center py-2 text-left font-tech text-sm font-bold tracking-[0.1em] uppercase transition-colors duration-300 ${
                  active === index
                    ? 'text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {level.title}
              </button>
            ))}
          </div>
        </div>

        <ol className="relative min-h-0 list-none">
          {levels.map((level, index) => (
            <StoryPanel key={level.number} level={level} index={index} progress={scrollYProgress} />
          ))}
        </ol>
      </div>
    </div>
  )
}

function StackCard({ level, index, count, progress }) {
  // Recedes while the next card slides over it
  const isLast = index === count - 1
  const range = [index / count, (index + 1) / count]
  const scale = useTransform(progress, range, [1, isLast ? 1 : 0.93])
  const opacity = useTransform(progress, range, [1, isLast ? 1 : 0.45])

  return (
    <li className="sticky" style={{ top: `calc(4.5rem + ${index * 0.625}rem)` }}>
      {/* Solid backing so a faded card never shows the one beneath it */}
      <motion.div style={{ scale }} className="origin-top bg-bg-primary">
        <motion.div
          style={{ opacity }}
          className={`relative flex min-h-[min(58svh,28rem)] flex-col justify-end overflow-hidden border border-border-strong p-6 sm:p-8 ${PANEL_SURFACES[index]}`}
        >
          <span
            aria-hidden="true"
            className="absolute -top-2 right-4 font-display text-[11rem] leading-none font-black tracking-tighter text-text-primary/[0.07]"
          >
            {index + 1}
          </span>
          <p className="type-index relative text-accent-primary">{level.number}</p>
          <h4 className="relative mt-3 max-w-[12ch] font-display text-[clamp(1.6rem,8vw,3rem)] leading-[1.02] font-black tracking-[-0.03em] text-text-primary uppercase">
            {level.title}
          </h4>
          <p className="relative mt-4 font-tech text-xs font-semibold tracking-[0.16em] text-brand-soft uppercase">
            {level.tagline}
          </p>
          <p className="type-body relative mt-3 text-text-secondary">{level.description}</p>
        </motion.div>
      </motion.div>
    </li>
  )
}

/**
 * Phone and tablet version: cards stick and stack while the page scrolls normally.
 * Nothing is pinned for longer than it takes the next card to arrive.
 */
export function TournamentStack({ levels }) {
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 72px', 'end 72px'],
  })

  return (
    <ol ref={listRef} className="tournament-stack mt-10 list-none flex-col gap-3">
      {levels.map((level, index) => (
        <StackCard
          key={level.number}
          level={level}
          index={index}
          count={levels.length}
          progress={scrollYProgress}
        />
      ))}
    </ol>
  )
}
