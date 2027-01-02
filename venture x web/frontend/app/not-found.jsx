import Link from 'next/link'
import { Home, Compass } from 'lucide-react'

export const metadata = {
  title: 'Page Not Found | Venture X',
  description: 'The requested Venture X page could not be found.',
}

export default function NotFound() {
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
          <p className="font-tech text-xs font-bold tracking-[0.26em] text-brand-soft uppercase">
            Error 404
          </p>
          <p
            aria-hidden="true"
            className="mt-2 font-display text-6xl font-black tracking-tight text-crimson-x sm:text-7xl"
          >
            404
          </p>
          <h1 className="mt-3 font-display text-xl font-black text-white uppercase sm:text-2xl">
            Page not found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-text-secondary">
            The page you are looking for does not exist or may have moved. Head back to Venture X
            to explore the events and registration desk.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="cyber-chamfer-sm inline-flex min-h-[44px] items-center justify-center gap-2 border border-brand-crimson/70 bg-gradient-to-r from-brand-crimson to-brand-crimson px-5 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:from-brand-crimson hover:to-brand-crimson"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <Link
              href="/#events"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-white/20 bg-white/5 px-5 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-text-primary uppercase transition hover:border-brand-crimson hover:bg-bg-oxblood hover:text-white"
            >
              <Compass className="h-4 w-4 text-brand-soft" aria-hidden="true" />
              Explore events
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
