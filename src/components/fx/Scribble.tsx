import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap, reducedMotion, ScrollTrigger } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { cn } from '@/lib/utils'

/* Hand-drawn marks. Each path uses pathLength=1 so drawing is a single dashoffset tween. */
const paths = {
  circle: 'M0.62,0.08 C0.36,0.02 0.06,0.12 0.04,0.48 C0.02,0.86 0.5,0.98 0.8,0.9 C1.02,0.83 1.0,0.38 0.84,0.18 C0.7,0.02 0.38,0.04 0.24,0.14',
  underline: 'M0.01,0.62 C0.18,0.38 0.3,0.82 0.47,0.55 C0.62,0.32 0.76,0.78 0.99,0.42',
  strike: 'M0.0,0.56 C0.3,0.46 0.66,0.6 1.0,0.44',
  box: 'M0.03,0.12 L0.97,0.06 L0.95,0.92 L0.05,0.96 Z',
}

function useDraw(ref: React.RefObject<SVGSVGElement>, trigger: 'view' | 'load', delay: number, duration: number) {
  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg || reducedMotion()) return
    const p = svg.querySelectorAll('path')
    gsap.set(p, { strokeDasharray: 1, strokeDashoffset: 1 })
    if (trigger !== 'view') return
    const st = ScrollTrigger.create({
      trigger: svg,
      start: 'top 82%',
      once: true,
      onEnter: () => gsap.to(p, { strokeDashoffset: 0, duration, ease: 'power2.inOut', delay, stagger: 0.25 }),
    })
    return () => st.kill()
  }, [ref, trigger, delay, duration])
  useOnReveal((d) => {
    if (trigger !== 'load' || !ref.current || reducedMotion()) return
    const tw = gsap.to(ref.current.querySelectorAll('path'), { strokeDashoffset: 0, duration, ease: 'power2.inOut', delay: d + delay, stagger: 0.25 })
    return () => void tw.kill()
  })
}

/** Wrap a word to circle / underline / strike it like a margin note in pen. */
export function Mark({
  children,
  type = 'underline',
  color = 'currentColor',
  className,
  trigger = 'view',
  delay = 0.3,
  stroke = 0.06,
}: {
  children: ReactNode
  type?: keyof typeof paths
  color?: string
  className?: string
  trigger?: 'view' | 'load'
  delay?: number
  stroke?: number
}) {
  const ref = useRef<SVGSVGElement>(null)
  useDraw(ref, trigger, delay, type === 'circle' ? 1.1 : 0.8)
  const box = {
    // absolutely positioned SVGs don't stretch between left/right, so size them explicitly
    circle: 'left-[-12%] w-[124%] top-[-22%] h-[144%]',
    underline: 'left-[-2%] w-[104%] top-[78%] h-[0.32em]',
    strike: 'left-[-4%] w-[108%] top-[42%] h-[0.3em]',
    box: 'left-[-6%] w-[112%] top-[-10%] h-[120%]',
  }[type]
  return (
    <span className={cn('relative inline-block', className)}>
      {children}
      <svg ref={ref} aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className={cn('pointer-events-none absolute overflow-visible', box)}>
        <path d={paths[type]} pathLength={1} fill="none" stroke={color} strokeWidth={stroke * (type === 'circle' ? 0.5 : 1)} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: type === 'circle' ? 3 : 4 }} />
      </svg>
    </span>
  )
}

/** A curved hand-drawn arrow, optionally with a handwritten note. */
export function Arrow({ className, flip, trigger = 'view', delay = 0.4, color = 'currentColor' }: { className?: string; flip?: boolean; trigger?: 'view' | 'load'; delay?: number; color?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useDraw(ref, trigger, delay, 0.9)
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 120 90" className={cn('overflow-visible', className)} style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M6,8 C40,4 86,18 96,66" pathLength={1} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M80,56 L97,70 L106,50" pathLength={1} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Hand-drawn sparkle/asterisk used as a list bullet or ornament. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
    </svg>
  )
}
