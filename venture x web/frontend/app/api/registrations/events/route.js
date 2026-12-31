import { randomUUID } from 'node:crypto'
import { EVENTS } from '../../../../src/data/events'
import { isSameOriginRequest } from '../../../../src/lib/server/admin-authorization'
import { createSupabaseAdminClient } from '../../../../src/lib/server/supabase-admin'
import { createSupabaseUserClient } from '../../../../src/lib/server/supabase-user'

const MAX_DECK_SIZE = 10 * 1024 * 1024
const DECK_TYPES = {
  '.pdf': 'application/pdf',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validateAnswer(event, key, value) {
  const field = event.extraFields.find((item) => item.name === key)
  if (!field || field.type === 'file' || typeof value !== 'string') {
    return 'Invalid event-specific answer.'
  }

  const answer = value.trim()
  if (answer.length > (field.type === 'textarea' ? 2000 : 1000)) {
    return `${field.label} is too long.`
  }
  if (field.required && !answer) {
    return `${field.label} is required for ${event.title}.`
  }
  if (!answer) {
    return null
  }
  if (field.type === 'select' && !field.options.includes(answer)) {
    return `Choose a valid option for ${field.label}.`
  }
  if (field.type === 'latent-slider' && (!/^\d+$/.test(answer) || Number(answer) < 1 || Number(answer) > 10)) {
    return `${field.label} must be from 1 to 10.`
  }
  if (field.type === 'url') {
    try {
      const url = new URL(answer)
      if (!['http:', 'https:'].includes(url.protocol)) {
        return `${field.label} must be an HTTP or HTTPS link.`
      }
    } catch {
      return `${field.label} must be a valid link.`
    }
  }
  return null
}

function validateRegistration(body, selectedEvents) {
  if (!isRecord(body.answers)) {
    return { error: 'Event answers must be provided as an object.' }
  }

  const allowedEventIds = new Set(selectedEvents.map((event) => event.id))
  if (Object.keys(body.answers).some((eventId) => !allowedEventIds.has(eventId))) {
    return { error: 'Answers were provided for an event that was not selected.' }
  }

  const answersByEvent = {}
  for (const event of selectedEvents) {
    const answers = body.answers[event.id] ?? {}
    if (!isRecord(answers)) {
      return { error: `Invalid answers for ${event.title}.` }
    }

    const cleanedAnswers = {}
    for (const [key, value] of Object.entries(answers)) {
      const error = validateAnswer(event, key, value)
      if (error) {
        return { error }
      }
      if (value.trim()) {
        cleanedAnswers[key] = value.trim()
      }
    }
    for (const field of event.extraFields) {
      if (field.required && field.type !== 'file' && !cleanedAnswers[field.name]) {
        return { error: `${field.label} is required for ${event.title}.` }
      }
    }
    answersByEvent[event.id] = cleanedAnswers
  }

  const participationMode = body.participationMode
  if (!['solo', 'team'].includes(participationMode)) {
    return { error: 'Choose a valid participation mode.' }
  }
  const teamName = typeof body.teamName === 'string' ? body.teamName.trim() : ''
  const teamMembers = typeof body.teamMembers === 'string' ? body.teamMembers.trim() : ''
  if (participationMode === 'team' && (!teamName || teamName.length > 120 || teamMembers.length > 1000)) {
    return { error: 'Enter a valid team name and team member list.' }
  }
  return { answersByEvent, participationMode, teamName, teamMembers }
}

function csvSafeFilename(value) {
  const extension = value.toLowerCase().match(/\.(pdf|pptx?)$/)?.[0]
  const baseName = value
    .replace(/\.[^.]+$/, '')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100)
  return `${baseName || 'pitch-deck'}${extension || ''}`
}

