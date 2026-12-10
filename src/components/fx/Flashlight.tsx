import { useEffect, useRef, type ReactNode } from 'react'
import { gsap, reducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/**
 * Two copies of the same content: a ghosted base and a vivid layer masked by a soft
 * circle that follows the cursor. You literally shine a light on what we don't do.
 * On touch devices the light wanders on its own.
 */
export function Flashlight({ children, className, radius = 220, ghostClassName, litClassName }: { children: ReactNode; className?: string; radius?: number; ghostClassName?: string; litClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const pos = { x: el.clientWidth * 0.3, y: el.clientHeight * 0.4, r: reducedMotion() ? 9999 : radius }
    const apply = () => {
      el.style.setProperty('--fx', `${pos.x}px`)
      el.style.setProperty('--fy', `${pos.y}px`)
      el.style.setProperty('--fr', `${pos.r}px`)
    }
    apply()
    if (reducedMotion()) return
    const xTo = gsap.quickTo(pos, 'x', { duration: 0.6, ease: 'power3.out', onUpdate: apply })
    const yTo = gsap.quickTo(pos, 'y', { duration: 0.6, ease: 'power3.out', onUpdate: apply })
    let wander: gsap.core.Timeline | undefined
    let io: IntersectionObserver | undefined
    const hover = window.matchMedia('(hover: hover)').matches
    if (!hover) {
      // only wanders while on screen: every step repaints the masked layer
      wander = gsap.timeline({ repeat: -1, yoyo: true, paused: true, onUpdate: apply, defaults: { ease: 'sine.inOut', duration: 2.6 } })
      wander.to(pos, { x: el.clientWidth * 0.8, y: el.clientHeight * 0.3 }).to(pos, { x: el.clientWidth * 0.25, y: el.clientHeight * 0.75 }).to(pos, { x: el.clientWidth * 0.7, y: el.clientHeight * 0.7 })
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? wander?.play() : wander?.pause()))
      io.observe(el)
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      xTo(e.clientX - r.left)
      yTo(e.clientY - r.top)
    }
    const enter = () => gsap.to(pos, { r: radius, duration: 0.6, ease: 'expo.out', onUpdate: apply })
    const leave = () => gsap.to(pos, { r: radius * 0.35, duration: 0.8, ease: 'expo.out', onUpdate: apply })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    return () => {
      io?.disconnect()
      wander?.kill()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
    }
  }, [radius])

  const mask = 'radial-gradient(circle var(--fr) at var(--fx) var(--fy), #000 0%, #000 45%, transparent 100%)'
  return (
    <div ref={ref} className={cn('relative', className)} data-cursor="hide">
      <div aria-hidden className={cn('select-none opacity-[0.09]', ghostClassName)}>
        {children}
      </div>
      <div className={cn('absolute inset-0', litClassName)} style={{ WebkitMaskImage: mask, maskImage: mask }}>
        {children}
      </div>
    </div>
  )
}
