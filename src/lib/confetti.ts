import confetti from 'canvas-confetti'

const COLORS = ['#2F5BFF', '#7C5CFF', '#2EE6A6', '#FBB315', '#FFFFFF']

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** A single, clean burst from a point (defaults to centre) — used for milestones. */
export function celebrate(origin?: { x: number; y: number }) {
  if (reduced()) return
  const o = origin ?? { x: 0.5, y: 0.55 }
  const base = { origin: o, colors: COLORS, disableForReducedMotion: true, zIndex: 9999, ticks: 220 }
  confetti({ ...base, particleCount: 70, spread: 70, startVelocity: 42, scalar: 0.9 })
  window.setTimeout(() => confetti({ ...base, particleCount: 40, spread: 110, startVelocity: 30, scalar: 0.75 }), 140)
}

/** Burst from a DOM element's centre. */
export function celebrateFrom(el: Element | null) {
  if (!el) return celebrate()
  const r = el.getBoundingClientRect()
  celebrate({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight })
}

/** Two side cannons — reserved for the certificate claim. */
export function celebrateBig() {
  if (reduced()) return
  const end = Date.now() + 900
  const frame = () => {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 9999 })
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 9999 })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
  celebrate({ x: 0.5, y: 0.45 })
}
