'use client'

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { useMotionValue, useScroll, useTransform } from 'framer-motion'
import { HERO_PIN } from './motion'

/** Media query state that renders `false` on the server and during hydration. */
function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Hydration-safe reduced-motion check, for components whose markup depends on it. */
export function useHydratedReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

const clamp01 = (value) => Math.min(1, Math.max(0, value))

/** Layout offset of `el` from `ancestor`, unaffected by transforms. */
function offsetWithin(el, ancestor) {
  let x = 0
  let y = 0
  let node = el
  while (node && node !== ancestor) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent
  }
  return { x, y }
}

/**
 * Measurements and scroll progress for the pinned Hero.
 * progress: 0 -> 1 across the sequence. cover: 0 -> 1 while the next section slides over.
 */
export function useHeroPin() {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const runwayRef = useRef(null)
  const xRef = useRef(null)
  const pinned = useMediaQuery(HERO_PIN.query)
  const isWide = useMediaQuery(HERO_PIN.wideQuery)
  const config = isWide ? HERO_PIN.wide : HERO_PIN.compact
  const { scrubVh } = config

  const pinStart = useMotionValue(0)
  const viewport = useMotionValue(1)
  // Distance from the X's resting place to the centre of the visible screen
  const centreX = useMotionValue(0)
  const centreY = useMotionValue(0)
  const stageWidth = useMotionValue(0)
  const { scrollY } = useScroll()

  const measure = useCallback(() => {
    const track = trackRef.current
    const stage = stageRef.current
    const slot = xRef.current
    const runway = runwayRef.current
    if (!track || !stage || !slot || !runway) return

    // Read from CSS `vh`, not innerHeight: mobile address bars change innerHeight
    // mid-scroll, which would make the sequence jump.
    const vh = runway.offsetHeight / (scrubVh + 1)
    if (!vh) return
    const trackTop = track.getBoundingClientRect().top + window.scrollY
    const pinTop = Math.min(trackTop, vh - stage.offsetHeight)
    stage.style.setProperty('--hero-pin-top', `${pinTop}px`)

    const slotPos = offsetWithin(slot, stage)
    stageWidth.set(stage.offsetWidth)
    viewport.set(vh)
    pinStart.set(trackTop - pinTop)
    centreX.set(stage.offsetWidth / 2 - (slotPos.x + slot.offsetWidth / 2))
    centreY.set(vh / 2 - pinTop - (slotPos.y + slot.offsetHeight / 2))
  }, [centreX, centreY, pinStart, scrubVh, stageWidth, viewport])

  useEffect(() => {
    if (!pinned) return undefined
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stageRef.current)
    observer.observe(xRef.current)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure, pinned])

  const progress = useTransform(() =>
    clamp01((scrollY.get() - pinStart.get()) / (viewport.get() * scrubVh)),
  )
  const cover = useTransform(() =>
    clamp01((scrollY.get() - pinStart.get()) / viewport.get() - scrubVh),
  )

  return {
    trackRef,
    stageRef,
    runwayRef,
    xRef,
    pinned,
    config,
    progress,
    cover,
    centreX,
    centreY,
    stageWidth,
  }
}
