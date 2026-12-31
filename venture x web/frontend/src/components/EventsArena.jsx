import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Info, Users, Clock, Trophy, CheckCircle2 } from 'lucide-react'
import { EVENTS } from '../data/events'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'

const CATEGORIES = ['All Events', 'Tournament', 'Special Event']

export default function EventsArena({ selectedIds, onSelectForRegister, onInspectEvent }) {
  const [activeCategory, setActiveCategory] = useState('All Events')

  const filteredEvents =
    activeCategory === 'All Events'
      ? EVENTS
      : EVENTS.filter((ev) => ev.category === activeCategory)

  return (
    <section id="events" className="relative z-10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#ff1e2d]/40 bg-[#ff1e2d]/10 px-3.5 py-1 font-tech text-xs font-bold tracking-[0.26em] text-[#ff4d58] uppercase">
            <span>2 Ways to Compete</span>
          </div>
          <h2 className="mt-4 font-display text-3xl font-black tracking-wide text-white uppercase sm:text-5xl">
            GAMES &amp; <span className="text-[#ff1e2d]">COMPETITIONS</span>
          </h2>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Take on the three-level Venture Tournament or step onto the stage for Kirti Got Latent.
            Inspect the rules and register for either event.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat
            return (
              <motion.button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`cyber-chamfer-sm relative cursor-pointer px-4 py-2 font-tech text-xs font-bold tracking-[0.18em] uppercase transition-all duration-300 ${
                  active
                    ? 'bg-[#ff1e2d] text-white shadow-[0_0_22px_rgba(255,30,45,0.55)]'
                    : 'border border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:border-[#ff1e2d]/50 hover:text-white'
                }`}
              >
                {cat}
              </motion.button>
            )
          })}
        </div>

        {/* Event cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredEvents.map((event, idx) => {
            const isAlreadyPicked = selectedIds.includes(event.id)
            const isFeatured = Boolean(event.featured)

            return (
              <motion.article
                key={event.id}
                layout
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`cyber-chamfer group relative flex flex-col p-[1.5px] transition-all duration-300 ${
                  isFeatured
                    ? 'bg-gradient-to-b from-[#ff1e2d] via-[#ff4d58]/70 to-[#8d0801] shadow-[0_0_32px_rgba(255,30,45,0.22)] md:col-span-2 lg:col-span-1'
                    : 'bg-gradient-to-b from-[#ff1e2d]/70 via-zinc-700/40 to-[#ff1e2d]/45 hover:from-[#ff1e2d] hover:via-[#ff4d58]/60 hover:to-[#ff1e2d]'
                }`}
              >
                <div className="cyber-chamfer relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#13070a] via-[#0a090e] to-[#060609] p-6">
                  {/* Subtle Top Crimson Glow Flare */}
                  <div className="pointer-events-none absolute -top-16 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-[#ff1e2d]/15 blur-2xl transition-opacity duration-500 group-hover:bg-[#ff1e2d]/28" />

                  <div>
                    {/* Top Row: Event Number + Highlight Badge */}
                    <div className="relative flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-xs font-extrabold tracking-widest text-[#ff4d58]">
                          #{event.number}
                        </span>
                        <span className="rounded-sm border border-white/10 bg-white/5 px-2 py-0.5 font-tech text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">
                          {event.category}
                        </span>
                      </div>

                      {event.highlightBadge ? (
                        <span className="rounded-sm bg-[#ff1e2d]/20 px-2.5 py-0.5 font-tech text-[10px] font-bold tracking-[0.14em] text-[#ff7a85] ring-1 ring-[#ff1e2d]/50 uppercase">
                          {event.highlightBadge}
                        </span>
                      ) : null}
                    </div>

                    {/* Center Poster Artwork + Title */}
                    <div className="mt-5 flex items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border border-[#ff1e2d]/35 bg-[#19080c]/80 p-2 shadow-[inset_0_0_14px_rgba(255,30,45,0.18)] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#ff1e2d]">
                        <EventArtwork type={event.iconType} className="h-12 w-12" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-black tracking-wide text-white uppercase sm:text-xl">
                          {event.title}
                        </h3>
                        <p className="mt-0.5 font-tech text-[11px] font-bold tracking-[0.2em] text-[#ff3b48] uppercase">
                          {event.tagline}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                      {event.description}
                    </p>

                    {event.levels && (
                      <div className="mt-4 space-y-2">
                        {event.levels.map((level) => (
                          <div
                            key={level.number}
                            className="rounded-sm border border-white/10 bg-black/40 px-3 py-2"
                          >
                            <span className="font-tech text-[10px] font-bold tracking-wider text-[#ff4d58] uppercase">
                              {level.number}
                            </span>
                            <span className="ml-2 font-display text-xs font-bold text-white">
                              {level.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Meta Pills */}
                    <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 shrink-0 text-[#ff4d58]" />
                        <span>{event.format}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#ff4d58]" />
                        <span>{event.duration}</span>
                      </div>
                      <div className="flex items-center gap-2 font-medium text-zinc-200">
                        <Trophy className="h-3.5 w-3.5 shrink-0 text-[#ff1e2d]" />
                        <span>{event.stakes}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="mt-6 flex items-center gap-3">
                    <CyberButton
                      size="sm"
                      variant="ghost"
                      icon={Info}
                      iconPosition="left"
                      onClick={() => onInspectEvent(event)}
                      className="flex-1"
                    >
                      Rules
                    </CyberButton>

                    <CyberButton
                      size="sm"
                      variant={isAlreadyPicked ? 'chrome' : 'primary'}
                      icon={isAlreadyPicked ? CheckCircle2 : ArrowUpRight}
                      onClick={() => onSelectForRegister(event.id)}
                      className="flex-[1.35]"
                    >
                      {isAlreadyPicked ? 'Selected' : 'Register'}
                    </CyberButton>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
