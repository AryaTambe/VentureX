'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Check, Clock, Trophy, Users } from 'lucide-react'
import { EVENTS } from '@/data/events'
import {
  EDITORIAL_EASE,
  FADE_UP_VARIANTS,
  HAIRLINE_REVEAL_VARIANTS,
  MASK_REVEAL_VARIANTS,
  STAGGER_CONTAINER_VARIANTS,
  TACTILE_SPRING,
  VIEWPORT_ONCE,
} from '@/lib/motion'
import { useScrollStage } from '@/lib/use-scroll-stage'
import { EventArtwork } from './BrandLogos'
import CountUp from './CountUp'
import CyberButton from './CyberButton'
import MaskedHeading from './MaskedHeading'
import TournamentStory, { TournamentStack } from './TournamentStory'

const CATEGORIES = ['All Events', 'Tournament', 'Special Event']

/**
 * Plain 3-stage progression for short windows and reduced motion.
 * Stages stack vertically on mobile so the page keeps its natural scroll direction.
 */
function TournamentLadder({ levels }) {
  const { ref, active, select, railScale } = useScrollStage(levels.length)

  return (
    <div ref={ref} className="mt-10 border-t border-border-subtle pt-8 sm:mt-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="type-index text-text-muted">Progressive Tournament Ladder</span>
        <div className="flex items-center gap-3">
          <span className="font-tech text-[11px] font-bold tracking-[0.16em] whitespace-nowrap text-accent-primary uppercase">
            Stage 0{active + 1} / 0{levels.length}
          </span>
        </div>
      </div>

      {/* Desktop scroll-linked neon-lime progress rail */}
      <div
        aria-hidden="true"
        className="mb-3 hidden h-px w-full overflow-hidden bg-border-subtle md:block"
      >
        <motion.div
          style={{ scaleX: railScale }}
          className="h-full w-full origin-left bg-accent-primary will-change-transform"
        />
      </div>

      <div
        role="group"
        aria-label="Venture Tournament progression levels"
        className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-px md:bg-border-subtle"
      >
        {levels.map((level, levelIdx) => {
          const isActive = active === levelIdx
          return (
            <motion.button
              key={level.number}
              type="button"
              aria-pressed={isActive}
              onClick={() => select(levelIdx)}
              onFocus={() => select(levelIdx)}
              variants={FADE_UP_VARIANTS}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={levelIdx * 0.08}
              className={`group relative flex cursor-pointer flex-col justify-between border border-border-subtle p-5 text-left transition-colors duration-250 md:border-0 md:p-6 ${
                isActive ? 'bg-bg-elevated' : 'bg-bg-primary hover:bg-bg-elevated/70'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="tournament-active-stage"
                  transition={TACTILE_SPRING}
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-accent-primary"
                />
              )}

              <div>
                <p
                  className={`font-tech text-[11px] font-bold tracking-[0.18em] uppercase transition-colors ${
                    isActive ? 'text-accent-primary' : 'text-brand-soft'
                  }`}
                >
                  {level.number}
                </p>
                <h4 className="mt-2 font-display text-base font-bold tracking-tight text-text-primary uppercase sm:text-lg">
                  {level.title}
                </h4>
                <p className="mt-1 font-tech text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
                  {level.tagline}
                </p>
              </div>

              <p
                className={`mt-4 text-sm leading-relaxed transition-colors ${
                  isActive ? 'text-text-primary' : 'text-text-secondary'
                }`}
              >
                {level.description}
              </p>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export default function EventsArena({ selectedIds, onSelectForRegister, onInspectEvent }) {
  const [activeCategory, setActiveCategory] = useState('All Events')

  const filteredEvents =
    activeCategory === 'All Events' ? EVENTS : EVENTS.filter((ev) => ev.category === activeCategory)

  return (
    <section
      id="events"
      className="relative z-10 scroll-mt-20 flow flow-events py-20 sm:py-28 lg:py-32"
    >
      <div className="editorial-container">
        {/* Editorial Section Header + Filter Tabs */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <MaskedHeading
              indexLabel="02 / Exhibition Index"
              dotColor="bg-accent-primary"
              lines={[
                <>
                  Games &amp; <span className="text-brand-crimson">Competitions</span>
                </>,
              ]}
            />
            <motion.p
              variants={FADE_UP_VARIANTS}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={0.12}
              className="type-body mt-4 text-text-secondary"
            >
              Two distinct experiences—one three-level entrepreneurship tournament and one
              high-energy special stage event. Inspect rules or select either to register.
            </motion.p>
          </div>

          {/* Category filter: one control, with the selection sliding between options */}
          <motion.div
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            custom={0.08}
            role="group"
            aria-label="Filter events by category"
            className="grid w-full shrink-0 grid-cols-3 rounded-[2px] border border-border-strong bg-bg-primary/70 p-1 sm:w-auto"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative min-h-[44px] cursor-pointer px-1 font-tech text-[11px] font-bold tracking-[0.02em] whitespace-nowrap uppercase transition-colors duration-200 min-[375px]:tracking-[0.06em] sm:px-5 sm:text-xs sm:tracking-[0.12em] ${
                    active ? 'text-bg-primary' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="events-active-filter"
                      transition={TACTILE_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[1px] bg-accent-primary"
                    />
                  )}
                  <span className="relative">{cat}</span>
                </button>
              )
            })}
          </motion.div>
        </div>

        {/* Full-Width Exhibition Bands */}
        <div className="mt-14 border-b border-white/[0.12] sm:mt-16">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredEvents.map((event) => {
              const isSelected = selectedIds.includes(event.id)
              const isSpecial = event.category === 'Special Event'
              const hasLevels = Array.isArray(event.levels) && event.levels.length > 0

              return (
                <motion.article
                  key={event.id}
                  layout="position"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                  className={`relative py-12 sm:py-16 lg:py-20 ${
                    isSelected ? 'border-l-2 border-l-accent-primary pl-5 sm:pl-8 lg:pl-10' : ''
                  }`}
                >
                  <motion.div
                    variants={HAIRLINE_REVEAL_VARIANTS}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT_ONCE}
                    className="editorial-rule absolute inset-x-0 top-0 origin-left"
                  />

                  {/* Primary Exhibition Row */}
                  <div
                    className={`grid grid-cols-1 gap-8 lg:gap-10 xl:gap-12 ${
                      isSpecial
                        ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]'
                        : 'lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]'
                    }`}
                  >
                    {/* Left Index Column (or Reversed Right Emblem for Special Event) */}
                    {!isSpecial ? (
                      <div className="flex min-w-0 flex-row items-baseline justify-between gap-4 lg:flex-col lg:justify-start lg:gap-3">
                        <span className="font-display text-5xl font-black leading-none tracking-tighter text-text-primary sm:text-6xl lg:text-8xl">
                          {event.number}
                        </span>
                        <div className="flex flex-col items-end gap-2 lg:items-start">
                          <span className="type-index text-brand-soft">{event.category}</span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-[0.16em] text-accent-primary uppercase">
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                              Selected
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex min-w-0 items-center justify-between gap-6 border-b border-white/[0.08] pb-8 lg:order-2 lg:flex-col lg:items-end lg:justify-center lg:border-b-0 lg:border-l lg:border-border-subtle lg:pb-0 lg:pl-10">
                        <div className="min-w-0 text-left lg:text-right">
                          <span className="type-index inline-flex items-center gap-2 text-accent-primary">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-accent-primary"
                            />
                            {event.highlightBadge || event.category}
                          </span>
                          <p
                            aria-hidden="true"
                            className="mt-2 whitespace-nowrap font-display text-5xl font-black leading-none tracking-tighter text-text-primary sm:text-6xl xl:text-7xl"
                          >
                            1<span className="mx-1 text-brand-crimson">–</span>
                            <CountUp from={1} to={10} />
                          </p>
                          <p className="mt-2 font-tech text-[11px] font-semibold tracking-[0.2em] text-text-muted uppercase">
                            Exact Match Jackpot
                          </p>
                        </div>
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-white/[0.12] bg-bg-secondary p-3 sm:h-24 sm:w-24">
                          <EventArtwork type={event.iconType} className="h-full w-full" />
                        </div>
                      </div>
                    )}

                    {/* Main Narrative Column */}
                    <div className={`min-w-0 ${isSpecial ? 'lg:order-1' : ''}`}>
                      <div className="flex flex-wrap items-center gap-3">
                        {isSpecial && (
                          <span className="font-display text-xl font-black text-brand-soft">
                            {event.number}
                          </span>
                        )}
                        <span className="type-index text-text-muted">
                          {isSpecial ? `Special Event • ${event.tagline}` : event.tagline}
                        </span>
                        {isSpecial && isSelected && (
                          <span className="inline-flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-[0.16em] text-accent-primary uppercase">
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                            Selected
                          </span>
                        )}
                      </div>

                      <motion.h3
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="mt-3 overflow-hidden font-display text-2xl font-black tracking-tight text-text-primary uppercase sm:text-4xl lg:text-[2.75rem]"
                      >
                        <motion.span variants={MASK_REVEAL_VARIANTS} className="block">
                          {event.title}
                        </motion.span>
                      </motion.h3>

                      <p className="type-body mt-4 text-text-secondary">{event.description}</p>

                      {/* Metadata Row */}
                      <motion.dl
                        variants={STAGGER_CONTAINER_VARIANTS}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="mt-7 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-3 sm:gap-6"
                      >
                        <motion.div
                          variants={FADE_UP_VARIANTS}
                          className="flex items-start gap-2.5"
                        >
                          <Users
                            className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="type-index text-text-muted">Format</dt>
                            <dd className="mt-1 text-sm text-text-primary">{event.format}</dd>
                          </div>
                        </motion.div>
                        <motion.div
                          variants={FADE_UP_VARIANTS}
                          className="flex items-start gap-2.5"
                        >
                          <Clock
                            className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="type-index text-text-muted">Structure</dt>
                            <dd className="mt-1 text-sm text-text-primary">{event.duration}</dd>
                          </div>
                        </motion.div>
                        <motion.div
                          variants={FADE_UP_VARIANTS}
                          className="flex items-start gap-2.5"
                        >
                          <Trophy
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="type-index text-text-muted">Stakes</dt>
                            <dd className="mt-1 text-sm font-medium text-text-primary">
                              {event.stakes}
                            </dd>
                          </div>
                        </motion.div>
                      </motion.dl>

                      {/* Primary Event Actions */}
                      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5">
                        <CyberButton
                          size="md"
                          variant={isSelected ? 'chrome' : 'primary'}
                          icon={isSelected ? Check : ArrowUpRight}
                          onClick={() => onSelectForRegister(event.id)}
                          className="w-full sm:w-auto"
                        >
                          {isSelected ? 'Selected for Registration' : 'Select & Register'}
                        </CyberButton>

                        <CyberButton
                          size="md"
                          variant="editorial"
                          onClick={() => onInspectEvent(event)}
                          className="w-full justify-center sm:w-auto"
                        >
                          Read Rules &amp; Details
                        </CyberButton>
                      </div>
                    </div>
                  </div>

                  {/* Exactly one of these is displayed; index.css picks by screen and motion setting */}
                  {hasLevels && (
                    <>
                      <TournamentStory levels={event.levels} />
                      <TournamentStack levels={event.levels} />
                      <div className="tournament-ladder">
                        <TournamentLadder levels={event.levels} />
                      </div>
                    </>
                  )}
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
