import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mic, Sparkles, Rocket, FileText, Users, BadgeIndianRupee, Dices } from 'lucide-react'
import CyberButton from './CyberButton'

export default function SpotlightFeatures({ onQuickSelectEvent }) {
  const [selfScore, setSelfScore] = useState(8)
  const [judgeScore, setJudgeScore] = useState(null)
  const [isSpinning, setIsSpinning] = useState(false)

  const simulateJudges = () => {
    setIsSpinning(true)
    let ticks = 0
    const interval = setInterval(() => {
      ticks += 1
      setJudgeScore(Math.floor(Math.random() * 10) + 1)
      if (ticks >= 12) {
        clearInterval(interval)
        // Weighted slightly to showcase both match & near-miss excitement
        const finalScore = Math.random() < 0.35 ? selfScore : Math.floor(Math.random() * 10) + 1
        setJudgeScore(finalScore)
        setIsSpinning(false)
      }
    }, 65)
  }

  const isMatch = judgeScore !== null && !isSpinning && judgeScore === selfScore

  return (
    <section id="spotlights" className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Spotlight 1: KIRTI GOT LATENT 1-10 Score Match Simulator */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="cyber-chamfer bg-gradient-to-br from-[#ff1e2d]/60 via-[#ff1e2d]/15 to-zinc-800/40 p-[1.5px]"
          >
            <div className="cyber-chamfer flex h-full flex-col justify-between bg-[#09080d]/95 p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-sm border border-[#ff1e2d]/40 bg-[#ff1e2d]/15 px-3 py-1 font-tech text-xs font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
                    <Mic className="h-3.5 w-3.5" />
                    Kirti Got Latent
                  </span>
                  <span className="font-tech text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                    Interactive Rule Preview
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-black text-white uppercase">
                  MATCH THE JUDGES. <span className="text-[#ff1e2d]">TAKE THE POT.</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Perform any talent, rate yourself from <strong className="text-zinc-200">1 to 10</strong>,
                  and see what the judges give you. Exact match wins! If multiple performers hit an
                  exact match, the prize money splits equally among all winners.
                </p>

                {/* Interactive Score Gauge */}
                <div className="mt-6 rounded-sm border border-white/10 bg-black/60 p-4 sm:p-5">
                  <div className="flex items-center justify-between text-xs font-tech font-bold tracking-wider uppercase">
                    <span className="text-zinc-300">Your Self-Rating</span>
                    <span className="font-display text-lg text-[#ff4d58]">{selfScore} / 10</span>
                  </div>

                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={selfScore}
                    disabled={isSpinning}
                    onChange={(e) => {
                      setSelfScore(Number(e.target.value))
                      setJudgeScore(null)
                    }}
                    aria-label="Simulate your self rating from 1 to 10"
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-[#ff1e2d] disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <div className="mt-2 flex justify-between font-tech text-[11px] text-zinc-500">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <span key={num} className={num === selfScore ? 'font-bold text-[#ff4d58]' : ''}>
                        {num}
                      </span>
                    ))}
                  </div>

                  {/* Result Display */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <div>
                      <div className="font-tech text-[11px] tracking-widest text-zinc-500 uppercase">
                        Judges’ Reveal
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="font-display text-2xl font-black text-white">
                          {judgeScore === null ? '--' : `${judgeScore} / 10`}
                        </span>
                        {judgeScore !== null && !isSpinning && (
                          <span
                            className={`font-tech text-xs font-bold uppercase ${
                              isMatch ? 'text-emerald-400' : 'text-[#ff4d58]'
                            }`}
                          >
                            {isMatch
                              ? 'EXACT MATCH! WINNER CIRCLE!'
                              : 'No Match — Try Predicting Again!'}
                          </span>
                        )}
                      </div>
                    </div>

                    <CyberButton
                      size="sm"
                      variant="ghost"
                      icon={Dices}
                      onClick={simulateJudges}
                      disabled={isSpinning}
                    >
                      {isSpinning ? 'Scoring...' : 'Reveal Judges Score'}
                    </CyberButton>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <CyberButton
                  size="md"
                  variant="primary"
                  icon={Sparkles}
                  onClick={() => onQuickSelectEvent('kirti-got-latent')}
                  className="w-full sm:w-auto"
                >
                  Enter Kirti Got Latent
                </CyberButton>
              </div>
            </div>
          </motion.div>

          {/* Spotlight 2: THE STARTUP MIC — Up to ₹10 Lakhs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="cyber-chamfer animate-red-aura bg-gradient-to-br from-[#ff1e2d] via-[#ff4d58]/35 to-zinc-800/50 p-[1.5px]"
          >
            <div className="cyber-chamfer flex h-full flex-col justify-between bg-gradient-to-b from-[#170609] via-[#0a080d] to-[#060609] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-sm border border-[#ff1e2d]/50 bg-[#ff1e2d]/20 px-3 py-1 font-tech text-xs font-bold tracking-[0.2em] text-[#ff7a85] uppercase">
                    <Rocket className="h-3.5 w-3.5" />
                    The Startup Mic
                  </span>
                  <span className="rounded-sm bg-white/10 px-2.5 py-0.5 font-tech text-[11px] font-bold tracking-wider text-white uppercase">
                    Flagship Pitch Arena
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-black text-white uppercase">
                  PITCH FOR UP TO{' '}
                  <span className="text-[#ff1e2d] drop-shadow-[0_0_12px_rgba(255,30,45,0.75)]">
                    ₹10 LAKHS
                  </span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Got a startup idea or prototype ready to scale? Clear Round 1 with your PPT deck
                  and step in front of active Angel Investors for real seed capital.
                </p>

                {/* 3-Step Progression Pipeline */}
                <div className="mt-6 space-y-3">
                  {[
                    {
                      icon: FileText,
                      step: 'STAGE 01 • PPT SUBMISSION',
                      title: 'Submit Your Pitch Deck',
                      desc: 'Upload or link your startup PPT during registration for KIIC & E-Cell screening.',
                    },
                    {
                      icon: Users,
                      step: 'STAGE 02 • FINALIST SELECTION',
                      title: 'Pitch Live to Angel Investors',
                      desc: 'Shortlisted founders command The Startup Mic in front of real angel investors.',
                    },
                    {
                      icon: BadgeIndianRupee,
                      step: 'STAGE 03 • INVESTMENT UNLOCKED',
                      title: 'Up to ₹10 Lakhs Seed Funding',
                      desc: 'Win investor conviction and secure up to ₹10,00,000 in backing + incubation.',
                    },
                  ].map((stage) => {
                    const StageIcon = stage.icon
                    return (
                      <div
                        key={stage.step}
                        className="flex items-start gap-3.5 rounded-sm border border-white/10 bg-black/50 p-3.5 transition-colors hover:border-[#ff1e2d]/50"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#ff1e2d]/15 text-[#ff4d58] ring-1 ring-[#ff1e2d]/40">
                          <StageIcon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-tech text-[10px] font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
                            {stage.step}
                          </div>
                          <div className="font-tech text-sm font-bold text-white">{stage.title}</div>
                          <div className="text-xs text-zinc-400">{stage.desc}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-6">
                <CyberButton
                  size="md"
                  variant="chrome"
                  icon={Rocket}
                  onClick={() => onQuickSelectEvent('venture-tournament')}
                  className="w-full sm:w-auto"
                >
                  Submit Startup &amp; Pitch
                </CyberButton>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
