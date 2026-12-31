import { isCurrentAccountAdmin } from '../../../../src/lib/server/admin-authorization'
import { createSupabaseAdminClient } from '../../../../src/lib/server/supabase-admin'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(request) {
  if (!(await isCurrentAccountAdmin())) {
    return Response.json({ error: 'Admin access is required.' }, { status: 403 })
  }

  const enrollmentId = new URL(request.url).searchParams.get('id') || ''
  if (!UUID_PATTERN.test(enrollmentId)) {
    return Response.json({ error: 'A valid event registration is required.' }, { status: 400 })
  }

  const admin = createSupabaseAdminClient()
  const { data: enrollment, error: enrollmentError } = await admin
    .from('event_enrollments')
    .select('event_id, event_answers')
    .eq('id', enrollmentId)
    .maybeSingle()

  if (enrollmentError) {
    console.error('Startup deck lookup failed:', enrollmentError.message)
    return Response.json({ error: 'Could not retrieve the pitch deck.' }, { status: 503 })
  }

  const file = enrollment?.event_id === 'venture-tournament'
    ? enrollment.event_answers?.startupDeckFile
    : null
  if (!file?.path || !file?.name) {
    return Response.json({ error: 'No pitch deck is attached to this registration.' }, { status: 404 })
  }

  const { data, error } = await admin.storage
    .from('venturex-startup-decks')
    .createSignedUrl(file.path, 60, { download: file.name })

  if (error || !data?.signedUrl) {
    if (error) {
      console.error('Startup deck link creation failed:', error.message)
    }
    return Response.json({ error: 'Could not create a temporary pitch-deck download link.' }, { status: 503 })
  }

  return Response.redirect(data.signedUrl, 302)
}
