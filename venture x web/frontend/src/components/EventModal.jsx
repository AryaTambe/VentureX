import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, Users, Clock, Trophy, ArrowRight } from 'lucide-react'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'

export function EventDetailModal({ event, onClose, onRegister }) {
  useEffect(() => {
    if (!event) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [event, onClose])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="cyber-chamfer relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-gradient-to-b from-[#ff1e2d] via-[#ff1e2d]/40 to-zinc-800 p-[1.5px]"
          >
            <div className="cyber-chamfer bg-[#09090e] p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border border-[#ff1e2d]/40 bg-[#1a070b] p-2">
                    <EventArtwork type={event.iconType} className="h-12 w-12" />
                  </div>
                  <div>
                    <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                      Arena #{event.number} • {event.category}
                    </span>
                    <h3 className="font-display text-2xl font-black text-white uppercase">
                      {event.title}
                    </h3>
                    <p className="font-tech text-xs font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                      {event.tagline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={onClose}
                  className="cursor-pointer rounded-sm border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition hover:border-[#ff1e2d] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-zinc-300">{event.description}</p>

              {event.levels && (
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {event.levels.map((level) => (
                    <div
                      key={level.number}
                      className="rounded-sm border border-[#ff1e2d]/25 bg-black/40 p-3"
                    >
                      <p className="font-tech text-[10px] font-bold tracking-wider text-[#ff4d58] uppercase">
                        {level.number}
                      </p>
                      <h4 className="mt-1 font-display text-sm font-bold text-white uppercase">
                        {level.title}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">{level.description}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 rounded-sm border border-white/10 bg-black/50 p-4 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-2 text-zinc-300">
                  <Users className="h-4 w-4 text-[#ff4d58]" />
                  <span>{event.format}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Clock className="h-4 w-4 text-[#ff4d58]" />
                  <span>{event.duration}</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Trophy className="h-4 w-4 text-[#ff1e2d]" />
                  <span>{event.stakes}</span>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                  Rules &amp; Regulations
                </h4>
                {event.ruleGroups ? (
                  <div className="mt-4 space-y-5">
                    {event.ruleGroups.map((group) => (
                      <section key={group.title}>
                        <h5 className="mb-2 font-display text-sm font-bold tracking-wide text-white uppercase">{group.title}</h5>
                        <ol className="space-y-2.5">
                          {group.rules.map((rule, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-300">
                              <span className="font-tech text-xs font-bold text-[#ff5360]">{String(idx + 1).padStart(2, '0')}</span>
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ol>
                      </section>
                    ))}
                  </div>
                ) : (
                  <ol className="mt-3 space-y-2.5">
                    {(event.rules || []).map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-300">
                        <span className="font-tech text-xs font-bold text-[#ff5360]">{String(idx + 1).padStart(2, '0')}</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
                <CyberButton size="sm" variant="ghost" onClick={onClose}>
                  Close
                </CyberButton>
                <CyberButton
                  size="md"
                  variant="primary"
                  icon={ArrowRight}
                  onClick={() => {
                    onRegister(event.id)
                    onClose()
                  }}
                >
                  Select &amp; Register
                </CyberButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
