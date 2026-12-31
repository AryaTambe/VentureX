import Link from 'next/link'
import { redirect } from 'next/navigation'
import AccountNavigation from '../account-navigation'
import { createSupabaseAdminClient } from '../../src/lib/server/supabase-admin'
import { getCurrentAccount } from '../../src/lib/server/current-account'

function PassSetupMessage() {
  return (
    <>
      <AccountNavigation isAdmin={false} currentPage="passes" />
      <main className="min-h-[calc(100dvh-4rem)] bg-[#050507] px-4 py-10 text-zinc-100 sm:px-6">
        <div className="mx-auto mt-10 max-w-3xl rounded-sm border border-amber-500/30 bg-amber-500/5 p-6">
          <h1 className="font-display text-xl font-bold text-white">Entry pass setup is incomplete</h1>
          <p className="mt-3 text-sm leading-relaxed text-amber-100">
            The Supabase attendee-registration migration is missing. Ask the project owner to apply
            the pending migrations in timestamp order, then reload this page.
          </p>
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
      <main className="min-h-[calc(100dvh-4rem)] bg-[#050507] px-4 py-10 text-zinc-100 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <section className="mt-10 rounded-sm border border-[#ff1e2d]/30 bg-[#09090e] p-6 sm:p-8">
            <p className="font-tech text-xs font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
              Attendee entry pass
            </p>
            <h1 className="mt-2 font-display text-2xl font-black text-white">
              Your Venture X pass
            </h1>
            <p className="mt-3 text-sm text-zinc-300">
              {account.profile.full_name} · {account.profile.college || 'College not set'}
            </p>
            <p className="mt-2 font-tech text-sm font-bold tracking-wider text-white">{passId}</p>
            <p className="mt-3 text-sm text-zinc-400">
              This is your main event entry pass. Event participation is registered separately using
              the event form on the home page.
            </p>
            {canDownload ? (
              <a
                href="/api/passes/entry-pass"
                className="mt-6 inline-flex rounded-sm border border-[#ff1e2d]/70 bg-gradient-to-r from-[#c90818] to-[#60030a] px-5 py-3 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:from-[#ff1e2d] hover:to-[#92040f]"
              >
                Download entry pass
              </a>
            ) : (
              <p className="mt-6 rounded-sm border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-200">
                This registration is cancelled. Contact an event organizer for help.
              </p>
            )}
          </section>
          <p className="mt-5 text-sm text-zinc-400">
            Looking to enter a competition?{' '}
            <Link href="/#register" className="text-[#ff7a85] underline underline-offset-4">
              Register for an event
            </Link>
            .
          </p>
        </div>
      </main>
    </>
  )
}
