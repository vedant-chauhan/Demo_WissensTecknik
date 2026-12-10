import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { LayoutGrid, Orbit as OrbitIcon, Rows3, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom'
import { categories, courses, getCourse, levels, type Category, type Level } from '@/data/courses'
import { getLenis } from '@/lib/gsap'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { Odometer, SplitReveal } from '@/components/fx/Text'
import { VelocityMarquee } from '@/components/fx/Marquee'
import { Arrow, Sparkle } from '@/components/fx/Scribble'
import { CourseCard } from '@/components/courses/CourseCard'
import { Orbit } from '@/components/courses/Orbit'
import { CourseTakeover } from '@/components/courses/Takeover'
import { CourseHoverList } from '@/components/site/CourseList'
import { CourseCover } from '@/components/ui/CourseCover'
import { Button } from '@/components/ui/Button'
import { useLead } from '@/store/lead'
import NotFound from './NotFound'

type View = 'grid' | 'list' | 'orbit'

function Hero({ onPick, onOpen }: { onPick: (c: Category) => void; onOpen: (slug: string) => void }) {
  return (
    <section data-theme="ink" className="relative overflow-hidden bg-ink pt-40 sm:pt-48">
      <div aria-hidden className="pointer-events-none absolute -left-[15vw] top-[10vh] size-[55vw] rounded-full bg-electric/20 blur-[140px]" />
      <div className="container-x relative">
        <div className="flex items-start justify-between gap-6">
          <p className="label">(Programs) — Cohort 15 enrolling</p>
          <p className="label hidden text-right sm:block">
            Live · Mentored · <span className="text-mint">Placement-backed</span>
          </p>
        </div>
        <div className="relative mt-8">
          <SplitReveal as="h1" by="chars" trigger="load" text="Pick your / *next* chapter." className="font-display text-mega font-[680]" />
          <div className="mt-8 flex items-end gap-5 lg:absolute lg:right-0 lg:top-0 lg:mt-0">
            <Odometer value="12" className="font-display text-[clamp(5rem,11vw,10rem)] font-[700] leading-none tracking-[-0.06em] text-mint" />
            <p className="pb-3 font-serif text-2xl italic leading-tight text-fg/80">
              programs,
              <br />
              one goal.
            </p>
          </div>
        </div>

        <div className="relative mt-14 flex flex-wrap items-center gap-2.5 border-t border-line pt-8">
          <span className="label mr-3">Jump to</span>
          {categories.map((c) => (
            <button key={c} onClick={() => onPick(c)} className="group flex items-center gap-2 rounded-full border border-fg/20 py-2 pl-4 pr-2 transition-colors duration-300 hover:border-mint hover:bg-mint hover:text-ink">
              <span className="font-display text-lg font-[560] tracking-[-0.02em]">{c}</span>
              <span className="rounded-full bg-fg/10 px-2 py-0.5 font-mono text-[10px] group-hover:bg-ink/10">{courses.filter((x) => x.category === c).length}</span>
            </button>
          ))}
          <Arrow className="ml-4 hidden h-12 w-20 rotate-[100deg] text-mint lg:block" trigger="load" delay={1.6} />
          <span className="hidden font-serif text-lg italic text-fg/60 lg:block">or browse everything below</span>
        </div>
      </div>

      {/* tape of programs — every title is a door */}
      <div className="relative mt-20 border-y border-fg/10 py-6">
        <VelocityMarquee speed={55} copies={3}>
          {courses.map((c, i) => (
            <button key={c.slug} onClick={() => onOpen(c.slug)} className="group flex shrink-0 items-center gap-5 pr-10">
              <CourseCover course={c} showGlyph={false} className="size-16 shrink-0 rounded-full transition-transform duration-700 ease-expo group-hover:rotate-[24deg] group-hover:scale-110" />
              <span className={cn('whitespace-nowrap text-[clamp(2.25rem,4.5vw,4rem)] leading-none tracking-[-0.045em] transition-colors duration-300 group-hover:text-mint', i % 2 ? 'font-serif italic' : 'font-display font-[640]')}>{c.title}</span>
              <Sparkle className="ml-5 size-6 text-electric" />
            </button>
          ))}
        </VelocityMarquee>
      </div>
    </section>
  )
}

const views: { id: View; label: string; Icon: typeof LayoutGrid }[] = [
  { id: 'grid', label: 'Grid', Icon: LayoutGrid },
  { id: 'list', label: 'List', Icon: Rows3 },
  { id: 'orbit', label: 'Orbit', Icon: OrbitIcon },
]

export default function Courses() {
  const [params] = useSearchParams()
  const location = useLocation()
  const nav = useNavigate()
  const lead = useLead()
  const slug = useMatch('/courses/:slug')?.params.slug
  const open = getCourse(slug)
  usePageTitle(open ? open.title : slug ? 'Page not found' : 'Programs')
  const [cat, setCat] = useState<Category | 'All'>('All')
  const [level, setLevel] = useState<Level | 'Any'>('Any')
  const [q, setQ] = useState('')
  const [view, setView] = useState<View>('grid')

  // links from before programs had their own address (/courses?course=slug) still land right
  const legacy = params.get('course')
  useEffect(() => {
    if (legacy) nav(`/courses/${legacy}`, { replace: true })
  }, [legacy, nav])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return courses.filter(
      (c) =>
        (cat === 'All' || c.category === cat) &&
        (level === 'Any' || c.level === level) &&
        (!s || [c.title, c.tagline, c.category, ...c.tools].join(' ').toLowerCase().includes(s)),
    )
  }, [cat, level, q])

  // opened from the catalogue: closing steps back in history, so Back and Close agree.
  // Arrived straight on a program link: closing lands on the catalogue.
  const fromCatalogue = (location.state as { fromCatalogue?: boolean } | null)?.fromCatalogue
  const openCourse = useCallback((s: string) => nav(`/courses/${s}`, { state: { fromCatalogue: true } }), [nav])
  const close = useCallback(() => (fromCatalogue ? nav(-1) : nav('/courses', { replace: true })), [fromCatalogue, nav])
  const navigate = useCallback((s: string) => nav(`/courses/${s}`, { replace: true, state: location.state }), [nav, location.state])

  const jump = (c: Category) => {
    setCat(c)
    const el = document.getElementById('catalogue')
    if (el) getLenis()?.scrollTo(el, { offset: -20, duration: 1.4 })
  }
  const reset = () => {
    setCat('All')
    setLevel('Any')
    setQ('')
  }
  const cycleLevel = () => setLevel((l) => (['Any', ...levels] as const)[((['Any', ...levels] as string[]).indexOf(l) + 1) % 4] as Level | 'Any')

  const pills = (pill: string) => (
    <div className="scrollbar-none flex min-w-0 gap-1 overflow-x-auto">
      {(['All', ...categories] as const).map((c) => (
        <button key={c} onClick={() => setCat(c)} className="relative shrink-0 rounded-full px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]" aria-pressed={cat === c}>
          {cat === c && <motion.span layoutId={pill} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className={cn('relative transition-colors', cat === c ? 'text-paper' : 'text-fg/70 hover:text-fg')}>{c}</span>
        </button>
      ))}
    </div>
  )
  const levelButton = (
    <button onClick={cycleLevel} className="shrink-0 rounded-full border border-fg/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:border-fg" title="Cycle level">
      Level: <span className="text-electric-deep">{level}</span>
    </button>
  )
  const search = (className?: string) => (
    <label className={cn('flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-fg/[0.06] px-4', className)}>
      <Search className="size-4 shrink-0 text-muted" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search React, SQL, Figma…" className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted" aria-label="Search programs" />
      {q && (
        <button onClick={() => setQ('')} aria-label="Clear search">
          <X className="size-4" />
        </button>
      )}
    </label>
  )
  const viewToggle = (pill: string) => (
    <div className="flex shrink-0 gap-1 rounded-full bg-fg/[0.06] p-1">
      {views.map(({ id, label, Icon }) => (
        <button key={id} onClick={() => setView(id)} className="relative flex h-9 items-center gap-2 rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.14em]" aria-pressed={view === id} aria-label={`${label} view`}>
          {view === id && <motion.span layoutId={pill} className="absolute inset-0 rounded-full bg-electric" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <Icon className={cn('relative size-4', view === id && 'text-white')} />
          <span className={cn('relative hidden xl:inline', view === id && 'text-white')}>{label}</span>
        </button>
      ))}
    </div>
  )

  if (slug && !open) return <NotFound />

  return (
    <LayoutGroup>
      <Hero onPick={jump} onOpen={openCourse} />

      <section id="catalogue" data-theme="paper" className="relative bg-bg pb-32 pt-10">
        {/* phones: only the category row stays pinned (under the menu bar); level, search and view scroll with the page */}
        <div className="top-under-nav sticky z-30 lg:hidden">
          <div className="container-x">
            <div className="rounded-full border border-fg/10 bg-paper/90 p-1.5 shadow-lift backdrop-blur-xl">{pills('cat-pill-m')}</div>
          </div>
        </div>
        <div className="container-x mt-3 flex flex-col gap-2 lg:hidden">
          {search()}
          <div className="flex items-center justify-between gap-2">
            {levelButton}
            {viewToggle('view-pill-m')}
          </div>
        </div>

        {/* desktop: one pinned row */}
        <div className="top-under-nav sticky z-30 hidden lg:block">
          <div className="container-x">
            <div className="flex items-center gap-2 rounded-full border border-fg/10 bg-paper/85 p-2 shadow-lift backdrop-blur-xl">
              <div className="min-w-0 flex-1">{pills('cat-pill')}</div>
              {levelButton}
              {search('max-w-[260px]')}
              {viewToggle('view-pill')}
            </div>
          </div>
        </div>

        <div className="container-x mt-14">
          <div className="mb-10 flex items-end justify-between gap-6">
            {/* the catalogue's heading (h1 → h2 → the cards' h3), and a live count as filters change */}
            <h2 className="font-display text-big font-[650]" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={list.length} className="inline-block" initial={{ y: '60%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}>
                  {list.length}
                </motion.span>
              </AnimatePresence>{' '}
              <span className="serif-i">{list.length === 1 ? 'program' : 'programs'}</span>
            </h2>
            {(cat !== 'All' || level !== 'Any' || q) && (
              <button onClick={reset} className="label underline-offset-4 hover:text-fg hover:underline">
                Reset filters
              </button>
            )}
          </div>

          {list.length === 0 ? (
            <div className="flex flex-col items-start gap-6 border-t border-fg py-20">
              <p className="font-display text-huge font-[650]">
                Nothing <span className="serif-i">yet.</span>
              </p>
              <p className="max-w-md text-lg text-muted">No program matches that combo. Loosen a filter — or tell us what you want to learn and we’ll point you to the closest path.</p>
              <div className="flex gap-3">
                <Button onClick={reset}>Reset filters</Button>
                <Button variant="outline" onClick={() => lead({ intent: 'callback' })}>
                  Ask a counsellor
                </Button>
              </div>
            </div>
          ) : view === 'grid' ? (
            <motion.ul layout className="grid gap-x-6 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.map((c) => (
                  <motion.li
                    key={c.slug}
                    layout
                    initial={{ opacity: 0, y: 60, rotate: 2 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <CourseCard course={c} index={courses.indexOf(c)} onOpen={openCourse} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          ) : view === 'list' ? (
            <CourseHoverList courses={list} onOpen={openCourse} />
          ) : (
            <Orbit list={list} onOpen={openCourse} />
          )}
        </div>
      </section>

      <AnimatePresence>{open && <CourseTakeover key="takeover" course={open} onClose={close} onNavigate={navigate} />}</AnimatePresence>
    </LayoutGroup>
  )
}
