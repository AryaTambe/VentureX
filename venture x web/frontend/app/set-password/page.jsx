import { redirect } from 'next/navigation'
import { createSupabaseUserClient } from '@/lib/server/supabase-user'
import PasswordSetupForm from './password-setup-form'

export default async function SetPasswordPage() {
  const supabase = await createSupabaseUserClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error && error.name !== 'AuthSessionMissingError') {
    throw error
  }
  if (!user) {
    redirect('/sign-in?mode=login')
  }

  return (
    <main
      id="main-content"
      className="relative flex min-h-dvh items-center justify-center overflow-x-clip bg-bg-primary px-4 py-12 text-text-primary"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_6%,rgba(165,12,24,0.22),transparent_68%)]"
      />
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none fixed inset-0 opacity-60" />

      <section className="cyber-chamfer relative z-10 w-full max-w-lg bg-gradient-to-b from-brand-crimson/55 via-white/12 to-brand-crimson/25 p-[1px]">
        <div className="cyber-chamfer bg-gradient-to-b from-bg-oxblood via-bg-secondary to-bg-secondary p-6 sm:p-8">
          <p className="font-tech text-xs font-bold tracking-[0.22em] text-brand-soft uppercase">
            Attendee Account
          </p>
          <h1 className="mt-2 font-display text-2xl font-black text-white">Set your password</h1>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Choose a password to finish setting up your Venture X account.
          </p>
          <PasswordSetupForm />
        </div>
      </section>
    </main>
  )
}
