'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Clock, Trophy, Users, X } from 'lucide-react'
import { DRAWER_VARIANTS, PANEL_TRANSITION, QUICK_TRANSITION } from '@/lib/motion'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'

export function EventDetailModal({ event, onClose, onRegister }) {
  const closeButtonRef = useRef(null)
  const previousFocusRef = useRef(null)
  const drawerRef = useRef(null)
  const savedScrollYRef = useRef(0)
  const pendingRegisterIdRef = useRef(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    if (!event) return undefined

    previousFocusRef.current = document.activeElement
    const savedY = window.scrollY
    savedScrollYRef.current = savedY

    const { body } = document
    const prevStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    }

    body.style.position = 'fixed'
    body.style.top = `-${savedY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overflow = 'hidden'

    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 30)

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)

      body.style.position = prevStyles.position
      body.style.top = prevStyles.top
      body.style.left = prevStyles.left
      body.style.right = prevStyles.right
      body.style.width = prevStyles.width
      body.style.overflow = prevStyles.overflow

      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' })

      const pendingRegisterId = pendingRegisterIdRef.current
      pendingRegisterIdRef.current = null
      if (pendingRegisterId) {
        window.requestAnimationFrame(() => {
          onRegister(pendingRegisterId)
        })
      } else if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus()
      }
    }
  }, [event, onClose, onRegister])

  const handleSelectAndRegister = () => {
    if (!event) return
    pendingRegisterIdRef.current = event.id
    onClose()
  }

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          key="event-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={QUICK_TRANSITION}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm"
        >
          <motion.div
            key="event-drawer-panel"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-drawer-title"
            initial={(isMobile ? DRAWER_VARIANTS.mobile : DRAWER_VARIANTS.desktop).initial}
            animate={(isMobile ? DRAWER_VARIANTS.mobile : DRAWER_VARIANTS.desktop).animate}
            exit={(isMobile ? DRAWER_VARIANTS.mobile : DRAWER_VARIANTS.desktop).exit}
            transition={PANEL_TRANSITION}
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-x-0 bottom-0 flex max-h-[92dvh] flex-col border-t border-white/[0.16] bg-bg-secondary md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-full md:max-w-xl md:border-t-0 md:border-l"
          >
            {/* Mobile drag handle indicator */}
            <div aria-hidden="true" className="flex justify-center pt-2.5 md:hidden">
              <span className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            {/* Sticky Drawer Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-subtle px-5 py-5 sm:px-7">
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-white/[0.14] bg-bg-primary p-1.5">
                  <EventArtwork type={event.iconType} className="h-9 w-9" />
                </div>
                <div className="min-w-0">
                  <span className="type-index text-accent-primary">
                    Arena #{event.number} · {event.category}
                  </span>
                  <h3
                    id="event-drawer-title"
                    className="mt-1 font-display text-lg font-black leading-tight text-text-primary uppercase sm:text-xl"
                  >
                    {event.title}
                  </h3>
                  <p className="mt-1 font-tech text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
                    {event.tagline}
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close rules drawer"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-white/15 bg-transparent text-text-primary transition-colors hover:border-brand-crimson hover:text-brand-signal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <p className="type-body text-text-secondary">{event.description}</p>

              {/* Key Specs */}
              <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-border-subtle py-5 sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <dt className="type-index text-text-muted">Format</dt>
                    <dd className="mt-0.5 text-xs text-text-primary">{event.format}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <dt className="type-index text-text-muted">Structure</dt>
                    <dd className="mt-0.5 text-xs text-text-primary">{event.duration}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
                  <div>
                    <dt className="type-index text-text-muted">Stakes</dt>
                    <dd className="mt-0.5 text-xs font-medium text-text-primary">{event.stakes}</dd>
                  </div>
                </div>
              </dl>

              {/* Tournament Levels */}
              {event.levels && (
                <div className="mt-7">
                  <h4 className="type-index text-text-muted">Tournament Stages</h4>
                  <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {event.levels.map((level) => (
                      <div key={level.number} className="py-3.5">
                        <p className="font-tech text-[10px] font-bold tracking-[0.18em] text-accent-primary uppercase">
                          {level.number}
                        </p>
                        <h5 className="mt-1 font-display text-sm font-bold text-text-primary uppercase">
                          {level.title}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                          {level.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rules List */}
              <div className="mt-8">
                <h4 className="type-index text-brand-soft">Rules &amp; Regulations</h4>

                {event.ruleGroups ? (
                  <div className="mt-5 space-y-7">
                    {event.ruleGroups.map((group) => (
                      <section key={group.title}>
                        <h5 className="border-b border-border-subtle pb-2 font-display text-sm font-bold tracking-wide text-text-primary uppercase">
                          {group.title}
                        </h5>
                        <ol className="divide-y divide-white/[0.06]">
                          {group.rules.map((rule, idx) => (
                            <li
                              key={rule}
                              className="flex items-baseline gap-3.5 py-3 text-sm leading-relaxed text-text-secondary"
                            >
                              <span className="shrink-0 font-tech text-[11px] font-bold tracking-[0.12em] text-accent-primary">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ol>
                      </section>
                    ))}
                  </div>
                ) : (
                  <ol className="mt-3 divide-y divide-white/[0.06] border-t border-white/[0.08]">
                    {(event.rules || []).map((rule, idx) => (
                      <li
                        key={rule}
                        className="flex items-baseline gap-3.5 py-3 text-sm leading-relaxed text-text-secondary"
                      >
                        <span className="shrink-0 font-tech text-[11px] font-bold tracking-[0.12em] text-accent-primary">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div
              className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-border-subtle bg-bg-primary px-5 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-7"
              style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
            >
              <CyberButton
                size="sm"
                variant="ghost"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Close
              </CyberButton>
              <CyberButton
                size="md"
                variant="primary"
                icon={ArrowRight}
                onClick={handleSelectAndRegister}
                className="w-full sm:w-auto"
              >
                Select &amp; Register
              </CyberButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
