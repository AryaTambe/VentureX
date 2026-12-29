import { useEffect, useRef } from 'react'

export default function EmberBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isMobile = window.innerWidth < 640
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const emberCount = prefersReducedMotion ? 14 : isMobile ? 26 : 55
    const embers = Array.from({ length: emberCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 2 + 0.6,
      speedY: -(Math.random() * 0.65 + 0.2),
      speedX: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.7 + 0.2,
      pulse: Math.random() * Math.PI * 2,
      isBright: Math.random() > 0.72,
    }))

    const render = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      ctx.clearRect(0, 0, vw, vh)

      for (const e of embers) {
        if (!prefersReducedMotion) {
          e.y += e.speedY
          e.x += e.speedX + Math.sin(e.pulse) * 0.12
          e.pulse += 0.025

          if (e.y < -12) {
            e.y = vh + 12
            e.x = Math.random() * vw
          }
          if (e.x < -12) e.x = vw + 12
          if (e.x > vw + 12) e.x = -12
        }

        const flicker = 0.65 + 0.35 * Math.sin(e.pulse)
        const alpha = e.alpha * flicker

        ctx.beginPath()
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2)
        ctx.fillStyle = e.isBright
          ? `rgba(255, 115, 70, ${alpha})`
          : `rgba(255, 30, 45, ${alpha})`
        ctx.shadowBlur = e.isBright ? 14 : 9
        ctx.shadowColor = '#ff1e2d'
        ctx.fill()
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render)
      }
    }

    render()

    return () => {
      window.removeEventListener('resize', resize)
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Deep Obsidian Base + Atmospheric Crimson Smoke Gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 10%, rgba(190, 12, 26, 0.24) 0%, rgba(5, 5, 7, 0) 70%), radial-gradient(circle at 12% 45%, rgba(155, 8, 18, 0.18) 0%, transparent 45%), radial-gradient(circle at 88% 55%, rgba(185, 14, 28, 0.18) 0%, transparent 45%), radial-gradient(ellipse 80% 45% at 50% 95%, rgba(175, 10, 24, 0.24) 0%, transparent 65%)',
        }}
      />

      {/* Subtle Cybernetic Grid */}
      <div className="cyber-grid-bg absolute inset-0 opacity-60" />

      {/* Diagonal Laser Streak Accents inspired by poster */}
      <div
        className="absolute -left-24 top-1/4 h-[1px] w-[420px] -rotate-12 bg-gradient-to-r from-transparent via-[#ff1e2d]/45 to-transparent blur-[0.5px]"
      />
      <div
        className="absolute -right-24 top-2/3 h-[1px] w-[440px] rotate-12 bg-gradient-to-r from-transparent via-[#ff1e2d]/45 to-transparent blur-[0.5px]"
      />

      {/* Drifting Crimson Ember Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
