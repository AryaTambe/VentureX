'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '../../src/lib/supabase/client'

export default function PasswordSetupForm() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setIsSubmitting(true)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }

      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
      if (signOutError) {
        throw signOutError
      }
      router.replace('/sign-in?mode=login&invited=1')
      router.refresh()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not set your password. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {error && (
        <p role="alert" className="rounded-sm border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <label className="block text-xs font-semibold text-zinc-300">
        New password
        <input
          required
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-3 text-base text-white outline-none focus:border-[#ff1e2d]"
        />
      </label>
      <label className="block text-xs font-semibold text-zinc-300">
        Confirm password
        <input
          required
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-3 text-base text-white outline-none focus:border-[#ff1e2d]"
        />
      </label>
      <p className="text-xs text-zinc-500">Use at least 12 characters.</p>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-sm border border-[#ff1e2d]/60 bg-[#8f0711] px-5 py-3 font-tech text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#c90818] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? 'Saving password…' : 'Set password'}
      </button>
    </form>
  )
}
