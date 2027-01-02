'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Download, Search, UserPlus } from 'lucide-react'

const initialAttendee = {
  fullName: '',
  email: '',
  username: '',
  phone: '',
  college: '',
  course: '',
  studyYear: '',
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatAnswer(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') {
    if (value.name) {
      return value.name
    }
    return JSON.stringify(value)
  }
  return String(value)
}

function StatusBadge({ status }) {
  const isConfirmed = status === 'confirmed'
  return (
    <span
      className={`inline-flex rounded-sm border px-2 py-1 font-tech text-[10px] font-bold tracking-[0.14em] uppercase ${
        isConfirmed
          ? 'border-status-ok/35 bg-status-ok/10 text-status-ok'
          : 'border-white/20 bg-white/5 text-text-secondary'
      }`}
    >
      {status}
    </span>
  )
}

function DownloadLink({ href, children }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-sm border border-brand-crimson/45 bg-bg-oxblood px-3.5 py-2 font-tech text-[11px] font-bold tracking-[0.14em] text-white uppercase transition hover:border-brand-crimson hover:bg-bg-oxblood"
    >
      <Download className="h-3.5 w-3.5 text-brand-soft" />
      {children}
    </a>
  )
}

export default function AdminConsole({ adminEmail, attendees, events }) {
  const router = useRouter()
  const [attendee, setAttendee] = useState(initialAttendee)
  const [isAdding, setIsAdding] = useState(false)
  const [pendingRegistration, setPendingRegistration] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [attendeeQuery, setAttendeeQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const confirmedCount = useMemo(
    () => attendees.filter((item) => item.status === 'confirmed').length,
    [attendees],
  )
  const totalEventRegistrations = useMemo(
    () => events.reduce((count, event) => count + event.registrations.length, 0),
    [events],
  )
  const filteredAttendees = useMemo(() => {
    const query = attendeeQuery.trim().toLowerCase()
    return attendees.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (!query) return true
      return [
        item.full_name,
        item.email,
        item.username,
        item.phone,
        item.college,
        item.course,
        item.study_year,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    })
  }, [attendees, attendeeQuery, statusFilter])

  const addAttendee = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsAdding(true)

    try {
      const response = await fetch('/api/admin/attendees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attendee),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Could not add the attendee.')
        return
      }

      setAttendee(initialAttendee)
      setNotice(result.message || 'The attendee invitation was sent.')
      router.refresh()
    } catch {
      setError('The request failed. Check your connection and try again.')
    } finally {
      setIsAdding(false)
    }
  }

  const cancelRegistration = async (registeredAttendee) => {
    const confirmed = window.confirm(
      `Cancel the main registration for ${registeredAttendee.full_name}? Their account and registration history will be kept, and their event registrations will also be cancelled.`,
    )
    if (!confirmed) return

    setPendingRegistration(registeredAttendee.id)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/admin/attendees', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: registeredAttendee.id }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Could not cancel this registration.')
        return
      }

      setNotice(`Registration cancelled for ${registeredAttendee.full_name}.`)
      router.refresh()
    } catch {
      setError('The request failed. Check your connection and try again.')
    } finally {
      setPendingRegistration('')
    }
  }

  const inputClasses =
    'mt-1.5 w-full rounded-sm border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white outline-none transition focus:border-brand-crimson focus:ring-1 focus:ring-brand-crimson/50'

  return (
    <div id="main-content" className="mx-auto max-w-7xl px-4 py-8 text-text-primary sm:px-6 sm:py-10 lg:px-8">
      {/* Header Summary */}
      <section className="cyber-chamfer bg-gradient-to-br from-brand-crimson/50 via-white/10 to-brand-crimson/20 p-[1px]">
        <div className="cyber-chamfer bg-gradient-to-br from-bg-oxblood via-bg-secondary to-bg-secondary p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-tech text-xs font-bold tracking-[0.22em] text-brand-soft uppercase">
                Organizer Access
              </p>
              <h1 className="mt-2 font-display text-2xl font-black text-white uppercase sm:text-3xl">
                Admin <span className="text-brand-signal">Console</span>
              </h1>
              <p className="mt-2 text-sm text-text-secondary">
                Signed in as <span className="font-semibold text-white">{adminEmail}</span>
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-sm border border-white/10 bg-black/45 p-4">
              <p className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase">
                Main Registrations
              </p>
              <p className="mt-1 font-display text-2xl font-black text-white">{attendees.length}</p>
            </div>
            <div className="rounded-sm border border-white/10 bg-black/45 p-4">
              <p className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase">
                Confirmed Passes
              </p>
              <p className="mt-1 font-display text-2xl font-black text-status-ok">
                {confirmedCount}
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-black/45 p-4">
              <p className="font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase">
                Event Registrations
              </p>
              <p className="mt-1 font-display text-2xl font-black text-white">
                {totalEventRegistrations}
              </p>
            </div>
          </div>
        </div>
      </section>

      {(error || notice) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`mt-5 rounded-sm border p-3.5 text-sm ${
            error
              ? 'border-brand-crimson/45 bg-brand-crimson/10 text-brand-soft'
              : 'border-status-ok/35 bg-status-ok/8 text-status-ok'
          }`}
        >
          {error || notice}
        </p>
      )}

      {/* Add Attendee Panel */}
      <details className="group mt-6 rounded-sm border border-white/12 bg-bg-secondary">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-base font-bold text-white marker:hidden [&::-webkit-details-marker]:hidden sm:text-lg">
          <span className="flex items-center gap-2.5">
            <UserPlus className="h-4 w-4 text-brand-soft" />
            Add an attendee
          </span>
          <ChevronDown className="h-4 w-4 text-text-muted transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="border-t border-white/10 p-5 sm:p-6">
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-text-secondary">
            This creates a regular attendee account and main registration, then sends an account
            setup invitation to their email. Supabase Auth email/SMTP must be configured.
          </p>
          <form onSubmit={addAttendee} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-text-secondary">
              Full name *
              <input
                required
                maxLength={120}
                value={attendee.fullName}
                onChange={(event) => setAttendee({ ...attendee, fullName: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Email *
              <input
                required
                type="email"
                maxLength={254}
                value={attendee.email}
                onChange={(event) => setAttendee({ ...attendee, email: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Username *
              <input
                required
                minLength={3}
                maxLength={24}
                pattern="[A-Za-z0-9_]{3,24}"
                title="Use 3–24 letters, numbers, or underscores."
                value={attendee.username}
                onChange={(event) => setAttendee({ ...attendee, username: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Phone *
              <input
                required
                maxLength={32}
                type="tel"
                value={attendee.phone}
                onChange={(event) => setAttendee({ ...attendee, phone: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              College / institution *
              <input
                required
                maxLength={160}
                value={attendee.college}
                onChange={(event) => setAttendee({ ...attendee, college: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Course *
              <input
                required
                maxLength={120}
                value={attendee.course}
                onChange={(event) => setAttendee({ ...attendee, course: event.target.value })}
                className={inputClasses}
              />
            </label>
            <label className="text-xs font-semibold text-text-secondary">
              Study year *
              <input
                required
                maxLength={40}
                value={attendee.studyYear}
                onChange={(event) => setAttendee({ ...attendee, studyYear: event.target.value })}
                className={inputClasses}
              />
            </label>
            <div className="flex items-end sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                disabled={isAdding}
                className="min-h-[42px] cursor-pointer rounded-sm border border-brand-crimson/65 bg-gradient-to-r from-brand-crimson to-brand-crimson px-5 py-2.5 font-tech text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:from-brand-crimson hover:to-brand-crimson disabled:cursor-wait disabled:opacity-60"
              >
                {isAdding ? 'Sending invitation…' : 'Add attendee & send invite'}
              </button>
            </div>
          </form>
        </div>
      </details>

      {/* Main Registrations Table */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-tech text-xs font-bold tracking-[0.2em] text-brand-soft uppercase">
              Main Registration
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white uppercase">
              All Attendees
            </h2>
          </div>
          <DownloadLink href="/api/admin/export?type=attendees">Download main CSV</DownloadLink>
        </div>

        {/* Search & Filter */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            />
            <label htmlFor="admin-attendee-search" className="sr-only">
              Search attendees
            </label>
            <input
              id="admin-attendee-search"
              type="search"
              value={attendeeQuery}
              onChange={(event) => setAttendeeQuery(event.target.value)}
              placeholder="Search name, email, username, college, course…"
              className="w-full rounded-sm border border-white/15 bg-bg-secondary py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-text-muted outline-none transition focus:border-brand-crimson"
            />
          </div>

          <div
            role="group"
            aria-label="Filter attendees by status"
            className="flex shrink-0 items-center gap-1.5"
          >
            {['all', 'confirmed', 'cancelled'].map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[40px] cursor-pointer rounded-sm border px-3 py-1.5 font-tech text-[11px] font-bold tracking-wider uppercase transition ${
                    active
                      ? 'border-brand-crimson bg-bg-oxblood text-white'
                      : 'border-white/12 bg-bg-secondary text-text-secondary hover:border-white/30'
                  }`}
                >
                  {status}
                </button>
              )
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-sm border border-white/12 bg-bg-secondary">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.04] font-tech text-[11px] tracking-[0.14em] text-text-secondary uppercase">
              <tr>
                <th className="px-4 py-3">Attendee</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Study year</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredAttendees.map((registeredAttendee) => (
                <tr key={registeredAttendee.id} className="align-top transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white">{registeredAttendee.full_name}</p>
                    <p className="mt-0.5 text-xs text-text-muted">{registeredAttendee.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary">
                    {registeredAttendee.username ? `@${registeredAttendee.username}` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary">{registeredAttendee.phone || '—'}</td>
                  <td className="px-4 py-3.5 text-text-secondary">{registeredAttendee.college || '—'}</td>
                  <td className="px-4 py-3.5 text-text-secondary">{registeredAttendee.course || '—'}</td>
                  <td className="px-4 py-3.5 text-text-secondary">{registeredAttendee.study_year || '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">{formatDate(registeredAttendee.registeredAt)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={registeredAttendee.status} /></td>
                  <td className="px-4 py-3.5">
                    {registeredAttendee.status === 'confirmed' && (
                      <button
                        type="button"
                        disabled={pendingRegistration === registeredAttendee.id}
                        onClick={() => cancelRegistration(registeredAttendee)}
                        className="cursor-pointer rounded-sm border border-brand-crimson/40 px-2.5 py-1.5 font-tech text-[11px] font-semibold tracking-wider text-brand-soft uppercase transition hover:bg-brand-crimson/12 disabled:opacity-50"
                      >
                        {pendingRegistration === registeredAttendee.id ? 'Cancelling…' : 'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredAttendees.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-sm text-text-muted">
                    {attendees.length === 0
                      ? 'No main registrations yet.'
                      : 'No attendees match your search or status filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
          Cancelling keeps the attendee account and registration history; it also cancels their
          event registrations.
        </p>
      </section>

      {/* Event Enrollments */}
      <section className="mt-12">
        <div className="mb-5">
          <p className="font-tech text-xs font-bold tracking-[0.2em] text-brand-soft uppercase">
            Event Enrollments
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-white uppercase">
            Registrations By Event
          </h2>
        </div>
        <div className="space-y-5">
          {events.map((event) => (
            <section key={event.id} className="overflow-hidden rounded-sm border border-white/12 bg-bg-secondary">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span>
                  <span className="block font-display text-sm font-bold text-white uppercase sm:text-base">
                    {event.title}
                  </span>
                  <span className="mt-1 block text-xs text-text-muted">
                    {event.registrations.length} registration{event.registrations.length === 1 ? '' : 's'}
                  </span>
                </span>
                <DownloadLink href={`/api/admin/export?type=event&event_id=${encodeURIComponent(event.id)}`}>
                  Download CSV
                </DownloadLink>
              </div>
              <div className="overflow-x-auto border-t border-white/10">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.04] font-tech text-[11px] tracking-[0.14em] text-text-secondary uppercase">
                    <tr>
                      <th className="px-4 py-3">Attendee</th>
                      <th className="px-4 py-3">Contact / college</th>
                      <th className="px-4 py-3">Mode / team</th>
                      <th className="px-4 py-3">Event details</th>
                      <th className="px-4 py-3">Registered</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {event.registrations.map((registration) => (
                      <tr key={registration.id} className="align-top transition-colors hover:bg-white/[0.02]">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-white">{registration.attendee.full_name}</p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {registration.attendee.username ? `@${registration.attendee.username}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs leading-relaxed text-text-secondary">
                          <p>{registration.attendee.email}</p>
                          <p>{registration.attendee.phone || '—'}</p>
                          <p>{registration.attendee.college || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 text-text-secondary">
                          <p className="capitalize">{registration.participationMode}</p>
                          <p className="mt-0.5 text-xs text-text-muted">{registration.teamName || '—'}</p>
                        </td>
                        <td className="max-w-md px-4 py-3.5 text-xs text-text-secondary">
                          <dl className="space-y-1.5">
                            {Object.entries(registration.answers).map(([key, value]) => (
                              <div key={key}>
                                <dt className="inline text-text-muted">{key}: </dt>
                                <dd className="inline break-words text-text-primary">{formatAnswer(value)}</dd>
                              </div>
                            ))}
                            {registration.eventId === 'venture-tournament' && registration.answers.startupDeckFile?.path && (
                              <a
                                href={`/api/admin/decks?id=${encodeURIComponent(registration.id)}`}
                                className="mt-2 inline-block font-tech text-[11px] font-bold tracking-wider text-brand-soft uppercase underline underline-offset-4 hover:text-white"
                              >
                                Download pitch deck
                              </a>
                            )}
                            {Object.keys(registration.answers).length === 0 && (
                              <span className="text-text-muted">No extra details.</span>
                            )}
                          </dl>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-text-secondary">{formatDate(registration.registeredAt)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={registration.status} /></td>
                      </tr>
                    ))}
                    {event.registrations.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-sm text-text-muted">
                          No registrations for this event yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
