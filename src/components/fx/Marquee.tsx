import { useEffect, useRef, type ReactNode } from 'react'
import { getLenis, gsap, reducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/**
 * Infinite marquee whose speed and lean follow scroll velocity — scroll hard and the
 * type accelerates and shears; scroll up and it reverses. Physicality, not decoration.
 */
export function VelocityMarquee({
  children,
  speed = 70,
  direction = 1,
  className,
  trackClassName,
  skew = true,
  copies = 4,
}: {
  children: ReactNode
  speed?: number
  direction?: 1 | -1
  className?: string
  trackClassName?: string
  skew?: boolean
  copies?: number
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = track.current
    if (!t) return
    const first = t.firstElementChild as HTMLElement
    let w = first.offsetWidth
    let x = 0
    let dir = direction
    let sk = 0
    let visible = true
    const ro = new ResizeObserver(() => (w = first.offsetWidth))
    ro.observe(first)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(wrap.current!)
    const reduce = reducedMotion()
    const tick = (_: number, dt: number) => {
      if (!visible || !w) return
      const v = getLenis()?.velocity ?? 0
      if (Math.abs(v) > 0.4) dir = (v > 0 ? 1 : -1) * direction as 1 | -1
      const boost = reduce ? 0 : Math.min(Math.abs(v) * 28, 1400)
      x -= ((speed + boost) * dir * dt) / 1000
      x = gsap.utils.wrap(-w, 0, x)
      sk += ((skew && !reduce ? gsap.utils.clamp(-12, 12, -v * 0.9) : 0) - sk) * 0.12
      t.style.transform = `translate3d(${x}px,0,0) skewX(${sk.toFixed(2)}deg)`
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
    }
  }, [speed, direction, skew])

  return (
    <div ref={wrap} className={cn('overflow-hidden', className)}>
      <div ref={track} className={cn('flex w-max will-change-transform', trackClassName)}>
        {Array.from({ length: copies }).map((_, i) => (
          // the repeats are only there to fill the loop: hidden from screen readers and out of the Tab order
          // (React 18 has no typed `inert` prop; an empty string sets the attribute)
          <div key={i} aria-hidden={i > 0} {...(i > 0 ? ({ inert: '' } as object) : {})} className="flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}
