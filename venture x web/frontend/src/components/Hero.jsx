import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, Trophy, Rocket, Zap } from 'lucide-react'
import { ECellLogo, KIICLogo, VentureXHeroMark } from './BrandLogos'
import CyberButton from './CyberButton'

export default function Hero({ onExploreEvents, onJumpRegister }) {
  const stats = [
    { icon: Zap, label: '6 High-Stakes Arenas', sub: 'Games & Competitions' },
    { icon: Trophy, label: '1–10 Exact Match', sub: 'Kirti Got Latent Jackpot' },
    { icon: Rocket, label: 'Up to ₹10 Lakhs', sub: 'Startup Mic Angel Funding' },
  ]

  return (
    <section id="top" className="relative z-10 overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Presents Collaboration Bar (from poster) */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 flex max-w-4xl flex-col items-center gap-4"
        >
          <div className="flex flex-wrap items-center justify-center gap-5 rounded-sm border border-white/10 bg-black/50 px-5 py-3 backdrop-blur-md sm:gap-8">
            <ECellLogo />
            <span className="hidden h-6 w-px bg-zinc-700 sm:block" />
            <KIICLogo />
          </div>

          <div className="flex items-center gap-3 font-tech text-xs font-semibold tracking-[0.38em] text-zinc-300 uppercase sm:text-sm">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#ff1e2d]" />
            <span>E-CELL &nbsp;|&nbsp; KIIC &nbsp;PRESENTS</span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#ff1e2d]" />
          </div>
        </motion.div>

        {/* Hero Centerpiece: VentureX */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <VentureXHeroMark />

          {/* Motto Strip */}
          <div className="mt-3 flex items-center justify-center gap-3 font-tech text-xs font-bold tracking-[0.35em] text-zinc-200 uppercase sm:gap-5 sm:text-base">
            <span>PLAY</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff1e2d] shadow-[0_0_8px_#ff1e2d]" />
            <span>COMPETE</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff1e2d] shadow-[0_0_8px_#ff1e2d]" />
            <span>INNOVATE</span>
          </div>

          {/* Poster Headline */}
          <p className="mx-auto mt-6 max-w-2xl font-tech text-xl font-bold italic tracking-wide text-zinc-100 sm:text-3xl">
            The hardest{' '}
            <span className="text-[#ff2e3b] drop-shadow-[0_0_14px_rgba(255,30,45,0.65)]">
              Games
            </span>{' '}
            and{' '}
            <span className="text-[#ff2e3b] drop-shadow-[0_0_14px_rgba(255,30,45,0.65)]">
              Competitions
            </span>{' '}
            you will ever find.
          </p>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Six electrifying arenas uniting AI builders, mystery decoders, tech prodigies, fearless
            entertainers, and startup founders under one roof.
          </p>

          {/* Animated CTA Buttons */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <CyberButton size="lg" variant="primary" icon={ArrowRight} onClick={() => onJumpRegister()}>
              Register For Events
            </CyberButton>

            <CyberButton size="lg" variant="ghost" icon={Sparkles} onClick={onExploreEvents}>
              Explore All 6 Arenas
            </CyberButton>
          </div>
        </motion.div>

        {/* Highlight Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {stats.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className="cyber-chamfer-sm group relative border border-[#ff1e2d]/30 bg-gradient-to-b from-[#13070a]/90 to-[#09090d]/95 p-[1px] transition-all duration-300 hover:border-[#ff1e2d]/70"
              >
                <div className="cyber-chamfer-sm flex items-center gap-3.5 bg-[#09090d]/95 px-4 py-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#ff1e2d]/40 bg-[#ff1e2d]/10 text-[#ff4d58] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-tech text-sm font-bold tracking-wider text-white uppercase">
                      {item.label}
                    </div>
                    <div className="text-xs text-zinc-400">{item.sub}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
