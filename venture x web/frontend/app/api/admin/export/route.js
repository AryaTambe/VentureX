import { EVENTS } from '../../../../src/data/events'
import { isCurrentAccountAdmin } from '../../../../src/lib/server/admin-authorization'
import { getAdminRegistrationData } from '../../../../src/lib/server/admin-registration-data'

function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[\t\r\n ]*[=+\-@]/.test(text)) {
    text = `'${text}`
  }
  return `"${text.replaceAll('"', '""')}"`
}

function csvResponse(filename, columns, rows) {
  const lines = [columns, ...rows].map((row) => row.map(csvCell).join(','))
  return new Response(`\uFEFF${lines.join('\r\n')}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}

function printableAnswer(value) {
  if (value && typeof value === 'object') {
    return value.name || JSON.stringify(value)
  }
  return value ?? ''
}

export async function GET(request) {
  if (!(await isCurrentAccountAdmin())) {
    return Response.json({ error: 'Admin access is required.' }, { status: 403 })
  }

  const url = new URL(request.url)
  const type = url.searchParams.get('type')

  if (type === 'attendees') {
    const { attendees } = await getAdminRegistrationData()
    const columns = [
      'full_name',
      'email',
      'username',
      'phone',
      'college',
      'course',
      'study_year',
      'registration_id',
      'admit_card_token',
      'status',
      'registered_at',
    ]
    const rows = attendees.map((attendee) => [
      attendee.full_name,
      attendee.email,
      attendee.username,
      attendee.phone,
      attendee.college,
      attendee.course,
      attendee.study_year,
      attendee.id,
      attendee.admitCardToken,
      attendee.status,
      attendee.registeredAt,
    ])
    return csvResponse('venturex-main-registrations.csv', columns, rows)
  }

  if (type === 'event') {
    const eventId = url.searchParams.get('event_id')
    const event = EVENTS.find((item) => item.id === eventId)
    if (!event) {
      return Response.json({ error: 'Choose a valid event.' }, { status: 400 })
    }

    const { eventRegistrations } = await getAdminRegistrationData()
    const rows = eventRegistrations.filter((registration) => registration.eventId === event.id)
    const answerColumns = [...new Set(rows.flatMap((registration) => Object.keys(registration.answers)))]
    const columns = [
      'full_name',
      'email',
      'username',
      'phone',
      'college',
      'course',
      'study_year',
      'participation_mode',
      'team_name',
      'status',
      'registered_at',
      ...answerColumns,
    ]
    const csvRows = rows.map((registration) => [
      registration.attendee.full_name,
      registration.attendee.email,
      registration.attendee.username,
      registration.attendee.phone,
      registration.attendee.college,
      registration.attendee.course,
      registration.attendee.study_year,
      registration.participationMode,
      registration.teamName,
      registration.status,
      registration.registeredAt,
      ...answerColumns.map((key) => printableAnswer(registration.answers[key])),
    ])
    return csvResponse(`venturex-${event.id}-registrations.csv`, columns, csvRows)
  }

  return Response.json({ error: 'Choose an export type.' }, { status: 400 })
}
