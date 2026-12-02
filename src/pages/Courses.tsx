import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories, cohortDates, courses, durationBuckets, levels, type Category, type Level } from '@/data/courses'
import { usePageTitle } from '@/lib/usePageTitle'
import { useMediaQuery } from '@/lib/hooks'
import { useNavHidden } from '@/lib/navState'
import { ease, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { CourseCard } from '@/components/site/Cards'
import { PageHero } from '@/components/site/PageHero'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { Reveal } from '@/components/ui/Reveal'
import { PillTabs } from '@/components/ui/Tabs'

type Sort = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'soonest'
const suggestions = ['React', 'SQL', 'Python', 'Figma', 'Kubernetes', 'Power BI', 'LLM']

export default function Courses() {
  usePageTitle('Courses')
  const [params, setParams] = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)
  const navHidden = useNavHidden()
  const navOffset = useMediaQuery('(min-width: 640px)') ? 84 : 70
  const q = params.get('q') ?? ''
  const cat = (params.get('cat') as Category | null) ?? 'All'
  const level = (params.get('level') as Level | null) ?? 'Any'
  const dur = params.get('dur') ?? 'any'
  const sort = (params.get('sort') as Sort | null) ?? 'popular'

  const set = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params)
    if (value === fallback || !value) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = courses.filter((c) => {
      if (cat !== 'All' && c.category !== cat) return false
      if (level !== 'Any' && c.level !== level) return false
      if (dur !== 'any' && !durationBuckets.find((b) => b.id === dur)?.test(c.months)) return false
      if (!term) return true
      return [c.title, c.tagline, c.category, ...c.tools, ...c.roles].join(' ').toLowerCase().includes(term)
    })
    const by: Record<Sort, (a: (typeof list)[number], b: (typeof list)[number]) => number> = {
      popular: (a, b) => b.popularity - a.popularity,
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      soonest: (a, b) => cohortDates(a)[0].getTime() - cohortDates(b)[0].getTime(),
    }
    return [...list].sort(by[sort])
  }, [q, cat, level, dur, sort])

  const activeFilters = [cat !== 'All', level !== 'Any', dur !== 'any', !!q].filter(Boolean).length
  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c, courses.filter((x) => x.category === c).length])), [])

  return (
    <>
      <PageHero
        eyebrow={`Catalogue · ${courses.length} programs`}
        title="Find the program that fits your next role."
        sub="Live cohorts with mentors from product companies. Filter by track, level and time commitment — every program includes projects and placement support."
      >
        <div className="max-w-2xl">
          <label className="group relative flex items-center">
            <Search className="pointer-events-none absolute left-5 size-5 text-fg/50 transition-colors group-focus-within:text-brand" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => set('q', e.target.value, '')}
              placeholder="Search programs, tools or roles…"
              aria-label="Search programs"
              className="h-14 w-full rounded-full border border-white/10 bg-white/[0.06] pl-14 pr-14 text-[16px] text-fg outline-none backdrop-blur transition placeholder:text-fg/40 focus:border-brand/60 focus:bg-white/[0.08] focus:shadow-[0_0_0_4px_rgb(var(--brand)/0.2)]"
            />
            <AnimatePresence>
              {q && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  onClick={() => {
                    set('q', '', '')
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 flex size-8 items-center justify-center rounded-full bg-white/10 text-fg/70 hover:text-fg"
                >
                  <X className="size-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-fg/45">Popular:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => set('q', s, '')}
                className={cn('rounded-full border px-3 py-1 text-[13px] transition', q === s ? 'border-brand bg-brand/20 text-fg' : 'border-white/10 text-fg/65 hover:border-white/25 hover:text-fg')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </PageHero>

      <motion.div
        animate={{ top: navHidden ? 0 : navOffset }}
        transition={{ duration: 0.5, ease: ease.out }}
        className="sticky z-30 border-b border-line bg-bg/85 backdrop-blur-xl"
      >
        <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
          <div className="-mx-4 overflow-x-auto px-4 scrollbar-none lg:mx-0 lg:px-0">
            <PillTabs
              ariaLabel="Category"
              size="sm"
              value={cat}
              onChange={(v) => set('cat', v, 'All')}
              items={[{ value: 'All' as const, label: 'All', count: courses.length }, ...categories.map((c) => ({ value: c, label: c, count: counts[c] }))]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
            <SlidersHorizontal className="hidden size-4 text-muted sm:block" />
            <Select aria-label="Level" value={level} onChange={(e) => set('level', e.target.value, 'Any')} className="w-[150px]">
              <option value="Any">Any level</option>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
            <Select aria-label="Duration" value={dur} onChange={(e) => set('dur', e.target.value, 'any')} className="w-[160px]">
              <option value="any">Any duration</option>
              {durationBuckets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </Select>
            <Select aria-label="Sort by" value={sort} onChange={(e) => set('sort', e.target.value, 'popular')} className="w-[170px]">
              <option value="popular">Most popular</option>
              <option value="rating">Highest rated</option>
              <option value="soonest">Starting soonest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </Select>
          </div>
        </div>
      </motion.div>

      <section className="container-x py-10 sm:py-14">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm text-muted" aria-live="polite">
            Showing{' '}
            <motion.span key={results.length} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="inline-block font-semibold text-fg tabular">
              {results.length}
            </motion.span>{' '}
            of {courses.length} programs
          </p>
          <AnimatePresence>
            {activeFilters > 0 && (
              <motion.button
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-fg"
              >
                <X className="size-3.5" /> Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((c) => (
              <motion.div
                key={c.slug}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, ease: ease.out, layout: spring.layout }}
              >
                <CourseCard course={c} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {results.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto max-w-md py-20 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-surface-2 text-muted">
                <Search className="size-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">No programs match that combination</h3>
              <p className="mt-2 text-muted">Try a different level or duration — or tell a counsellor what you’re aiming for and we’ll recommend a path.</p>
              <div className="mt-6 flex justify-center gap-2">
                <Button variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}>
                  Reset filters
                </Button>
                <Button to="/contact">Ask a counsellor</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="container-x pb-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-line bg-surface p-8 shadow-card sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">Not sure which program fits?</h2>
              <p className="mt-2 max-w-xl text-muted">Take a free 20-minute call. A counsellor will map your background to the right track and check scholarship eligibility.</p>
            </div>
            <Button to="/contact" size="lg" iconRight={<ArrowRight className="size-4" />}>
              Talk to a counsellor
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  )
}
