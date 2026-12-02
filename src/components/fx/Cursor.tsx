import { useEffect, useRef, useState } from 'react'
import { finePointer, gsap, reducedMotion } from '@/lib/gsap'

type Mode = 'default' | 'link' | 'label' | 'hidden'

/**
 * Two-layer cursor: a difference-blended ring/dot that inverts whatever it passes over,
 * and a solid disc that carries a contextual verb ("View", "Drag", "Play") when hovering
 * anything with data-cursor="…". It tells you what a gesture will do before you do it.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const ring = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const disc = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>('default')
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return
    setEnabled(true)
    document.documentElement.classList.add('has-cursor')
    return () => document.documentElement.classList.remove('has-cursor')
  }, [])

  useEffect(() => {
    if (!enabled || !ring.current || !dot.current || !disc.current) return
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3.out' })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power2.out' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power2.out' })
    const cx = gsap.quickTo(disc.current, 'x', { duration: 0.6, ease: 'power3.out' })
    const cy = gsap.quickTo(disc.current, 'y', { duration: 0.6, ease: 'power3.out' })
    let shown = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!shown) {
        shown = true
        gsap.set([ring.current, dot.current, disc.current], { x: e.clientX, y: e.clientY })
        gsap.to([ring.current, dot.current, disc.current], { opacity: 1, duration: 0.3 })
      }
      rx(e.clientX), ry(e.clientY), dx(e.clientX), dy(e.clientY), cx(e.clientX), cy(e.clientY)
    }
    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (!t?.closest) return
      const labelled = t.closest<HTMLElement>('[data-cursor]')
      // data-cursor="auto" carves controls out of a labelled area (e.g. the CTAs inside the click-anywhere hero)
      if (labelled && labelled.dataset.cursor !== 'auto') {
        const v = labelled.dataset.cursor!
        if (v === 'hide') return setMode('hidden')
        setLabel(v)
        return setMode('label')
      }
      if (t.closest('input, textarea, select, [contenteditable]')) return setMode('hidden')
      if (t.closest('a, button, [role="button"], label, summary')) return setMode('link')
      setMode('default')
    }
    const leave = () => {
      shown = false
      gsap.to([ring.current, dot.current, disc.current], { opacity: 0, duration: 0.2 })
    }
    const down = () => gsap.to(ring.current, { scale: 0.8, duration: 0.2 })
    const up = () => gsap.to(ring.current, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' })

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[120] mix-blend-difference">
        <div ref={ring} className="absolute left-0 top-0 opacity-0">
          <div
            className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-white transition-[width,height,background-color,opacity] duration-300 ease-out"
            style={{
              width: mode === 'link' ? 64 : 36,
              height: mode === 'link' ? 64 : 36,
              backgroundColor: mode === 'link' ? '#fff' : 'transparent',
              opacity: mode === 'label' || mode === 'hidden' ? 0 : 1,
            }}
          />
        </div>
        <div ref={dot} className="absolute left-0 top-0 opacity-0">
          <div className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-opacity duration-200" style={{ opacity: mode === 'default' ? 1 : 0 }} />
        </div>
      </div>
      {/* hidden until the first real mouse move, so a page loading under a still pointer never shows a stray disc */}
      <div ref={disc} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[121] opacity-0">
        <div
          className="flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-electric font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-glow transition-[transform,opacity] duration-500 ease-expo"
          style={{ transform: `translate(-50%, -50%) scale(${mode === 'label' ? 1 : 0})`, opacity: mode === 'label' ? 1 : 0 }}
        >
          {label}
        </div>
      </div>
    </>
  )
}
