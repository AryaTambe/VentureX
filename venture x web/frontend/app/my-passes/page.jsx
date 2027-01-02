import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, Ticket } from 'lucide-react'
import AccountNavigation from '../account-navigation'
import DownloadPassButton from './download-pass-button'
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin'
import { getCurrentAccount } from '@/lib/server/current-account'

function PassSetupMessage() {
  return (
    <>
      <AccountNavigation isAdmin={false} currentPage="passes" />
      <main id="main-content" className="min-h-[calc(100dvh-4rem)] bg-bg-primary px-4 py-12 text-text-primary sm:px-6">
        <div className="cyber-chamfer mx-auto max-w-2xl bg-gradient-to-b from-status-warn/45 to-white/10 p-[1px]">
          <div className="cyber-chamfer bg-bg-secondary p-6 sm:p-8">
            <h1 className="font-display text-xl font-bold text-white">
              Entry pass setup is incomplete
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-status-warn">
              The Supabase attendee-registration migration is missing. Ask the project owner to
              apply the pending migrations in timestamp order, then reload this page.
            </p>
          </div>
        </div>
      </main>
    </>
  )
}

export default async function MyPassesPage() {
  const account = await getCurrentAccount()
  if (!account) redirect('/sign-in?mode=login')
  if (account.profile?.role === 'admin') redirect('/admin')
  if (!account.profile) {
    throw new Error('Your attendee profile is missing. Contact an event organizer for help.')
  }

  const admin = createSupabaseAdminClient()
  let { data: registration, error } = await admin
    .from('attendee_registrations')
    .select('id, admit_card_token, status, created_at')
    .eq('user_id', account.user.id)
    .maybeSingle()

  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return <PassSetupMessage />
    }
    throw new Error(`Could not load your entry pass: ${error.message}`)
  }

  if (!registration) {
    const { error: createError } = await admin
      .from('attendee_registrations')
      .upsert({ user_id: account.user.id }, { onConflict: 'user_id', ignoreDuplicates: true })

    if (createError) {
      if (createError.code === '42P01' || createError.code === 'PGRST205') {
        return <PassSetupMessage />
      }
      throw new Error(`Could not create your entry pass: ${createError.message}`)
    }

    const lookup = await admin
      .from('attendee_registrations')
      .select('id, admit_card_token, status, created_at')
      .eq('user_id', account.user.id)
      .single()

    if (lookup.error) {
      throw new Error(`Could not load your entry pass: ${lookup.error.message}`)
    }
    registration = lookup.data
  }

  const passId = `VX-${new Date(registration.created_at).getFullYear()}-${registration.admit_card_token.slice(0, 8).toUpperCase()}`
  const canDownload = registration.status === 'confirmed'

  return (
    <>
      <AccountNavigation isAdmin={false} currentPage="passes" />
      <main
        id="main-content"
        className="relative min-h-[calc(100dvh-4rem)] overflow-x-clip bg-bg-primary px-4 py-10 text-text-primary sm:px-6 sm:py-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_6%,rgba(165,12,24,0.18),transparent_68%)]"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <div className="mb-6">
            <p className="font-tech text-xs font-bold tracking-[0.22em] text-brand-soft uppercase">
              Attendee Entry Pass
            </p>
            <h1 className="mt-2 font-display text-2xl font-black text-white uppercase sm:text-3xl">
              Your Venture <span className="text-brand-signal">X</span> Pass
            </h1>
          </div>

          <section className="cyber-chamfer bg-gradient-to-br from-brand-crimson/65 via-white/12 to-brand-crimson/30 p-[1px]">
            <div className="cyber-chamfer bg-gradient-to-br from-bg-oxblood via-bg-secondary to-bg-secondary p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-brand-crimson/40 bg-bg-oxblood text-brand-soft">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-tech text-[11px] font-bold tracking-[0.18em] text-text-muted uppercase">
                      Pass Identifier
                    </p>
                    <p className="mt-0.5 font-display text-lg font-black tracking-wide text-white sm:text-xl">
                      {passId}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex rounded-sm border px-2.5 py-1 font-tech text-[11px] font-bold tracking-[0.14em] uppercase ${
                    canDownload
                      ? 'border-status-ok/35 bg-status-ok/10 text-status-ok'
                      : 'border-status-warn/35 bg-status-warn/10 text-status-warn'
                  }`}
                >
                  {registration.status}
                </span>
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase">
                    Attendee
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-white">
                    {account.profile.full_name}
                  </dd>
                </div>
                <div>
                  <dt className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase">
                    Institution
                  </dt>
                  <dd className="mt-1 text-sm text-text-primary">
                    {account.profile.college || 'College not set'}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 text-sm leading-relaxed text-text-secondary">
                This is your main event entry pass containing a unique QR code. Competition
                participation is registered separately through the event form on the home page.
              </p>

              {canDownload ? (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
                  <DownloadPassButton />
                  <Link
                    href="/#register"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm border border-white/15 bg-white/5 px-5 py-2.5 font-tech text-xs font-bold tracking-[0.15em] text-text-primary uppercase transition hover:border-brand-crimson/60 hover:bg-bg-oxblood hover:text-white"
                  >
                    Register for an event
                    <ArrowRight className="h-4 w-4 text-brand-soft" />
                  </Link>
                </div>
              ) : (
                <p className="mt-6 rounded-sm border border-status-warn/30 bg-status-warn/8 p-3.5 text-sm text-status-warn">
                  This registration is cancelled. Contact an event organizer for help.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
