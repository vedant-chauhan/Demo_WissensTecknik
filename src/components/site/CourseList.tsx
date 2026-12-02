import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Course } from '@/data/courses'
import { finePointer, gsap, reducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { CourseCover } from '@/components/ui/CourseCover'

/**
 * Editorial index of programs. Hovering a row floods it with ink and a preview card
 * trails the cursor — leaning into the direction you move — while its artwork
 * slides to the hovered program like a film strip.
 */
export function CourseHoverList({ courses, onOpen, startIndex = 1 }: { courses: Course[]; onOpen?: (slug: string) => void; startIndex?: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const el = wrap.current
    const c = card.current
    if (!el || !c || !finePointer() || reducedMotion()) return
    const xTo = gsap.quickTo(c, 'x', { duration: 0.7, ease: 'power3.out' })
    const yTo = gsap.quickTo(c, 'y', { duration: 0.7, ease: 'power3.out' })
    const rTo = gsap.quickTo(c, 'rotation', { duration: 0.9, ease: 'power3.out' })
    let lastX = 0
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      xTo(x)
      yTo(e.clientY - r.top)
      rTo(gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.6))
      lastX = e.clientX
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [])

  return (
    <div ref={wrap} className="relative" onPointerEnter={() => setShow(true)} onPointerLeave={() => setShow(false)}>
      <ul className="border-t border-fg">
        {courses.map((c, i) => {
          const inner = (
            <>
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-y-100" />
              <span className="relative w-10 shrink-0 font-mono text-xs text-muted transition-colors duration-500 group-hover:text-paper/60 sm:w-16">{String(i + startIndex).padStart(2, '0')}</span>
              <CourseCover course={c} showGlyph={false} className="relative mr-4 size-14 shrink-0 rounded-xl lg:hidden" />
              <span className="relative min-w-0 flex-1 truncate font-display text-[clamp(1.75rem,4.4vw,4.4rem)] font-[620] leading-[1.05] tracking-[-0.045em] transition-[transform,color] duration-700 ease-expo group-hover:translate-x-4 group-hover:text-paper">
                {c.title}
              </span>
              <span className="relative hidden w-48 shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors duration-500 group-hover:text-paper/70 md:block">
                {c.category}
                <br />
                {c.level} · {c.months} mo
              </span>
              <span className="relative ml-4 flex size-12 shrink-0 items-center justify-center rounded-full border border-fg/20 transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:border-mint group-hover:bg-mint group-hover:text-ink">
                <ArrowUpRight className="size-5" />
              </span>
            </>
          )
          const cls = 'group relative flex w-full items-center overflow-hidden border-b border-fg/20 px-2 py-5 text-left sm:px-4 sm:py-7'
          return (
            <li key={c.slug} onPointerEnter={() => setActive(i)}>
              {onOpen ? (
                <button className={cls} onClick={() => onOpen(c.slug)} data-cursor="Open">
                  {inner}
                </button>
              ) : (
                <Link to={`/courses?course=${c.slug}`} className={cls} data-cursor="Open">
                  {inner}
                </Link>
              )}
            </li>
          )
        })}
      </ul>

      <div ref={card} aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 hidden lg:block">
        <div
          className={cn(
            'h-[250px] w-[360px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-lift transition-[transform,opacity] duration-500 ease-expo',
            show ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
          )}
        >
          <div className="h-full transition-transform duration-700 ease-expo" style={{ transform: `translateY(-${active * 100}%)` }}>
            {courses.map((c) => (
              <div key={c.slug} className="relative h-full">
                <CourseCover course={c} className="absolute inset-0" />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur">
                  {c.placementRate}% placed · ★ {c.rating}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
