import Link from 'next/link'
import SignOutButton from './dashboard/sign-out-button'

const siteLinks = [
  { label: 'Arenas', href: '/#events' },
  { label: 'Special Mechanics', href: '/#spotlights' },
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
      className="sticky top-0 z-40 border-b border-[#ff1e2d]/20 bg-[#050507]/90 backdrop-blur-xl"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/#top"
          className="shrink-0 font-display text-sm font-extrabold tracking-[0.12em] text-white"
        >
          VENTURE <span className="text-[#ff1e2d]">X</span>
        </Link>

        <nav aria-label="Site navigation" className="hidden items-center gap-5 lg:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-tech text-xs font-semibold tracking-[0.12em] text-zinc-300 uppercase transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <SignOutButton />
          <details className="relative lg:hidden">
            <summary
              aria-label="Open site navigation"
              className="list-none cursor-pointer rounded-sm border border-zinc-700 px-3 py-2 font-tech text-xs font-bold tracking-wider text-zinc-200 uppercase marker:hidden hover:border-[#ff1e2d] [&::-webkit-details-marker]:hidden"
            >
              Menu
            </summary>
            <nav
              aria-label="Site navigation"
              className="absolute right-0 top-full mt-2 flex min-w-52 flex-col gap-1 rounded-sm border border-[#ff1e2d]/30 bg-[#09090e] p-2 shadow-xl"
            >
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-sm px-3 py-2 font-tech text-xs font-semibold tracking-wider text-zinc-200 uppercase hover:bg-white/5 hover:text-white"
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
