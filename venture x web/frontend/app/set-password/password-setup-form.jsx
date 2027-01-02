'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

export default function PasswordSetupForm() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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

  const inputClasses =
    'mt-1.5 w-full rounded-sm border border-white/15 bg-black/60 px-3.5 py-3 text-base text-white outline-none transition focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/50'

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-sm border border-brand-crimson/45 bg-brand-crimson/10 p-3 text-sm text-brand-soft"
        >
          {error}
        </p>
      )}
      <div>
        <label
          htmlFor="new-password"
          className="block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="new-password"
            required
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${inputClasses} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-[calc(50%+3px)] flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-text-muted transition hover:text-white"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <div>
        <label
          htmlFor="confirm-password"
          className="block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
        >
          Confirm password
        </label>
        <input
          id="confirm-password"
          required
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inputClasses}
        />
      </div>
      <p className="text-xs text-text-muted">Use at least 12 characters.</p>
      <button
        type="submit"
        disabled={isSubmitting}
        className="cyber-chamfer-sm min-h-[46px] w-full cursor-pointer border border-brand-crimson/70 bg-gradient-to-r from-brand-crimson to-brand-crimson px-5 py-3 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:from-brand-crimson hover:to-brand-crimson disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? 'Saving password…' : 'Set password'}
      </button>
    </form>
  )
}
