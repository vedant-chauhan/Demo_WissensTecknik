import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { emi, type Course } from '@/data/courses'
import { formatINR } from '@/lib/utils'
import { CourseCover } from '@/components/ui/CourseCover'

/**
 * Editorial index of programs. Hovering a row floods it with ink, slides the title
 * and turns the arrow into a mint "go" button.
 */
export function CourseHoverList({ courses, onOpen, startIndex = 1 }: { courses: Course[]; onOpen?: (slug: string) => void; startIndex?: number }) {
  return (
    <div className="relative">
      <ul className="border-t border-fg">
        {courses.map((c, i) => {
          const inner = (
            <>
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-y-100" />
              <span className="relative w-10 shrink-0 font-mono text-xs text-muted transition-colors duration-500 group-hover:text-paper/60 sm:w-16">{String(i + startIndex).padStart(2, '0')}</span>
              <CourseCover course={c} showGlyph={false} className="relative mr-4 size-14 shrink-0 rounded-xl lg:hidden" />
              <span className="relative min-w-0 flex-1 line-clamp-2 font-display text-[clamp(1.5rem,4.4vw,4.4rem)] font-[620] leading-[1.05] tracking-[-0.045em] transition-[transform,color] duration-700 ease-expo group-hover:translate-x-4 group-hover:text-paper">
                {c.title}
              </span>
              <span className="relative hidden w-52 shrink-0 font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-muted transition-colors duration-500 group-hover:text-paper/70 md:block">
                {c.category} · {c.level}
                <br />
                {c.months} mo · <span className="text-fg transition-colors duration-500 group-hover:text-mint">{formatINR(emi(c))}/mo</span>
              </span>
              <span className="relative ml-4 flex size-12 shrink-0 items-center justify-center rounded-full border border-fg/20 transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:border-mint group-hover:bg-mint group-hover:text-ink">
                <ArrowUpRight className="size-5" />
              </span>
            </>
          )
          const cls = 'group relative flex w-full items-center overflow-hidden border-b border-fg/20 px-2 py-5 text-left sm:px-4 sm:py-7'
          return (
            <li key={c.slug}>
              {onOpen ? (
                <button className={cls} onClick={() => onOpen(c.slug)}>
                  {inner}
                </button>
              ) : (
                <Link to={`/courses/${c.slug}`} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          )
        })}
      </ul>

    </div>
  )
}
