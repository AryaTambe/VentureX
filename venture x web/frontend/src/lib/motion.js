/**
 * VentureX unified editorial motion grammar.
 * Single source of truth for easing, springs, staggered reveals, masks,
 * hairlines, drawers, and Hero wordmark choreography.
 *
 * All presets target GPU-composited properties (transform / opacity) only.
 */

/** Fast, confident start with a velvety architectural settle. */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

/** Crisp tactile spring for active underlines, indicators, and button presses. */
export const TACTILE_SPRING = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.9,
}

/** Smooth spring for scroll-linked progress rails. */
export const SCROLL_SPRING = {
  stiffness: 180,
  damping: 28,
  mass: 0.4,
}

/** Shared viewport reveal rule: animate once when comfortably visible. */
export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
}

/** Shared timing for interactive panels, tabs, and state swaps. */
export const QUICK_TRANSITION = {
  duration: 0.28,
  ease: EDITORIAL_EASE,
}

/** Shared timing for slide-over drawers and bottom sheets. */
export const PANEL_TRANSITION = {
  duration: 0.34,
  ease: EDITORIAL_EASE,
}

/** One lap of the light point around the Hero wordmark orbit. */
export const ORBIT_DURATION_SECONDS = 7.4

/**
 * Pinned Hero sequence. `query` must match the `.hero-track` media query in index.css.
 * Phones and tablets get a shorter version so the page never feels stuck.
 *   scrubVh: scroll distance of the sequence in viewport heights. index.css sets the
 *            runway to scrubVh + 1, the extra one being the next section sliding over.
 *   markScale: how far the X grows. glow: blur radius of its glow at rest, in px.
 */
export const HERO_PIN = {
  query: '(min-height: 560px) and (prefers-reduced-motion: no-preference)',
  wideQuery: '(min-width: 1024px)',
  wide: { scrubVh: 1.2, markScale: 4.5, glow: 18 },
  compact: { scrubVh: 0.9, markScale: 7, glow: 10 },
}

/**
 * Pinned tournament sequence, as fractions of its scroll distance
 * (200vh, set by `.tournament-story` in index.css).
 */
export const TOURNAMENT_STORY = {
  transitions: [
    [0.2, 0.42],
    [0.58, 0.8],
  ],
  rests: [0.08, 0.5, 0.92],
}

/** Eyebrow / section index horizontal settle. */
export const INDEX_REVEAL_VARIANTS = {
  hidden: { opacity: 0, x: -12 },
  visible: (delay = 0) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.42,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
}

/** Typographic mask reveal for display lines inside overflow-hidden wrappers. */
export const MASK_REVEAL_VARIANTS = {
  hidden: { y: '108%', opacity: 0 },
  visible: (delay = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.62,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
}

/** Hairline horizontal rule wipe from left to right. */
export const HAIRLINE_REVEAL_VARIANTS = {
  hidden: { scaleX: 0, opacity: 0.35 },
  visible: (delay = 0) => ({
    scaleX: 1,
    opacity: 1,
    transition: {
      duration: 0.64,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
}

/** Subtle editorial fade-and-rise for prose blocks, rows, and cards. */
export const FADE_UP_VARIANTS = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
}

/** Staggered container for coordinated multi-item reveals. */
export const STAGGER_CONTAINER_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
}

/** Unified drawer/sheet panel motion variants. */
export const DRAWER_VARIANTS = {
  mobile: {
    initial: { y: '100%' },
    animate: { y: 0 },
    exit: { y: '100%' },
  },
  desktop: {
    initial: { x: '100%' },
    animate: { x: 0 },
    exit: { x: '100%' },
  },
}
