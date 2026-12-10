import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { finePointer, gsap, reducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/** Pulls its child toward the cursor inside an enlarged hit-zone, springs back on exit. */
function Magnetic({ children, strength = 0.35, className, inner = 0.2 }: { children: ReactNode; strength?: number; className?: string; inner?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !finePointer() || reducedMotion()) return
    const child = el.firstElementChild as HTMLElement | null
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
    const cxTo = child ? gsap.quickTo(child, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.35)' }) : null
    const cyTo = child ? gsap.quickTo(child, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.35)' }) : null
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      xTo(dx * strength), yTo(dy * strength)
      cxTo?.(dx * inner), cyTo?.(dy * inner)
    }
    const leave = () => {
      xTo(0), yTo(0)
      cxTo?.(0), cyTo?.(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [strength, inner])
  return (
    <div ref={ref} className={cn('inline-block', className)}>
      {children}
    </div>
  )
}

/** Round mint CTA with a slowly orbiting caption (the Why-us hero sticker). */
export function CircleCTA({ to, label, className, size = 168 }: { to: string; label: string; className?: string; size?: number }) {
  const text = `${label} • ${label} • `
  const id = `cta-${useId().replace(/:/g, '')}`
  // `className` (placement) goes on the magnetic wrapper: the pull is a transform on that wrapper,
  // and a transform turns it into the containing block of anything absolutely positioned inside —
  // placing the link itself made it jump off-screen the moment the cursor touched it
  return (
    <Magnetic strength={0.4} inner={0.15} className={className}>
      <Link
        to={to}
        aria-label={label}
        className="group relative flex items-center justify-center rounded-full bg-mint text-ink transition-transform duration-700 ease-expo hover:scale-[1.06]"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full animate-spin-slow" aria-hidden>
          <defs>
            <path id={id} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
          </defs>
          {/* textLength = circumference, so any label length closes the ring exactly */}
          <text className="fill-current font-mono uppercase" style={{ fontSize: label.length > 18 ? 12 : 13.5 }}>
            <textPath href={`#${id}`} textLength={462} lengthAdjust="spacing">
              {text}
            </textPath>
          </text>
        </svg>
        <span className="relative flex size-12 items-center justify-center">
          <ArrowUpRight className="size-9 transition-transform duration-700 ease-expo group-hover:rotate-45" strokeWidth={1.5} />
        </span>
      </Link>
    </Magnetic>
  )
}
