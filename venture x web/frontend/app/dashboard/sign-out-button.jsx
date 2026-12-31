'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '../../src/lib/supabase/client'

export default function SignOutButton() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    setError('')
    setIsSigningOut(true)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error: signOutError } = await supabase.auth.signOut()

      if (signOutError) {
        setError(signOutError.message)
        return
      }

      router.replace('/sign-in')
      router.refresh()
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : 'Unable to sign out. Please try again.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        className="rounded-sm border border-zinc-700 px-3 py-2 font-tech text-xs font-bold tracking-wider text-zinc-200 uppercase transition hover:border-[#ff1e2d] hover:text-white disabled:opacity-60"
      >
        {isSigningOut ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  )
}
