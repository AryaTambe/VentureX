import 'server-only'

import { EVENTS } from '../../data/events'
import { createSupabaseAdminClient } from './supabase-admin'

export async function getAdminRegistrationData() {
  const admin = createSupabaseAdminClient()
  const attendeeRows = []
  let attendeeOffset = 0
  while (true) {
    const { data, error } = await admin
      .from('attendee_registrations')
      .select(
        'id, user_id, admit_card_token, status, created_at, profiles!inner(full_name, username, phone, college, course, study_year, role)',
      )
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(attendeeOffset, attendeeOffset + 999)

    if (error) {
      throw new Error(`Could not load attendee registrations: ${error.message}`)
    }

    attendeeRows.push(...(data || []))
    if (!data || data.length < 1000) {
      break
    }
    attendeeOffset += 1000
  }

  const regularAttendeeRows = attendeeRows.filter((row) => row.profiles?.role === 'user')
  const usersById = new Map()
  let page = 1

  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) {
      throw new Error(`Could not load attendee email addresses: ${error.message}`)
    }

    for (const user of data.users) {
      usersById.set(user.id, user)
    }

    if (data.users.length < 1000) {
      break
    }
    page += 1
  }

  const attendees = regularAttendeeRows.map((row) => {
    const user = usersById.get(row.user_id)
    if (!user?.email) {
      throw new Error('An attendee registration has no matching account email.')
    }

    return {
      id: row.id,
      userId: row.user_id,
      admitCardToken: row.admit_card_token,
      status: row.status,
      registeredAt: row.created_at,
      email: user.email,
      ...row.profiles,
    }
  })
  const attendeeByRegistrationId = new Map(attendees.map((attendee) => [attendee.id, attendee]))

  let eventRegistrations = []
  if (attendees.length > 0) {
    const eventRows = []
    let eventOffset = 0
    while (true) {
      const { data, error } = await admin
        .from('event_enrollments')
        .select(
          'id, attendee_registration_id, event_id, participation_mode, team_name, event_answers, status, created_at',
        )
        .in(
          'attendee_registration_id',
          attendees.map((attendee) => attendee.id),
        )
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(eventOffset, eventOffset + 999)

      if (error) {
        throw new Error(`Could not load event registrations: ${error.message}`)
      }

      eventRows.push(...(data || []))
      if (!data || data.length < 1000) {
        break
      }
      eventOffset += 1000
    }

    const eventsById = new Map(EVENTS.map((event) => [event.id, event]))
    eventRegistrations = eventRows
      .filter((row) => attendeeByRegistrationId.has(row.attendee_registration_id))
      .map((row) => ({
        id: row.id,
        eventId: row.event_id,
        event: eventsById.get(row.event_id) || null,
        participationMode: row.participation_mode,
        teamName: row.team_name,
        answers: row.event_answers || {},
        status: row.status,
        registeredAt: row.created_at,
        attendee: attendeeByRegistrationId.get(row.attendee_registration_id),
      }))
      .filter((row) => row.event)
  }

  return { attendees, eventRegistrations }
}
