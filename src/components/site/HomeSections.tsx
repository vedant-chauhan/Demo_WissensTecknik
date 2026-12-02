import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarCheck, CheckCircle2, Compass, FlaskConical, PhoneCall, Ticket, Trophy, Video } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { categories, cohortDates, courses, getCourse, type Category } from '@/data/courses'
import { stories } from '@/data/people'
import { journey, placementCurves, stats } from '@/data/site'
import { countdownParts, fmtDate } from '@/lib/dates'
import { useMediaQuery, useNow } from '@/lib/hooks'
import { ease, spring } from '@/lib/motion'
import { cn, pad2 } from '@/lib/utils'
import { AreaChart } from '@/components/charts/Charts'
import { Button } from '@/components/ui/Button'
import { Counter, ProgressBar } from '@/components/ui/Progress'
import { Reveal } from '@/components/ui/Reveal'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, SectionHeader } from '@/components/ui/primitives'
import { CourseCard, StoryCard } from './Cards'

/* ───────── Journey: scroll-driven on desktop, stacked on mobile ───────── */
const icons = { compass: Compass, ticket: Ticket, video: Video, flask: FlaskConical, check: CheckCircle2, trophy: Trophy }

function StepVisual({ step }: { step: number }) {
  const card = 'rounded-2xl border border-line bg-surface p-5 shadow-card'
  switch (step) {
    case 0:
      return (
        <div className={card}>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-accent/15 text-accent-ink">
              <PhoneCall className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Counsellor call booked</p>
              <p className="text-xs text-muted">Tomorrow · 11:30 AM · 20 min</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {['Readiness check — 18/20', 'Recommended: Full Stack (Beginner)', 'Scholarship test eligible'].map((t) => (
              <p key={t} className="flex items-center gap-2 text-[13px]">
                <CheckCircle2 className="size-4 text-accent-ink" /> {t}
              </p>
            ))}
          </div>
        </div>
      )
    case 1:
      return (
        <div className="relative overflow-hidden rounded-2xl bg-brand-gradient p-5 text-white shadow-lift">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/70">Cohort ticket</p>
          <p className="mt-3 font-display text-2xl font-bold">Full Stack · Cohort 15</p>
          <div className="mt-4 grid grid-cols-3 gap-3 text-[12px]">
            <div><p className="text-white/60">Batch</p><p className="font-semibold">48 seats</p></div>
            <div><p className="text-white/60">Slot</p><p className="font-semibold">Mon–Thu 7 PM</p></div>
            <div><p className="text-white/60">Buddy</p><p className="font-semibold">Isha R.</p></div>
          </div>
          <div className="absolute -right-6 top-1/2 size-12 -translate-y-1/2 rounded-full bg-bg" />
          <div className="absolute -left-6 top-1/2 size-12 -translate-y-1/2 rounded-full bg-bg" />
        </div>
      )
    case 2:
      return (
        <div className={card}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">This week</p>
            <span className="text-xs text-muted">11h 20m live</span>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Sat'].map((d, i) => (
              <div key={d} className={cn('rounded-xl p-2 text-center text-[11px]', i === 2 ? 'bg-brand text-white' : 'bg-surface-2')}>
                <p className="opacity-70">{d}</p>
                <p className="mt-1 font-semibold">{['7PM', '7PM', 'LIVE', '7PM', '11AM'][i]}</p>
              </div>
            ))}
          </div>
        </div>
      )
    case 3:
      return (
        <div className={card}>
          <p className="text-sm font-semibold">Project: Realtime Kanban</p>
          <div className="mt-4 space-y-3">
            {[
              ['Drag & drop board', 100],
              ['Live cursors (WebSockets)', 70],
              ['Optimistic updates', 35],
            ].map(([t, v]) => (
              <div key={t as string}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span>{t}</span>
                  <span className="text-muted tabular">{v}%</span>
                </div>
                <ProgressBar value={v as number} height={6} tone={v === 100 ? 'accent' : 'brand'} />
              </div>
            ))}
          </div>
        </div>
      )
    case 4:
      return (
        <div className={card}>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold">Mock interview #18</p>
              <p className="text-xs text-muted">Frontend round · 45 min</p>
            </div>
            <p className="font-display text-3xl font-bold text-accent-ink">8.6</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
            {[
              ['Problem solving', '9'],
              ['Communication', '8'],
              ['Code quality', '9'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-surface-2 p-2">
                <p className="font-semibold">{v}/10</p>
                <p className="text-muted">{k}</p>
              </div>
            ))}
          </div>
        </div>
      )
    default:
      return (
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="absolute -right-10 -top-10 size-32 rounded-full bg-accent/20 blur-2xl" />
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Offer letter</p>
          <p className="mt-2 font-display text-xl font-bold">Frontend Developer</p>
          <p className="text-sm text-muted">Northwind · Bengaluru</p>
          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-full bg-accent/15 px-3 py-1 text-[12px] font-semibold text-accent-ink">9.5 LPA</span>
            <span className="rounded-full bg-surface-2 px-3 py-1 text-[12px]">+164% vs previous</span>
          </div>
        </div>
      )
  }
}

