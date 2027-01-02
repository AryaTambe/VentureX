'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import {
  EDITORIAL_EASE,
  FADE_UP_VARIANTS,
  HAIRLINE_REVEAL_VARIANTS,
  STAGGER_CONTAINER_VARIANTS,
  VIEWPORT_ONCE,
} from '@/lib/motion'
import MaskedHeading from './MaskedHeading'

const ABOUT_CHAPTERS = [
  {
    numeral: 'I',
    eyebrow: 'The Institution',
    title: 'Kirti M. Doongursee College',
    paragraphs: [
      'Founded by the D.E. Society in Mumbai in 1954, Kirti M. Doongursee College is affiliated with the University of Mumbai and offers undergraduate and postgraduate programs across Arts, Science, and Commerce. Prioritizing both academic excellence and extracurricular growth, the college has received the NAAC ‘A’ grade on three occasions, the ‘Best College’ award from the University of Mumbai, and recognition as one of India Today’s top 50 colleges. The institution achieved autonomous status in the academic year 2022–23.',
    ],
  },
  {
    numeral: 'II',
    eyebrow: 'Innovation Ecosystem',
    title: 'About KIIC & E-Cell',
    paragraphs: [
      'The Kirti Innovation & Incubation Cell (KIIC), operating alongside the E-Cell at Kirti M. Doongursee College, is a student-driven entrepreneurship and innovation hub dedicated to nurturing next-generation founders. Guided by the vision of turning ideas into scalable ventures, KIIC empowers students through practical exposure to startups, business strategy, technology, pitching, and leadership.',
      'Through flagship tournaments, speaker sessions, and founder-led initiatives, the cell bridges the gap between classroom learning and real-world execution—cultivating resilience, strategic thinking, and an entrepreneurial mindset across disciplines.',
    ],
  },
  {
    numeral: 'III',
    eyebrow: 'Dream • Build • Lead',
    title: 'About VentureX',
    paragraphs: [
      'Hosted independently under E-Cell | KIIC, VentureX is Kirti M. Doongursee College’s premier intercollegiate entrepreneurship tournament. Designed as a high-energy arena for aspiring founders, creators, technologists, and strategists, VentureX takes participants through three progressive competitive levels to the grand finals, paired with a high-energy special fun event.',
      'In an era defined by rapid technological shifts and evolving markets, entrepreneurship is no longer about simply having a good idea—it is about execution, adaptability, and resilience. VentureX 2027 challenges students to step out of their comfort zones, validate their thinking in competitive environments, and experience the real thrill of building from the ground up.',
      'Whether pitching a startup, facing off on business strategy, or commanding the stage in an unscripted showdown, VentureX is where ambition meets opportunity.',
    ],
  },
]

const ruleGroups = [
  {
    title: 'General Rules & Regulations',
    subtitle: 'Applies to every participant',
    rules: [
      'Participation is open to all college students.',
      'Prior registration is compulsory.',
      'Participants must report 15 minutes before the event.',
      'Valid college ID cards are mandatory.',
      'Participants must follow event-specific rules and time limits.',
      'Cheating, plagiarism and external assistance are strictly prohibited.',
      'Mobile phones and smart devices are not allowed during the event unless permitted.',
      'Maintain discipline and respect towards participants, judges and organisers.',
      'Offensive, abusive or inappropriate behaviour will not be tolerated.',
      "Judges' decisions will be final and binding.",
      'Organisers reserve the right to modify rules or disqualify participants for misconduct.',
      'In case of a tie, a tie-breaker round may be conducted.',
    ],
  },
]

