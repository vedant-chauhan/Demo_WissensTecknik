import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  Clock,
  Download,
  FileCode2,
  FlaskConical,
  GraduationCap,
  Infinity as InfinityIcon,
  Lock,
  Mic,
  PlayCircle,
  Radio,
  Star,
  Trophy,
  Users,
  Video,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { cohortDates, courses, emi, getCourse, totalHours, totalLessons, type Course, type LessonType } from '@/data/courses'
import { getMentor } from '@/data/people'
import { faqs } from '@/data/site'
import { celebrateFrom } from '@/lib/confetti'
import { fmtDate } from '@/lib/dates'
import { draw, ease, spring } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { useMediaQuery } from '@/lib/hooks'
import { useNavHidden } from '@/lib/navState'
import { cn, formatINR, formatNumber } from '@/lib/utils'
import { useApp } from '@/store/app-store'
import { useToast } from '@/store/toast'
import { CourseCard } from '@/components/site/Cards'
import { AccordionItem } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { Certificate } from '@/components/ui/Certificate'
import { CourseCover } from '@/components/ui/CourseCover'
import { Modal } from '@/components/ui/Overlay'
import { ProgressBar } from '@/components/ui/Progress'
import { Reveal, RevealGroup, RevealItem, SplitText } from '@/components/ui/Reveal'
import { Tilt } from '@/components/ui/SpotlightCard'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, Badge } from '@/components/ui/primitives'
import NotFound from './NotFound'

const lessonIcon: Record<LessonType, typeof Video> = { video: PlayCircle, live: Radio, lab: FlaskConical, quiz: CircleCheck, project: Trophy }
const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'projects', label: 'Projects' },
  { id: 'mentor', label: 'Mentor' },
  { id: 'certificate', label: 'Certificate' },
  { id: 'faq', label: 'FAQ' },
]

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-140px 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

function scrollTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(el, { offset: -150 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 150, behavior: 'smooth' })
}

function ToolChip({ name }: { name: string }) {
  return (
    <span className="group inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-card">
      <span className="flex size-6 items-center justify-center rounded-md bg-surface-2 font-mono text-[10px] font-bold text-fg/70 transition group-hover:bg-brand group-hover:text-white">
        {name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}
      </span>
      {name}
    </span>
  )
}

