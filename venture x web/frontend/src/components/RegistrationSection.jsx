import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Sparkles,
  Upload,
  AlertCircle,
  Ticket,
  RotateCcw,
  ShieldCheck,
  Loader2,
  LockKeyhole,
} from 'lucide-react'
import Link from 'next/link'
import { EVENTS } from '../data/events'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'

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

  const [extraValues, setExtraValues] = useState({
    latentSelfScore: 8,
  })

  const [deckFileName, setDeckFileName] = useState('')
  const [deckFile, setDeckFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submittedEvents, setSubmittedEvents] = useState(null)

  const selectedEvents = EVENTS.filter((ev) => selectedIds.includes(ev.id))
  const accountProfile = authUser?.user_metadata || {}

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleExtraChange = (name, value) => {
    setExtraValues((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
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
    if (form.participationMode === 'Team' && !form.teamName.trim()) {
      setError('Enter a team name before continuing.')
      return
    }

    // Validate required event-specific fields
    for (const ev of selectedEvents) {
      for (const field of ev.extraFields || []) {
        if (field.required) {
          const val = extraValues[field.name]
          if (val === undefined || val === null || String(val).trim() === '') {
            setError(`Please fill in "${field.label}" for ${ev.title}.`)
            return
          }
        }
      }
    }

    setIsSubmitting(true)
    setError('')
    setNotice('')

    const answers = {}
    for (const ev of selectedEvents) {
      answers[ev.id] = {}
      for (const field of ev.extraFields || []) {
        if (field.type === 'file') continue
        const val = extraValues[field.name]
        if (val !== undefined && val !== '') {
          answers[ev.id][field.name] = String(val)
        }
      }
    }

    try {
      const registrationData = new FormData()
      registrationData.append(
        'registration',
        JSON.stringify({
          eventIds: selectedEvents.map((event) => event.id),
          participationMode: form.participationMode.toLowerCase(),
          teamName: form.teamName,
          teamMembers: form.teamMembers,
          answers,
        }),
      )
      if (deckFile) {
        registrationData.append('deckFile', deckFile, deckFile.name)
      }

      const response = await fetch('/api/registrations/events', {
        method: 'POST',
        body: registrationData,
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Could not save the event registrations.')
        return
      }

      const enrolledIds = new Set(result.newEventIds)
      const enrolledEvents = selectedEvents.filter((event) => enrolledIds.has(event.id))
      setSubmittedEvents(enrolledEvents)
      if (result.alreadyRegisteredEventIds?.length) {
        setNotice('Your new event registrations were saved. Events you already registered for were left unchanged.')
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
    setDeckFile(null)
    setDeckFileName('')
    onClearEvents()
  }

  if (!authLoaded || !authUser) {
    return (
      <section id="register" className="relative z-10 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-sm border border-[#ff1e2d]/45 bg-[#ff1e2d]/10 px-3.5 py-1 font-tech text-xs font-bold tracking-[0.26em] text-[#ff4d58] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Official Registration Desk
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-wide text-white uppercase sm:text-5xl">
              REGISTER FOR <span className="text-[#ff1e2d]">EVENTS</span>
            </h2>
          </div>

          <div className="cyber-chamfer mt-10 border border-[#ff1e2d]/35 bg-[#08080c]/95 p-6 text-center shadow-[0_0_50px_rgba(255,30,45,0.14)] sm:p-10">
            <LockKeyhole className="mx-auto h-9 w-9 text-[#ff4d58]" />
            <h3 className="mt-4 font-display text-xl font-black text-white uppercase">
              {!authLoaded ? 'Checking account access' : 'Sign in to register'}
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              {!authLoaded
                ? 'Please wait while we check your account.'
                : 'Create an attendee account or sign in to register for events. Your entry pass is available separately under My Pass.'}
            </p>
            {authLoaded && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/sign-in?mode=login"
                  className="rounded-sm border border-zinc-700 px-5 py-3 font-tech text-xs font-bold tracking-[0.16em] text-zinc-200 uppercase transition hover:border-[#ff1e2d] hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-in?mode=signup"
                  className="rounded-sm border border-[#ff1e2d]/70 bg-gradient-to-r from-[#c90818] to-[#60030a] px-5 py-3 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:from-[#ff1e2d] hover:to-[#92040f]"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="register" className="relative z-10 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-sm border border-[#ff1e2d]/45 bg-[#ff1e2d]/10 px-3.5 py-1 font-tech text-xs font-bold tracking-[0.26em] text-[#ff4d58] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Official Registration Desk
          </span>
          <h2 className="mt-4 font-display text-3xl font-black tracking-wide text-white uppercase sm:text-5xl">
            REGISTER FOR <span className="text-[#ff1e2d]">EVENTS</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Select one or both events and submit the event form. Your main entry pass is issued with
            your account and can be downloaded from My Pass.
          </p>
        </div>

        {/* Main Cyber Container */}
        <div className="cyber-chamfer mt-10 bg-gradient-to-b from-[#ff1e2d]/65 via-zinc-700/40 to-[#ff1e2d]/45 p-[1.5px] shadow-[0_0_50px_rgba(255,30,45,0.14)]">
          <div className="cyber-chamfer bg-[#08080c]/95 p-5 sm:p-8 md:p-10">
            <AnimatePresence mode="wait">
              {submittedEvents ? (
                <motion.div
                  key="event-registration-success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-black text-white uppercase sm:text-3xl">
                      EVENT REGISTRATION CONFIRMED
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Your event registration is saved and visible to the event organizers.
                    </p>
                  </div>

                  <div className="mx-auto max-w-2xl rounded-sm border border-white/10 bg-black/40 p-5">
                    <p className="font-tech text-xs font-bold tracking-wider text-zinc-400 uppercase">
                      Registered events
                    </p>
                    <ul className="mt-3 space-y-2">
                      {submittedEvents.map((event) => (
                        <li key={event.id} className="font-display text-sm font-bold text-white">
                          #{event.number} {event.title}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mx-auto max-w-2xl rounded-sm border border-emerald-500/35 bg-emerald-500/5 px-4 py-3 text-center text-xs text-emerald-200">
                    Your main entry pass is separate. Download it from My Pass in the navigation.
                  </div>
                  {notice && (
                    <p role="status" className="mx-auto max-w-2xl text-center text-xs text-amber-200">
                      {notice}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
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
                /* MULTI-EVENT REGISTRATION FORM */
                <motion.form
                  key="registration-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-8"
                >
                  {/* STEP 1: Select Events */}
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                          Step 01 • Choose Your Battles
                        </span>
                        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                          Select Events ({selectedEvents.length} / {EVENTS.length} selected)
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onSelectAllEvents}
                          className="cursor-pointer rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-tech text-[11px] font-bold tracking-wider text-zinc-200 uppercase transition hover:border-[#ff1e2d] hover:text-white"
                        >
                          Select All
                        </button>
                        {selectedEvents.length > 0 && (
                          <button
                            type="button"
                            onClick={onClearEvents}
                            className="cursor-pointer rounded-sm border border-zinc-800 bg-transparent px-3 py-1.5 font-tech text-[11px] font-bold tracking-wider text-zinc-400 uppercase transition hover:text-white"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {EVENTS.map((ev) => {
                        const checked = selectedIds.includes(ev.id)
                        return (
                          <motion.button
                            key={ev.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onToggleEvent(ev.id)}
                            className={`cyber-chamfer-sm group relative flex cursor-pointer items-center gap-3 p-3.5 text-left transition-all duration-200 ${
                              checked
                                ? 'border border-[#ff1e2d] bg-gradient-to-r from-[#2c080d] to-[#13090d] shadow-[0_0_20px_rgba(255,30,45,0.28)]'
                                : 'border border-zinc-800 bg-zinc-950/70 hover:border-zinc-600'
                            }`}
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-black/70 p-1.5">
                              <EventArtwork type={ev.iconType} className="h-8 w-8" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-display text-[10px] font-bold text-[#ff4d58]">
                                  #{ev.number}
                                </span>
                                <span className="truncate font-tech text-xs font-bold tracking-wide text-white uppercase">
                                  {ev.title}
                                </span>
                              </div>
                              <div className="truncate text-[11px] text-zinc-400">{ev.stakes}</div>
                            </div>

                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                                checked
                                  ? 'border-[#ff1e2d] bg-[#ff1e2d] text-white'
                                  : 'border-zinc-700 bg-black/40 text-transparent'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>
                  </div>

                  {/* STEP 2: Account and participation details */}
                  <div className="border-t border-white/10 pt-7">
                    <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                      Step 02 • Participation
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                      Event Participation Details
                    </h3>
                    <div className="mt-4 rounded-sm border border-white/10 bg-black/40 p-4">
                      <p className="font-tech text-xs font-bold tracking-wider text-zinc-300 uppercase">
                        {accountProfile.full_name || authUser.email}
                      </p>
                      <p className="mt-1 text-sm text-zinc-400">{authUser.email}</p>
                      <p className="mt-2 text-xs text-zinc-500">
                        {accountProfile.phone || 'Phone not set'} • {accountProfile.college || 'College not set'}
                        {accountProfile.course ? ` • ${accountProfile.course}` : ''}
                        {accountProfile.study_year ? ` • ${accountProfile.study_year}` : ''}
                      </p>
                      <p className="mt-3 text-xs text-zinc-500">
                        These details come from your attendee profile and will be used for your event registrations.
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          Participation Mode
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {['Solo', 'Team'].map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => handleFieldChange('participationMode', mode)}
                              className={`cursor-pointer rounded-sm border py-2.5 font-tech text-xs font-bold tracking-wider uppercase transition ${
                                form.participationMode === mode
                                  ? 'border-[#ff1e2d] bg-[#ff1e2d]/20 text-white'
                                  : 'border-zinc-800 bg-black/60 text-zinc-400 hover:border-zinc-600'
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>

                      {form.participationMode === 'Team' && (
                        <>
                          <div>
                            <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                              Team Name *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={120}
                              placeholder="e.g., Crimson Phantoms"
                              value={form.teamName}
                              onChange={(e) => handleFieldChange('teamName', e.target.value)}
                              className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                              Team Members (Names)
                            </label>
                            <input
                              type="text"
                              maxLength={1000}
                              placeholder="Member 2, Member 3..."
                              value={form.teamMembers}
                              onChange={(e) => handleFieldChange('teamMembers', e.target.value)}
                              className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* STEP 3: Dynamic Event-Specific Fields */}
                  <AnimatePresence>
                    {selectedEvents.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="border-t border-white/10 pt-7"
                      >
                        <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                          Step 03 • Arena Specifications
                        </span>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                          Event-Specific Submissions
                        </h3>

                        <div className="mt-5 space-y-5">
                          {selectedEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="rounded-sm border border-[#ff1e2d]/30 bg-gradient-to-b from-[#16070a]/70 to-black/60 p-4 sm:p-5"
                            >
                              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-2.5">
                                <div className="flex items-center gap-2.5">
                                  <span className="font-display text-xs font-extrabold text-[#ff4d58]">
                                    #{ev.number}
                                  </span>
                                  <span className="font-display text-sm font-bold tracking-wide text-white uppercase">
                                    {ev.title}
                                  </span>
                                </div>
                                <span className="font-tech text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                                  {ev.format}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {ev.extraFields.map((field, fieldIndex) => {
                                  const isWide =
                                    field.type === 'textarea' ||
                                    field.type === 'latent-slider' ||
                                    field.type === 'file'

                                  return (
                                    <div key={field.name} className="contents">
                                      {field.level &&
                                        ev.extraFields[fieldIndex - 1]?.level !== field.level && (
                                          <h4 className="sm:col-span-2 border-b border-white/10 pb-2 font-tech text-[11px] font-bold tracking-wider text-[#ff7a85] uppercase">
                                            {field.level}
                                          </h4>
                                        )}
                                      <div className={isWide ? 'sm:col-span-2' : ''}>
                                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                          {field.label} {field.required ? '*' : ''}
                                        </label>

                                        {field.type === 'select' ? (
                                          <select
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className="w-full rounded-sm border border-zinc-800 bg-[#0b0b10] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#ff1e2d]"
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
                                            rows={3}
                                            placeholder={field.placeholder}
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d]"
                                          />
                                        ) : field.type === 'latent-slider' ? (
                                          <div className="rounded-sm border border-[#ff1e2d]/35 bg-black/70 p-4">
                                            <div className="flex items-center justify-between">
                                              <span className="text-xs text-zinc-400">
                                                If your self-rating matches the judges’ score out of 10,
                                                you win!
                                              </span>
                                              <span className="font-display text-xl font-black text-[#ff4d58]">
                                                {extraValues.latentSelfScore ?? 8} / 10
                                              </span>
                                            </div>
                                            <input
                                              type="range"
                                              min={1}
                                              max={10}
                                              value={extraValues.latentSelfScore ?? 8}
                                              onChange={(e) =>
                                                handleExtraChange(
                                                  'latentSelfScore',
                                                  Number(e.target.value),
                                                )
                                              }
                                              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-[#ff1e2d]"
                                            />
                                          </div>
                                        ) : field.type === 'file' ? (
                                          <label className="flex cursor-pointer items-center justify-between rounded-sm border border-dashed border-[#ff1e2d]/45 bg-black/60 px-4 py-3 text-sm text-zinc-300 transition hover:border-[#ff1e2d] hover:bg-[#19070a]">
                                            <span className="flex items-center gap-2.5 truncate">
                                              <Upload className="h-4 w-4 shrink-0 text-[#ff4d58]" />
                                              <span className="truncate">
                                                {deckFileName || 'Choose PPT / PPTX / PDF Pitch Deck'}
                                              </span>
                                            </span>
                                            <span className="ml-3 shrink-0 rounded-sm bg-[#ff1e2d]/20 px-2.5 py-1 font-tech text-[11px] font-bold text-[#ff7a85] uppercase">
                                              Browse
                                            </span>
                                            <input
                                              type="file"
                                              accept={field.accept}
                                              className="hidden"
                                              onChange={(e) => {
                                                const f = e.target.files?.[0]
                                                if (f) {
                                                  setDeckFile(f)
                                                  setDeckFileName(f.name)
                                                }
                                              }}
                                            />
                                          </label>
                                        ) : (
                                          <input
                                            type={field.type}
                                            placeholder={field.placeholder}
                                            value={extraValues[field.name] || ''}
                                            onChange={(e) =>
                                              handleExtraChange(field.name, e.target.value)
                                            }
                                            className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d]"
                                          />
                                        )}
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Error Alert */}
                  {error && (
                    <div className="flex items-center gap-2.5 rounded-sm border border-[#ff1e2d]/60 bg-[#ff1e2d]/15 px-4 py-3 text-sm text-[#ff9ca3]">
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#ff4d58]" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Submit CTA */}
                  <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
                    <div className="text-xs text-zinc-400">
                      Registration is saved to the admin dashboard • Need help? Call{' '}
                      <span className="font-semibold text-zinc-200">+91 88502 32130</span>
                    </div>

                    <CyberButton
                      type="submit"
                      size="lg"
                      variant="primary"
                      icon={isSubmitting ? Loader2 : Ticket}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto"
                    >
                      {isSubmitting ? 'Saving Registration…' : `Register for Events (${selectedEvents.length})`}
                    </CyberButton>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
