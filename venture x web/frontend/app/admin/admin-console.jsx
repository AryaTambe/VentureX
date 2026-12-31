'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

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
      className={`inline-flex rounded-sm border px-2 py-1 font-tech text-[10px] font-bold tracking-wider uppercase ${
        isConfirmed
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
          : 'border-zinc-500/35 bg-zinc-500/10 text-zinc-300'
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
      className="inline-flex items-center justify-center rounded-sm border border-[#ff1e2d]/50 px-3 py-2 font-tech text-[11px] font-bold tracking-wider text-white uppercase transition hover:bg-[#ff1e2d]/15"
    >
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <section className="rounded-sm border border-[#ff1e2d]/30 bg-[#09090e] p-6 sm:p-8">
        <p className="font-tech text-xs font-bold tracking-[0.2em] text-[#ff4d58] uppercase">
          Organizer access
        </p>
        <h1 className="mt-2 font-display text-2xl font-black text-white">Admin console</h1>
        <p className="mt-3 text-sm text-zinc-300">
          Signed in as <span className="font-semibold text-white">{adminEmail}</span>
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-white/10 bg-black/30 p-4">
            <p className="font-tech text-xs font-bold tracking-wider text-zinc-400 uppercase">
              Main registrations
            </p>
            <p className="mt-1 font-display text-2xl font-black text-white">{attendees.length}</p>
          </div>
          <div className="rounded-sm border border-white/10 bg-black/30 p-4">
            <p className="font-tech text-xs font-bold tracking-wider text-zinc-400 uppercase">
              Event registrations
            </p>
            <p className="mt-1 font-display text-2xl font-black text-white">
              {events.reduce((count, event) => count + event.registrations.length, 0)}
            </p>
          </div>
        </div>
      </section>

      {(error || notice) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`mt-5 rounded-sm border p-3 text-sm ${
            error
              ? 'border-red-500/35 bg-red-500/10 text-red-200'
              : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-200'
          }`}
        >
          {error || notice}
        </p>
      )}

      <details className="mt-6 rounded-sm border border-white/10 bg-[#09090e]">
        <summary className="cursor-pointer px-5 py-4 font-display text-lg font-bold text-white">
          Add an attendee
        </summary>
        <div className="border-t border-white/10 p-5">
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-zinc-400">
            This creates a regular attendee account and main registration, then sends an account
            setup invitation to their email. Supabase Auth email/SMTP must be configured.
          </p>
          <form onSubmit={addAttendee} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-zinc-300">
              Full name *
              <input
                required
                maxLength={120}
                value={attendee.fullName}
                onChange={(event) => setAttendee({ ...attendee, fullName: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              Email *
              <input
                required
                type="email"
                maxLength={254}
                value={attendee.email}
                onChange={(event) => setAttendee({ ...attendee, email: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              Username *
              <input
                required
                minLength={3}
                maxLength={24}
                pattern="[A-Za-z0-9_]{3,24}"
                title="Use 3–24 letters, numbers, or underscores."
                value={attendee.username}
                onChange={(event) => setAttendee({ ...attendee, username: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              Phone *
              <input
                required
                maxLength={32}
                type="tel"
                value={attendee.phone}
                onChange={(event) => setAttendee({ ...attendee, phone: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              College / institution *
              <input
                required
                maxLength={160}
                value={attendee.college}
                onChange={(event) => setAttendee({ ...attendee, college: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              Course *
              <input
                required
                maxLength={120}
                value={attendee.course}
                onChange={(event) => setAttendee({ ...attendee, course: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <label className="text-xs font-semibold text-zinc-300">
              Study year *
              <input
                required
                maxLength={40}
                value={attendee.studyYear}
                onChange={(event) => setAttendee({ ...attendee, studyYear: event.target.value })}
                className="mt-1.5 w-full rounded-sm border border-zinc-700 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff1e2d]"
              />
            </label>
            <div className="flex items-end sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                disabled={isAdding}
                className="rounded-sm border border-[#ff1e2d]/60 bg-[#8f0711] px-5 py-2.5 font-tech text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#c90818] disabled:cursor-wait disabled:opacity-60"
              >
                {isAdding ? 'Sending invitation…' : 'Add attendee & send invite'}
              </button>
            </div>
          </form>
        </div>
      </details>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-tech text-xs font-bold tracking-[0.18em] text-[#ff4d58] uppercase">
              Main registration
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white">All attendees</h2>
          </div>
          <DownloadLink href="/api/admin/export?type=attendees">Download main CSV</DownloadLink>
        </div>

        <div className="overflow-x-auto rounded-sm border border-white/10 bg-[#09090e]">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-zinc-400">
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
            <tbody className="divide-y divide-white/5">
              {attendees.map((registeredAttendee) => (
                <tr key={registeredAttendee.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{registeredAttendee.full_name}</p>
                    <p className="mt-1 text-xs text-zinc-400">{registeredAttendee.email}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    {registeredAttendee.username ? `@${registeredAttendee.username}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{registeredAttendee.phone || '—'}</td>
                  <td className="px-4 py-3 text-zinc-300">{registeredAttendee.college || '—'}</td>
                  <td className="px-4 py-3 text-zinc-300">{registeredAttendee.course || '—'}</td>
                  <td className="px-4 py-3 text-zinc-300">{registeredAttendee.study_year || '—'}</td>
                  <td className="px-4 py-3 text-zinc-400">{formatDate(registeredAttendee.registeredAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={registeredAttendee.status} /></td>
                  <td className="px-4 py-3">
                    {registeredAttendee.status === 'confirmed' && (
                      <button
                        type="button"
                        disabled={pendingRegistration === registeredAttendee.id}
                        onClick={() => cancelRegistration(registeredAttendee)}
                        className="rounded-sm border border-red-500/35 px-2.5 py-1.5 text-xs text-red-200 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        {pendingRegistration === registeredAttendee.id ? 'Cancelling…' : 'Cancel registration'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {attendees.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-zinc-500">No main registrations yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          Cancelling keeps the attendee account and registration history; it also cancels their event registrations.
        </p>
      </section>

      <section className="mt-10">
        <div className="mb-5">
          <p className="font-tech text-xs font-bold tracking-[0.18em] text-[#ff4d58] uppercase">
            Event enrollments
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-white">Registrations by event</h2>
        </div>
        <div className="space-y-4">
          {events.map((event) => (
            <section key={event.id} className="rounded-sm border border-white/10 bg-[#09090e]">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span>
                  <span className="block font-display text-sm font-bold text-white">{event.title}</span>
                  <span className="mt-1 block text-xs text-zinc-400">
                    {event.registrations.length} registration{event.registrations.length === 1 ? '' : 's'}
                  </span>
                </span>
                <DownloadLink href={`/api/admin/export?type=event&event_id=${encodeURIComponent(event.id)}`}>
                  Download CSV
                </DownloadLink>
              </div>
              <div className="overflow-x-auto border-t border-white/10">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="bg-white/5 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Attendee</th>
                      <th className="px-4 py-3">Contact / college</th>
                      <th className="px-4 py-3">Mode / team</th>
                      <th className="px-4 py-3">Event details</th>
                      <th className="px-4 py-3">Registered</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {event.registrations.map((registration) => (
                      <tr key={registration.id} className="align-top">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">{registration.attendee.full_name}</p>
                          <p className="mt-1 text-xs text-zinc-400">{registration.attendee.username ? `@${registration.attendee.username}` : ''}</p>
                        </td>
                        <td className="px-4 py-3 text-xs leading-relaxed text-zinc-300">
                          <p>{registration.attendee.email}</p>
                          <p>{registration.attendee.phone || '—'}</p>
                          <p>{registration.attendee.college || '—'}</p>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          <p className="capitalize">{registration.participationMode}</p>
                          <p className="mt-1 text-xs text-zinc-500">{registration.teamName || '—'}</p>
                        </td>
                        <td className="max-w-md px-4 py-3 text-xs text-zinc-300">
                          <dl className="space-y-1.5">
                            {Object.entries(registration.answers).map(([key, value]) => (
                              <div key={key}>
                                <dt className="inline text-zinc-500">{key}: </dt>
                                <dd className="inline break-words">{formatAnswer(value)}</dd>
                              </div>
                            ))}
                            {registration.eventId === 'venture-tournament' && registration.answers.startupDeckFile?.path && (
                              <a
                                href={`/api/admin/decks?id=${encodeURIComponent(registration.id)}`}
                                className="mt-2 inline-block text-[#ff858d] underline underline-offset-2 hover:text-white"
                              >
                                Download pitch deck
                              </a>
                            )}
                            {Object.keys(registration.answers).length === 0 && (
                              <span className="text-zinc-500">No extra details.</span>
                            )}
                          </dl>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-400">{formatDate(registration.registeredAt)}</td>
                        <td className="px-4 py-3"><StatusBadge status={registration.status} /></td>
                      </tr>
                    ))}
                    {event.registrations.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No registrations for this event yet.</td></tr>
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