function EnrolCard({ course, onEnrol, onPreview }: { course: Course; onEnrol: () => void; onPreview: () => void }) {
  const toast = useToast()
  const [plan, setPlan] = useState<'full' | 'emi'>('emi')
  const dates = cohortDates(course)
  const [cohort, setCohort] = useState(0)
  const filled = Math.round(((course.seatsTotal - course.seatsLeft) / course.seatsTotal) * 100)
  const includes = [
    [Video, `${course.hoursPerWeek * 4}+ live hours / month`],
    [FileCode2, `${course.projects.length} capstone projects + 9 labs`],
    [Mic, '25 mock interview rounds'],
    [Award, 'Verified certificate'],
    [InfinityIcon, 'Lifetime access to recordings'],
  ] as const

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-lift">
      <button onClick={onPreview} className="group relative block aspect-video w-full overflow-hidden" aria-label="Watch program preview">
        <CourseCover course={course} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" showGlyph={false} />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="relative flex size-16 items-center justify-center rounded-full bg-white/90 text-ink-950 shadow-lift transition-transform duration-300 group-hover:scale-110">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-white/60" />
            <PlayCircle className="relative size-7" />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-ink-950/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">Watch 60-sec preview</span>
      </button>
      <div className="p-6">
        <PillTabs
          fullWidth
          size="sm"
          value={plan}
          onChange={setPlan}
          ariaLabel="Payment plan"
          items={[
            { value: 'emi', label: 'No-cost EMI' },
            { value: 'full', label: 'Pay in full' },
          ]}
        />
        <div className="mt-5 h-[68px]">
          <AnimatePresence mode="wait" initial={false}>
            {plan === 'emi' ? (
              <motion.div key="emi" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                <p className="font-display text-4xl font-extrabold tracking-tight">
                  {formatINR(emi(course))}
                  <span className="text-base font-medium text-muted">/month</span>
                </p>
                <p className="mt-1 text-sm text-muted">for {course.emiMonths} months · 0% interest · total {formatINR(course.price)}</p>
              </motion.div>
            ) : (
              <motion.div key="full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                <p className="flex items-baseline gap-3 font-display text-4xl font-extrabold tracking-tight">
                  {formatINR(Math.round(course.price * 0.92))}
                  <span className="text-base font-medium text-muted line-through">{formatINR(course.price)}</span>
                </p>
                <p className="mt-1 text-sm font-medium text-accent-ink">Save 8% when you pay upfront</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium">Choose your cohort</legend>
          <div className="grid gap-2">
            {dates.map((d, i) => (
              <label
                key={i}
                className={cn(
                  'relative flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition',
                  cohort === i ? 'border-brand bg-brand/[0.06]' : 'border-line hover:border-fg/20',
                )}
              >
                <input type="radio" name="cohort" className="sr-only" checked={cohort === i} onChange={() => setCohort(i)} />
                <span className={cn('flex size-4 items-center justify-center rounded-full border-2 transition', cohort === i ? 'border-brand' : 'border-line')}>
                  {cohort === i && <motion.span layoutId="cohort-dot" className="size-2 rounded-full bg-brand" transition={spring.snappy} />}
                </span>
                <CalendarDays className="size-4 text-muted" />
                <span className="font-medium">{fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                <span className="ml-auto text-xs text-muted">{i === 0 ? `${course.seatsLeft} seats left` : i === 1 ? 'Filling fast' : 'Open'}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>Next cohort {filled}% full</span>
            <span>{course.seatsTotal} seats</span>
          </div>
          <ProgressBar value={filled} tone="warn" height={6} label="Seats filled" />
        </div>

        <div className="mt-6 grid gap-2.5">
          <Button size="lg" onClick={onEnrol} iconRight={<ArrowRight className="size-4" />}>
            Enrol now
          </Button>
          <Button size="lg" variant="outline" to={`/contact?course=${course.slug}`}>
            Book a free demo class
          </Button>
        </div>
        <button
          onClick={() => toast({ title: 'Brochure on its way', body: `The ${course.short} syllabus PDF has been emailed to you.` })}
          className="mx-auto mt-4 flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-fg"
        >
          <Download className="size-4" /> Download brochure
        </button>

        <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
          {includes.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-3 text-fg/80">
              <Icon className="size-4 text-brand" /> {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function PreviewModal({ course, open, onClose }: { course: Course; open: boolean; onClose: () => void }) {
  const frames = [
    { k: `${course.months} months`, s: 'of live, mentor-led learning' },
    { k: `${totalLessons(course)} lessons`, s: `${course.modules.length} modules · ${totalHours(course)} hours of content` },
    { k: `${course.projects.length} capstones`, s: course.projects.map((p) => p.title).join(' · ') },
    { k: `${course.placementRate}% placed`, s: `Avg. hike ${course.avgHike}% · ${course.roles[0]} and more` },
  ]
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!open) return setI(0)
    const id = window.setInterval(() => setI((v) => (v + 1) % frames.length), 2200)
    return () => window.clearInterval(id)
  }, [open, frames.length])
  return (
    <Modal open={open} onClose={onClose} label={`${course.title} preview`} className="max-w-3xl overflow-hidden p-0" theme="dark">
      <div className="relative aspect-video">
        <CourseCover course={course} className="absolute inset-0" showGlyph={false} />
        <div className="absolute inset-0 bg-ink-950/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center text-white">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }} transition={{ duration: 0.6, ease: ease.out }}>
              <p className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">{frames[i].k}</p>
              <p className="mt-3 text-white/75 sm:text-lg">{frames[i].s}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="absolute inset-x-6 bottom-5 flex gap-1.5">
          {frames.map((_, k) => (
            <div key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              {k === i && <motion.div className="h-full bg-white" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.2, ease: 'linear' }} />}
              {k < i && <div className="h-full w-full bg-white" />}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 p-5 text-fg">
        <div>
          <p className="font-display font-bold">{course.title}</p>
          <p className="text-sm text-muted">{course.mode}</p>
        </div>
        <Button onClick={onClose} variant="outline" size="sm">
          Close
        </Button>
      </div>
    </Modal>
  )
}

export default function CourseDetail() {
  const { slug } = useParams()
  const course = getCourse(slug)
  usePageTitle(course?.title ?? 'Course')
  const navigate = useNavigate()
  const { dispatch } = useApp()
  const [open, setOpen] = useState<Set<number>>(new Set([0]))
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [enrol, setEnrol] = useState<'idle' | 'confirm' | 'done'>('idle')
  const [preview, setPreview] = useState(false)
  const confirmRef = useRef<HTMLDivElement>(null)
  const ids = useMemo(() => sections.map((s) => s.id), [])
  const active = useScrollSpy(ids)
  const navHidden = useNavHidden()
  const navOffset = useMediaQuery('(min-width: 640px)') ? 84 : 70

  if (!course) return <NotFound />
  const mentor = getMentor(course.mentorId)
  const related = courses.filter((c) => c.category === course.category && c.slug !== course.slug).slice(0, 3)
  const allOpen = open.size === course.modules.length

  const stats = [
    [Star, `${course.rating} (${formatNumber(course.reviews)} reviews)`],
    [Users, `${formatNumber(course.learners)} learners`],
    [Clock, `${course.months} months · ${course.hoursPerWeek} hrs/week`],
    [GraduationCap, course.level],
    [Radio, course.mode],
  ] as const

  return (
    <>
      {/* Hero */}
      <section data-theme="dark" className="relative overflow-hidden bg-ink-950 pb-14 pt-32 text-fg sm:pt-40 lg:pb-24">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <CourseCover course={course} className="absolute inset-0 opacity-60 [mask-image:linear-gradient(to_left,#000,transparent_70%)]" showGlyph={false} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/40" />
        <div className="container-x relative">
          <div className="lg:max-w-[calc(100%-420px)]">
            <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-fg/55">
              <Link to="/courses" className="hover:text-fg">
                Courses
              </Link>
              <ChevronRight className="size-3.5" />
              <Link to={`/courses?cat=${encodeURIComponent(course.category)}`} className="hover:text-fg">
                {course.category}
              </Link>
            </motion.nav>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-5 flex flex-wrap gap-2">
              {course.bestseller && <Badge className="bg-warn/20 text-warn">Bestseller</Badge>}
              <Badge className="bg-white/10 text-fg/85">{course.category}</Badge>
              <Badge className="bg-accent/15 text-accent" dot>
                {course.placementRate}% placement rate
              </Badge>
            </motion.div>
            <h1 className="mt-5 font-display text-display-lg font-extrabold text-balance">
              <SplitText text={course.title} delay={0.2} />
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease: ease.out }} className="mt-5 max-w-2xl text-lg leading-relaxed text-fg/70">
              {course.tagline}
            </motion.p>
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-fg/70">
              {stats.map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-2">
                  <Icon className={cn('size-4', Icon === Star ? 'fill-warn text-warn' : 'text-brand')} />
                  {t}
                </li>
              ))}
            </motion.ul>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-8 flex items-center gap-3">
              <Avatar name={mentor.name} hue={mentor.hue} size={40} />
              <p className="text-sm text-fg/70">
                Led by <span className="font-semibold text-fg">{mentor.name}</span>, {mentor.role} at {mentor.company}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-10 pb-24 lg:grid-cols-[1fr_380px] lg:gap-14">
        {/* Main column */}
        <div className="min-w-0">
          <motion.div
            animate={{ top: navHidden ? 0 : navOffset }}
            transition={{ duration: 0.5, ease: ease.out }}
            className="sticky z-20 -mx-4 border-b border-line bg-bg/90 px-4 backdrop-blur-xl lg:mx-0 lg:px-0"
          >
            <nav className="flex gap-1 overflow-x-auto py-3 scrollbar-none" aria-label="Sections">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={cn('relative shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors', active === s.id ? 'text-fg' : 'text-muted hover:text-fg')}
                >
                  {active === s.id && <motion.span layoutId="detail-spy" transition={spring.snappy} className="absolute inset-0 rounded-full border border-line bg-surface shadow-card" />}
                  <span className="relative">{s.label}</span>
                </button>
              ))}
            </nav>
          </motion.div>

          {/* Overview */}
          <section id="overview" className="scroll-mt-40 pt-12">
            <Reveal>
              <h2 className="font-display text-display-sm font-bold">What you’ll be able to do</h2>
            </Reveal>
            <RevealGroup className="mt-6 grid gap-3 sm:grid-cols-2">
              {course.outcomes.map((o) => (
                <RevealItem key={o}>
                  <div className="flex h-full gap-3 rounded-2xl border border-line bg-surface p-4">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-ink">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <p className="text-[15px] leading-relaxed">{o}</p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
            <Reveal className="mt-12">
              <h3 className="font-display text-xl font-bold tracking-tight">Tools you’ll use</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.tools.map((t) => (
                  <ToolChip key={t} name={t} />
                ))}
              </div>
            </Reveal>
            <Reveal className="mt-10">
              <h3 className="font-display text-xl font-bold tracking-tight">Roles you can target</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.roles.map((r) => (
                  <span key={r} className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-medium text-brand">
                    <Briefcase className="size-4" /> {r}
                  </span>
                ))}
              </div>
            </Reveal>
          </section>

          {/* Curriculum */}
          <section id="curriculum" className="scroll-mt-40 pt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Reveal>
                <h2 className="font-display text-display-sm font-bold">Curriculum</h2>
                <p className="mt-2 text-muted">
                  {course.modules.length} modules · {totalLessons(course)} lessons · {totalHours(course)} hours of guided learning
                </p>
              </Reveal>
              <Button variant="outline" size="sm" onClick={() => setOpen(allOpen ? new Set() : new Set(course.modules.map((_, i) => i)))}>
                {allOpen ? 'Collapse all' : 'Expand all'}
              </Button>
            </div>
            <div className="relative mt-8">
              <div className="absolute bottom-6 left-[19px] top-6 w-px bg-line" aria-hidden />
              <RevealGroup className="space-y-3" stagger={0.05}>
                {course.modules.map((m, i) => {
                  const isOpen = open.has(i)
                  return (
                    <RevealItem key={m.id}>
                      <div className="relative pl-12">
                        <span
                          className={cn(
                            'absolute left-0 top-5 flex size-10 items-center justify-center rounded-full border font-mono text-xs font-semibold transition-colors duration-300',
                            isOpen ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-muted',
                          )}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <AccordionItem
                          open={isOpen}
                          onToggle={() =>
                            setOpen((s) => {
                              const n = new Set(s)
                              if (n.has(i)) n.delete(i)
                              else n.add(i)
                              return n
                            })
                          }
                          className={cn('rounded-2xl border bg-surface transition-[border-color,box-shadow] duration-300', isOpen ? 'border-brand/30 shadow-card' : 'border-line')}
                          headerClassName="p-5"
                          header={
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                                {m.weeks} · {m.lessons.length} lessons
                              </p>
                              <p className="mt-1 font-display text-lg font-bold tracking-tight">{m.title}</p>
                              <p className="mt-0.5 text-sm text-muted">{m.summary}</p>
                            </div>
                          }
                        >
                          <ul className="border-t border-line px-3 py-2">
                            {m.lessons.map((l, j) => {
                              const Icon = lessonIcon[l.type]
                              const free = i === 0 && j === 0
                              return (
                                <motion.li
                                  key={l.id}
                                  initial={{ opacity: 0, x: -8 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.04 * j, duration: 0.3 }}
                                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm hover:bg-fg/[0.03]"
                                >
                                  <Icon className={cn('size-4 shrink-0', l.type === 'live' ? 'text-danger' : l.type === 'project' ? 'text-warn' : 'text-brand')} />
                                  <span className="min-w-0 flex-1 truncate">{l.title}</span>
                                  <span className="hidden rounded-full bg-surface-2 px-2 py-0.5 text-[11px] capitalize text-muted sm:inline">{l.type}</span>
                                  {free ? (
                                    <button onClick={() => setPreview(true)} className="text-xs font-semibold text-brand hover:underline">
                                      Preview
                                    </button>
                                  ) : (
                                    <Lock className="size-3.5 text-muted/60" />
                                  )}
                                  <span className="w-14 text-right text-xs text-muted tabular">{l.minutes} min</span>
                                </motion.li>
                              )
                            })}
                          </ul>
                        </AccordionItem>
                      </div>
                    </RevealItem>
                  )
                })}
              </RevealGroup>
            </div>
          </section>

          {/* Projects */}
          <section id="projects" className="scroll-mt-40 pt-20">
            <Reveal>
              <h2 className="font-display text-display-sm font-bold">Projects you’ll ship</h2>
              <p className="mt-2 text-muted">Scoped like real tickets, reviewed like real pull requests.</p>
            </Reveal>
            <RevealGroup className="mt-8 grid gap-4 md:grid-cols-3">
              {course.projects.map((p, i) => (
                <RevealItem key={p.title}>
                  <div className="group h-full rounded-2xl border border-line bg-surface p-5 transition duration-500 hover:-translate-y-1 hover:shadow-lift">
                    <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-xl">
                      <CourseCover course={{ ...course, slug: `${course.slug}-p${i}` }} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" showGlyph={false} />
                      <span className="absolute left-3 top-3 rounded-full bg-ink-950/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur">Project {i + 1}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold tracking-tight">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.stack.map((s) => (
                        <span key={s} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-fg/75">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </section>

          {/* Mentor */}
          <section id="mentor" className="scroll-mt-40 pt-20">
            <Reveal>
              <h2 className="font-display text-display-sm font-bold">Your lead mentor</h2>
            </Reveal>
            <Reveal className="mt-8">
              <div className="grid overflow-hidden rounded-3xl border border-line bg-surface md:grid-cols-[260px_1fr]">
                <div className="relative flex flex-col items-center justify-center gap-4 p-8" style={{ background: `linear-gradient(160deg, ${mentor.hue[0]}, ${mentor.hue[1]})` }}>
                  <div className="absolute inset-0 bg-grid opacity-20" />
                  <Avatar name={mentor.name} hue={['#ffffff33', '#ffffff10']} size={112} className="relative ring-4 ring-white/25" />
                  <div className="relative text-center text-white">
                    <p className="font-display text-xl font-bold">{mentor.name}</p>
                    <p className="text-sm text-white/80">
                      {mentor.role}, {mentor.company}
                    </p>
                  </div>
                </div>
                <div className="p-6 sm:p-8">
                  <p className="text-[15px] leading-relaxed text-fg/85">{mentor.bio}</p>
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    {[
                      [`${mentor.years} yrs`, 'Industry'],
                      [formatNumber(mentor.learners), 'Learners'],
                      [`${mentor.rating}★`, 'Rating'],
                    ].map(([v, k]) => (
                      <div key={k} className="rounded-xl bg-surface-2 p-3 text-center">
                        <p className="font-display text-lg font-bold">{v}</p>
                        <p className="text-xs text-muted">{k}</p>
                      </div>
                    ))}
                  </div>
                  <ol className="relative mt-6 space-y-4 border-l border-line pl-5">
                    {mentor.experience.map((e, i) => (
                      <li key={e.org + e.period} className="relative">
                        <span className={cn('absolute -left-[25px] top-1.5 size-2.5 rounded-full ring-4 ring-surface', i === 0 ? 'bg-brand' : 'bg-line')} />
                        <p className="text-sm font-semibold">
                          {e.role} · <span className="font-normal text-muted">{e.org}</span>
                        </p>
                        <p className="text-xs text-muted">{e.period}</p>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                    <BookOpen className="size-4" /> {mentor.education}
                  </p>
                </div>
              </div>
            </Reveal>
          </section>

          {/* Certificate */}
          <section id="certificate" className="scroll-mt-40 pt-20">
            <div className="grid items-center gap-10 md:grid-cols-[1fr_1.1fr]">
              <Reveal>
                <h2 className="font-display text-display-sm font-bold">A certificate that shows the work</h2>
                <p className="mt-3 leading-relaxed text-muted">Every certificate is verifiable online and links to the projects you shipped — so recruiters see what you built, not just that you finished.</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {['Unique verification ID & QR', 'Lists your reviewed capstone projects', 'One-click share to LinkedIn'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <Check className="size-4 text-accent-ink" strokeWidth={3} /> {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.1}>
                <Tilt className="rounded-2xl" max={8}>
                  <Certificate name="Your Name Here" course={course.title} date={fmtDate(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })} mentor={mentor.name} id={`WT-${course.slug.slice(0, 3).toUpperCase()}-0042`} />
                </Tilt>
                <p className="mt-3 text-center text-xs text-muted">Move your cursor over the certificate</p>
              </Reveal>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-40 pt-20">
            <Reveal>
              <h2 className="font-display text-display-sm font-bold">Frequently asked</h2>
            </Reveal>
            <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
              {faqs.slice(0, 5).map((f, i) => (
                <AccordionItem key={f.q} open={faqOpen === i} onToggle={() => setFaqOpen(faqOpen === i ? null : i)} headerClassName="px-5 py-4" header={<p className="font-medium">{f.q}</p>}>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
                </AccordionItem>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky enrolment card */}
        <aside className="relative hidden lg:block">
          <div className="sticky top-[104px] -mt-[300px]">
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: ease.out, delay: 0.3 }}>
              <EnrolCard course={course} onEnrol={() => setEnrol('confirm')} onPreview={() => setPreview(true)} />
            </motion.div>
          </div>
        </aside>
        <div className="lg:hidden">
          <EnrolCard course={course} onEnrol={() => setEnrol('confirm')} onPreview={() => setPreview(true)} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface/50 py-20">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-display-sm font-bold">More in {course.category}</h2>
              <Button to={`/courses?cat=${encodeURIComponent(course.category)}`} variant="ghost" iconRight={<ArrowRight className="size-4" />}>
                View all
              </Button>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <CourseCard key={c.slug} course={c} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="h-20 lg:hidden" aria-hidden />
      {/* Mobile sticky price bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-surface/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div>
          <p className="font-display text-lg font-bold leading-tight">{formatINR(emi(course))}/mo</p>
          <p className="text-xs text-muted">or {formatINR(course.price)} · starts {fmtDate(cohortDates(course)[0])}</p>
        </div>
        <Button onClick={() => setEnrol('confirm')}>Enrol now</Button>
      </div>

      <PreviewModal course={course} open={preview} onClose={() => setPreview(false)} />

      <Modal open={enrol !== 'idle'} onClose={() => setEnrol('idle')} label="Enrolment">
        <AnimatePresence mode="wait" initial={false}>
          {enrol === 'confirm' ? (
            <motion.div key="c" exit={{ opacity: 0, x: -20 }} className="p-7">
              <p className="eyebrow">Reserve your seat</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">{course.title}</h3>
              <p className="mt-2 text-sm text-muted">Cohort starting {fmtDate(cohortDates(course)[0], { weekday: 'long', day: 'numeric', month: 'long' })}. A ₹2,000 refundable deposit holds your seat for 7 days.</p>
              <div className="mt-6 space-y-2 rounded-2xl bg-surface-2 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Program fee</span>
                  <span className="font-medium">{formatINR(course.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">No-cost EMI</span>
                  <span className="font-medium">
                    {formatINR(emi(course))} × {course.emiMonths}
                  </span>
                </div>
                <div className="flex justify-between border-t border-line pt-2">
                  <span className="font-semibold">Due today</span>
                  <span className="font-semibold">₹2,000</span>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setEnrol('idle')}>
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setEnrol('done')
                    window.setTimeout(() => celebrateFrom(confirmRef.current), 250)
                  }}
                >
                  Reserve seat (demo)
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="d" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-7 text-center">
              <div ref={confirmRef} className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent/15 text-accent-ink">
                <motion.svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={draw(0)} animate={draw(1)} transition={{ duration: 0.5, delay: 0.15 }} />
                </motion.svg>
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">Seat reserved!</h3>
              <p className="mt-2 text-sm text-muted">Welcome to {course.short} · Cohort 15. Your onboarding kit and mentor intro are waiting in the student portal.</p>
              <div className="mt-6 grid gap-2">
                <Button
                  onClick={() => {
                    dispatch({ type: 'login', role: 'student' })
                    navigate('/app')
                  }}
                  iconRight={<ArrowRight className="size-4" />}
                >
                  Go to my dashboard
                </Button>
                <Button variant="ghost" onClick={() => setEnrol('idle')}>
                  Keep exploring
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Modal>
    </>
  )
}
