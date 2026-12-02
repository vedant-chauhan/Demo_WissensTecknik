import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight, BadgeCheck, CalendarPlus, GraduationCap, HeartHandshake, MapPin, Repeat, Sparkles, Target, Users } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, courses, type Category } from '@/data/courses'
import { mentors, type Mentor } from '@/data/people'
import { methodology, stats } from '@/data/site'
import { ease, spring } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { MentorCard } from '@/components/site/Cards'
import { PageHero } from '@/components/site/PageHero'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Overlay'
import { Counter, ProgressBar } from '@/components/ui/Progress'
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, Badge, SectionHeader } from '@/components/ui/primitives'

const mission =
  'We started WissensTecknik because talent is everywhere but opportunity is not. Wissen means knowledge — and we believe knowledge only counts when you can use it. So we teach live, in small cohorts, with people who do the work every day, and we stay with you until you are hired.'

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}&nbsp;
    </motion.span>
  )
}

/** Words light up as you scroll — guides the eye through the mission at reading pace. */
function MissionText() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = mission.split(' ')
  if (reduce) return <p className="font-display text-display-sm font-bold leading-snug">{mission}</p>
  return (
    <p ref={ref} className="flex flex-wrap font-display text-[clamp(1.6rem,3.2vw,2.6rem)] font-bold leading-[1.25] tracking-tight">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

const loopIcons = [Users, Sparkles, Target, BadgeCheck, Repeat]

/** Interactive learning loop: auto-advances, pauses on interaction, click any stage to inspect it. */
function LearningLoop() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = methodology.length
  useEffect(() => {
    if (!inView || paused) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), 3600)
    return () => window.clearInterval(id)
  }, [inView, paused, n])

  const R = 150
  const C = 200
  const pos = (i: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    return [C + Math.cos(a) * R, C + Math.sin(a) * R] as const
  }
  const angle = (active / n) * 360
  const step = methodology[active]
  const Icon = loopIcons[active]

  return (
    <div ref={ref} className="grid items-center gap-12 lg:grid-cols-2" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="relative mx-auto w-full max-w-[440px]">
        <svg viewBox="0 0 400 400" className="w-full overflow-visible" aria-hidden>
          <circle cx={C} cy={C} r={R} fill="none" stroke="rgb(var(--line))" strokeWidth={1.5} />
          <motion.circle
            cx={C}
            cy={C}
            r={R}
            fill="none"
            stroke="rgb(var(--brand))"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * R}
            initial={{ strokeDashoffset: 2 * Math.PI * R }}
            animate={{ strokeDashoffset: 2 * Math.PI * R * (1 - (active + 1) / n) }}
            transition={{ duration: 0.9, ease: ease.out }}
            style={{ rotate: -90, transformOrigin: '200px 200px' }}
          />
          {/* arrowheads to show direction of the loop */}
          {methodology.map((_, i) => {
            const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2
            const x = C + Math.cos(a) * R
            const y = C + Math.sin(a) * R
            const deg = (a * 180) / Math.PI + 90
            return <path key={i} d="M-5,-4 L0,0 L-5,4" transform={`translate(${x},${y}) rotate(${deg})`} fill="none" stroke="rgb(var(--muted))" strokeWidth={1.5} />
          })}
        </svg>
        <motion.div className="absolute inset-0" animate={{ rotate: angle }} transition={{ duration: 0.9, ease: ease.out }}>
          <span className="absolute left-1/2 top-[12.5%] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_6px_rgb(var(--accent)/0.2)]" />
        </motion.div>
        {methodology.map((m, i) => {
          const [x, y] = pos(i)
          const I = loopIcons[i]
          const on = i === active
          return (
            <button
              key={m.key}
              onClick={() => setActive(i)}
              aria-pressed={on}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
              style={{ left: `${(x / 400) * 100}%`, top: `${(y / 400) * 100}%` }}
            >
              <motion.span
                animate={{ scale: on ? 1.12 : 1 }}
                transition={spring.snappy}
                className={cn(
                  'flex size-14 items-center justify-center rounded-2xl border shadow-card transition-colors duration-300',
                  on ? 'border-brand bg-brand text-white shadow-glow' : 'border-line bg-surface text-muted hover:text-fg',
                )}
              >
                <I className="size-5" />
              </motion.span>
              <span className={cn('whitespace-nowrap rounded-full px-2 text-xs font-semibold transition-colors', on ? 'text-fg' : 'text-muted')}>{m.short}</span>
            </button>
          )
        })}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="font-display text-4xl font-extrabold tracking-tight">Loop</p>
            <p className="text-xs text-muted">repeats every week</p>
          </div>
        </div>
      </div>
      <div className="min-h-[260px]">
        <AnimatePresence mode="wait">
          <motion.div key={step.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.4, ease: ease.out }}>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Icon className="size-6" />
            </span>
            <p className="mt-6 font-mono text-sm text-brand">
              Stage {active + 1} of {n}
            </p>
            <h3 className="mt-2 font-display text-display-sm font-bold">{step.title}</h3>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">{step.desc}</p>
            <Badge tone="accent" className="mt-5 px-3 py-1.5 text-sm">
              {step.metric}
            </Badge>
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex gap-1.5">
          {methodology.map((m, i) => (
            <button key={m.key} onClick={() => setActive(i)} aria-label={m.title} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              {i === active && !paused && (
                <motion.span className="block h-full bg-brand" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 3.6, ease: 'linear' }} />
              )}
              {(i < active || (i === active && paused)) && <span className="block h-full w-full bg-brand" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function MentorProfile({ mentor, onClose }: { mentor: Mentor | null; onClose: () => void }) {
  const toast = useToast()
  const taught = mentor ? courses.filter((c) => c.mentorId === mentor.id) : []
  return (
    <Drawer open={!!mentor} onClose={onClose} title={mentor?.name ?? ''} subtitle={mentor ? `${mentor.role} at ${mentor.company}` : ''}>
      {mentor && (
        <div>
          <div className="relative -mx-6 -mt-6 h-28" style={{ background: `linear-gradient(120deg, ${mentor.hue[0]}, ${mentor.hue[1]})` }}>
            <div className="absolute inset-0 bg-grid opacity-20" />
          </div>
          <div className="-mt-12 flex items-end justify-between gap-4">
            <Avatar name={mentor.name} hue={mentor.hue} size={96} className="ring-4 ring-surface" />
            <Badge tone="accent" dot>
              Open to 1:1 mentoring
            </Badge>
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">{mentor.name}</h3>
          <p className="text-muted">
            {mentor.role} · {mentor.company}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-3.5" /> Bengaluru, India · {mentor.years} years in industry
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              [mentor.learners.toLocaleString('en-IN'), 'Learners'],
              [mentor.sessions, 'Live sessions'],
              [`${mentor.rating}/5`, 'Rating'],
            ].map(([v, k]) => (
              <div key={k} className="rounded-xl border border-line p-3">
                <p className="font-display text-lg font-bold">{v}</p>
                <p className="text-xs text-muted">{k}</p>
              </div>
            ))}
          </div>
          <h4 className="mt-7 font-semibold">About</h4>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{mentor.bio}</p>
          <h4 className="mt-7 font-semibold">Experience</h4>
          <ol className="mt-3 space-y-4">
            {mentor.experience.map((e, i) => (
              <li key={e.org + e.period} className="flex gap-3">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold', i === 0 ? 'bg-brand/10 text-brand' : 'bg-surface-2 text-muted')}>
                  {e.org.slice(0, 2)}
                </span>
                <div>
                  <p className="text-sm font-semibold">{e.role}</p>
                  <p className="text-sm text-muted">{e.org}</p>
                  <p className="text-xs text-muted">{e.period}</p>
                </div>
              </li>
            ))}
          </ol>
          <h4 className="mt-7 font-semibold">Education</h4>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
            <GraduationCap className="size-4" /> {mentor.education}
          </p>
          <h4 className="mt-7 font-semibold">Top skills</h4>
          <div className="mt-3 space-y-3">
            {mentor.expertise.map((s, i) => (
              <div key={s}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{s}</span>
                  <span className="text-xs text-muted">{120 - i * 23} endorsements</span>
                </div>
                <ProgressBar value={96 - i * 14} height={6} delay={0.1 * i} />
              </div>
            ))}
          </div>
          {taught.length > 0 && (
            <>
              <h4 className="mt-7 font-semibold">Leads</h4>
              <ul className="mt-2 space-y-1.5 text-sm">
                {taught.map((c) => (
                  <li key={c.slug}>
                    <Link to={`/courses/${c.slug}`} onClick={onClose} className="font-medium text-brand hover:underline">
                      {c.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Button
            className="mt-8 w-full"
            iconLeft={<CalendarPlus className="size-4" />}
            onClick={() => {
              onClose()
              toast({ title: `Request sent to ${mentor.name.split(' ')[0]}`, body: 'You’ll get 3 slot options for a free 1:1 intro call.' })
            }}
          >
            Request a 1:1 intro
          </Button>
        </div>
      )}
    </Drawer>
  )
}

export default function About() {
  usePageTitle('About us & mentors')
  const [domain, setDomain] = useState<'All' | Category>('All')
  const [selected, setSelected] = useState<Mentor | null>(null)
  const list = useMemo(() => mentors.filter((m) => domain === 'All' || m.domain === domain), [domain])

  const values = [
    { icon: Users, t: 'Small cohorts', d: 'Max 12 learners per mentor so every question gets answered.' },
    { icon: BadgeCheck, t: 'Practitioners teach', d: 'Every mentor works in industry today — no career instructors.' },
    { icon: Target, t: 'Proof over promises', d: 'Portfolios and reviewed projects, not just certificates.' },
    { icon: HeartHandshake, t: 'Support until placed', d: 'Career coaching for up to 12 months after graduation.' },
  ]

  return (
    <>
      <PageHero eyebrow="About WissensTecknik" title="We turn ambitious learners into job-ready professionals." sub="A careers school built by engineers, analysts and designers — for people who want to do the work, not just watch it." />

      <section className="container-x py-24 sm:py-32">
        <div className="grid gap-10 lg:grid-cols-[200px_1fr]">
          <p className="eyebrow pt-3">Our mission</p>
          <MissionText />
        </div>
      </section>

      <section className="container-x">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
          {[
            [stats.learners, '+', 'Learners trained'],
            [stats.mentors, '+', 'Industry mentors'],
            [stats.partners, '+', 'Hiring partners'],
            [stats.placementRate, '%', 'Placement rate'],
          ].map(([v, s, l], i) => (
            <Reveal key={l as string} delay={i * 0.05} className="bg-surface p-6 sm:p-8">
              <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                <Counter value={v as number} suffix={<span className="text-brand">{s}</span>} />
              </p>
              <p className="mt-2 text-sm text-muted">{l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-24 sm:py-32">
        <SectionHeader eyebrow="Teaching methodology" title="The WissensTecknik learning loop." sub="Every week runs the same five-stage loop. It is how a beginner becomes someone a team trusts with production work." />
        <div className="mt-16">
          <LearningLoop />
        </div>
      </section>

      <section className="border-y border-line bg-surface/60 py-24">
        <div className="container-x">
          <SectionHeader eyebrow="What we believe" title="Four promises we keep." />
          <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <RevealItem key={v.t}>
                <div className="group h-full rounded-2xl border border-line bg-surface p-6 transition duration-500 hover:-translate-y-1 hover:shadow-lift">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <v.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight">{v.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{v.d}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section id="mentors" className="container-x scroll-mt-28 py-24 sm:py-32">
        <SectionHeader
          eyebrow="Mentors"
          title="Learn from people who do this every day."
          sub="120+ mentors from product companies, banks and startups. Click a mentor to see their full profile."
        />
        <Reveal className="mt-10 overflow-x-auto scrollbar-none">
          <PillTabs ariaLabel="Mentor domain" value={domain} onChange={setDomain} items={[{ value: 'All' as const, label: 'All' }, ...categories.map((c) => ({ value: c, label: c }))]} />
        </Reveal>
        <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((m) => (
              <motion.div key={m.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease: ease.out, layout: spring.layout }}>
                <MentorCard mentor={m} onOpen={() => setSelected(m)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="container-x pb-24">
        <Reveal>
          <div data-theme="dark" className="relative overflow-hidden rounded-[2rem] bg-ink-900 p-10 text-fg sm:p-14">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(var(--brand)/0.4),transparent_60%)]" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-display-sm font-bold">Want to learn with them?</h2>
                <p className="mt-2 max-w-xl text-fg/65">Sit in on a real live class for free and meet your future mentor before you decide.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button to="/contact" size="lg" iconRight={<ArrowRight className="size-4" />}>
                  Book a free demo
                </Button>
                <Button to="/courses" size="lg" variant="outline">
                  Browse programs
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <MentorProfile mentor={selected} onClose={() => setSelected(null)} />
    </>
  )
}
