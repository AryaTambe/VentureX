'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Phone } from 'lucide-react'
import { CONTACT_INFO } from '@/data/events'
import { FADE_UP_VARIANTS, VIEWPORT_ONCE } from '@/lib/motion'
import { ECellLogo, KIICLogo } from './BrandLogos'

const FOOTER_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Arenas', href: '#events' },
  { label: 'Spotlights', href: '#spotlights' },
  { label: 'Rules', href: '#rules' },
  { label: 'Partners', href: '#partners' },
  { label: 'Register', href: '#register' },
]

export default function Footer({ onJumpRegister }) {
  const [copiedPhone, setCopiedPhone] = useState(false)
  const resetTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [])

  const copyPhone = async () => {
    try {
      await navigator.clipboard?.writeText(CONTACT_INFO.phone)
      setCopiedPhone(true)
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
      resetTimerRef.current = setTimeout(() => setCopiedPhone(false), 2200)
    } catch {
      setCopiedPhone(false)
    }
  }

  return (
    <footer
      className="relative z-10 overflow-x-clip flow flow-footer pt-16 sm:pt-20 lg:pt-24"
      style={{ paddingBottom: 'calc(2.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="editorial-container">
        {/* Top Utility Grid: Mobile stacked | Tablet 2 cols + CTA row | Desktop 3 balanced cols */}
        <motion.div
          variants={FADE_UP_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          custom={0}
          className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:items-start lg:gap-12"
        >
          {/* Contact Block */}
          <div className="min-w-0 lg:col-span-4">
            <p className="type-index text-text-muted">For More Information</p>
            <div className="mt-4 flex items-start gap-3.5">
              <a
                href={CONTACT_INFO.phoneHref}
                aria-label={`Call ${CONTACT_INFO.coordinator} at ${CONTACT_INFO.phone}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-border-strong bg-bg-secondary text-text-primary transition-colors hover:border-accent-primary hover:text-accent-primary"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={CONTACT_INFO.phoneHref}
                    className="break-words font-display text-base font-bold tracking-wide text-text-primary transition-colors hover:text-accent-primary sm:text-lg"
                  >
                    {CONTACT_INFO.phone}
                  </a>
                  <button
                    type="button"
                    onClick={copyPhone}
                    aria-label={copiedPhone ? 'Phone number copied' : 'Copy phone number'}
                    title="Copy phone number"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-border-subtle bg-bg-secondary text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                  >
                    {copiedPhone ? (
                      <Check className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <span aria-live="polite" className="sr-only">
                    {copiedPhone ? 'Phone number copied to clipboard' : ''}
                  </span>
                </div>
                <p className="mt-1 break-words font-tech text-sm font-bold tracking-[0.12em] text-brand-soft uppercase">
                  {CONTACT_INFO.coordinator}
                </p>
              </div>
            </div>
          </div>

          {/* Index Navigation */}
          <nav aria-label="Footer navigation" className="min-w-0 lg:col-span-4">
            <p className="type-index text-text-muted">Navigation</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-[32px] items-center font-tech text-xs font-semibold tracking-[0.18em] text-text-secondary uppercase transition-colors hover:text-text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Enrollment CTA Block */}
          <div className="min-w-0 sm:col-span-2 sm:border-t sm:border-border-subtle sm:pt-8 lg:col-span-4 lg:flex lg:justify-end lg:border-t-0 lg:pt-0">
            <button
              type="button"
              onClick={() => onJumpRegister()}
              className="group flex w-full cursor-pointer items-center justify-between gap-6 border border-border-strong bg-bg-secondary p-5 text-left transition-colors duration-200 hover:border-accent-primary sm:w-auto sm:min-w-[280px]"
            >
              <div className="min-w-0">
                <p className="type-index text-accent-primary">Event Enrollment</p>
                <p className="mt-1.5 font-display text-sm font-bold tracking-wide text-text-primary uppercase sm:text-base">
                  Register for Events
                </p>
                <p className="mt-1 text-xs text-text-muted">2 Events · 3 Tournament Levels</p>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-text-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-primary"
              />
            </button>
          </div>
        </motion.div>

        {/* Institutional Sign-Off Bar */}
        <div className="mt-14 flex flex-col gap-6 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-5">
            <ECellLogo />
            <KIICLogo />
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end sm:text-right">
            <div className="flex flex-wrap items-center gap-2.5 font-tech text-[11px] font-semibold tracking-[0.24em] text-text-secondary uppercase">
              <span>Dream</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent-primary" />
              <span>Build</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent-primary" />
              <span>Lead</span>
            </div>
            <p className="text-xs text-text-muted">
              Venture X — Kirti E-Cell × KIIC (Kirti Innovation &amp; Incubation Cell).
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