export default function AboutAndRules({ showAbout = true, showRules = true }) {
  const [openRule, setOpenRule] = useState(0)

  return (
    <>
      {showAbout && (
        <section
          id="about"
          className="relative z-10 scroll-mt-20 flow flow-about py-20 sm:py-28 lg:py-32"
        >
          <div className="editorial-container">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <MaskedHeading
                className="shrink-0"
                indexLabel="01 / Manifesto"
                dotColor="bg-accent-primary"
                lines={[
                  'About',
                  <>
                    Venture
                    <span className="text-venture-x inline-block italic [filter:none]">X</span>
                  </>,
                ]}
              />
              <motion.p
                variants={FADE_UP_VARIANTS}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={0.14}
                className="type-body text-text-secondary lg:max-w-md lg:text-right"
              >
                The people, institution, and purpose behind Kirti College’s flagship
                entrepreneurship platform.
              </motion.p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-12 sm:mt-16 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:gap-16">
              {/* Sticky date and venue */}
              <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
                {/* Date & Venue Datum Block */}
                <motion.div
                  variants={FADE_UP_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  custom={0.1}
                  className="border-t border-border-subtle pt-6"
                >
                  <div className="space-y-5">
                    <div>
                      <p className="type-index text-text-muted">Event Date</p>
                      <p className="mt-1 font-display text-lg font-bold tracking-tight text-text-primary">
                        15th January 2027
                      </p>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold tracking-[0.18em] text-accent-primary uppercase">
                        Friday
                      </span>
                    </div>

                    <div className="border-t border-white/[0.08] pt-5">
                      <p className="type-index text-text-muted">Venue</p>
                      <p className="mt-1 font-display text-base font-bold leading-snug text-text-primary">
                        Kirti M. Doongursee College
                      </p>
                      <p className="mt-1 text-sm text-text-secondary">Dadar West, Mumbai</p>
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=Kirti+M.+Doongursee+College+Dadar+West+Mumbai"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 font-tech text-[11px] font-bold tracking-[0.18em] text-text-primary uppercase underline decoration-brand-crimson decoration-1 underline-offset-[6px] transition hover:decoration-brand-signal"
                      >
                        Open in Maps
                        <ArrowUpRight className="h-3.5 w-3.5 text-brand-soft" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Flowing Right Editorial Chapters */}
              <div className="min-w-0">
                <motion.p
                  variants={FADE_UP_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  custom={0.06}
                  className="type-statement max-w-3xl text-text-primary"
                >
                  A launchpad for student ideas, bold thinking, and the next generation of founders.
                </motion.p>

                <div className="mt-12 lg:mt-16">
                  {ABOUT_CHAPTERS.map((chapter, idx) => (
                    <motion.article
                      key={chapter.numeral}
                      variants={FADE_UP_VARIANTS}
                      initial="hidden"
                      whileInView="visible"
                      viewport={VIEWPORT_ONCE}
                      custom={idx * 0.06}
                      className="group relative pb-9 pt-0 last:pb-0 sm:pb-11"
                    >
                      <motion.div
                        variants={HAIRLINE_REVEAL_VARIANTS}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        custom={idx * 0.06}
                        className="editorial-rule absolute inset-x-0 top-0 origin-left"
                      />

                      <div className="grid grid-cols-1 gap-4 pt-9 sm:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)] sm:gap-8 sm:pt-11">
                        <div className="flex min-w-0 items-center gap-4 sm:flex-col sm:items-start sm:gap-3">
                          <span className="font-tech text-3xl leading-none font-bold tracking-[0.12em] text-brand-soft sm:text-4xl">
                            {chapter.numeral}
                          </span>
                          <span className="type-index text-text-muted">{chapter.eyebrow}</span>
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
                            {chapter.title}
                          </h3>
                          <div className="mt-4 space-y-4">
                            {chapter.paragraphs.map((text) => (
                              <p key={text.slice(0, 32)} className="type-body text-text-secondary">
                                {text}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {showRules && (
        <section
          id="rules"
          className="relative z-10 scroll-mt-20 flow flow-rules py-20 sm:py-28 lg:py-32"
        >
          <div className="editorial-container">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <MaskedHeading
                className="shrink-0"
                indexLabel="04 / Regulations"
                dotColor="bg-accent-primary"
                lines={[
                  'Rules &',
                  <span key="guidelines" className="text-brand-crimson">
                    Guidelines
                  </span>,
                ]}
              />
              <motion.p
                variants={FADE_UP_VARIANTS}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={0.14}
                className="type-body text-text-secondary lg:max-w-md lg:text-right"
              >
                Play fair. Think big. Respect everyone. Event-specific rules are available in each
                event’s Rules drawer above.
              </motion.p>
            </div>

            <div className="relative mt-14 sm:mt-16">
              <motion.div
                variants={HAIRLINE_REVEAL_VARIANTS}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="editorial-rule origin-left"
              />

              {/* Regulation ledger */}
              <div className="min-w-0">
                {ruleGroups.map((group, index) => {
                  const expanded = openRule === index
                  const triggerId = `rule-group-trigger-${index}`
                  const panelId = `rule-group-panel-${index}`
                  return (
                    <div key={group.title} className="border-b border-white/[0.14]">
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => setOpenRule(expanded ? -1 : index)}
                        className="group flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-4 py-6 text-left transition-colors hover:text-white"
                      >
                        <div>
                          <span className="type-index block text-brand-soft">{group.subtitle}</span>
                          <span className="mt-1.5 block font-display text-lg font-bold tracking-tight text-text-primary sm:text-xl">
                            {group.title}
                          </span>
                        </div>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-white/15 text-text-primary transition-colors group-hover:border-brand-crimson group-hover:text-brand-signal">
                          <span aria-hidden="true" className="relative h-3.5 w-3.5">
                            <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
                            <span
                              className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-current transition-transform duration-300 ${
                                expanded ? 'rotate-0' : 'rotate-90'
                              }`}
                            />
                          </span>
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            key="rules-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                            className="overflow-hidden"
                          >
                            <motion.ol
                              variants={STAGGER_CONTAINER_VARIANTS}
                              initial="hidden"
                              whileInView="visible"
                              viewport={{ once: true, amount: 0.1 }}
                              className="grid grid-cols-1 gap-x-10 border-t border-white/[0.08] pb-8 pt-2 sm:grid-cols-2"
                            >
                              {group.rules.map((rule, ruleIndex) => (
                                <motion.li
                                  key={rule}
                                  variants={FADE_UP_VARIANTS}
                                  className="group/rule relative flex items-baseline gap-4 py-4 text-sm leading-relaxed text-text-secondary transition-colors duration-200 hover:text-text-primary"
                                >
                                  <span className="shrink-0 font-tech text-xs font-bold tracking-[0.14em] text-accent-primary transition-transform duration-200 group-hover/rule:translate-x-1">
                                    {String(ruleIndex + 1).padStart(2, '0')}
                                  </span>
                                  <span>{rule}</span>
                                  <motion.span
                                    aria-hidden="true"
                                    variants={HAIRLINE_REVEAL_VARIANTS}
                                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-border-subtle"
                                  />
                                </motion.li>
                              ))}
                            </motion.ol>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
