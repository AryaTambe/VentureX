import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Ticket, Menu, X, Flame } from 'lucide-react'
import CyberButton from './CyberButton'
import SignOutButton from '../../app/dashboard/sign-out-button'

export default function Navbar({ authUser, authLoaded }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const router = useRouter()

  const links = [
    { label: 'About', href: '#about' },
    { label: 'Arenas', href: '#events' },
    { label: 'Rules', href: '#rules' },
    { label: 'Special Mechanics', href: '#spotlights' },
    { label: 'Partners', href: '#partners' },
  ]

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#ff1e2d]/20 bg-[#050507]/85 backdrop-blur-xl"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <a href="#top" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#ff1e2d]/50 bg-gradient-to-br from-[#2b0509] to-[#0a0a0f] shadow-[0_0_15px_rgba(255,30,45,0.3)] transition-transform duration-300 group-hover:scale-105">
            <span className="font-display text-base font-black text-white">
              V<span className="text-[#ff1e2d]">X</span>
            </span>
          </div>
          <div>
            <div className="font-display text-sm font-extrabold tracking-[0.12em] text-white">
              VENTURE <span className="text-[#ff1e2d]">X</span>
            </div>
            <div className="font-tech text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
              E-Cell • KIIC
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative font-tech text-xs font-semibold tracking-[0.18em] text-zinc-300 uppercase transition-colors hover:text-white"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-gradient-to-r from-[#ff1e2d] to-[#ff7a85] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {authUser && (
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/my-passes"
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#ff1e2d]/45 bg-[#1a070b] px-3.5 py-2 font-tech text-xs font-bold tracking-wider text-zinc-100 uppercase transition-colors hover:border-[#ff1e2d] hover:bg-[#2a0910]"
              >
                <Ticket className="h-3.5 w-3.5 text-[#ff1e2d]" />
                My Pass
              </Link>
            </motion.div>
          )}
          {authUser && <SignOutButton />}
          {!authUser && authLoaded ? (
            <>
              <Link
                href="/sign-in?mode=login"
                className="px-2 py-2 font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase transition-colors hover:text-white"
              >
                Log In
              </Link>
              <CyberButton
                size="sm"
                icon={Flame}
                onClick={() => router.push('/sign-in?mode=signup')}
              >
                Register Now
              </CyberButton>
            </>
          ) : null}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((p) => !p)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-zinc-800 bg-zinc-900/70 text-zinc-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#ff1e2d]/20 bg-[#08080c] md:hidden"
          >
            <div className="flex flex-col gap-3 px-4 py-4">
              {links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-tech text-sm font-semibold tracking-[0.16em] text-zinc-200 uppercase"
                >
                  {item.label}
                </a>
              ))}
              {authUser && (
                <Link
                  href="/my-passes"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 py-1.5 font-tech text-sm font-bold tracking-[0.14em] text-[#ff4d58] uppercase"
                >
                  <Ticket className="h-4 w-4" />
                  My Pass
                </Link>
              )}
              {authUser && <SignOutButton />}
              {!authUser && authLoaded ? (
                <>
                  <Link
                    href="/sign-in?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 font-tech text-sm font-bold tracking-[0.14em] text-zinc-200 uppercase"
                  >
                    Log In
                  </Link>
                  <CyberButton
                    size="sm"
                    className="mt-1 w-full"
                    onClick={() => {
                      setMobileOpen(false)
                      router.push('/sign-in?mode=signup')
                    }}
                  >
                    Register Now
                  </CyberButton>
                </>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
