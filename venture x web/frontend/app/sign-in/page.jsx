import { Suspense } from 'react'
import Link from 'next/link'
import SignInForm from './sign-in-form'

export default function SignInPage() {
  return (
    <main
      id="main-content"
      className="relative flex min-h-dvh items-center justify-center overflow-x-clip bg-bg-primary px-4 py-10 text-text-primary sm:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_6%,rgba(165,12,24,0.22),transparent_68%)]"
      />
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none fixed inset-0 opacity-60" />

      <section className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-7 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-brand-crimson/50 bg-bg-oxblood font-display text-lg font-black text-white">
            V<span className="text-brand-signal">X</span>
          </span>
          <div className="leading-none">
            <span className="block font-display text-lg font-extrabold tracking-[0.12em] text-white">
              VENTURE <span className="text-brand-signal">X</span>
            </span>
            <span className="mt-1 block font-tech text-[10px] font-semibold tracking-[0.2em] text-text-muted uppercase">
              E-Cell • KIIC
            </span>
          </div>
        </Link>

        <div className="cyber-chamfer bg-gradient-to-b from-brand-crimson/55 via-white/12 to-brand-crimson/25 p-[1px]">
          <div className="cyber-chamfer bg-gradient-to-b from-bg-oxblood via-bg-secondary to-bg-secondary p-6 sm:p-8">
            <div className="mb-6">
              <p className="font-tech text-xs font-bold tracking-[0.22em] text-brand-soft uppercase">
                Attendee Account
              </p>
              <h1 className="mt-2 font-display text-2xl font-black text-white">
                Register or sign in
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                Create an account with your attendee details and download your entry pass. Sign in
                with your email or username and password whenever you need the pass.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="rounded-sm border border-white/10 bg-black/30 p-4 text-sm text-text-muted">
                  Loading sign-in…
                </div>
              }
            >
              <SignInForm />
            </Suspense>

            <Link
              href="/"
              className="mt-6 inline-flex items-center font-tech text-xs font-semibold tracking-[0.16em] text-text-muted uppercase transition hover:text-white"
            >
              ← Back to Venture X
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
