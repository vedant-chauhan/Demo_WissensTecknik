import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { stories, type Story, type Track } from '@/data/people'
import { reducedMotion } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { Odometer, SplitReveal } from '@/components/fx/Text'
import { Arrow, Sparkle } from '@/components/fx/Scribble'
import { MeshArt, Monogram } from '@/components/site/Art'
import { Fig, SectionHead } from '@/components/site/Section'
import { StoryCard, hike, hikeLabel } from '@/components/site/StoryCard'
import { Drawer } from '@/components/ui/Overlay'
import { Button } from '@/components/ui/Button'

const ease = [0.76, 0, 0.24, 1] as const
/** How long each story stays up before the hero rolls to the next one (s). */
const DWELL = 5
const BEFORE = '#8B7BE8'
const AFTER = '#1AB884'

/* ───────── Slot: one line that rolls to the next value ───────── */
function Slot({ text, className }: { text: string; className?: string }) {
  return (
    <span className="relative block min-w-0 overflow-hidden pb-[0.08em]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className={cn('block', className)} initial={{ y: '110%', rotate: 3 }} animate={{ y: '0%', rotate: 0 }} exit={{ y: '-110%', rotate: -2 }} transition={{ duration: 0.85, ease }}>
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Hero() {
  const [i, setI] = useState(0)
  const [started, setStarted] = useState(false)
  // the roll pauses while the hero is off screen or under the pointer, and stops for good
  // once the visitor picks a story themselves
  const [onScreen, setOnScreen] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [picked, setPicked] = useState(false)
  const root = useRef<HTMLElement>(null)
  const running = started && onScreen && !hovered && !picked && !reducedMotion()
  useOnReveal((d) => {
    const t = window.setTimeout(() => setStarted(true), d * 1000)
    return () => window.clearTimeout(t)
  })
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % stories.length), DWELL * 1000)
    return () => window.clearTimeout(t)
  }, [running, i])
  const s = stories[i]

  return (
    <section
      ref={root}
      data-theme="ink"
      className="relative overflow-hidden bg-ink pb-20 pt-40 sm:pt-48"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div aria-hidden className="pointer-events-none absolute -right-[10vw] top-[20vh] size-[50vw] rounded-full blur-[140px] transition-colors duration-1000" style={{ background: `${s.hue[0]}40` }} />
      <div className="container-x relative">
        <div className="flex items-start justify-between gap-6">
          <p className="label">(Stories) — real people, audited offers</p>
          <p className="label hidden sm:block">
            {String(i + 1).padStart(2, '0')} / {String(stories.length).padStart(2, '0')}
          </p>
        </div>

        <h1 className="mt-10 font-display text-[clamp(2.6rem,6.6vw,7rem)] font-[680] leading-[0.92] tracking-[-0.05em]" aria-label="From where they were, to where they are now.">
          <span className="flex items-baseline gap-[0.3em]">
            <span className="shrink-0 font-serif text-[0.55em] font-normal italic text-fg/50">from</span>
            <Slot text={s.before.role} className="text-fg/40 line-through decoration-flare decoration-[0.05em]" />
          </span>
          <span className="flex items-baseline gap-[0.3em]">
            <span className="shrink-0 font-serif text-[0.55em] font-normal italic text-fg/50">to</span>
            <Slot text={s.after.role} className="text-mint" />
          </span>
        </h1>

        <div className="mt-14 grid items-end gap-8 border-t border-line pt-8 md:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-5">
            {/* the avatar changes with the name roll, never ahead of it */}
            <div className="relative size-20 shrink-0">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={s.id} className="absolute inset-0" initial={{ scale: 0.4, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 0, transition: { duration: 0.45, ease } }} exit={{ scale: 0.4, opacity: 0, rotate: 20, transition: { duration: 0.35, ease } }}>
                  <MeshArt seed={s.id} hue={s.hue} className="flex size-full items-center justify-center rounded-full">
                    <Monogram name={s.name} className="relative text-3xl" />
                  </MeshArt>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="min-w-0">
              <Slot text={s.name} className="font-display text-3xl font-[640] tracking-[-0.04em]" />
              <Slot text={`${s.program} · ${s.months} months · ${s.after.org}`} className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted" />
            </div>
          </div>
          <div className="flex items-end gap-6">
            <Slot text={hikeLabel(s)} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] font-[700] leading-[0.85] tracking-[-0.06em]" />
            <span className="pb-2 font-serif text-xl italic leading-tight text-fg/70">
              {hike(s) === null ? 'first offer' : 'salary jump'}
            </span>
          </div>
        </div>

        <div className="mt-10 flex gap-1.5" role="tablist" aria-label="Choose a story">
          {stories.map((x, k) => (
            <button
              key={x.id}
              onClick={() => {
                setPicked(true)
                setI(k)
              }}
              className="group h-8 flex-1 py-3.5"
              role="tab"
              aria-selected={k === i}
              aria-label={x.name}
            >
              <span className="block h-1 overflow-hidden rounded-full bg-fg/15 transition-colors group-hover:bg-fg/30">
                {k === i &&
                  (picked ? (
                    <span className="block h-full bg-mint" />
                  ) : (
                    <motion.span key={`${i}-${running}`} className="block h-full origin-left bg-mint" initial={{ scaleX: 0 }} animate={{ scaleX: running ? 1 : 0 }} transition={{ duration: DWELL, ease: 'linear' }} />
                  ))}
                {k < i && <span className="block h-full bg-fg/50" />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── Dumbbell chart: before → after CTC ───────── */
type Sort = 'jump' | 'offer' | 'fast'
const sorts: { id: Sort; label: string }[] = [
  { id: 'jump', label: 'Biggest jump' },
  { id: 'offer', label: 'Highest offer' },
  { id: 'fast', label: 'Fastest' },
]
const MAX = 30
const ticks = [0, 5, 10, 15, 20, 25, 30]

function Jump() {
  const [sort, setSort] = useState<Sort>('jump')
  const [hover, setHover] = useState<string | null>(null)
  const rows = useMemo(() => {
    const r = [...stories]
    if (sort === 'jump') r.sort((a, b) => b.after.ctc - b.before.ctc - (a.after.ctc - a.before.ctc))
    if (sort === 'offer') r.sort((a, b) => b.after.ctc - a.after.ctc)
    if (sort === 'fast') r.sort((a, b) => a.months - b.months)
    return r
  }, [sort])
  const hikes = stories.map(hike).filter((h): h is number => h !== null).sort((a, b) => a - b)
  const median = hikes[Math.floor(hikes.length / 2)]
  const top = Math.max(...stories.map((s) => s.after.ctc))
  const avgMonths = (stories.reduce((n, s) => n + s.months, 0) / stories.length).toFixed(1)

  return (
    <section data-theme="ink" className="relative bg-ink py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="01" label="The jump" title="Before. / *After.*" sub="Every row is a real offer letter, checked by an auditor. CTC in ₹ lakh per year." />

        <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-3">
          {[
            [`+${median}%`, 'Median salary jump'],
            [`₹${top}L`, 'Highest offer in this set'],
            [`${avgMonths}`, 'Months, enrolment → offer'],
          ].map(([v, l]) => (
            <div key={l} className="bg-ink p-7">
              <Odometer value={v} className="font-display text-big font-[650]" />
              <p className="label mt-3">{l}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-fg/80">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full border-2" style={{ borderColor: BEFORE }} /> Before
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full" style={{ background: AFTER }} /> After
            </span>
          </div>
          <div className="flex gap-1 rounded-full bg-fg/[0.07] p-1" role="group" aria-label="Sort rows">
            {sorts.map((s) => (
              <button key={s.id} onClick={() => setSort(s.id)} className="relative rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em]" aria-pressed={sort === s.id}>
                {sort === s.id && <motion.span layoutId="sort-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className={cn('relative', sort === s.id ? 'text-ink' : 'text-fg/70')}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-6" aria-hidden>
          {/* recessive grid */}
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 grid grid-cols-[minmax(0,150px)_1fr_64px] gap-4 sm:grid-cols-[220px_1fr_90px]">
            <span />
            <span className="relative">
              {ticks.map((t) => (
                <span key={t} className="absolute inset-y-0 w-px bg-fg/[0.07]" style={{ left: `${(t / MAX) * 100}%` }} />
              ))}
            </span>
          </div>
          <ul>
            {rows.map((s) => {
              const a = (s.before.ctc / MAX) * 100
              const b = (s.after.ctc / MAX) * 100
              const on = hover === s.id
              return (
                <motion.li
                  key={s.id}
                  layout
                  transition={{ duration: 0.7, ease }}
                  onPointerEnter={() => setHover(s.id)}
                  onPointerLeave={() => setHover(null)}
                  className={cn('relative grid grid-cols-[minmax(0,150px)_1fr_64px] items-center gap-4 border-b border-fg/10 py-4 transition-colors sm:grid-cols-[220px_1fr_90px]', on && 'bg-fg/[0.04]')}
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-[620] tracking-[-0.03em]">{s.name}</p>
                    <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{s.program}</p>
                  </div>
                  <div className="relative h-6">
                    <motion.span
                      className="absolute top-1/2 h-0.5 origin-left -translate-y-1/2 rounded-full"
                      style={{ left: `${a}%`, width: `${b - a}%`, background: `linear-gradient(90deg, ${BEFORE}, ${AFTER})` }}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, margin: '-10% 0px' }}
                      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-ink" style={{ left: `${a}%`, borderColor: BEFORE }} />
                    <motion.span
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${b}%` }}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.8 }}
                    >
                      <span className={cn('block size-4 rounded-full ring-2 ring-ink transition-transform duration-300', on && 'scale-150')} style={{ background: AFTER }} />
                    </motion.span>
                    <span className="absolute top-1/2 ml-4 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[11px] text-fg/80 sm:block" style={{ left: `${b}%` }}>
                      ₹{s.after.ctc}L
                    </span>
                    <AnimatePresence>
                      {on && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.2 }}
                          className="pointer-events-none absolute bottom-full z-10 mb-3 w-64 -translate-x-1/2 rounded-2xl border border-fg/10 bg-ink-3 p-4 text-sm shadow-lift"
                          style={{ left: `${Math.min(Math.max((a + b) / 2, 18), 82)}%` }}
                        >
                          <p className="text-fg/60">
                            {s.before.role} · <span className="text-fg">{s.before.ctc ? `₹${s.before.ctc}L` : 'no salary'}</span>
                          </p>
                          <p className="mt-1">
                            → {s.after.role} at {s.after.org} · <span style={{ color: AFTER }}>₹{s.after.ctc}L</span>
                          </p>
                          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{s.months} months · {s.track}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="text-right font-display text-xl font-[650] tracking-[-0.03em]">{hikeLabel(s)}</p>
                </motion.li>
              )
            })}
          </ul>
          <div className="mt-3 grid grid-cols-[minmax(0,150px)_1fr_64px] gap-4 sm:grid-cols-[220px_1fr_90px]">
            <span />
            <span className="relative h-4 font-mono text-[10px] text-muted">
              {ticks.map((t) => (
                <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / MAX) * 100}%` }}>
                  {t === MAX ? `${t} LPA` : t}
                </span>
              ))}
            </span>
          </div>
        </div>

        <div className="sr-only">
        <table>
          <caption>Salary before and after the program, ₹ lakh per year</caption>
          <thead>
            <tr>
              <th>Name</th>
              <th>Program</th>
              <th>Before</th>
              <th>After</th>
              <th>Months</th>
            </tr>
          </thead>
          <tbody>
            {stories.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.program}</td>
                <td>{s.before.ctc}</td>
                <td>{s.after.ctc}</td>
                <td>{s.months}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <Fig n={3} className="mt-8">
          Freshers have no “before” salary, so their row starts at zero and shows the offer instead of a percentage.
        </Fig>
      </div>
    </section>
  )
}

/* ───────── Grid + drawer ───────── */
const tracks: (Track | 'All')[] = ['All', 'Career switcher', 'Fresher', 'Upskiller']

function StoryDrawer({ story, onClose }: { story: Story | null; onClose: () => void }) {
  const navigate = useNavigate()
  const s = story
  return (
    <Drawer open={!!s} onClose={onClose} title={s?.name ?? ''} subtitle={s ? `${s.program} · ${s.track}` : ''} width="max-w-2xl">
      {s && (
        <div>
          <MeshArt seed={s.id} hue={s.hue} className="relative flex aspect-[16/9] items-end justify-between gap-4 rounded-[24px] p-6">
            <Monogram name={s.name} className="relative text-7xl leading-none sm:text-8xl" />
            <span className="relative font-display text-5xl font-[700] leading-none tracking-[-0.05em] text-white sm:text-6xl">{hikeLabel(s)}</span>
          </MeshArt>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="rounded-2xl border border-line p-4">
              <p className="label">Before</p>
              <p className="mt-2 font-display text-lg font-[620] leading-tight tracking-[-0.02em]">{s.before.role}</p>
              <p className="text-sm text-muted">
                {s.before.org} · {s.before.ctc ? `₹${s.before.ctc}L` : '—'}
              </p>
            </div>
            <ArrowRight className="size-5 text-muted" />
            <div className="rounded-2xl bg-mint p-4 text-ink">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">After</p>
              <p className="mt-2 font-display text-lg font-[620] leading-tight tracking-[-0.02em]">{s.after.role}</p>
              <p className="text-sm text-ink/70">
                {s.after.org} · ₹{s.after.ctc}L
              </p>
            </div>
          </div>
          <blockquote className="mt-8 font-serif text-[1.9rem] italic leading-[1.15] tracking-[-0.01em]">“{s.quote}”</blockquote>
          <p className="label mt-10">The {s.months}-month timeline</p>
          <ol className="relative mt-5 space-y-6 pl-8">
            <motion.span className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-fg/20" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }} />
            {s.timeline.map((t, k) => (
              <motion.li key={t.month} className="relative" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + k * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <span className={cn('absolute -left-8 top-1 size-[15px] rounded-full border-2', k === s.timeline.length - 1 ? 'border-mint bg-mint' : 'border-fg/40 bg-surface')} />
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{t.month}</p>
                <p className="mt-1 text-[16px] leading-snug">{t.event}</p>
              </motion.li>
            ))}
          </ol>
          <div className="mt-10">
            <Button
              variant="primary"
              iconRight={<ArrowUpRight className="size-4" />}
              onClick={() => {
                onClose()
                navigate(`/courses/${s.courseSlug}`)
              }}
            >
              Explore {s.program}
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  )
}

function Grid() {
  const [track, setTrack] = useState<Track | 'All'>('All')
  const [open, setOpen] = useState<Story | null>(null)
  const list = stories.filter((s) => track === 'All' || s.track === track)
  return (
    <section data-theme="paper" className="relative bg-bg py-24 sm:py-32">
      <div className="container-x">
        <SectionHead
          index="02"
          label="Nine of 18,400"
          title="Read the / *whole* story."
          action={
            <div className="flex flex-wrap gap-2">
              {tracks.map((t) => (
                <button key={t} onClick={() => setTrack(t)} className="relative rounded-full border border-fg/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]" aria-pressed={track === t}>
                  {track === t && <motion.span layoutId="track-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className={cn('relative', track === t ? 'text-paper' : 'text-fg/70')}>
                    {t} <span className="opacity-50">{t === 'All' ? stories.length : stories.filter((s) => s.track === t).length}</span>
                  </span>
                </button>
              ))}
            </div>
          }
        />
        <motion.ul layout className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((s, k) => (
              <motion.li
                key={s.id}
                layout
                initial={{ opacity: 0, y: 50, rotate: k % 2 ? 2 : -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <StoryCard story={s} onOpen={() => setOpen(s)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      <StoryDrawer story={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/* ───────── Wall of love ───────── */
const love = [
  ['Pooja M.', 'Data Analytics', 'The SQL module alone paid for the course. I automated half my old job before I even left it.'],
  ['Rahul K.', 'Full Stack', 'Code reviews were brutal in the best way. My first PR at work got approved without comments.'],
  ['Ishita B.', 'UI/UX', 'My mentor made me redo my case study four times. The fourth one got me hired.'],
  ['Devansh S.', 'Python & DSA', '25 mock interviews meant the real one felt like mock number 26.'],
  ['Aarti P.', 'DevOps', 'Went from “what is Docker” to running our team’s CI. Still can’t believe it.'],
  ['Nikhil R.', 'Gen AI', 'The RAG project is literally what I’m building at work now. Same stack, bigger scale.'],
  ['Simran T.', 'Data Science', 'Live classes at 1:12 meant I couldn’t hide. Best thing that happened to my discipline.'],
  ['Arjun D.', 'Java', 'Spring Boot finally clicked when a mentor drew it on a whiteboard at 11pm on a Sunday.'],
  ['Kavya N.', 'Analytics', 'Placement team prepped me for the exact case study the company gave. Spooky accurate.'],
  ['Zoya H.', 'Product Design', 'I joined for the curriculum and stayed for the cohort. We still have a group chat.'],
  ['Manav G.', 'Full Stack', 'EMI made it possible. The salary jump made the EMI irrelevant.'],
  ['Tara V.', 'Cloud Security', 'The incident tabletop project was the main thing my interviewer wanted to talk about.'],
] as const

function LoveCard({ q, k }: { q: (typeof love)[number]; k: number }) {
  const tones = ['bg-ink-2', 'bg-electric', 'bg-ink-3', 'bg-ink-2', 'bg-flare', 'bg-ink-3']
  return (
    <figure className={cn('rounded-[24px] p-6 text-paper', tones[k % tones.length])}>
      <div className="flex gap-0.5 text-sun">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="size-3.5 fill-current" />
        ))}
      </div>
      <blockquote className="mt-4 font-serif text-[1.45rem] italic leading-[1.2]">“{q[2]}”</blockquote>
      <figcaption className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/60">
        {q[0]} · {q[1]}
      </figcaption>
    </figure>
  )
}

function Wall() {
  const cols = [love.slice(0, 4), love.slice(4, 8), love.slice(8, 12)]
  return (
    <section data-theme="ink" className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead index="03" label="Wall of love" title="Unfiltered. / *Unpaid.*" sub="Pulled from post-placement surveys. Hover — or press and hold — a column to pause it." />
          <div className="mt-10 flex items-center gap-3">
            <Arrow className="h-12 w-20 rotate-[-10deg] text-mint" />
            <span className="font-serif text-xl italic text-fg/70">4.8 average across 9,200 reviews</span>
          </div>
        </div>
        <div className="mask-fade-y grid h-[86vh] grid-cols-1 gap-4 overflow-hidden sm:grid-cols-3">
          {cols.map((c, ci) => (
            <div key={ci} className={cn('group relative', ci === 1 && 'hidden sm:block', ci === 2 && 'hidden sm:block')}>
              <div
                className="flex flex-col gap-4 group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused] motion-safe:animate-marquee-y"
                style={{ animationDuration: `${[38, 46, 34][ci]}s`, animationDirection: ci === 1 ? 'reverse' : 'normal' }}
              >
                {[...c, ...c].map((q, k) => (
                  <LoveCard key={k} q={q} k={k + ci * 2} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── "Your card" — type your name, see your future story card ───────── */
function YourCard() {
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const display = name.trim() || 'Your Name'
  return (
    <section data-theme="mint" className="relative overflow-hidden bg-bg py-24 sm:py-32">
      <div className="container-x grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SplitReveal as="h2" text="This card has / your *name* on it." className="font-display text-huge font-[650]" />
          <p className="mt-6 max-w-md text-lg text-fg/75">Type it in. Every story above started exactly like this — with a name and a decision.</p>
          <form
            className="mt-10 flex max-w-lg items-center gap-2 rounded-full bg-ink p-2"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(`/contact${name.trim() ? `?name=${encodeURIComponent(name.trim())}` : ''}`)
            }}
          >
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 28))} placeholder="Your name" className="min-w-0 flex-1 bg-transparent px-5 text-lg text-paper outline-none placeholder:text-paper/40" aria-label="Your name" />
            <button type="submit" className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-mint px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper sm:px-6">
              <span className="hidden sm:inline">Make it real</span>
              <span className="sm:hidden">Go</span> <ArrowUpRight className="size-4" />
            </button>
          </form>
        </div>
        <div className="mx-auto w-[88%] max-w-sm [perspective:1200px] sm:w-full">
          <motion.div
            className="overflow-hidden rounded-[28px] bg-paper text-ink shadow-lift"
            initial={{ rotateY: -18, rotateZ: 3 }}
            whileHover={{ rotateY: 0, rotateZ: 0, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          >
            <MeshArt seed={display} hue={['#3D5BFF', '#B9A6FF']} className="relative aspect-[5/4]">
              <Monogram name={display} className="absolute -right-[0.04em] -top-[0.16em] text-[8.5rem] leading-none opacity-60" />
              <span className="absolute bottom-[5.25rem] left-5 rounded-full bg-black/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur">Future alum</span>
              <span className="absolute bottom-4 left-5 font-display text-6xl font-[650] leading-none tracking-[-0.05em] text-white">+???%</span>
            </MeshArt>
            <div className="p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/50">Cohort 15 · 2027</p>
              <p className="mt-2 truncate font-display text-[1.75rem] font-[640] leading-tight tracking-[-0.035em]">{display}</p>
              <p className="mt-3 flex items-center gap-2 text-[15px] text-ink/60">
                <span className="line-through decoration-ink/30">Where you are</span>
                <ArrowRight className="size-3.5" />
                <span className="font-medium text-ink">Where you want to be</span>
              </p>
              <p className="mt-4 flex items-center gap-2 font-serif text-lg italic text-ink/70">
                <Sparkle className="size-3.5 text-electric" /> “I almost didn’t apply.”
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default function Stories() {
  usePageTitle('Success stories')
  return (
    <>
      <Hero />
      <Jump />
      <Grid />
      <Wall />
      <YourCard />
    </>
  )
}
