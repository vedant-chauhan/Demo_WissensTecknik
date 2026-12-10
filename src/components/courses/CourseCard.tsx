import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { cohortDates, emi, type Course } from '@/data/courses'
import { fmtDate } from '@/lib/dates'
import { finePointer, gsap, reducedMotion } from '@/lib/gsap'
import { cn, formatINR } from '@/lib/utils'
import { CourseCover } from '@/components/ui/CourseCover'

/**
 * Catalogue card. The cover tilts toward the pointer like a print held in the hand, and it
 * carries a shared layoutId so opening the program morphs this exact cover into the takeover.
 */
export function CourseCard({ course, index, onOpen, shared = true }: { course: Course; index: number; onOpen: (slug: string) => void; shared?: boolean }) {
  const tilt = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = tilt.current
    if (!el || !finePointer() || reducedMotion()) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      ry(((e.clientX - r.left) / r.width - 0.5) * 12)
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <button onClick={() => onOpen(course.slug)} className="group block w-full text-left" aria-label={`Open ${course.title}`}>
      <div className="[perspective:1200px]">
        <div ref={tilt} className="preserve-3d relative">
          <motion.div layoutId={shared ? `cover-${course.slug}` : undefined} className="relative aspect-[4/3] overflow-hidden rounded-[28px]" transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
            <CourseCover course={course} showGlyph={false} className="absolute inset-0 transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.06]" />
          </motion.div>
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 [transform:translateZ(40px)]">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-black/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur-md">
                {course.category} · {course.level}
              </span>
              {course.bestseller && <span className="flex size-16 rotate-12 items-center justify-center rounded-full bg-sun text-center font-mono text-[9px] font-bold uppercase leading-tight tracking-wider text-ink transition-transform duration-700 ease-expo group-hover:rotate-[372deg]">Best<br />seller</span>}
            </div>
            <div className="flex items-end justify-between">
              <span className="font-display text-[clamp(3rem,5vw,4.5rem)] font-[700] leading-[0.8] tracking-[-0.06em] text-white">
                {course.placementRate}
                <span className="text-[0.45em]">%</span>
              </span>
              <span className="flex size-14 translate-y-3 items-center justify-center rounded-full bg-mint text-ink opacity-0 transition-all duration-700 ease-expo group-hover:translate-y-0 group-hover:rotate-45 group-hover:opacity-100">
                <ArrowUpRight className="size-6" />
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-baseline gap-4">
        <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[clamp(1.5rem,2.2vw,2.1rem)] font-[640] leading-[1.02] tracking-[-0.04em]">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-700 ease-expo group-hover:bg-[length:100%_2px]">{course.title}</span>
          </h3>
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">{course.tagline}</p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-fg/70">
            <span>{course.months} months</span>
            <span>{course.hoursPerWeek} h/wk</span>
            <span>{course.mode}</span>
          </p>
          {/* the two things people decide on: what it costs a month, and when it starts */}
          <div className="mt-4 flex items-end justify-between gap-4 border-t border-fg/15 pt-4">
            <div className="min-w-0">
              <p className="font-display text-[1.6rem] font-[660] leading-none tracking-[-0.04em]">
                {formatINR(emi(course))}
                <span className="text-base font-[500] text-muted">/mo</span>
              </p>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">No-cost EMI · {formatINR(course.price)} total</p>
            </div>
            <div className="shrink-0 text-right">
              <p className={cn('font-mono text-[10px] uppercase tracking-[0.14em]', course.seatsLeft <= 10 ? 'text-flare-deep' : 'text-muted')}>{course.seatsLeft <= 10 ? `${course.seatsLeft} seats left` : 'Next cohort'}</p>
              <p className="mt-1.5 font-display text-lg font-[620] leading-none tracking-[-0.03em]">{fmtDate(cohortDates(course)[0])}</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  )
}
