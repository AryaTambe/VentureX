import Link from 'next/link'
import SignOutButton from './dashboard/sign-out-button'

const siteLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Arenas', href: '/#events' },
  { label: 'Spotlights', href: '/#spotlights' },
  { label: 'Rules', href: '/#rules' },
  { label: 'Partners', href: '/#partners' },
  { label: 'Register', href: '/#register' },
]

export default function AccountNavigation({ isAdmin, currentPage }) {
  const accountLink =
    currentPage === 'admin'
      ? { label: 'Return to site', href: '/#top' }
      : isAdmin
        ? { label: 'Admin Console', href: '/admin' }
        : null
  const links = accountLink ? [...siteLinks, accountLink] : siteLinks

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 bg-bg-primary/92 backdrop-blur-xl"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/#top" className="group flex shrink-0 items-center gap-2.5 rounded-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-brand-crimson/45 bg-bg-oxblood font-display text-xs font-black text-white transition group-hover:border-brand-crimson">
            V<span className="text-brand-signal">X</span>
          </span>
          <span className="font-display text-sm font-extrabold tracking-[0.12em] text-white">
            VENTURE <span className="text-brand-signal">X</span>
          </span>
        </Link>

        <nav aria-label="Site navigation" className="hidden items-center gap-5 lg:mx-auto lg:flex xl:gap-6">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-tech text-xs font-semibold tracking-[0.14em] text-text-secondary uppercase transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <SignOutButton />
          <details className="relative lg:hidden">
            <summary
              aria-label="Open site navigation"
              className="flex min-h-[38px] list-none cursor-pointer items-center rounded-sm border border-white/15 bg-bg-secondary px-3 py-2 font-tech text-xs font-bold tracking-wider text-text-primary uppercase marker:hidden transition hover:border-brand-crimson/60 hover:text-white [&::-webkit-details-marker]:hidden"
            >
              Menu
            </summary>
            <nav
              aria-label="Mobile site navigation"
              className="absolute right-0 top-full mt-2 flex min-w-52 flex-col gap-1 rounded-sm border border-brand-crimson/30 bg-bg-secondary p-2 shadow-2xl"
            >
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-[40px] items-center rounded-sm px-3 py-2 font-tech text-xs font-semibold tracking-[0.14em] text-text-primary uppercase transition hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
