'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

const initialProfile = {
  fullName: '',
  username: '',
  phone: '',
  college: '',
  course: '',
  studyYear: '',
}

function getSignUpErrorMessage(message) {
  const normalizedMessage = message.toLowerCase()

  if (normalizedMessage.includes('database error saving new user')) {
    return 'That username may already be taken. Try a different one. If it still fails, contact an organizer.'
  }

  if (normalizedMessage.includes('fetch') || normalizedMessage.includes('network')) {
    return 'Could not reach the server. Check your internet and try again.'
  }

  if (normalizedMessage.includes('rate limit')) {
    return 'There have been too many signup attempts. Wait a little, then try again.'
  }

  if (normalizedMessage.includes('already registered')) {
    return 'An account already exists for this email. Sign in instead.'
  }

  return message
}

export default function SignInForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const requestedMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  const [mode, setMode] = useState(requestedMode)
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [profile, setProfile] = useState(initialProfile)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setMode(requestedMode)
  }, [requestedMode])

  const callbackError = searchParams.get('error')
  const callbackMessage =
    searchParams.get('invited') === '1'
      ? 'Your account is ready. Sign in with your email or username and password.'
      : searchParams.get('verified') === '1'
        ? 'Email verified. Sign in with your email or username and password.'
        : callbackError === 'invalid_link'
          ? 'That verification link is invalid or expired. Create a new account or contact the event organizers.'
          : ''

  const selectMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    router.replace(`/sign-in?mode=${nextMode}`, { scroll: false })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (mode === 'signup') {
        const supabase = createSupabaseBrowserClient()
        const email = identifier.trim().toLowerCase()
        const username = profile.username.trim().toLowerCase()
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: profile.fullName.trim(),
              username,
              phone: profile.phone.trim(),
              college: profile.college.trim(),
              course: profile.course.trim(),
              study_year: profile.studyYear.trim(),
            },
          },
        })

        if (signUpError) {
          setError(getSignUpErrorMessage(signUpError.message))
          return
        }

        if (!data.user) {
          setError('The account could not be created. Please try again.')
          return
        }

        if (!data.session) {
          console.error('Signup returned no session: turn off email confirmation in Supabase Auth.')
          setError(
            'Your account needs activation before you can sign in. Please contact an organizer.',
          )
          return
        }

        router.replace('/my-passes')
        router.refresh()
        return
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Unable to sign in. Please try again.')
        return
      }

      router.replace('/my-passes')
      router.refresh()
    } catch (requestError) {
      console.error('Account request failed:', requestError)
      setError('Could not reach the server. Check your internet and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClasses =
    'w-full rounded-sm border border-white/15 bg-black/60 px-4 py-3 text-base text-white outline-none transition placeholder:text-text-muted focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/50'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        role="group"
        aria-label="Account action"
        className="mb-5 grid grid-cols-2 rounded-sm border border-white/10 bg-black/45 p-1"
      >
        {[
          { id: 'login', label: 'Sign In' },
          { id: 'signup', label: 'Create Account' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => selectMode(option.id)}
            className={`min-h-[42px] cursor-pointer rounded-sm px-3 py-2 font-tech text-xs font-bold tracking-[0.14em] uppercase transition ${
              mode === option.id
                ? 'bg-gradient-to-r from-brand-crimson to-brand-crimson text-white'
                : 'text-text-secondary hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {(callbackMessage || error) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`rounded-sm border p-3 text-sm leading-relaxed ${
            error
              ? 'border-brand-crimson/45 bg-brand-crimson/10 text-brand-soft'
              : 'border-status-ok/30 bg-status-ok/8 text-status-ok'
          }`}
        >
          {error || callbackMessage}
        </p>
      )}

      {mode === 'signup' && (
        <>
          <div>
            <label
              htmlFor="full-name"
              className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
            >
              Full name
            </label>
            <input
              id="full-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={profile.fullName}
              onChange={(event) => setProfile({ ...profile, fullName: event.target.value })}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
            >
              Unique username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9_]{3,24}"
              title="Use 3–24 letters, numbers, or underscores."
              value={profile.username}
              onChange={(event) => setProfile({ ...profile, username: event.target.value })}
              placeholder="e.g. arya_23"
              className={inputClasses}
            />
            <p className="mt-1 text-xs text-text-muted">3–24 letters, numbers, or underscores.</p>
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="identifier"
          className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
        >
          {mode === 'signup' ? 'Email address' : 'Email or username'}
        </label>
        <input
          id="identifier"
          name="identifier"
          type={mode === 'signup' ? 'email' : 'text'}
          autoComplete={mode === 'signup' ? 'email' : 'username'}
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder={mode === 'signup' ? 'you@example.com' : 'you@example.com or username'}
          className={inputClasses}
        />
      </div>

      {mode === 'signup' && (
        <>
          <div>
            <label
              htmlFor="phone"
              className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
            >
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={32}
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="college"
              className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
            >
              College / institution
            </label>
            <input
              id="college"
              name="college"
              type="text"
              autoComplete="organization"
              required
              maxLength={160}
              value={profile.college}
              onChange={(event) => setProfile({ ...profile, college: event.target.value })}
              className={inputClasses}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="course"
                className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
              >
                Course
              </label>
              <input
                id="course"
                name="course"
                type="text"
                autoComplete="off"
                required
                maxLength={120}
                value={profile.course}
                onChange={(event) => setProfile({ ...profile, course: event.target.value })}
                placeholder="e.g. B.Com"
                className={inputClasses}
              />
            </div>

            <div>
              <label
                htmlFor="study-year"
                className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
              >
                Study year
              </label>
              <input
                id="study-year"
                name="study-year"
                type="text"
                required
                maxLength={40}
                value={profile.studyYear}
                onChange={(event) => setProfile({ ...profile, studyYear: event.target.value })}
                placeholder="e.g. Second year"
                className={inputClasses}
              />
            </div>
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block font-tech text-xs font-bold tracking-[0.16em] text-text-secondary uppercase"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
            minLength={mode === 'signup' ? 8 : undefined}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${inputClasses} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-text-muted transition hover:text-white"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {mode === 'signup' && (
          <p className="mt-1 text-xs text-text-muted">Use at least 8 characters.</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="cyber-chamfer-sm min-h-[48px] w-full cursor-pointer border border-brand-crimson/70 bg-gradient-to-r from-brand-crimson to-brand-crimson px-5 py-3 font-tech text-sm font-bold tracking-[0.16em] text-white uppercase transition hover:from-brand-crimson hover:to-brand-crimson disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting
          ? mode === 'signup'
            ? 'Creating account…'
            : 'Signing in…'
          : mode === 'signup'
            ? 'Create attendee account'
            : 'Sign in'}
      </button>

      <p className="text-center text-xs leading-relaxed text-text-muted">
        {mode === 'signup'
          ? 'Your email is used for account access and contact; no verification email will be sent.'
          : 'Sign in with the email address or username on your account.'}
      </p>
    </form>
  )
}
