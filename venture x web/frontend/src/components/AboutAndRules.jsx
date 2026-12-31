'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, GraduationCap, Lightbulb, Trophy, CalendarDays, MapPin, ShieldCheck } from 'lucide-react'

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

function InfoCard({ icon: Icon, eyebrow, title, children, delay = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay }}
      className="border border-white/10 bg-[#0a090d]/85 p-6 sm:p-7"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center border border-[#ff1e2d]/35 bg-[#ff1e2d]/10 text-[#ff5360]"><Icon className="h-5 w-5" /></span>
        <div>
          <p className="font-tech text-[10px] font-bold tracking-[0.22em] text-[#ff5360] uppercase">{eyebrow}</p>
          <h3 className="font-display text-lg font-bold text-white">{title}</h3>
        </div>
      </div>
      <div className="text-sm leading-7 text-zinc-400">{children}</div>
    </motion.article>
  )
}

export default function AboutAndRules({ showAbout = true, showRules = true }) {
  const [openRule, setOpenRule] = useState(0)

  return (
    <>
      {showAbout && <section id="about" className="relative z-10 scroll-mt-24 border-y border-white/5 bg-[#08070b]/75 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <p className="font-tech text-xs font-bold tracking-[0.3em] text-[#ff5360] uppercase">The people & purpose behind the platform</p>
            <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">ABOUT <span className="text-[#ff1e2d]">VENTUREX</span></h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">A launchpad for student ideas, bold thinking and the next generation of founders.</p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <InfoCard icon={GraduationCap} eyebrow="The Institution" title="Kirti M. Doongursee College" delay={0}>
              Founded by the D.E. Society in Mumbai in 1954, Kirti M. Doongursee College is affiliated with the University of Mumbai and offers undergraduate and postgraduate programs across Arts, Science, and Commerce. Prioritizing both academic excellence and extracurricular growth, the college has received the NAAC ‘A’ grade on three occasions, the ‘Best College’ award from the University of Mumbai, and recognition as one of India Today’s top 50 colleges. The institution achieved autonomous status in the academic year 2022–23.
            </InfoCard>
            <InfoCard icon={Lightbulb} eyebrow="Innovation ecosystem" title="About KIIC & E-Cell" delay={0.08}>
              The Kirti Innovation & Incubation Cell (KIIC), operating alongside the E-Cell at Kirti M. Doongursee College, is a student-driven entrepreneurship and innovation hub dedicated to nurturing next-generation founders. Guided by the vision of turning ideas into scalable ventures, KIIC empowers students through practical exposure to startups, business strategy, technology, pitching, and leadership.
              <p className="mt-3">Through flagship tournaments, speaker sessions, and founder-led initiatives, the cell bridges the gap between classroom learning and real-world execution—cultivating resilience, strategic thinking, and an entrepreneurial mindset across disciplines.</p>
            </InfoCard>
            <InfoCard icon={Trophy} eyebrow="Dream • Build • Lead" title="About VentureX" delay={0.16}>
              Hosted independently under E-Cell | KIIC, VentureX is Kirti M. Doongursee College’s premier intercollegiate entrepreneurship tournament. Designed as a high-energy arena for aspiring founders, creators, technologists, and strategists, VentureX takes participants through three progressive competitive levels to the grand finals, paired with a high-energy special fun event.
              <p className="mt-3">In an era defined by rapid technological shifts and evolving markets, entrepreneurship is no longer about simply having a good idea—it is about execution, adaptability, and resilience. VentureX 2027 challenges students to step out of their comfort zones, validate their thinking in competitive environments, and experience the real thrill of building from the ground up.</p>
              <p className="mt-3">Whether pitching a startup, facing off on business strategy, or commanding the stage in an unscripted showdown, VentureX is where ambition meets opportunity.</p>
            </InfoCard>
          </div>

          <div className="mt-6 grid gap-3 border border-[#ff1e2d]/25 bg-[#12080b]/70 p-5 sm:grid-cols-2 sm:p-6">
            <div className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-[#ff5360]" /><div><p className="font-tech text-[10px] tracking-[0.2em] text-zinc-500 uppercase">Event date</p><p className="font-display text-sm font-bold text-white sm:text-base">15th January 2027 (Friday)</p></div></div>
            <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-[#ff5360]" /><div><p className="font-tech text-[10px] tracking-[0.2em] text-zinc-500 uppercase">Venue</p><p className="font-display text-sm font-bold text-white sm:text-base">Kirti M. Doongursee College, Dadar West, Mumbai</p></div></div>
          </div>
        </div>
      </section>}

      {showRules && <section id="rules" className="relative z-10 scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center border border-[#ff1e2d]/40 bg-[#ff1e2d]/10 text-[#ff5360]"><ShieldCheck className="h-5 w-5" /></div>
            <p className="font-tech text-xs font-bold tracking-[0.28em] text-[#ff5360] uppercase">Play fair. Think big. Respect everyone.</p>
            <h2 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">RULES & <span className="text-[#ff1e2d]">REGULATIONS</span></h2>
            <p className="mt-3 text-sm text-zinc-500">Review these general guidelines. Event-specific rules are available on each event card.</p>
          </div>

          <div className="space-y-3">
            {ruleGroups.map((group, index) => {
              const expanded = openRule === index
              return (
                <div key={group.title} className={`border bg-[#0a090d]/90 transition-colors ${expanded ? 'border-[#ff1e2d]/45' : 'border-white/10 hover:border-white/20'}`}>
                  <button type="button" aria-expanded={expanded} onClick={() => setOpenRule(expanded ? -1 : index)} className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6">
                    <span><span className="block font-tech text-[10px] font-bold tracking-[0.2em] text-[#ff5360] uppercase">{group.subtitle}</span><span className="mt-1 block font-display text-sm font-bold text-white sm:text-base">{group.title}</span></span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-[#ff5360] transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  {expanded && <ol className="grid gap-x-8 gap-y-3 border-t border-white/10 px-5 py-5 sm:grid-cols-2 sm:px-6">{group.rules.map((rule, ruleIndex) => <li key={rule} className="flex gap-3 text-sm leading-6 text-zinc-400"><span className="font-tech text-xs font-bold text-[#ff5360]">{String(ruleIndex + 1).padStart(2, '0')}</span><span>{rule}</span></li>)}</ol>}
                </div>
              )
            })}
          </div>
        </div>
      </section>}
    </>
  )
}
