'use client'

/**
 * Architectural studio-lighting backdrop.
 * Replaced the continuous requestAnimationFrame ember particle canvas with
 * zero-JS matte void/oxblood radial lighting, subtle grid lines, and static film grain.
 */
export default function EmberBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Studio obsidian base with restrained oxblood atmospheric wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 0%, rgba(160, 18, 28, 0.16) 0%, rgba(5, 5, 6, 0) 70%), radial-gradient(circle at 86% 62%, rgba(110, 12, 20, 0.08) 0%, transparent 46%)',
        }}
      />

      {/* Restrained architectural hairline grid */}
      <div className="cyber-grid-bg absolute inset-0 opacity-75" />

      {/* Subtle static film grain (CSS SVG data URI, zero animation loop) */}
      <div className="editorial-grain absolute inset-0" />
    </div>
  )
}
