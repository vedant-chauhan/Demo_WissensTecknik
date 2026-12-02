import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, Quote } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, type Category } from '@/data/courses'
import { stories, type Story, type Track } from '@/data/people'
import { ease, spring } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { StoryCard } from '@/components/site/Cards'
import { PageHero } from '@/components/site/PageHero'
import { Legend } from '@/components/charts/Charts'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Overlay'
import { AnimatedNumber } from '@/components/ui/Progress'
import { Reveal } from '@/components/ui/Reveal'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, Badge } from '@/components/ui/primitives'

const tracks: ('All' | Track)[] = ['All', 'Career switcher', 'Fresher', 'Upskiller']
const hikeOf = (s: Story) => (s.before.ctc > 0 ? ((s.after.ctc - s.before.ctc) / s.before.ctc) * 100 : null)

/** Dumbbell chart: each person's CTC before → after. Shows the size of every transition at a glance. */
function Dumbbell({ list, onSelect }: { list: Story[]; onSelect: (s: Story) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<string | null>(null)
  const max = 26
  const ticks = [0, 5, 10, 15, 20, 25]
  const pct = (v: number) => `${(Math.min(v, max) / max) * 100}%`
  return (
    <div ref={ref}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">Annual CTC before and after the program (₹ LPA)</p>
        <Legend
          series={[
            { name: 'Before', color: 'rgb(var(--axis))' },
            { name: 'After', color: 'rgb(var(--series-1))' },
          ]}
        />
      </div>
      <div className="grid grid-cols-[minmax(92px,140px)_1fr] gap-x-4">
        <div />
        <div className="relative mb-2 h-4 text-[11px] text-muted">
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2 tabular" style={{ left: pct(t) }}>
              {t}
            </span>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {list.map((s, i) => {
            const dim = hover !== null && hover !== s.id
            return (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: dim ? 0.45 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="contents"
              >
                <button
                  onClick={() => onSelect(s)}
                  onPointerEnter={() => setHover(s.id)}
                  onPointerLeave={() => setHover(null)}
                  className="truncate py-2.5 text-left text-sm font-medium transition-opacity hover:text-brand"
                  style={{ opacity: dim ? 0.45 : 1 }}
                >
                  {s.name}
                </button>
                <button
                  onClick={() => onSelect(s)}
                  onPointerEnter={() => setHover(s.id)}
                  onPointerLeave={() => setHover(null)}
                  aria-label={`${s.name}: ${s.before.ctc || 'fresher'} to ${s.after.ctc} LPA`}
                  className="relative h-10 border-l border-line transition-opacity"
                  style={{ opacity: dim ? 0.45 : 1 }}
                >
                  {ticks.slice(1).map((t) => (
                    <span key={t} className="absolute inset-y-0 w-px bg-[rgb(var(--grid))]" style={{ left: pct(t) }} />
                  ))}
                  <motion.span
                    className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-brand/40"
                    style={{ left: pct(s.before.ctc) }}
                    initial={{ width: 0 }}
                    animate={{ width: inView ? `${((Math.min(s.after.ctc, max) - s.before.ctc) / max) * 100}%` : 0 }}
                    transition={{ duration: reduce ? 0 : 0.9, ease: ease.out, delay: reduce ? 0 : 0.08 * i }}
                  />
                  <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-[rgb(var(--axis))]" style={{ left: pct(s.before.ctc) }} />
                  <motion.span
                    className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-brand"
                    initial={{ left: pct(s.before.ctc), opacity: 0 }}
                    animate={{ left: inView ? pct(s.after.ctc) : pct(s.before.ctc), opacity: inView ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.9, ease: ease.out, delay: reduce ? 0 : 0.08 * i }}
                  />
                  <motion.span
                    className="absolute top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap text-xs font-semibold tabular"
                    initial={{ opacity: 0 }}
                    animate={{ left: pct(s.after.ctc), opacity: inView ? 1 : 0 }}
                    transition={{ delay: reduce ? 0 : 0.6 + 0.08 * i }}
                  >
                    {s.after.ctc}
                    {hover === s.id && <span className="ml-1.5 font-normal text-muted">{hikeOf(s) !== null ? `+${Math.round(hikeOf(s)!)}%` : 'first job'}</span>}
                  </motion.span>
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

function StoryDrawer({ story, onClose }: { story: Story | null; onClose: () => void }) {
  return (
    <Drawer open={!!story} onClose={onClose} title={story ? `${story.name}’s journey` : ''} subtitle={story?.program}>
      {story && (
        <div>
          <div className="flex items-center gap-4">
            <Avatar name={story.name} hue={story.hue} size={64} />
            <div>
              <p className="font-display text-xl font-bold">{story.name}</p>
              <Badge tone="outline" className="mt-1">
                {story.track}
              </Badge>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-stretch gap-3">
            <div className="rounded-2xl border border-line p-4">
              <p className="eyebrow">Before</p>
              <p className="mt-2 font-semibold">{story.before.role}</p>
              <p className="text-sm text-muted">{story.before.org}</p>
              <p className="mt-3 font-display text-2xl font-bold text-muted">{story.before.ctc ? `${story.before.ctc} LPA` : '—'}</p>
            </div>
            <div className="flex items-center">
              <ArrowRight className="size-5 text-brand" />
            </div>
            <div className="rounded-2xl border border-brand/40 bg-brand/[0.05] p-4">
              <p className="eyebrow !text-brand">After</p>
              <p className="mt-2 font-semibold">{story.after.role}</p>
              <p className="text-sm text-muted">{story.after.org}</p>
              <p className="mt-3 font-display text-2xl font-bold">{story.after.ctc} LPA</p>
            </div>
          </div>
          <blockquote className="relative mt-6 rounded-2xl bg-surface-2 p-5 text-[15px] leading-relaxed">
            <Quote className="absolute -top-3 left-4 size-6 rounded-full bg-brand p-1 text-white" />“{story.quote}”
          </blockquote>
          <h4 className="mt-8 font-semibold">Career timeline · {story.months} months</h4>
          <ol className="relative mt-4 space-y-5 pl-8">
            <motion.span className="absolute bottom-2 left-[11px] top-2 w-0.5 origin-top bg-brand/30" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.9, ease: ease.out, delay: 0.2 }} />
            {story.timeline.map((t, i) => (
              <motion.li key={t.month} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.12, duration: 0.5, ease: ease.out }} className="relative">
                <span className={cn('absolute -left-8 top-0.5 flex size-6 items-center justify-center rounded-full border-2 border-surface text-[10px] font-bold', i === story.timeline.length - 1 ? 'bg-accent text-ink-950' : 'bg-brand text-white')}>
                  {i + 1}
                </span>
                <p className="font-mono text-xs uppercase tracking-wider text-muted">{t.month}</p>
                <p className="mt-0.5 text-[15px]">{t.event}</p>
              </motion.li>
            ))}
          </ol>
          <Button to={`/courses/${story.courseSlug}`} className="mt-8 w-full" iconRight={<ArrowRight className="size-4" />}>
            Explore {story.program}
          </Button>
        </div>
      )}
    </Drawer>
  )
}

export default function Stories() {
  usePageTitle('Success stories')
  const [cat, setCat] = useState<'All' | Category>('All')
  const [track, setTrack] = useState<'All' | Track>('All')
  const [selected, setSelected] = useState<Story | null>(null)
  const list = useMemo(() => stories.filter((s) => (cat === 'All' || s.category === cat) && (track === 'All' || s.track === track)), [cat, track])

  const metrics = useMemo(() => {
    const hikes = list.map(hikeOf).filter((h): h is number => h !== null)
    const avg = hikes.length ? hikes.reduce((a, b) => a + b, 0) / hikes.length : 0
    const months = list.map((s) => s.months).sort((a, b) => a - b)
    const median = months.length ? (months.length % 2 ? months[(months.length - 1) / 2] : (months[months.length / 2 - 1] + months[months.length / 2]) / 2) : 0
    const top = list.length ? Math.max(...list.map((s) => s.after.ctc)) : 0
    return { count: list.length, avg, median, top }
  }, [list])

  return (
    <>
      <PageHero eyebrow="Success stories" title="Real people. Real career switches." sub="Support executives who became developers. Graphic designers who now lead product design. Freshers who cracked product companies. Filter by program and background to find someone like you." />

      <section className="container-x -mt-8 relative z-10">
        <Reveal>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-lift lg:grid-cols-4">
            {[
              { v: metrics.count, d: 0, s: '', l: 'Stories in view' },
              { v: metrics.avg, d: 0, s: '%', l: 'Average CTC hike' },
              { v: metrics.median, d: 1, s: ' mo', l: 'Median time to offer' },
              { v: metrics.top, d: 1, s: ' LPA', l: 'Highest offer in view' },
            ].map((m) => (
              <div key={m.l} className="bg-surface p-6 sm:p-7">
                <p className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  <AnimatedNumber value={m.v} decimals={m.d} suffix={<span className="text-brand">{m.s}</span>} />
                </p>
                <p className="mt-1.5 text-sm text-muted">{m.l}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 overflow-x-auto px-4 scrollbar-none lg:mx-0 lg:px-0">
            <PillTabs ariaLabel="Program" value={cat} onChange={setCat} items={[{ value: 'All' as const, label: 'All programs' }, ...categories.map((c) => ({ value: c, label: c }))]} />
          </div>
          <div className="-mx-4 overflow-x-auto px-4 scrollbar-none lg:mx-0 lg:px-0">
            <PillTabs ariaLabel="Background" size="sm" variant="ghost" value={track} onChange={setTrack} items={tracks.map((t) => ({ value: t, label: t === 'All' ? 'Any background' : t }))} />
          </div>
        </div>

        <Reveal className="mt-10 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-8">
          {list.length ? <Dumbbell list={list} onSelect={setSelected} /> : <p className="py-10 text-center text-muted">No stories match this combination yet.</p>}
        </Reveal>

        <motion.div layout className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((s) => (
              <motion.div key={s.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease: ease.out, layout: spring.layout }}>
                <StoryCard story={s} onOpen={() => setSelected(s)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="container-x pb-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-gradient p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="font-display text-display-sm font-bold">Your story could be next.</h2>
              <p className="mt-2 max-w-lg text-white/80">Tell us where you are today. We’ll show you the shortest credible path to where you want to be.</p>
            </div>
            <Link to="/contact" className="inline-flex h-[3.25rem] items-center gap-2 rounded-full bg-white px-7 font-medium text-ink-950 transition hover:bg-white/90">
              Book a free demo <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      <StoryDrawer story={selected} onClose={() => setSelected(null)} />
    </>
  )
}
