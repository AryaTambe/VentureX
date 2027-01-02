'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default function Error({ error, reset, retry }) {
  useEffect(() => {
    console.error('Route error boundary caught an error:', error)
  }, [error])

  const handleRetry = typeof retry === 'function' ? retry : reset
  const referenceId =
    error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string'
      ? error.digest
      : null

  return (
    <main
      id="main-content"
      className="relative flex min-h-dvh items-center justify-center overflow-x-clip bg-bg-primary px-4 py-12 text-text-primary"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_6%,rgba(165,12,24,0.2),transparent_68%)]"
      />
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none fixed inset-0 opacity-60" />

      <section className="cyber-chamfer relative z-10 w-full max-w-lg bg-gradient-to-b from-brand-crimson/55 via-white/12 to-brand-crimson/25 p-[1px]">
        <div className="cyber-chamfer bg-gradient-to-b from-bg-oxblood via-bg-secondary to-bg-secondary p-6 text-center sm:p-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-brand-crimson/45 bg-bg-oxblood text-brand-soft">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-5 font-tech text-xs font-bold tracking-[0.24em] text-brand-soft uppercase">
            Something went wrong
          </p>
          <h1 className="mt-2 font-display text-2xl font-black text-white uppercase sm:text-3xl">
            Unable to load this page
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-text-secondary">
            We hit an unexpected issue while loading this section. You can try again or return to
            the Venture X home page.
          </p>

          {referenceId && (
            <p className="mt-4 font-tech text-xs tracking-wider text-text-muted">
              Reference ID: <span className="text-text-primary">{referenceId}</span>
            </p>
          )}

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => handleRetry?.()}
              className="cyber-chamfer-sm inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-brand-crimson/70 bg-gradient-to-r from-brand-crimson to-brand-crimson px-5 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:from-brand-crimson hover:to-brand-crimson"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-white/20 bg-white/5 px-5 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-text-primary uppercase transition hover:border-brand-crimson hover:bg-bg-oxblood hover:text-white"
            >
              <Home className="h-4 w-4 text-brand-soft" aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
