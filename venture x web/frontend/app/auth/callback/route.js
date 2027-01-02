import { NextResponse } from 'next/server'
import { getPublicOrigin } from '@/lib/server/request-origin'
import { createSupabaseUserClient } from '@/lib/server/supabase-user'

export async function GET(request) {
  const requestUrl = new URL(request.url)
  const publicOrigin = getPublicOrigin(request)
  const code = requestUrl.searchParams.get('code')
  const tokenHash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const requestedNext = requestUrl.searchParams.get('next')
  const next =
    requestedNext?.startsWith('/') && !requestedNext.startsWith('//')
      ? requestedNext
      : '/dashboard'

  const supabase = await createSupabaseUserClient()

  if (type === 'invite' && tokenHash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'invite' })
    if (error) {
      console.error('Supabase invitation verification failed:', error.message)
      return NextResponse.redirect(new URL('/sign-in?error=invalid_link', publicOrigin))
    }

    return NextResponse.redirect(new URL('/set-password', publicOrigin))
  }

  if (!code) {
    return NextResponse.redirect(new URL('/sign-in?error=invalid_link', publicOrigin))
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    console.error('Supabase sign-in callback failed:', error.message)
    return NextResponse.redirect(new URL('/sign-in?error=invalid_link', publicOrigin))
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
  if (signOutError) {
    console.error('Could not clear the verification session:', signOutError.message)
  }

  return NextResponse.redirect(new URL(next, publicOrigin))
}