function fileContentType(file, extension) {
  const expectedType = DECK_TYPES[extension]
  if (!expectedType || file.size < 1 || file.size > MAX_DECK_SIZE) {
    return null
  }
  if (file.type && file.type !== expectedType) {
    return null
  }
  return expectedType
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: 'This registration request is not allowed.' }, { status: 403 })
  }

  const supabase = await createSupabaseUserClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError && authError.name !== 'AuthSessionMissingError') {
    console.error('Event registration authentication failed:', authError.message)
    return Response.json({ error: 'Could not verify your account. Sign in again and retry.' }, { status: 503 })
  }
  if (!user) {
    return Response.json({ error: 'Sign in before registering for events.' }, { status: 401 })
  }

  let formData
  let body
  try {
    formData = await request.formData()
    body = JSON.parse(String(formData.get('registration') || ''))
  } catch {
    return Response.json({ error: 'Registration details must be valid form data.' }, { status: 400 })
  }

  const selectedIds = body?.eventIds
  if (
    !Array.isArray(selectedIds) ||
    selectedIds.length === 0 ||
    selectedIds.length > EVENTS.length ||
    selectedIds.some((id) => typeof id !== 'string') ||
    new Set(selectedIds).size !== selectedIds.length
  ) {
    return Response.json({ error: 'Select at least one valid event.' }, { status: 400 })
  }
  const eventsById = new Map(EVENTS.map((event) => [event.id, event]))
  const selectedEvents = selectedIds.map((id) => eventsById.get(id))
  if (selectedEvents.some((event) => !event)) {
    return Response.json({ error: 'One or more selected events are not available.' }, { status: 400 })
  }

  const validation = validateRegistration(body, selectedEvents)
  if (validation.error) {
    return Response.json({ error: validation.error }, { status: 400 })
  }

  const uploadedFile = formData.get('deckFile')
  const deckFile =
    uploadedFile &&
    typeof uploadedFile !== 'string' &&
    typeof uploadedFile.arrayBuffer === 'function' &&
    uploadedFile.size > 0
      ? uploadedFile
      : null
  if (deckFile && !selectedIds.includes('venture-tournament')) {
    return Response.json({ error: 'A pitch deck can only be uploaded for the Venture Tournament.' }, { status: 400 })
  }
  let deckContentType = null
  let deckName = ''
  if (deckFile) {
    const extension = deckFile.name.toLowerCase().match(/\.[^.]+$/)?.[0] || ''
    deckContentType = fileContentType(deckFile, extension)
    if (!deckContentType) {
      return Response.json(
        { error: 'Choose a valid PDF, PPT, or PPTX file smaller than 10 MB.' },
        { status: 400 },
      )
    }
    deckName = csvSafeFilename(deckFile.name)
  }

  const admin = createSupabaseAdminClient()
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('full_name, username, phone, college, course, study_year, role')
    .eq('id', user.id)
    .maybeSingle()
  if (profileError) {
    console.error('Event registration profile lookup failed:', profileError.message)
    return Response.json({ error: 'Could not load your attendee profile.' }, { status: 503 })
  }
  if (!profile || profile.role !== 'user') {
    return Response.json({ error: 'An attendee profile is required to register for events.' }, { status: 403 })
  }

  let { data: attendeeRegistration, error: attendeeError } = await admin
    .from('attendee_registrations')
    .select('id, admit_card_token, status, created_at')
    .eq('user_id', user.id)
    .maybeSingle()
  if (attendeeError) {
    console.error('Main registration lookup failed:', attendeeError.message)
    return Response.json({ error: 'Could not load your main registration.' }, { status: 503 })
  }
  if (!attendeeRegistration) {
    const { data, error } = await admin
      .from('attendee_registrations')
      .insert({ user_id: user.id })
      .select('id, admit_card_token, status, created_at')
      .single()
    if (error) {
      console.error('Main registration creation failed:', error.message)
      return Response.json({ error: 'Could not create your main registration. Apply the latest Supabase migration and retry.' }, { status: 503 })
    }
    attendeeRegistration = data
  }
  if (attendeeRegistration.status !== 'confirmed') {
    return Response.json({ error: 'Your main registration is cancelled. Contact an organizer for help.' }, { status: 403 })
  }

  const { data: existingRows, error: existingError } = await admin
    .from('event_enrollments')
    .select('event_id')
    .eq('attendee_registration_id', attendeeRegistration.id)
    .in('event_id', selectedIds)
    .neq('status', 'cancelled')
  if (existingError) {
    console.error('Existing event registration lookup failed:', existingError.message)
    return Response.json({ error: 'Could not check your existing event registrations.' }, { status: 503 })
  }

  const existingIds = new Set((existingRows || []).map((row) => row.event_id))
  const newEvents = selectedEvents.filter((event) => !existingIds.has(event.id))
  if (newEvents.length === 0) {
    return Response.json({ error: 'You are already registered for every selected event.' }, { status: 409 })
  }

  const enrollmentRows = newEvents.map((event) => {
    const eventAnswers = { ...validation.answersByEvent[event.id] }
    if (validation.participationMode === 'team' && validation.teamMembers) {
      eventAnswers.teamMembers = validation.teamMembers
    }
    return {
      attendee_registration_id: attendeeRegistration.id,
      event_id: event.id,
      participation_mode: validation.participationMode,
      team_name: validation.participationMode === 'team' ? validation.teamName : null,
      event_answers: eventAnswers,
    }
  })

  let uploadedPath = ''
  if (deckFile && newEvents.some((event) => event.id === 'venture-tournament')) {
    uploadedPath = `${user.id}/${randomUUID()}-${deckName}`
    const { error } = await admin.storage
      .from('venturex-startup-decks')
      .upload(uploadedPath, Buffer.from(await deckFile.arrayBuffer()), {
        contentType: deckContentType,
        upsert: false,
      })
    if (error) {
      console.error('Startup deck upload failed:', error.message)
      return Response.json({ error: 'The pitch deck could not be uploaded. Apply the latest Supabase migration and retry.' }, { status: 503 })
    }

    const startupEnrollment = enrollmentRows.find((row) => row.event_id === 'venture-tournament')
    startupEnrollment.event_answers.startupDeckFile = { name: deckName, path: uploadedPath }
  }

  const { error: insertError } = await admin.from('event_enrollments').insert(enrollmentRows)
  if (insertError) {
    if (uploadedPath) {
      const { error: cleanupError } = await admin.storage
        .from('venturex-startup-decks')
        .remove([uploadedPath])
      if (cleanupError) {
        console.error('Could not clean up an unused startup deck:', cleanupError.message)
      }
    }
    if (insertError.code === '23505') {
      return Response.json({ error: 'A selected event registration already exists. Refresh and try again.' }, { status: 409 })
    }
    console.error('Event registration insert failed:', insertError.message)
    return Response.json({ error: 'Could not save the event registrations. Please try again.' }, { status: 503 })
  }

  return Response.json({
    ok: true,
    newEventIds: newEvents.map((event) => event.id),
    alreadyRegisteredEventIds: [...existingIds],
  }, { status: 201 })
}
