'use client'

import { useState, useEffect } from 'react'
import EmberBackground from './components/EmberBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import BrandsBanner from './components/BrandsBanner'
import EventsArena from './components/EventsArena'
import SpotlightFeatures from './components/SpotlightFeatures'
import RegistrationSection from './components/RegistrationSection'
import Footer from './components/Footer'
import { EventDetailModal, PassesModal } from './components/EventModal'
import { EVENTS } from './data/events'

const PASSES_STORAGE_KEY = 'venturex_passes_v1'

export default function App() {
  const [selectedEventIds, setSelectedEventIds] = useState(['the-startup-mic'])
  const [inspectedEvent, setInspectedEvent] = useState(null)
  const [passesModalOpen, setPassesModalOpen] = useState(false)
  const [savedPasses, setSavedPasses] = useState([])
  const [passesLoaded, setPassesLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PASSES_STORAGE_KEY)
      const storedPasses = raw ? JSON.parse(raw) : []
      setSavedPasses(Array.isArray(storedPasses) ? storedPasses : [])
    } catch {
      setSavedPasses([])
    } finally {
      setPassesLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!passesLoaded) return

    try {
      localStorage.setItem(PASSES_STORAGE_KEY, JSON.stringify(savedPasses))
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPasses, passesLoaded])

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleToggleEvent = (eventId) => {
    setSelectedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId],
    )
  }

  const handleSelectAndJumpRegister = (eventId) => {
    if (eventId) {
      setSelectedEventIds((prev) => (prev.includes(eventId) ? prev : [...prev, eventId]))
    }
    scrollToSection('register')
  }

  const handleSelectAllEvents = () => {
    setSelectedEventIds(EVENTS.map((e) => e.id))
  }

  const handleClearEvents = () => {
    setSelectedEventIds([])
  }

  const handleRegistrationComplete = (passRecord) => {
    setSavedPasses((prev) => [passRecord, ...prev])
  }

  const handleClearPasses = () => {
    setSavedPasses([])
    setPassesModalOpen(false)
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#050507] text-zinc-100">
      <EmberBackground />

      <Navbar
        passCount={savedPasses.length}
        onOpenPasses={() => setPassesModalOpen(true)}
        onJumpRegister={() => handleSelectAndJumpRegister()}
      />

      <main>
        <Hero
          onExploreEvents={() => scrollToSection('events')}
          onJumpRegister={() => handleSelectAndJumpRegister()}
        />

        <BrandsBanner />

        <EventsArena
          selectedIds={selectedEventIds}
          onSelectForRegister={handleSelectAndJumpRegister}
          onInspectEvent={(event) => setInspectedEvent(event)}
        />

        <SpotlightFeatures onQuickSelectEvent={handleSelectAndJumpRegister} />

        <RegistrationSection
          selectedIds={selectedEventIds}
          onToggleEvent={handleToggleEvent}
          onSelectAllEvents={handleSelectAllEvents}
          onClearEvents={handleClearEvents}
          onRegistrationComplete={handleRegistrationComplete}
        />
      </main>

      <Footer onJumpRegister={() => handleSelectAndJumpRegister()} />

      <EventDetailModal
        event={inspectedEvent}
        onClose={() => setInspectedEvent(null)}
        onRegister={handleSelectAndJumpRegister}
      />

      <PassesModal
        open={passesModalOpen}
        passes={savedPasses}
        onClose={() => setPassesModalOpen(false)}
        onClearPasses={handleClearPasses}
      />
    </div>
  )
}
