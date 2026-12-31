import { createSupabaseAdminClient } from '../../../../src/lib/server/supabase-admin'
import { createSupabaseUserClient } from '../../../../src/lib/server/supabase-user'
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
} from '../../../../src/lib/server/login-rate-limit'

const INVALID_CREDENTIALS = 'Invalid email/username or password.'
const DUMMY_LOGIN_EMAIL = 'no-account@invalid.invalid'
const DUMMY_USER_ID = '00000000-0000-0000-0000-000000000000'

function tooManyAttempts(retryAfterSeconds) {
  return Response.json(
    { error: 'Too many sign-in attempts. Wait a little, then try again.' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } },
  )
}

export async function POST(request) {
  const requestOrigin = new URL(request.url).origin
  if (request.headers.get('origin') !== requestOrigin) {
    return Response.json({ error: 'This sign-in request is not allowed.' }, { status: 403 })
  }

  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return Response.json({ error: 'Request must use JSON.' }, { status: 415 })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  const identifier =
    typeof body?.identifier === 'string' ? body.identifier.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!identifier || !password || identifier.length > 254 || password.length > 128) {
    return Response.json({ error: 'Enter a valid email or username and password.' }, { status: 400 })
  }

  const rateLimit = checkLoginRateLimit(request, identifier)
  if (rateLimit.limited) {
    return tooManyAttempts(rateLimit.retryAfterSeconds)
  }

  let email = identifier

  if (!identifier.includes('@')) {
    const admin = createSupabaseAdminClient()
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('id')
      .eq('username', identifier)
      .maybeSingle()

    if (profileError) {
      console.error('Username lookup failed during sign-in:', profileError.message)
      return Response.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 503 })
    }

    if (!profile) {
      // Keep unknown usernames on the Auth path so they receive the same generic failure response.
      await admin.auth.admin.getUserById(DUMMY_USER_ID)
      email = DUMMY_LOGIN_EMAIL
    } else {
      const { data: userResult, error: userError } = await admin.auth.admin.getUserById(profile.id)

      if (userError) {
        console.error('User lookup failed during username sign-in:', userError.message)
        return Response.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 503 })
      }

      if (!userResult.user.email) {
        return Response.json({ error: INVALID_CREDENTIALS }, { status: 401 })
      }

      email = userResult.user.email
    }
  }

  const supabase = await createSupabaseUserClient()
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

  if (signInError) {
    if (signInError.status === 429) {
      return tooManyAttempts(60)
    }

    if (signInError.code === 'invalid_credentials' || signInError.code === 'email_not_confirmed') {
      return Response.json({ error: INVALID_CREDENTIALS }, { status: 401 })
    }

    console.error('Password sign-in failed:', signInError.message)
    return Response.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 503 })
  }

  clearLoginRateLimit(request, identifier)
  return Response.json({ ok: true })
}
