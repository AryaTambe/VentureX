import { redirect } from 'next/navigation'
import { createSupabaseUserClient } from '../../src/lib/server/supabase-user'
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
    <main className="flex min-h-dvh items-center justify-center bg-[#050507] px-4 py-12 text-zinc-100">
      <section className="w-full max-w-lg rounded-sm border border-[#ff1e2d]/30 bg-[#09090e] p-6 sm:p-8">
        <p className="font-tech text-xs font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
          Attendee account
        </p>
        <h1 className="mt-2 font-display text-2xl font-black text-white">Set your password</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          Choose a password to finish setting up your Venture X account.
        </p>
        <PasswordSetupForm />
      </section>
    </main>
  )
}
