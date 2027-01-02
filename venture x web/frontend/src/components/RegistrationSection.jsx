'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  Check,
  Loader2,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Upload,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { CONTACT_INFO, EVENTS } from '@/data/events'
import {
  EDITORIAL_EASE,
  FADE_UP_VARIANTS,
  HAIRLINE_REVEAL_VARIANTS,
  VIEWPORT_ONCE,
} from '@/lib/motion'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'
import MaskedHeading from './MaskedHeading'

const MAX_DECK_BYTES = 10 * 1024 * 1024
const DEFAULT_LATENT_SCORE = 8

function isSoloOnlyEvent(event) {
  const format = (event?.format || '').toLowerCase()
  return format.includes('solo') && !format.includes('team')
}

function buildAnswersForEvent(ev, extraValues) {
  const eventAnswers = {}
  for (const field of ev.extraFields || []) {
    if (field.type === 'file') continue
    const raw =
      field.type === 'latent-slider'
        ? extraValues[field.name] ?? DEFAULT_LATENT_SCORE
        : extraValues[field.name]
    if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
      eventAnswers[field.name] = String(raw)
    }
  }
  return eventAnswers
}

export default function RegistrationSection({
  authUser,
  authLoaded,
  selectedIds,
  onToggleEvent,
  onSelectAllEvents,
  onClearEvents,
}) {
  const [form, setForm] = useState({
    participationMode: 'Solo',
    teamName: '',
    teamMembers: '',
  })

  const [extraValues, setExtraValues] = useState({})
  const [deckFileName, setDeckFileName] = useState('')
  const [deckFile, setDeckFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submittedEvents, setSubmittedEvents] = useState(null)

  const selectedEvents = useMemo(
    () => EVENTS.filter((ev) => selectedIds.includes(ev.id)),
    [selectedIds],
  )
  const teamEligibleEvents = useMemo(
    () => selectedEvents.filter((ev) => !isSoloOnlyEvent(ev)),
    [selectedEvents],
  )
  const soloOnlyEvents = useMemo(
    () => selectedEvents.filter((ev) => isSoloOnlyEvent(ev)),
    [selectedEvents],
  )
  const allowsTeamMode = teamEligibleEvents.length > 0
  const hasMixedSelection = allowsTeamMode && soloOnlyEvents.length > 0
  const effectiveTeamMode = allowsTeamMode && form.participationMode === 'Team'
  const accountProfile = authUser?.user_metadata || {}

  // Keep form state strictly aligned with currently selected events:
  // - prune stale extraValues for deselected events so they are never resubmitted
  // - clear pitch deck if venture-tournament is deselected
  // - revert participation mode to Solo if no team-eligible event is selected
  useEffect(() => {
    const activeFieldNames = new Set()
    for (const ev of selectedEvents) {
      for (const field of ev.extraFields || []) {
        if (field.type !== 'file') activeFieldNames.add(field.name)
      }
    }

    setExtraValues((prev) => {
      let changed = false
      const next = {}
      for (const [key, value] of Object.entries(prev)) {
        if (activeFieldNames.has(key)) {
          next[key] = value
        } else {
          changed = true
        }
      }
      return changed ? next : prev
    })

    if (!selectedIds.includes('venture-tournament')) {
      setDeckFile(null)
      setDeckFileName('')
    }

    if (!allowsTeamMode) {
      setForm((prev) =>
        prev.participationMode === 'Solo' && !prev.teamName && !prev.teamMembers
          ? prev
          : { participationMode: 'Solo', teamName: '', teamMembers: '' },
      )
    }
  }, [selectedEvents, selectedIds, allowsTeamMode])

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleExtraChange = (name, value) => {
    setExtraValues((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleDeckSelect = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > MAX_DECK_BYTES) {
      setError('Pitch deck must be smaller than 10 MB.')
      event.target.value = ''
      return
    }
    setDeckFile(file)
    setDeckFileName(file.name)
    if (error) setError('')
  }

  const clearDeckFile = () => {
    setDeckFile(null)
    setDeckFileName('')
  }

  const submitBatch = async ({ events, participationMode, teamName, teamMembers, includeDeck }) => {
    const answers = {}
    for (const ev of events) {
      answers[ev.id] = buildAnswersForEvent(ev, extraValues)
    }

    const registrationData = new FormData()
    registrationData.append(
      'registration',
      JSON.stringify({
        eventIds: events.map((ev) => ev.id),
        participationMode,
        teamName: participationMode === 'team' ? teamName : '',
        teamMembers: participationMode === 'team' ? teamMembers : '',
        answers,
      }),
    )

    if (includeDeck && deckFile) {
      registrationData.append('deckFile', deckFile, deckFile.name)
    }

    const response = await fetch('/api/registrations/events', {
      method: 'POST',
      body: registrationData,
    })
    const result = await response.json()
    return { ok: response.ok, status: response.status, result }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!authUser) {
      setError('Create an account and sign in before registering for an event.')
      return
    }

    if (selectedEvents.length === 0) {
      setError('Please select at least 1 Venture X event above to register.')
      return
    }

    if (effectiveTeamMode && !form.teamName.trim()) {
      setError('Enter a team name before continuing.')
      return
    }

    // Validate required event-specific fields for currently selected events only
    for (const ev of selectedEvents) {
      for (const field of ev.extraFields || []) {
        if (!field.required || field.type === 'file') continue
        const val =
          field.type === 'latent-slider'
            ? extraValues[field.name] ?? DEFAULT_LATENT_SCORE
            : extraValues[field.name]
        if (val === undefined || val === null || String(val).trim() === '') {
          setError(`Please fill in "${field.label}" for ${ev.title}.`)
          return
        }
      }
    }

    setIsSubmitting(true)
    setError('')
    setNotice('')

    try {
      // If both team-mode tournament and solo-only events are selected, submit them
      // separately so each event stores its accurate participation mode in Supabase.
      const batches =
        effectiveTeamMode && soloOnlyEvents.length > 0
          ? [
              {
                events: teamEligibleEvents,
                participationMode: 'team',
                teamName: form.teamName,
                teamMembers: form.teamMembers,
                includeDeck: teamEligibleEvents.some((ev) => ev.id === 'venture-tournament'),
              },
              {
                events: soloOnlyEvents,
                participationMode: 'solo',
                teamName: '',
                teamMembers: '',
                includeDeck: false,
              },
            ]
          : [
              {
                events: selectedEvents,
                participationMode: effectiveTeamMode ? 'team' : 'solo',
                teamName: effectiveTeamMode ? form.teamName : '',
                teamMembers: effectiveTeamMode ? form.teamMembers : '',
                includeDeck: selectedEvents.some((ev) => ev.id === 'venture-tournament'),
              },
            ]

      const newIds = new Set()
      const alreadyIds = new Set()
      const batchErrors = []

      for (const batch of batches) {
        const titles = batch.events.map((ev) => ev.title).join(', ')
        let outcome
        try {
          outcome = await submitBatch(batch)
        } catch {
          // No reply does not mean nothing was saved, so never claim either way
          batchErrors.push(
            `We could not confirm ${titles} because the connection dropped. Check your internet and submit it again. You will not be registered twice.`,
          )
          continue
        }

        const { ok, status, result } = outcome
        if (!ok && status === 409 && batches.length > 1) {
          // Saved by an earlier attempt, so this is not a failure
          for (const ev of batch.events) alreadyIds.add(ev.id)
          continue
        }
        if (!ok) {
          batchErrors.push(
            result.error ||
              `Could not register for ${titles}.`,
          )
          continue
        }
        for (const id of result.newEventIds || []) newIds.add(id)
        for (const id of result.alreadyRegisteredEventIds || []) alreadyIds.add(id)
      }

      if (newIds.size === 0) {
        setError(
          batchErrors.length > 0
            ? batchErrors.join(' ')
            : 'You are already registered for every selected event.',
        )
        return
      }

      const enrolledEvents = selectedEvents.filter((event) => newIds.has(event.id))
      setSubmittedEvents(enrolledEvents)

      const notices = []
      if (alreadyIds.size > 0) {
        notices.push(
          'Your new event registrations were saved. Events you already registered for were left unchanged.',
        )
      }
      if (batchErrors.length > 0) {
        notices.push(
          `Not everything went through. ${batchErrors.join(' ')} Use “Register for another event” to try again.`,
        )
      }
      if (notices.length > 0) {
        setNotice(notices.join(' '))
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not save the event registrations. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForAnother = () => {
    setSubmittedEvents(null)
    setNotice('')
    setExtraValues({})
    setForm({ participationMode: 'Solo', teamName: '', teamMembers: '' })
    clearDeckFile()
    onClearEvents()
  }

  const inputClasses =
    'min-h-[46px] w-full rounded-[2px] border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/40'

  const sectionHeader = (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <MaskedHeading
        indexLabel="06 / Official Desk"
        dotColor="bg-accent-primary"
        lines={[
          <>
            Register for <span className="text-brand-crimson">Events</span>
          </>,
        ]}
      />
      <motion.p
        variants={FADE_UP_VARIANTS}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        custom={0.1}
        className="type-body text-text-secondary lg:max-w-md lg:text-right"
      >
        Select one or both events and submit the form. Your main entry pass is issued separately
        with your account under My Pass.
      </motion.p>
    </div>
  )

  if (!authLoaded || !authUser) {
    return (
      <section
        id="register"
        className="relative z-10 scroll-mt-20 flow flow-register py-20 sm:py-28 lg:py-32"
      >
        <div className="editorial-container">
          {sectionHeader}

          <motion.div
            variants={HAIRLINE_REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="editorial-rule mt-12 origin-left sm:mt-14"
          />

          <motion.div
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            custom={0.08}
            className="mx-auto mt-10 max-w-2xl border border-border-subtle bg-bg-elevated p-7 text-center sm:mt-12 sm:p-12"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[2px] border border-border-strong bg-bg-elevated text-accent-primary">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-text-primary uppercase sm:text-2xl">
              {!authLoaded ? 'Checking account access' : 'Sign in to register'}
            </h3>
            <p className="type-body mx-auto mt-3 text-text-secondary">
              {!authLoaded
                ? 'Please wait while we verify your account status.'
                : 'Create an attendee account or sign in before enrolling in events. Your entry pass stays available separately under My Pass.'}
            </p>
            {authLoaded && (
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/sign-in?mode=signup"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-brand-crimson bg-brand-crimson px-7 py-3 font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase transition-colors hover:border-brand-signal hover:bg-brand-signal"
                >
                  Create Account
                </Link>
                <Link
                  href="/sign-in?mode=login"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-border-strong bg-transparent px-7 py-3 font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase transition-colors hover:border-text-primary hover:bg-white/[0.04]"
                >
                  Sign In
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="register"
      className="relative z-10 scroll-mt-20 flow flow-register py-20 sm:py-28 lg:py-32"
    >
      <div className="editorial-container">
        {sectionHeader}

        <motion.div
          variants={HAIRLINE_REVEAL_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="editorial-rule mt-12 origin-left sm:mt-14"
        />

        {/* Registration Desk Panel */}
        <motion.div
          variants={FADE_UP_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          custom={0.06}
          className="mx-auto mt-10 max-w-5xl border border-border-subtle bg-bg-elevated p-5 sm:mt-12 sm:p-8 lg:p-12"
        >
          <AnimatePresence mode="wait">
            {submittedEvents ? (
              <motion.div
                key="event-registration-success"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="space-y-7 py-4"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[2px] border border-status-ok/40 bg-status-ok/10 text-status-ok">
                    <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="type-index mt-5 text-status-ok">Enrollment Saved</p>
                  <h3 className="mt-2 font-display text-2xl font-black tracking-tight text-text-primary uppercase sm:text-3xl">
                    Registration Confirmed
                  </h3>
                  <p className="type-body mt-2 text-text-secondary">
                    Your event enrollment is saved and visible to the event organizers.
                  </p>
                </div>

                <div className="mx-auto max-w-xl divide-y divide-border-subtle border-y border-border-subtle">
                  {submittedEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-baseline justify-between gap-4 py-4"
                    >
                      <span className="font-display text-sm font-bold text-text-primary uppercase sm:text-base">
                        {event.title}
                      </span>
                      <span className="font-tech text-xs font-bold tracking-[0.16em] text-accent-primary">
                        #{event.number}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mx-auto max-w-xl border border-status-ok/30 bg-status-ok/5 px-4 py-3 text-center text-xs leading-relaxed text-status-ok">
                  Your main entry pass is separate. Download it anytime from My Pass.
                </p>

                {notice && (
                  <p
                    role="status"
                    className="mx-auto max-w-xl border border-amber-400/35 bg-amber-400/5 px-4 py-3 text-center text-xs leading-relaxed text-amber-200"
                  >
                    {notice}
                  </p>
                )}

                <div className="flex flex-col items-stretch justify-center gap-3 pt-2 sm:flex-row sm:items-center">
                  <Link
                    href="/my-passes"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[2px] border border-brand-crimson bg-brand-crimson px-6 py-2.5 font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase transition-colors hover:border-brand-signal hover:bg-brand-signal"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    View My Pass
                  </Link>
                  <CyberButton
                    size="md"
                    variant="ghost"
                    icon={RotateCcw}
                    onClick={resetForAnother}
                  >
                    Register for another event
                  </CyberButton>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="registration-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-10"
              >
                {/* STEP 01: Select Events */}
                <div>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-4">
                    <div>
                      <span className="type-index text-accent-primary">
                        01 / Choose Your Arenas
                      </span>
                      <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-text-primary uppercase sm:text-xl">
                        Select Events ({selectedEvents.length} / {EVENTS.length})
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={onSelectAllEvents}
                        className="min-h-[38px] cursor-pointer rounded-[2px] border border-border-strong bg-transparent px-3.5 py-1.5 font-tech text-[11px] font-bold tracking-[0.16em] text-text-primary uppercase transition-colors hover:border-accent-primary hover:text-accent-primary"
                      >
                        Select All
                      </button>
                      {selectedEvents.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearEvents}
                          className="min-h-[38px] cursor-pointer px-2 py-1.5 font-tech text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase underline decoration-border-strong underline-offset-4 transition-colors hover:text-text-primary"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {EVENTS.map((ev) => {
                      const checked = selectedIds.includes(ev.id)
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          aria-pressed={checked}
                          onClick={() => onToggleEvent(ev.id)}
                          className={`group flex min-h-[84px] cursor-pointer items-center gap-3.5 rounded-[2px] border p-4 text-left transition-colors duration-200 sm:gap-4 ${
                            checked
                              ? 'border-accent-primary bg-bg-secondary'
                              : 'border-border-subtle bg-bg-primary hover:border-border-strong'
                          }`}
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border-subtle bg-bg-primary p-1.5">
                            <EventArtwork type={ev.iconType} className="h-9 w-9" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span
                                className={`font-tech text-[11px] font-bold tracking-[0.14em] ${
                                  checked ? 'text-accent-primary' : 'text-brand-soft'
                                }`}
                              >
                                #{ev.number}
                              </span>
                              <span className="font-display text-xs font-bold leading-snug tracking-wide text-text-primary uppercase sm:text-sm">
                                {ev.title}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-snug text-text-muted">{ev.format}</p>
                          </div>

                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
                              checked
                                ? 'border-accent-primary bg-accent-primary text-bg-primary'
                                : 'border-border-strong bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* STEP 02: Attendee Profile & Participation */}
                <div className="border-t border-border-subtle pt-8">
                  <span className="type-index text-accent-primary">02 / Participation</span>
                  <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-text-primary uppercase sm:text-xl">
                    Attendee &amp; Mode
                  </h3>

                  <div className="mt-5 border border-border-subtle bg-bg-secondary p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-tech text-xs font-bold tracking-[0.18em] text-text-primary uppercase">
                        {accountProfile.full_name || authUser.email}
                      </p>
                      <span className="type-index text-text-muted">Profile Attached</span>
                    </div>
                    <p className="mt-1 break-all text-sm text-text-secondary">{authUser.email}</p>
                    <p className="mt-2 text-xs leading-relaxed text-text-muted">
                      {accountProfile.phone || 'Phone not set'} ·{' '}
                      {accountProfile.college || 'College not set'}
                      {accountProfile.course ? ` · ${accountProfile.course}` : ''}
                      {accountProfile.study_year ? ` · ${accountProfile.study_year}` : ''}
                    </p>
                  </div>

                  {selectedEvents.length > 0 ? (
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <span
                          id="participation-mode-label"
                          className="type-index mb-2 block text-text-secondary"
                        >
                          {hasMixedSelection
                            ? `${teamEligibleEvents.map((ev) => ev.title).join(', ')} Mode`
                            : 'Participation Mode'}
                        </span>

                        {allowsTeamMode ? (
                          <div
                            role="group"
                            aria-labelledby="participation-mode-label"
                            className="grid grid-cols-2 gap-2"
                          >
                            {['Solo', 'Team'].map((mode) => {
                              const active = form.participationMode === mode
                              return (
                                <button
                                  key={mode}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleFieldChange('participationMode', mode)}
                                  className={`min-h-[46px] cursor-pointer rounded-[2px] border py-2 font-tech text-xs font-bold tracking-[0.16em] uppercase transition-colors ${
                                    active
                                      ? 'border-accent-primary bg-accent-primary text-bg-primary'
                                      : 'border-border-subtle bg-bg-secondary text-text-secondary hover:border-border-strong hover:text-text-primary'
                                  }`}
                                >
                                  {mode}
                                </button>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="flex min-h-[46px] items-center rounded-[2px] border border-accent-primary/40 bg-bg-secondary px-4 py-2 font-tech text-xs font-bold tracking-[0.16em] text-accent-primary uppercase">
                            Solo Only
                          </div>
                        )}
                      </div>

                      {effectiveTeamMode && (
                        <>
                          <div>
                            <label
                              htmlFor="reg-team-name"
                              className="type-index mb-2 block text-text-secondary"
                            >
                              Team Name *
                            </label>
                            <input
                              id="reg-team-name"
                              type="text"
                              required
                              maxLength={120}
                              placeholder="e.g., Crimson Phantoms"
                              value={form.teamName}
                              onChange={(e) => handleFieldChange('teamName', e.target.value)}
                              className={inputClasses}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label
                              htmlFor="reg-team-members"
                              className="type-index mb-2 block text-text-secondary"
                            >
                              Team Members (Names)
                            </label>
                            <input
                              id="reg-team-members"
                              type="text"
                              maxLength={1000}
                              placeholder="Member 2, Member 3..."
                              value={form.teamMembers}
                              onChange={(e) => handleFieldChange('teamMembers', e.target.value)}
                              className={inputClasses}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="mt-5 text-xs text-text-muted">
                      Select an event above to configure participation mode and submission fields.
                    </p>
                  )}

                  {!allowsTeamMode && soloOnlyEvents.length > 0 && (
                    <p className="mt-3 text-xs text-text-muted">
                      {soloOnlyEvents.map((ev) => ev.title).join(', ')} is a solo performance, so
                      participation is locked to Solo.
                    </p>
                  )}

                  {hasMixedSelection && effectiveTeamMode && (
                    <p className="mt-4 border-l-2 border-l-accent-primary bg-bg-secondary px-4 py-3 text-xs leading-relaxed text-text-secondary">
                      <strong className="text-text-primary">
                        {soloOnlyEvents.map((ev) => ev.title).join(', ')}
                      </strong>{' '}
                      is submitted separately as a <strong>Solo performance</strong>; your team name
                      and members apply only to{' '}
                      {teamEligibleEvents.map((ev) => ev.title).join(', ')}.
                    </p>
                  )}
                </div>

                {/* STEP 03: Event-Specific Fields */}
                <AnimatePresence>
                  {selectedEvents.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="border-t border-border-subtle pt-8"
                    >
                      <span className="type-index text-accent-primary">
                        03 / Arena Specifications
                      </span>
                      <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-text-primary uppercase sm:text-xl">
                        Event-Specific Submissions
                      </h3>

                      <div className="mt-6 space-y-6">
                        {selectedEvents.map((ev) => {
                          const soloLocked = isSoloOnlyEvent(ev)
                          return (
                            <div
                              key={ev.id}
                              className="border border-border-subtle bg-bg-secondary p-5 sm:p-6"
                            >
                              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                                <div className="flex items-center gap-2.5">
                                  <span className="font-tech text-xs font-bold tracking-[0.14em] text-accent-primary">
                                    #{ev.number}
                                  </span>
                                  <span className="font-display text-sm font-bold tracking-wide text-text-primary uppercase sm:text-base">
                                    {ev.title}
                                  </span>
                                </div>
                                <span
                                  className={`type-index ${
                                    soloLocked ? 'text-accent-primary' : 'text-text-muted'
                                  }`}
                                >
                                  {soloLocked ? 'Solo participation' : ev.format}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {ev.extraFields.map((field, fieldIndex) => {
                                  const isWide =
                                    field.type === 'textarea' ||
                                    field.type === 'latent-slider' ||
                                    field.type === 'file'
                                  const fieldId = `reg-field-${ev.id}-${field.name}`

                                  return (
                                    <div key={field.name} className="contents">
                                      {field.level &&
                                        ev.extraFields[fieldIndex - 1]?.level !== field.level && (
                                          <h4 className="border-b border-border-subtle pb-2 pt-2 font-tech text-[11px] font-bold tracking-[0.18em] text-brand-soft uppercase sm:col-span-2">
                                            {field.level}
                                          </h4>
                                        )}
                                      <div className={isWide ? 'sm:col-span-2' : ''}>
                                        <label
                                          htmlFor={fieldId}
                                          className="type-index mb-2 block text-text-secondary"
                                        >
                                          {field.label} {field.required ? '*' : ''}
                                        </label>

                                        {field.type === 'select' ? (
                                          <select
                                            id={fieldId}
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className={inputClasses}
                                          >
                                            <option value="">Select an option...</option>
                                            {field.options.map((opt) => (
                                              <option key={opt} value={opt}>
                                                {opt}
                                              </option>
                                            ))}
                                          </select>
                                        ) : field.type === 'textarea' ? (
                                          <textarea
                                            id={fieldId}
                                            rows={3}
                                            placeholder={field.placeholder}
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className={inputClasses}
                                          />
                                        ) : field.type === 'latent-slider' ? (
                                          <div className="border border-border-subtle bg-bg-secondary p-4 sm:p-5">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <span className="text-xs text-text-secondary">
                                                If your self-rating matches the judges’ score out
                                                of 10, you win!
                                              </span>
                                              <span className="font-display text-2xl font-black text-accent-primary">
                                                {extraValues[field.name] ?? DEFAULT_LATENT_SCORE}
                                                <span className="ml-0.5 text-sm font-semibold text-text-muted">
                                                  /10
                                                </span>
                                              </span>
                                            </div>
                                            <input
                                              id={fieldId}
                                              type="range"
                                              min={1}
                                              max={10}
                                              value={
                                                extraValues[field.name] ?? DEFAULT_LATENT_SCORE
                                              }
                                              onChange={(e) =>
                                                handleExtraChange(
                                                  field.name,
                                                  Number(e.target.value),
                                                )
                                              }
                                              className="mt-4 h-1.5 w-full cursor-pointer appearance-none bg-white/15 accent-[var(--color-accent-primary)]"
                                            />
                                          </div>
                                        ) : field.type === 'file' ? (
                                          <div className="space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <label
                                                htmlFor={fieldId}
                                                className="flex min-h-[50px] flex-1 cursor-pointer items-center justify-between gap-3 rounded-[2px] border border-dashed border-border-strong bg-bg-secondary px-4 py-3 text-sm text-text-secondary transition-colors hover:border-accent-primary hover:text-text-primary"
                                              >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                  <Upload
                                                    className="h-4 w-4 shrink-0 text-accent-primary"
                                                    aria-hidden="true"
                                                  />
                                                  <span className="truncate">
                                                    {deckFileName ||
                                                      'Choose PPT / PPTX / PDF Pitch Deck'}
                                                  </span>
                                                </span>
                                                <span className="shrink-0 font-tech text-[11px] font-bold tracking-[0.16em] text-text-primary uppercase underline decoration-accent-primary underline-offset-4">
                                                  Browse
                                                </span>
                                                <input
                                                  id={fieldId}
                                                  type="file"
                                                  accept={field.accept}
                                                  className="sr-only"
                                                  onChange={handleDeckSelect}
                                                />
                                              </label>
                                              {deckFile && (
                                                <button
                                                  type="button"
                                                  onClick={clearDeckFile}
                                                  aria-label="Remove selected pitch deck"
                                                  className="flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-border-subtle bg-bg-secondary text-text-secondary transition-colors hover:border-brand-crimson hover:text-text-primary"
                                                >
                                                  <X className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                              )}
                                            </div>
                                            <p className="text-xs text-text-muted">
                                              Accepted: PDF, PPT, or PPTX up to 10 MB. Stored
                                              privately for organizer review.
                                            </p>
                                          </div>
                                        ) : (
                                          <input
                                            id={fieldId}
                                            type={field.type}
                                            placeholder={field.placeholder}
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className={inputClasses}
                                          />
                                        )}
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error Alert */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border-l-2 border-l-brand-crimson bg-bg-oxblood px-4 py-3.5 text-sm text-brand-soft"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-signal"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit Footer */}
                <div className="flex flex-col items-stretch justify-between gap-4 border-t border-border-subtle pt-7 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-text-muted">
                    Saved to the organizer database · Need help? Call{' '}
                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="font-semibold text-text-primary underline decoration-border-strong underline-offset-4 hover:decoration-accent-primary"
                    >
                      {CONTACT_INFO.phone}
                    </a>
                  </p>

                  <CyberButton
                    type="submit"
                    size="lg"
                    variant="primary"
                    icon={isSubmitting ? Loader2 : Ticket}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    {isSubmitting
                      ? 'Saving Registration…'
                      : `Register for Events (${selectedEvents.length})`}
                  </CyberButton>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
