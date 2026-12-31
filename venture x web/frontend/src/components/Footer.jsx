import { useState } from 'react'
import { Phone, Copy, Check, X, ArrowUpRight } from 'lucide-react'
import { CONTACT_INFO } from '../data/events'
import { ECellLogo, KIICLogo } from './BrandLogos'

export default function Footer({ onJumpRegister }) {
  const [phoneCopyStatus, setPhoneCopyStatus] = useState('idle')

  const copyPhone = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(CONTACT_INFO.phone)
      setPhoneCopyStatus('copied')
    } catch {
      setPhoneCopyStatus('failed')
    }
    window.setTimeout(() => setPhoneCopyStatus('idle'), 2000)
  }

  return (
    <footer
      className="relative z-10 border-t border-[#ff1e2d]/25 bg-gradient-to-b from-[#070508] to-[#030305] py-12"
      style={{ paddingBottom: 'calc(3rem + env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
          {/* Left: Contact Block matching poster */}
          <div className="flex items-start gap-4">
            <a
              href={CONTACT_INFO.phoneHref}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#ff1e2d]/50 bg-[#ff1e2d]/15 text-[#ff4d58] shadow-[0_0_20px_rgba(255,30,45,0.3)] transition hover:scale-105 hover:bg-[#ff1e2d] hover:text-white"
              aria-label="Call Rudresh Sahu"
            >
              <Phone className="h-5 w-5" />
            </a>
            <div>
              <div className="font-tech text-[11px] font-bold tracking-[0.24em] text-zinc-400 uppercase">
                For More Information
              </div>
              <div className="mt-1 flex items-center gap-2">
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="font-display text-lg font-extrabold tracking-wide text-white transition hover:text-[#ff4d58]"
                >
                  {CONTACT_INFO.phone}
                </a>
                <button
                  type="button"
                  onClick={copyPhone}
                  title={phoneCopyStatus === 'copied' ? 'Phone number copied' : phoneCopyStatus === 'failed' ? 'Could not copy phone number' : 'Copy phone number'}
                  aria-label={phoneCopyStatus === 'copied' ? 'Phone number copied' : phoneCopyStatus === 'failed' ? 'Could not copy phone number' : 'Copy phone number'}
                  className="cursor-pointer rounded-sm border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 transition hover:border-[#ff1e2d] hover:text-white"
                >
                  {phoneCopyStatus === 'copied' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : phoneCopyStatus === 'failed' ? (
                    <X className="h-3.5 w-3.5 text-red-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <span role="status" className="sr-only">
                  {phoneCopyStatus === 'copied' ? 'Phone number copied.' : phoneCopyStatus === 'failed' ? 'Could not copy phone number.' : ''}
                </span>
              </div>
              <div className="font-tech text-sm font-bold tracking-wider text-[#ff4d58]">
                {CONTACT_INFO.coordinator}
              </div>
            </div>
          </div>

          {/* Center: Motto & Brand Lockup */}
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-3 font-tech text-sm font-bold tracking-[0.34em] text-zinc-200 uppercase">
              <span>DREAM</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff1e2d]" />
              <span>BUILD</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff1e2d]" />
              <span>LEAD</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-5 opacity-90">
              <ECellLogo className="scale-90" />
              <KIICLogo className="scale-90" />
            </div>
          </div>

          {/* Right: Register Now Corner Bracket Box matching poster */}
          <div className="flex justify-start md:justify-end">
            <button
              type="button"
              onClick={() => onJumpRegister()}
              className="group relative cursor-pointer p-4 text-left transition-transform duration-300 hover:-translate-y-1"
            >
              {/* Red Corner Brackets */}
              <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-[#ff1e2d] transition-all group-hover:h-5 group-hover:w-5" />
              <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-[#ff1e2d] transition-all group-hover:h-5 group-hover:w-5" />
              <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#ff1e2d] transition-all group-hover:h-5 group-hover:w-5" />
              <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#ff1e2d] transition-all group-hover:h-5 group-hover:w-5" />

              <div className="px-3 py-1">
                <div className="font-tech text-xs font-extrabold tracking-[0.24em] text-[#ff4d58] uppercase">
                  Register Now
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-display text-sm font-bold text-white">
                  <span>GET ENTRY PASS</span>
                  <ArrowUpRight className="h-4 w-4 text-[#ff1e2d] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-400">2 Events • 3 Tournament Levels</div>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-5 text-center text-xs text-zinc-500">
          Venture X — Kirti E-Cell × KIIC (Kirti Innovation &amp; Incubation Cell).
        </div>
      </div>
    </footer>
  )
}
