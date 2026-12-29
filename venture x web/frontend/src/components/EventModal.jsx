import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, Users, Clock, Trophy, ArrowRight, Ticket, Trash2 } from 'lucide-react'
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
                  Official Rules &amp; Format
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {event.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff1e2d]" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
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

export function PassesModal({ open, passes, onClose, onClearPasses }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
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
            onClick={(e) => e.stopPropagation()}
            className="cyber-chamfer max-h-[85vh] w-full max-w-xl overflow-y-auto bg-gradient-to-b from-[#ff1e2d] to-zinc-800 p-[1.5px]"
          >
            <div className="cyber-chamfer bg-[#09090e] p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Ticket className="h-5 w-5 text-[#ff1e2d]" />
                  <h3 className="font-display text-xl font-black text-white uppercase">
                    Saved Venture X Passes ({passes.length})
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close passes modal"
                  onClick={onClose}
                  className="cursor-pointer rounded-sm border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {passes.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-400">
                    No passes generated yet. Register for an event below to claim your digital pass!
                  </p>
                ) : (
                  passes.map((pass) => (
                    <div
                      key={pass.passId}
                      className="rounded-sm border border-[#ff1e2d]/35 bg-[#12070a]/80 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-base font-black text-white">
                          {pass.passId}
                        </span>
                        <span className="text-[11px] text-zinc-400">{pass.createdAt}</span>
                      </div>
                      <div className="mt-1 text-sm font-medium text-zinc-200">
                        {pass.participant.fullName} • {pass.participant.college}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pass.events.map((ev) => (
                          <span
                            key={ev.id}
                            className="rounded-sm bg-[#ff1e2d]/20 px-2 py-0.5 font-tech text-[11px] font-bold text-[#ff7a85] uppercase"
                          >
                            #{ev.number} {ev.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {passes.length > 0 && (
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={onClearPasses}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-tech text-xs font-semibold text-zinc-400 uppercase hover:text-[#ff4d58]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear Local Passes
                  </button>
                  <CyberButton size="sm" variant="primary" onClick={onClose}>
                    Done
                  </CyberButton>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
