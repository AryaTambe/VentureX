import { isCurrentAccountAdmin, isSameOriginRequest } from '@/lib/server/admin-authorization'
import { getPublicOrigin } from '@/lib/server/request-origin'
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin'

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function readText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function invalidProfile(body) {
  const email = readText(body?.email).toLowerCase()
  const username = readText(body?.username).toLowerCase()
  const fullName = readText(body?.fullName)
  const phone = readText(body?.phone)
  const college = readText(body?.college)
  const course = readText(body?.course)
  const studyYear = readText(body?.studyYear)

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter a valid email address.' }
  }
  if (!fullName || fullName.length > 120) {
    return { error: 'Enter a full name up to 120 characters.' }
  }
  if (!USERNAME_PATTERN.test(username)) {
    return { error: 'Username must be 3–24 letters, numbers, or underscores.' }
  }
  if (
    !phone ||
    phone.length > 32 ||
    !college ||
    college.length > 160 ||
    !course ||
    course.length > 120 ||
    !studyYear ||
    studyYear.length > 40
  ) {
    return { error: 'Enter valid phone, college, course, and study year details.' }
  }

  return {
    profile: {
      email,
      metadata: {
        full_name: fullName,
        username,
        phone,
        college,
        course,
        study_year: studyYear,
      },
    },
  }
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: 'This request is not allowed.' }, { status: 403 })
  }
  if (!(await isCurrentAccountAdmin())) {
    return Response.json({ error: 'Admin access is required.' }, { status: 403 })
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

  const validation = invalidProfile(body)
  if (validation.error) {
    return Response.json({ error: validation.error }, { status: 400 })
  }

  const admin = createSupabaseAdminClient()
  const { data: existingProfile, error: usernameLookupError } = await admin
    .from('profiles')
    .select('id')
    .eq('username', validation.profile.metadata.username)
    .maybeSingle()

  if (usernameLookupError) {
    console.error('Attendee username lookup failed:', usernameLookupError.message)
    return Response.json({ error: 'Could not check username availability. Try again.' }, { status: 503 })
  }
  if (existingProfile) {
    return Response.json({ error: 'That username is already in use.' }, { status: 409 })
  }

  const redirectTo = new URL('/auth/callback?next=%2Fdashboard', getPublicOrigin(request)).toString()
  const { data, error } = await admin.auth.admin.inviteUserByEmail(validation.profile.email, {
    data: validation.profile.metadata,
    redirectTo,
  })

  if (error || !data.user) {
    if (error) {
      console.error('Admin attendee invitation failed:', error.message)
    }
    const duplicate =
      error?.message?.toLowerCase().includes('already') ||
      error?.message?.includes('profiles_username_case_insensitive_unique') ||
      error?.code === 'email_exists' ||
      error?.code === 'user_already_exists'
    return Response.json(
      {
        error: duplicate
          ? 'An account with that email or username already exists.'
          : 'Could not create the attendee invitation. Check Supabase Auth email/SMTP settings and try again.',
      },
      { status: duplicate ? 409 : 503 },
    )
  }

  const { error: registrationError } = await admin
    .from('attendee_registrations')
    .upsert({ user_id: data.user.id }, { onConflict: 'user_id', ignoreDuplicates: true })

  if (registrationError) {
    const { error: cleanupError } = await admin.auth.admin.deleteUser(data.user.id)
    if (cleanupError) {
      console.error('Could not clean up incomplete attendee invite:', cleanupError.message)
    }
    console.error('Main registration creation failed:', registrationError.message)
    return Response.json(
      { error: 'The attendee account could not be added to the registration list. Apply the latest Supabase migration and retry.' },
      { status: 503 },
    )
  }

  return Response.json(
    { ok: true, message: `An account invitation was sent to ${validation.profile.email}.` },
    { status: 201 },
  )
}

export async function DELETE(request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: 'This request is not allowed.' }, { status: 403 })
  }
  if (!(await isCurrentAccountAdmin())) {
    return Response.json({ error: 'Admin access is required.' }, { status: 403 })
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

  const registrationId = typeof body?.registrationId === 'string' ? body.registrationId : ''
  if (!UUID_PATTERN.test(registrationId)) {
    return Response.json({ error: 'A valid attendee registration is required.' }, { status: 400 })
  }

  const admin = createSupabaseAdminClient()
  const { error } = await admin.rpc('venturex_cancel_attendee_registration', {
    target_registration_id: registrationId,
  })

  if (error) {
    if (error.code === 'P0002') {
      return Response.json({ error: 'That attendee registration was not found or is already cancelled.' }, { status: 404 })
    }
    console.error('Attendee registration cancellation failed:', error.message)
    return Response.json(
      { error: 'Could not cancel the attendee registration. Apply the latest Supabase migration and retry.' },
      { status: 503 },
    )
  }

  return Response.json({ ok: true })
}