export function Journey() {
  const ref = useRef<HTMLDivElement>(null)
  const desktop = useMediaQuery('(min-width: 1024px)')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  const fill = useTransform(scrollYProgress, [0.02, 0.95], ['0%', '100%'])
  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(Math.min(journey.length - 1, Math.max(0, Math.floor(p * journey.length * 0.999)))))

  if (!desktop) {
    return (
      <section className="container-x py-24">
        <SectionHeader eyebrow="The learning journey" title="From first call to first offer." sub="Six clear stages, one mentor beside you the whole way." />
        <ol className="relative mt-12 space-y-8 border-l border-line pl-8">
          {journey.map((s, i) => {
            const Icon = icons[s.icon]
            return (
              <Reveal as="li" key={s.key} className="relative">
                <span className="absolute -left-[49px] flex size-9 items-center justify-center rounded-full border border-line bg-surface text-brand">
                  <Icon className="size-4" />
                </span>
                <p className="eyebrow">Step {i + 1}</p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">{s.label}</h3>
                <p className="mt-2 text-muted">{s.desc}</p>
                <div className="mt-5">
                  <StepVisual step={i} />
                </div>
              </Reveal>
            )
          })}
        </ol>
      </section>
    )
  }

  const step = journey[active]
  return (
    <section ref={ref} className="relative" style={{ height: `${journey.length * 70 + 40}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="container-x">
          <SectionHeader eyebrow="The learning journey" title="From first call to first offer." sub="Six clear stages, one mentor beside you the whole way. Scroll to walk through it." />
          <div className="mt-14 grid grid-cols-[1fr_1fr] items-center gap-16">
            <div className="min-h-[220px]">
              <AnimatePresence mode="wait">
                <motion.div key={step.key} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.45, ease: ease.out }}>
                  <p className="font-mono text-sm text-brand">0{active + 1} / 0{journey.length}</p>
                  <h3 className="mt-3 font-display text-display-lg font-extrabold">{step.label}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{step.desc}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.key}
                  initial={{ opacity: 0, rotateX: -18, y: 40, scale: 0.96 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateX: 12, y: -30, scale: 0.97 }}
                  transition={{ duration: 0.55, ease: ease.out }}
                  style={{ transformPerspective: 900 }}
                >
                  <StepVisual step={active} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <div className="relative mt-16">
            <div className="absolute left-0 right-0 top-[18px] h-px bg-line" />
            <motion.div className="absolute left-0 top-[18px] h-px bg-brand" style={{ width: fill }} />
            <ol className="relative grid grid-cols-6">
              {journey.map((s, i) => {
                const Icon = icons[s.icon]
                const on = i <= active
                return (
                  <li key={s.key} className="flex flex-col items-start gap-3">
                    <motion.span
                      animate={{ scale: i === active ? 1.15 : 1 }}
                      transition={spring.snappy}
                      className={cn('flex size-9 items-center justify-center rounded-full border transition-colors duration-300', on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-muted')}
                    >
                      <Icon className="size-4" />
                    </motion.span>
                    <span className={cn('text-sm font-medium transition-colors', on ? 'text-fg' : 'text-muted')}>{s.label}</span>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────── Featured courses with category filter ───────── */
export function FeaturedCourses() {
  const [cat, setCat] = useState<'All' | Category>('All')
  const list = useMemo(
    () => [...courses].sort((a, b) => b.popularity - a.popularity).filter((c) => cat === 'All' || c.category === cat).slice(0, 6),
    [cat],
  )
  return (
    <section className="container-x py-24 sm:py-32">
      <SectionHeader
        eyebrow="Programs"
        title={
          <>
            Pick your path. <span className="text-muted">Ship your future.</span>
          </>
        }
        sub="Cohort-based programs designed with hiring partners — every one ends in a reviewed capstone and placement support."
        action={<Button to="/courses" variant="outline" iconRight={<ArrowRight className="size-4" />}>All {courses.length} programs</Button>}
      />
      <Reveal className="mt-10 overflow-x-auto scrollbar-none">
        <PillTabs
          ariaLabel="Filter programs by category"
          value={cat}
          onChange={setCat}
          items={[{ value: 'All' as const, label: 'All' }, ...categories.map((c) => ({ value: c, label: c }))]}
        />
      </Reveal>
      <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((c) => (
            <motion.div
              key={c.slug}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease: ease.out, layout: spring.layout }}
            >
              <CourseCard course={c} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

/* ───────── Outcomes ───────── */
export function Outcomes() {
  const keys = Object.keys(placementCurves)
  const [prog, setProg] = useState(keys[0])
  const curve = placementCurves[prog]
  const counters = [
    { v: stats.placementRate, s: '%', l: 'Placement rate', d: 'within 6 months of graduating' },
    { v: stats.partners, s: '+', l: 'Hiring partners', d: 'with active referral pipelines' },
    { v: stats.avgHike, s: '%', l: 'Average salary hike', d: 'for career switchers' },
    { v: stats.highestCtc, s: ' LPA', l: 'Highest offer', d: 'Full Stack, cohort 13' },
  ]
  return (
    <section data-theme="dark" className="relative overflow-hidden bg-ink-950 py-24 text-fg sm:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 size-[520px] rounded-full bg-brand/20 blur-[140px]" />
      <div className="container-x relative">
        <SectionHeader eyebrow="Outcomes" title="Placed, not just trained." sub="Real numbers from our last five cohorts, audited every quarter. Explore how fast graduates land roles in each program." />
        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
            {counters.map((c, i) => (
              <Reveal key={c.l} delay={i * 0.06} className="bg-ink-950 p-6 sm:p-8">
                <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  <Counter value={c.v} suffix={<span className="text-brand">{c.s}</span>} />
                </p>
                <p className="mt-3 text-sm font-semibold">{c.l}</p>
                <p className="mt-1 text-xs text-muted">{c.d}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1} className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold">Graduates placed, by months after graduation</p>
                <p className="mt-1 text-xs text-muted">Cumulative share of cohort · last 5 cohorts</p>
              </div>
            </div>
            <div className="-mx-1 mt-4 overflow-x-auto px-1 scrollbar-none">
              <PillTabs size="sm" variant="dark" ariaLabel="Program" value={prog} onChange={setProg} items={keys.map((k) => ({ value: k, label: placementCurves[k].label }))} />
            </div>
            <AreaChart
              className="mt-4"
              labels={['0', '1', '2', '3', '4', '5', '6']}
              values={[curve.points]}
              series={[{ name: `${curve.label} graduates placed`, color: 'rgb(var(--series-1))' }]}
              format={(v) => `${v}%`}
              xTitle="Months after graduation"
              height={250}
            />
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5">
              {[
                ['Median CTC', curve.median],
                ['Top offer', curve.top],
                ['Avg. hike', curve.hike],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-muted">{k}</p>
                  <AnimatePresence mode="wait">
                    <motion.p key={v} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-1 text-lg font-semibold tabular">
                      {v}
                    </motion.p>
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ───────── Stories carousel ───────── */
export function StoriesCarousel() {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const max = stories.length - 1
  const go = (dir: 1 | -1) => {
    const next = Math.max(0, Math.min(max, index + dir))
    setIndex(next)
    const el = track.current?.children[next] as HTMLElement | undefined
    if (el && track.current) track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft, behavior: 'smooth' })
  }
  return (
    <section className="overflow-hidden py-24 sm:py-32">
      <div className="container-x">
        <SectionHeader
          eyebrow="Made the switch"
          title="Careers that changed course."
          sub="From support desks, print studios and sales floors to product teams. Here’s how they did it."
          action={
            <div className="flex items-center gap-2">
              <button onClick={() => go(-1)} disabled={index === 0} aria-label="Previous story" className="flex size-11 items-center justify-center rounded-full border border-line bg-surface transition hover:border-fg/30 disabled:opacity-40">
                <ArrowLeft className="size-4" />
              </button>
              <button onClick={() => go(1)} disabled={index === max} aria-label="Next story" className="flex size-11 items-center justify-center rounded-full border border-line bg-surface transition hover:border-fg/30 disabled:opacity-40">
                <ArrowRight className="size-4" />
              </button>
              <Button to="/stories" variant="ghost" className="ml-1" iconRight={<ArrowRight className="size-4" />}>
                All stories
              </Button>
            </div>
          }
        />
      </div>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1
          setIndex(Math.round(el.scrollLeft / (w + 20)))
        }}
        className="container-x mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-none"
        data-lenis-prevent-wheel
      >
        {stories.slice(0, 7).map((s, i) => (
          <Reveal key={s.id} delay={Math.min(i, 3) * 0.06} className="w-[85%] shrink-0 snap-start sm:w-[420px]">
            <StoryCard story={s} />
          </Reveal>
        ))}
      </div>
      <div className="container-x mt-6 flex items-center gap-1.5">
        {stories.slice(0, 7).map((s, i) => (
          <motion.span key={s.id} animate={{ width: i === index ? 28 : 8 }} transition={spring.snappy} className={cn('h-2 rounded-full', i === index ? 'bg-brand' : 'bg-line')} />
        ))}
      </div>
    </section>
  )
}

/* ───────── Countdown CTA ───────── */
export function CountdownCTA() {
  const now = useNow(1000)
  const fs = getCourse('full-stack-web-development')!
  const start = cohortDates(fs)[0]
  const { d, h, m, s } = countdownParts(start.getTime(), now)
  const units = [
    ['Days', d],
    ['Hours', h],
    ['Minutes', m],
    ['Seconds', s],
  ] as const
  return (
    <section className="container-x pb-24 sm:pb-32">
      <Reveal>
        <div data-theme="dark" className="relative overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-14 text-fg sm:px-12 lg:px-16 lg:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(var(--brand)/0.45),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgb(var(--violet)/0.35),transparent_50%)]" />
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-radial" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="eyebrow !text-fg/60">Next cohort · Full Stack · starts {fmtDate(start, { day: 'numeric', month: 'long' })}</p>
              <h2 className="mt-4 font-display text-display-md font-extrabold text-balance">Your next chapter starts soon. Let’s plan it together.</h2>
              <p className="mt-4 max-w-lg text-fg/65">Book a free 20-minute call with a counsellor. You’ll leave with a learning plan, a readiness check and your scholarship eligibility.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/contact" size="lg" iconRight={<CalendarCheck className="size-4" />}>Book my free demo</Button>
                <Button to="/courses" size="lg" variant="outline">Compare programs</Button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {units.map(([label, v]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center backdrop-blur sm:p-5">
                  <div className="relative h-10 overflow-hidden sm:h-14">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.p
                        key={v}
                        initial={{ y: '-100%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ duration: 0.4, ease: ease.out }}
                        className="font-display text-3xl font-bold tabular sm:text-5xl"
                      >
                        {pad2(v)}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-fg/55">{label}</p>
                </div>
              ))}
              <div className="col-span-4 mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex -space-x-2">
                  {stories.slice(3, 7).map((st) => (
                    <Avatar key={st.id} name={st.name} hue={st.hue} size={28} ring />
                  ))}
                </div>
                <p className="text-[13px] text-fg/70">
                  <span className="font-semibold text-fg">{fs.seatsTotal - fs.seatsLeft} learners</span> already enrolled · {fs.seatsLeft} seats left
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
