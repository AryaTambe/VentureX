'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { EDITORIAL_EASE, TACTILE_SPRING } from '@/lib/motion'
import CyberButton from './CyberButton'
import SignOutButton from '../../app/dashboard/sign-out-button'

const NAV_LINKS = [
  { index: '01', label: 'About', href: '#about', id: 'about' },
  { index: '02', label: 'Arenas', href: '#events', id: 'events' },
  { index: '03', label: 'Spotlights', href: '#spotlights', id: 'spotlights' },
  { index: '04', label: 'Rules', href: '#rules', id: 'rules' },
  { index: '05', label: 'Partners', href: '#partners', id: 'partners' },
]

export default function Navbar({ authUser, authLoaded }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [overlayTop, setOverlayTop] = useState(60)
  const [activeSection, setActiveSection] = useState('')
  const headerRef = useRef(null)
  const barRef = useRef(null)
  const toggleRef = useRef(null)
  const overlayRef = useRef(null)
  const navTimerRef = useRef(null)
  const lastScrollYRef = useRef(0)
  const savedScrollYRef = useRef(0)
  const pendingHrefRef = useRef(null)
  const scrollTickingRef = useRef(false)
  const router = useRouter()

  const measureHeaderHeight = () => {
    if (headerRef.current) {
      return Math.ceil(headerRef.current.getBoundingClientRect().height)
    }
    if (barRef.current) {
      return Math.ceil(barRef.current.getBoundingClientRect().height)
    }
    return 60
  }

  useEffect(() => {
    lastScrollYRef.current = window.scrollY
    setScrolled(window.scrollY > 16)

    const onScroll = () => {
      // Ignore synthetic scroll events caused by body scroll-locking while menu is open.
      if (mobileOpen || scrollTickingRef.current) return
      scrollTickingRef.current = true

      window.requestAnimationFrame(() => {
        const currentY = Math.max(0, window.scrollY)
        const delta = currentY - lastScrollYRef.current

        setScrolled(currentY > 16)

        if (currentY < 72) {
          setHidden(false)
          lastScrollYRef.current = currentY
        } else if (Math.abs(delta) > 6) {
          setHidden(delta > 0)
          lastScrollYRef.current = currentY
        }

        scrollTickingRef.current = false
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [mobileOpen])

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current)
    }
  }, [])

  // Active-section scroll spy for animated navigation underline
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined

    const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(Boolean)
    if (sections.length === 0) return undefined

    const visibleRatios = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio)
          } else {
            visibleRatios.delete(entry.target.id)
          }
        }

        if (window.scrollY < 160) {
          setActiveSection('')
          return
        }

        let bestId = ''
        let bestRatio = 0
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = id
          }
        }
        if (bestId) setActiveSection(bestId)
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    )

    for (const el of sections) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Lock background scroll (iOS Safari + Chrome compatible) and keep overlay anchored
  // strictly beneath the rendered sticky header.
  useEffect(() => {
    if (!mobileOpen) return undefined

    setHidden(false)
    setOverlayTop(measureHeaderHeight())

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

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        toggleRef.current?.focus()
        return
      }

      if (event.key === 'Tab' && overlayRef.current) {
        const insideOverlay = Array.from(
          overlayRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
        const focusable = [toggleRef.current, ...insideOverlay].filter(Boolean)
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false)
        return
      }
      setOverlayTop(measureHeaderHeight())
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)

      body.style.position = prevStyles.position
      body.style.top = prevStyles.top
      body.style.left = prevStyles.left
      body.style.right = prevStyles.right
      body.style.width = prevStyles.width
      body.style.overflow = prevStyles.overflow

      // Restore exact scroll position instantly (ignoring CSS `scroll-smooth`) before any pending anchor navigation.
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' })
      lastScrollYRef.current = savedScrollYRef.current
      setScrolled(savedScrollYRef.current > 16)

      const pendingHref = pendingHrefRef.current
      pendingHrefRef.current = null
      if (pendingHref && pendingHref.startsWith('#')) {
        const targetId = pendingHref.slice(1)
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        if (navTimerRef.current) clearTimeout(navTimerRef.current)
        navTimerRef.current = setTimeout(() => {
          const target = targetId ? document.getElementById(targetId) : null
          if (!target) return

          const headerHeight = barRef.current
            ? Math.ceil(barRef.current.getBoundingClientRect().height)
            : 60
          const targetTop = Math.max(
            0,
            target.getBoundingClientRect().top + window.scrollY - headerHeight - 8,
          )

          if (window.location.hash !== pendingHref) {
            window.history.pushState(null, '', pendingHref)
          }

          window.scrollTo({
            top: targetTop,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          })
        }, 40)
      }
    }
  }, [mobileOpen])

  const handleToggleMenu = () => {
    if (!mobileOpen) {
      setOverlayTop(measureHeaderHeight())
    }
    setMobileOpen((prev) => !prev)
  }

  const handleMobileNavClick = (event, href) => {
    event.preventDefault()
    pendingHrefRef.current = href
    setMobileOpen(false)
  }

  return (
    <>
      {mobileOpen && <div aria-hidden="true" style={{ height: `${overlayTop}px` }} />}
      <header
        ref={headerRef}
        onFocusCapture={() => setHidden(false)}
        className={`${
          mobileOpen ? 'fixed inset-x-0 top-0' : 'sticky top-0'
        } z-50 border-b lg:backdrop-blur-md transition-[transform,background-color,border-color] duration-300 ease-out will-change-transform ${
          hidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || mobileOpen
            ? 'border-white/[0.14] bg-bg-primary/95'
            : 'border-white/[0.08] bg-bg-primary/82'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div
          ref={barRef}
          className="editorial-container flex h-15 items-center justify-between gap-4 sm:h-16"
        >
          {/* Brand Monogram */}
          <a
            href="#top"
            onClick={(event) => {
              if (mobileOpen) handleMobileNavClick(event, '#top')
            }}
            className="group flex shrink-0 items-center gap-3 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-signal"
          >
            <span className="flex h-8 w-8 items-center justify-center border border-white/20 bg-bg-secondary font-display text-xs font-black tracking-tight text-text-primary transition-colors duration-200 group-hover:border-brand-crimson">
              V<span className="text-brand-crimson">X</span>
            </span>
            <span className="hidden font-display text-xs font-extrabold tracking-[0.18em] text-text-primary uppercase sm:inline">
              Venture <span className="text-brand-crimson">X</span>
            </span>
          </a>

          {/* Desktop Primary Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group relative py-1 font-tech text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors ${
                    isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={TACTILE_SPRING}
                      aria-hidden="true"
                      className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-accent-primary"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 left-0 h-px w-0 bg-brand-crimson transition-all duration-250 ease-out group-hover:w-full"
                    />
                  )}
                </a>
              )
            })}
          </nav>

          {/* Desktop Account Actions */}
          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            {!authLoaded ? (
              <div
                aria-hidden="true"
                className="h-9 w-36 animate-pulse rounded-[2px] border border-border-subtle bg-white/[0.04]"
              />
            ) : authUser ? (
              <>
                <Link
                  href="/my-passes"
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-1 font-tech text-[11px] font-bold tracking-[0.18em] text-text-primary uppercase underline decoration-brand-crimson decoration-1 underline-offset-[6px] transition hover:decoration-brand-signal"
                >
                  My Pass
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-soft" aria-hidden="true" />
                </Link>
                <SignOutButton />
              </>
            ) : (
              <>
                <Link
                  href="/sign-in?mode=login"
                  className="inline-flex min-h-[38px] items-center px-1 font-tech text-[11px] font-bold tracking-[0.18em] text-text-secondary uppercase transition-colors hover:text-text-primary"
                >
                  Log In
                </Link>
                <CyberButton
                  size="sm"
                  variant="primary"
                  onClick={() => router.push('/sign-in?mode=signup')}
                >
                  Register Now
                </CyberButton>
              </>
            )}
          </div>

          {/* Mobile / Tablet Menu Trigger */}
          <button
            ref={toggleRef}
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-overlay"
            onClick={handleToggleMenu}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-[2px] border border-white/15 bg-transparent px-3 font-tech text-[11px] font-bold tracking-[0.2em] text-text-primary uppercase transition-colors hover:border-text-primary lg:hidden"
          >
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* True Viewport-Fixed Mobile Overlay (sibling of <header> so transform/backdrop-filter never traps it) */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            ref={overlayRef}
            id="mobile-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="fixed right-0 bottom-0 left-0 z-40 flex flex-col justify-between overflow-y-auto overscroll-contain border-t border-border-subtle bg-bg-primary px-5 pt-6 sm:px-8 lg:hidden"
            style={{
              top: `${overlayTop}px`,
              height: `calc(100dvh - ${overlayTop}px)`,
              paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <nav aria-label="Mobile navigation links" className="divide-y divide-border-subtle border-b border-border-subtle">
              {NAV_LINKS.map((item, idx) => {
                const isActive = activeSection === item.id
                return (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.04, ease: EDITORIAL_EASE }}
                    onClick={(event) => handleMobileNavClick(event, item.href)}
                    className="group flex min-h-[60px] items-baseline justify-between gap-4 py-4"
                  >
                    <span className="flex items-baseline gap-4">
                      <span
                        className={`font-tech text-xs font-semibold tracking-[0.2em] ${
                          isActive ? 'text-accent-primary' : 'text-brand-soft'
                        }`}
                      >
                        {item.index}
                      </span>
                      <span
                        className={`font-display text-2xl font-bold tracking-tight uppercase transition-colors sm:text-3xl ${
                          isActive
                            ? 'text-accent-primary'
                            : 'text-text-primary group-hover:text-brand-signal'
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 transition-colors ${
                        isActive
                          ? 'text-accent-primary'
                          : 'text-text-muted group-hover:text-brand-signal'
                      }`}
                    />
                  </motion.a>
                )
              })}
            </nav>

            <div className="pt-8">
              <p className="type-index mb-4 text-text-muted">15 January 2027 · Dadar West, Mumbai</p>

              {!authLoaded ? (
                <div
                  aria-hidden="true"
                  className="h-12 w-full animate-pulse rounded-[2px] border border-border-subtle bg-white/[0.04]"
                />
              ) : authUser ? (
                <div className="flex flex-col gap-3">
                  <Link
                    href="/my-passes"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-brand-crimson bg-brand-crimson px-5 py-3 font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase transition hover:bg-brand-signal"
                  >
                    My Pass
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <div>
                    <SignOutButton />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <CyberButton
                    size="lg"
                    variant="primary"
                    className="w-full sm:flex-1"
                    onClick={() => {
                      setMobileOpen(false)
                      router.push('/sign-in?mode=signup')
                    }}
                  >
                    Register Now
                  </CyberButton>
                  <Link
                    href="/sign-in?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-[2px] border border-border-strong px-6 py-3 font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase transition hover:border-text-primary sm:flex-1"
                  >
                    Log In
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
