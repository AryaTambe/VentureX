import { Suspense } from 'react'
import Link from 'next/link'
import SignInForm from './sign-in-form'

export default function SignInPage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#050507] px-4 py-12 text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_10%,rgba(190,12,26,0.24),transparent_70%)]" />

      <section className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#ff1e2d]/50 bg-[#1a070b] font-display text-lg font-black text-white">
            V<span className="text-[#ff1e2d]">X</span>
          </span>
          <span className="font-display text-lg font-extrabold tracking-[0.12em]">
            VENTURE <span className="text-[#ff1e2d]">X</span>
          </span>
        </Link>

        <div className="cyber-chamfer border border-[#ff1e2d]/35 bg-[#09090e]/95 p-6 shadow-[0_0_40px_rgba(255,30,45,0.12)] sm:p-8">
          <div className="mb-7">
            <p className="font-tech text-xs font-bold tracking-[0.24em] text-[#ff4d58] uppercase">
              Attendee account
            </p>
            <h1 className="mt-2 font-display text-2xl font-black text-white">
              Register or sign in
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Create an account with your attendee details and download your entry pass. Sign in
              with your email or username and password whenever you need the pass.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-sm border border-white/10 bg-black/30 p-4 text-sm text-zinc-400">
                Loading sign-in…
              </div>
            }
          >
            <SignInForm />
          </Suspense>

          <Link
            href="/"
            className="mt-6 inline-flex text-xs font-semibold tracking-wider text-zinc-500 uppercase transition hover:text-white"
          >
            Back to Venture X
          </Link>
        </div>
      </section>
    </main>
  )
}
