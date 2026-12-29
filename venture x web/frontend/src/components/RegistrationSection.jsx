import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Sparkles,
  Upload,
  AlertCircle,
  Ticket,
  Copy,
  CheckCheck,
  RotateCcw,
  ShieldCheck,
  Mail,
  Loader2,
  ExternalLink,
} from 'lucide-react'
import { EVENTS } from '../data/events'
import { EventArtwork } from './BrandLogos'
import CyberButton from './CyberButton'

const ORGANIZER_EMAIL = 'mandargavande78@gmail.com'
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${ORGANIZER_EMAIL}`

function MiniQrSvg({ seed }) {
  // Deterministic crisp 9x9 matrix QR-like visual based on pass ID
  const cells = []
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  for (let r = 0; r < 11; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const inTopLeft = r < 3 && c < 3
      const inTopRight = r < 3 && c > 7
      const inBotLeft = r > 7 && c < 3
      const bit = ((hash >>> ((r * 11 + c) % 24)) & 1) === 1
      if (inTopLeft || inTopRight || inBotLeft || bit) {
        cells.push(`${r}-${c}`)
      }
    }
  }

  return (
    <svg viewBox="0 0 11 11" className="h-24 w-24 rounded-sm bg-white p-1.5" aria-hidden="true">
      {cells.map((key) => {
        const [r, c] = key.split('-').map(Number)
        return <rect key={key} x={c} y={r} width="0.92" height="0.92" fill="#09090b" />
      })}
    </svg>
  )
}

export default function RegistrationSection({
  selectedIds,
  onToggleEvent,
  onSelectAllEvents,
  onClearEvents,
  onRegistrationComplete,
}) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    courseYear: '',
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
  const [emailStatus, setEmailStatus] = useState(null)
  const [error, setError] = useState('')
  const [submittedPass, setSubmittedPass] = useState(null)
  const [copiedPassId, setCopiedPassId] = useState(false)

  const selectedEvents = EVENTS.filter((ev) => selectedIds.includes(ev.id))

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleExtraChange = (name, value) => {
    setExtraValues((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const buildMailtoHref = (pass) => {
    const eventList = pass.events.map((ev) => `#${ev.number} ${ev.title}`).join(', ')
    const lines = [
      `Venture X Registration — ${pass.passId}`,
      `Events: ${eventList}`,
      `Name: ${pass.participant.fullName}`,
      `Email: ${pass.participant.email}`,
      `Phone: ${pass.participant.phone}`,
      `College: ${pass.participant.college}`,
      `Course & Year: ${pass.participant.courseYear || 'N/A'}`,
      `Mode: ${pass.participant.participationMode}`,
      pass.participant.teamName ? `Team Name: ${pass.participant.teamName}` : null,
      pass.participant.teamMembers ? `Team Members: ${pass.participant.teamMembers}` : null,
      '',
      'Event-Specific Details:',
      ...Object.entries(pass.eventDetails)
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `- ${k}: ${v}`),
    ]
      .filter(Boolean)
      .join('\n')

    return `mailto:${ORGANIZER_EMAIL}?subject=${encodeURIComponent(
      `[Venture X] New Registration: ${pass.participant.fullName} (${pass.passId})`,
    )}&body=${encodeURIComponent(lines)}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (selectedEvents.length === 0) {
      setError('Please select at least 1 Venture X event above to register.')
      return
    }
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.college.trim()) {
      setError('Please complete all required participant details (Name, Email, Phone, College).')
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

    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase()
    const passId = `VX-2026-${randomCode}`
    const eventNames = selectedEvents.map((ev) => `#${ev.number} ${ev.title}`).join(', ')

    const filteredExtraDetails = {}
    for (const ev of selectedEvents) {
      for (const field of ev.extraFields || []) {
        if (field.type === 'file') continue
        const val = extraValues[field.name]
        if (val !== undefined && val !== '') {
          filteredExtraDetails[field.name] = val
        }
      }
    }

    const passRecord = {
      passId,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      participant: { ...form },
      events: selectedEvents.map((ev) => ({
        id: ev.id,
        title: ev.title,
        number: ev.number,
      })),
      eventDetails: {
        ...filteredExtraDetails,
        startupDeckFile: deckFileName || undefined,
      },
    }

    // Build FormData for automatic email delivery to mandargavande78@gmail.com
    const payload = new FormData()
    payload.append('_subject', `Venture X Registration: ${form.fullName} — ${eventNames} (${passId})`)
    payload.append('_template', 'table')
    payload.append('_captcha', 'false')
    payload.append('_replyto', form.email)

    payload.append('Pass_ID', passId)
    payload.append('Registered_Events', eventNames)
    payload.append('Full_Name', form.fullName)
    payload.append('Email', form.email)
    payload.append('Phone_WhatsApp', form.phone)
    payload.append('College', form.college)
    payload.append('Course_and_Year', form.courseYear || 'N/A')
    payload.append('Participation_Mode', form.participationMode)
    if (form.participationMode === 'Team') {
      payload.append('Team_Name', form.teamName || 'N/A')
      payload.append('Team_Members', form.teamMembers || 'N/A')
    }

    for (const ev of selectedEvents) {
      for (const field of ev.extraFields || []) {
        if (field.type === 'file') continue
        const val = extraValues[field.name]
        if (val !== undefined && val !== '') {
          payload.append(`${ev.title} - ${field.label}`, String(val))
        }
      }
    }

    if (deckFile && selectedIds.includes('the-startup-mic')) {
      payload.append('attachment', deckFile, deckFile.name)
    }

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        body: payload,
        headers: {
          Accept: 'application/json',
        },
      })
      const result = await response.json().catch(() => ({}))

      if (response.ok && (result.success === 'true' || result.success === true)) {
        setEmailStatus({
          ok: true,
          state: 'sent',
          message: `Registration details have been sent automatically to ${ORGANIZER_EMAIL}.`,
        })
      } else {
        const serverMsg = String(result.message || '')
        const needsActivation = serverMsg.toLowerCase().includes('activate')
        setEmailStatus({
          ok: false,
          state: needsActivation ? 'activation-needed' : 'fallback',
          message: needsActivation
            ? `One-time verification needed: check ${ORGANIZER_EMAIL} for FormSubmit's "Activate Form" email and click Activate once. After that, all registrations arrive automatically.`
            : serverMsg ||
              `Could not auto-dispatch right now. Use the backup email button below to send directly to ${ORGANIZER_EMAIL}.`,
        })
      }
    } catch {
      setEmailStatus({
        ok: false,
        state: 'fallback',
        message: `Network or ad-blocker prevented automatic delivery. Use the backup email button below to send directly to ${ORGANIZER_EMAIL}.`,
      })
    } finally {
      setIsSubmitting(false)
      onRegistrationComplete(passRecord)
      setSubmittedPass(passRecord)
    }
  }

  const copyPassId = () => {
    if (!submittedPass) return
    navigator.clipboard?.writeText(submittedPass.passId)
    setCopiedPassId(true)
    setTimeout(() => setCopiedPassId(false), 2000)
  }

  const resetForAnother = () => {
    setSubmittedPass(null)
    setEmailStatus(null)
    setDeckFile(null)
    setDeckFileName('')
    onClearEvents()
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
            CLAIM YOUR <span className="text-[#ff1e2d]">VENTURE X</span> PASS
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Select one or multiple competitions below, customize your arena details, and generate
            your instant digital entry pass.
          </p>
        </div>

        {/* Main Cyber Container */}
        <div className="cyber-chamfer mt-10 bg-gradient-to-b from-[#ff1e2d]/65 via-zinc-700/40 to-[#ff1e2d]/45 p-[1.5px] shadow-[0_0_50px_rgba(255,30,45,0.14)]">
          <div className="cyber-chamfer bg-[#08080c]/95 p-5 sm:p-8 md:p-10">
            <AnimatePresence mode="wait">
              {submittedPass ? (
                /* SUCCESS DIGITAL PASS VIEW */
                <motion.div
                  key="pass-success"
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
                      REGISTRATION CONFIRMED
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Your Venture X Digital Pass has been generated and saved to this browser.
                    </p>
                  </div>

                  {/* Digital Entry Ticket */}
                  <div className="cyber-chamfer mx-auto max-w-2xl bg-gradient-to-r from-[#ff1e2d] via-[#ff4d58]/50 to-zinc-700 p-[1.5px]">
                    <div className="cyber-chamfer flex flex-col justify-between gap-6 bg-gradient-to-br from-[#19060a] via-[#0b0a10] to-[#07070a] p-6 sm:flex-row sm:items-center">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Ticket className="h-4 w-4 text-[#ff4d58]" />
                          <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                            E-CELL • KIIC
                          </span>
                        </div>

                        <div>
                          <div className="font-display text-2xl font-black tracking-wider text-white">
                            {submittedPass.passId}
                          </div>
                          <div className="text-xs text-zinc-400">
                            Issued {submittedPass.createdAt}
                          </div>
                        </div>

                        <div className="space-y-0.5 text-sm">
                          <div className="font-semibold text-white">
                            {submittedPass.participant.fullName}
                          </div>
                          <div className="text-xs text-zinc-400">
                            {submittedPass.participant.college} • {submittedPass.participant.phone}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {submittedPass.events.map((ev) => (
                            <span
                              key={ev.id}
                              className="rounded-sm border border-[#ff1e2d]/45 bg-[#ff1e2d]/15 px-2.5 py-1 font-tech text-[11px] font-bold tracking-wider text-white uppercase"
                            >
                              #{ev.number} {ev.title}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-center gap-2 border-t border-white/10 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                        <MiniQrSvg seed={submittedPass.passId} />
                        <span className="font-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                          SCAN AT DESK
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Email Delivery Status */}
                  {emailStatus && (
                    <div
                      className={`mx-auto flex max-w-2xl flex-col gap-2 rounded-sm border px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
                        emailStatus.ok
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-amber-500/45 bg-amber-500/10 text-amber-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{emailStatus.message}</span>
                      </div>
                      {!emailStatus.ok && (
                        <a
                          href={buildMailtoHref(submittedPass)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 font-tech text-[11px] font-bold tracking-wider text-white uppercase transition hover:bg-amber-500/35"
                        >
                          <span>Send via Mail App</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                    <CyberButton
                      size="md"
                      variant="chrome"
                      icon={copiedPassId ? CheckCheck : Copy}
                      onClick={copyPassId}
                    >
                      {copiedPassId ? 'Pass ID Copied' : 'Copy Pass ID'}
                    </CyberButton>
                    <CyberButton
                      size="md"
                      variant="ghost"
                      icon={RotateCcw}
                      onClick={resetForAnother}
                    >
                      Register Another Participant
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
                          Select Events ({selectedEvents.length} / 6 Selected)
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onSelectAllEvents}
                          className="cursor-pointer rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-tech text-[11px] font-bold tracking-wider text-zinc-200 uppercase transition hover:border-[#ff1e2d] hover:text-white"
                        >
                          Select All 6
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

                  {/* STEP 2: Participant / Team Identity */}
                  <div className="border-t border-white/10 pt-7">
                    <span className="font-tech text-xs font-bold tracking-[0.22em] text-[#ff4d58] uppercase">
                      Step 02 • Participant Identity
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                      Your Contact &amp; Campus Details
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Aarav Sharma"
                          value={form.fullName}
                          onChange={(e) => handleFieldChange('fullName', e.target.value)}
                          className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => handleFieldChange('email', e.target.value)}
                          className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          WhatsApp / Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={(e) => handleFieldChange('phone', e.target.value)}
                          className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          College / Institution *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Kirti M. Doongursee College"
                          value={form.college}
                          onChange={(e) => handleFieldChange('college', e.target.value)}
                          className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                          Course &amp; Year
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., B.Sc IT - SY / BMS - TY"
                          value={form.courseYear}
                          onChange={(e) => handleFieldChange('courseYear', e.target.value)}
                          className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                        />
                      </div>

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
                              Team Name
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Crimson Phantoms"
                              value={form.teamName}
                              onChange={(e) => handleFieldChange('teamName', e.target.value)}
                              className="w-full rounded-sm border border-zinc-800 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#ff1e2d] focus:ring-1 focus:ring-[#ff1e2d]"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block font-tech text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                              Team Members (Names)
                            </label>
                            <input
                              type="text"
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
                                {ev.extraFields.map((field) => {
                                  const isWide =
                                    field.type === 'textarea' ||
                                    field.type === 'latent-slider' ||
                                    field.type === 'file'

                                  return (
                                    <div key={field.name} className={isWide ? 'sm:col-span-2' : ''}>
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
                      Instant confirmation pass • Need help? Call{' '}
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
                      {isSubmitting
                        ? 'Sending Registration...'
                        : `Complete Registration (${selectedEvents.length})`}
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
