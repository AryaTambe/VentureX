'use client'

import { useState, useEffect } from 'react'
import EmberBackground from './components/EmberBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import BrandsBanner from './components/BrandsBanner'
import EventsArena from './components/EventsArena'
import SpotlightFeatures from './components/SpotlightFeatures'
import AboutAndRules from './components/AboutAndRules'
import RegistrationSection from './components/RegistrationSection'
import Footer from './components/Footer'
import { EventDetailModal } from './components/EventModal'
import { EVENTS } from './data/events'
import { createSupabaseBrowserClient } from './lib/supabase/client'

export default function App() {
  const [selectedEventIds, setSelectedEventIds] = useState(['venture-tournament'])
  const [inspectedEvent, setInspectedEvent] = useState(null)
  const [authUser, setAuthUser] = useState(null)
  const [authLoaded, setAuthLoaded] = useState(false)

  useEffect(() => {
    let isMounted = true
    let supabase

    try {
      supabase = createSupabaseBrowserClient()
    } catch (error) {
      console.error('Could not initialize account access:', error)
      setAuthLoaded(true)
      return undefined
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setAuthUser(session?.user ?? null)
        setAuthLoaded(true)
      }
    })

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          throw error
        }
        if (isMounted) {
          setAuthUser(data.session?.user ?? null)
          setAuthLoaded(true)
        }
      })
      .catch((error) => {
        console.error('Could not load account access:', error)
        if (isMounted) {
          setAuthUser(null)
          setAuthLoaded(true)
        }
      })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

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

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#050507] text-zinc-100">
      <EmberBackground />

      <Navbar
        authUser={authUser}
        authLoaded={authLoaded}
      />

      <main>
        <Hero
          onExploreEvents={() => scrollToSection('events')}
          onJumpRegister={() => handleSelectAndJumpRegister()}
        />

        <BrandsBanner />

        <AboutAndRules showRules={false} />

        <EventsArena
          selectedIds={selectedEventIds}
          onSelectForRegister={handleSelectAndJumpRegister}
          onInspectEvent={(event) => setInspectedEvent(event)}
        />

        <SpotlightFeatures onQuickSelectEvent={handleSelectAndJumpRegister} />

        <AboutAndRules showAbout={false} />

        <RegistrationSection
          authUser={authUser}
          authLoaded={authLoaded}
          selectedIds={selectedEventIds}
          onToggleEvent={handleToggleEvent}
          onSelectAllEvents={handleSelectAllEvents}
          onClearEvents={handleClearEvents}
        />
      </main>

      <Footer onJumpRegister={() => handleSelectAndJumpRegister()} />

      <EventDetailModal
        event={inspectedEvent}
        onClose={() => setInspectedEvent(null)}
        onRegister={handleSelectAndJumpRegister}
      />
    </div>
  )
}
