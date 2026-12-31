'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '../../src/lib/supabase/client'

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
    return 'Supabase could not save your attendee profile. Check the migration history and apply only migrations that are missing, in timestamp order. The current signup needs 20261231100000_separate_course_and_study_year.sql; do not rerun migrations that already succeeded. If it is already applied, check the Supabase Auth and Postgres logs for the profile-trigger error.'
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
  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState(initialProfile)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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
          setError(
            'Email confirmation is still enabled in Supabase. Disable email confirmations in Authentication settings, then try again.',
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
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to complete your request. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-5 grid grid-cols-2 rounded-sm border border-white/10 bg-black/30 p-1">
        {[
          { id: 'login', label: 'Sign In' },
          { id: 'signup', label: 'Create Account' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => selectMode(option.id)}
            className={`rounded-sm px-3 py-2.5 font-tech text-xs font-bold tracking-wider uppercase transition ${
              mode === option.id
                ? 'bg-[#8f0711] text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {(callbackMessage || error) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`rounded-sm border p-3 text-sm ${
            error
              ? 'border-red-500/35 bg-red-500/10 text-red-200'
              : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-200'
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
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff1e2d]"
            />
          </div>

          <div>
            <label
              htmlFor="username"
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff1e2d]"
            />
            <p className="mt-1 text-xs text-zinc-500">3–24 letters, numbers, or underscores.</p>
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="identifier"
          className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
          className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff1e2d]"
        />
      </div>

      {mode === 'signup' && (
        <>
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition focus:border-[#ff1e2d]"
            />
          </div>

          <div>
            <label
              htmlFor="college"
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition focus:border-[#ff1e2d]"
            />
          </div>

          <div>
            <label
              htmlFor="course"
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff1e2d]"
            />
          </div>

          <div>
            <label
              htmlFor="study-year"
              className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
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
              className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff1e2d]"
            />
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="password"
          className="mb-2 block font-tech text-xs font-bold tracking-[0.16em] text-zinc-300 uppercase"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          required
          minLength={mode === 'signup' ? 8 : undefined}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-sm border border-zinc-700 bg-black/50 px-4 py-3 text-base text-white outline-none transition focus:border-[#ff1e2d]"
        />
        {mode === 'signup' && (
          <p className="mt-1 text-xs text-zinc-500">Use at least 8 characters.</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="cyber-chamfer-sm w-full border border-[#ff1e2d]/70 bg-gradient-to-r from-[#c90818] to-[#60030a] px-5 py-3 font-tech text-sm font-bold tracking-[0.16em] text-white uppercase transition hover:from-[#ff1e2d] hover:to-[#92040f] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting
          ? mode === 'signup'
            ? 'Creating account…'
            : 'Signing in…'
          : mode === 'signup'
            ? 'Create attendee account'
            : 'Sign in'}
      </button>

      <p className="text-center text-xs leading-relaxed text-zinc-500">
        {mode === 'signup'
          ? 'Your email is used for account access and contact; no verification email will be sent.'
          : 'Sign in with the email address or username on your account.'}
      </p>
    </form>
  )
}
