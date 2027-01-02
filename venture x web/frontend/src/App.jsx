'use client'

import { useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import ScrollProgress from './components/ScrollProgress'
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

export default function App() {
  const [selectedEventIds, setSelectedEventIds] = useState([])
  const [inspectedEvent, setInspectedEvent] = useState(null)
  const [authUser, setAuthUser] = useState(null)
  const [authLoaded, setAuthLoaded] = useState(false)

  useEffect(() => {
    let isMounted = true
    let subscription

    const settle = (user) => {
      if (!isMounted) return
      setAuthUser(user)
      setAuthLoaded(true)
    }

    // Loaded after first paint: the page is readable before account state is known
    const loadAccount = async () => {
      // No session cookie means signed out, so skip downloading the account library
      if (!document.cookie.includes('-auth-token')) {
        settle(null)
        return
      }
      try {
        const { createSupabaseBrowserClient } = await import('./lib/supabase/client')
        if (!isMounted) return
        const supabase = createSupabaseBrowserClient()

        subscription = supabase.auth.onAuthStateChange((_event, session) => {
          settle(session?.user ?? null)
        }).data.subscription

        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        settle(data.session?.user ?? null)
      } catch (error) {
        console.error('Could not load account access:', error)
        settle(null)
      }
    }
    loadAccount()

    return () => {
      isMounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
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
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh overflow-x-clip bg-bg-primary text-text-primary">
        <ScrollProgress />

        <Navbar
          authUser={authUser}
          authLoaded={authLoaded}
        />

        <main id="main-content" tabIndex={-1} className="outline-none">
          <Hero
            onExploreEvents={() => scrollToSection('events')}
            onJumpRegister={() => handleSelectAndJumpRegister()}
          />

          <AboutAndRules showRules={false} />

          <EventsArena
            selectedIds={selectedEventIds}
            onSelectForRegister={handleSelectAndJumpRegister}
            onInspectEvent={(event) => setInspectedEvent(event)}
          />

          <SpotlightFeatures onQuickSelectEvent={handleSelectAndJumpRegister} />

          <AboutAndRules showAbout={false} />

          <BrandsBanner />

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
    </MotionConfig>
  )
}
