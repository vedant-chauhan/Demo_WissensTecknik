import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, FlaskConical, Hammer, ListChecks, PlayCircle, Radio, Star, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cohortDates, courses, emi, totalHours, totalLessons, type Course, type LessonType } from '@/data/courses'
import { getMentor } from '@/data/people'
import { celebrateFrom } from '@/lib/confetti'
import { fmtDate } from '@/lib/dates'
import { useEscape, useLockBodyScroll } from '@/lib/hooks'
import { cn, formatINR } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { CourseCover } from '@/components/ui/CourseCover'
import { AccordionItem } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { MeshArt, Monogram } from '@/components/site/Art'
import { Sparkle } from '@/components/fx/Scribble'

const ease = [0.76, 0, 0.24, 1] as const
const lessonIcon: Record<LessonType, typeof PlayCircle> = { video: PlayCircle, live: Radio, lab: FlaskConical, quiz: ListChecks, project: Hammer }

function Block({ n, title, children, className }: { n: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('border-t border-fg/15 pt-8', className)}>
      <p className="label flex items-center gap-3">
        <span>({n})</span>
        <span className="h-px w-10 bg-current opacity-40" />
        <span>{title}</span>
      </p>
      <div className="mt-8">{children}</div>
    </section>
  )
}

/**
 * Full-screen program page. The card's cover morphs into the header (shared layoutId), the
 * URL carries ?course=slug so it's linkable and the back button closes it.
 */
export function CourseTakeover({ course, onClose, onNavigate }: { course: Course; onClose: () => void; onNavigate: (slug: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const reserveBtn = useRef<HTMLDivElement>(null)
  const toast = useToast()
  const [openModule, setOpenModule] = useState(0)
  const [cohort, setCohort] = useState(0)
  const [reserved, setReserved] = useState<Record<string, boolean>>({})
  const [pastCover, setPastCover] = useState(false)
  const mentor = getMentor(course.mentorId)
  const dates = cohortDates(course)
  const idx = courses.findIndex((c) => c.slug === course.slug)
  const prev = courses[(idx - 1 + courses.length) % courses.length]
  const next = courses[(idx + 1) % courses.length]
  const held = reserved[course.slug]

  useLockBodyScroll(true)
  useEscape(onClose)
  useEffect(() => closeBtn.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
    setOpenModule(0)
    setCohort(0)
  }, [course.slug])

  const reserve = () => {
    if (held) return
    celebrateFrom(reserveBtn.current)
    setReserved((r) => ({ ...r, [course.slug]: true }))
    toast({ title: 'Seat held for 48 hours', body: `${course.short} · cohort starting ${fmtDate(dates[cohort])}. A counsellor will call you today.`, tone: 'success' })
  }

  const stats = [
    ['Duration', `${course.months} months`],
    ['Weekly', `${course.hoursPerWeek} hours`],
    ['Format', course.mode],
    ['Placed', `${course.placementRate}%`],
    ['Avg. hike', `${course.avgHike}%`],
    ['Rating', `${course.rating} ★ (${course.reviews.toLocaleString('en-IN')})`],
  ]

  return createPortal(
    <motion.div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label={course.title}>
      <motion.div className="absolute inset-0 bg-paper" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.5 } }} exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.25 } }} />
      <div ref={scroller} data-lenis-prevent data-theme="paper" className="absolute inset-0 overflow-y-auto overscroll-contain text-fg" onScroll={(e) => setPastCover(e.currentTarget.scrollTop > window.innerHeight * 0.45)}>
        {/* cover header */}
        <div className="relative h-[64svh] min-h-[440px] p-2.5 sm:p-4">
          <motion.div layoutId={`cover-${course.slug}`} className="relative h-full overflow-hidden rounded-[32px]" transition={{ duration: 0.85, ease }}>
            <CourseCover course={course} showGlyph={false} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
          </motion.div>
          <motion.div
            key={course.slug}
            className="pointer-events-none absolute inset-2.5 flex flex-col justify-between p-6 text-white sm:inset-4 sm:p-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {/* right padding keeps the label clear of the fixed Close button */}
            <p className="pr-28 font-mono text-[11px] uppercase tracking-[0.18em] text-white/80">
              Program {String(idx + 1).padStart(2, '0')} / {courses.length} — {course.category} · {course.level}
            </p>
            <div>
              <h2 className="max-w-5xl font-display text-[clamp(2.75rem,7.5vw,8rem)] font-[680] leading-[0.88] tracking-[-0.055em]">{course.title}</h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{course.tagline}</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          key={`body-${course.slug}`}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, y: 40, transition: { duration: 0.25 } }}
        >
          {/* stat strip */}
          <div className="container-x">
            <dl className="grid grid-cols-2 border-b border-fg/15 sm:grid-cols-3 xl:grid-cols-6">
              {stats.map(([k, v]) => (
                <div key={k} className="border-fg/15 py-6 pr-4 [&:not(:last-child)]:xl:border-r xl:pl-5 xl:first:pl-0">
                  <dt className="label">{k}</dt>
                  <dd className="mt-2 font-display text-xl font-[600] tracking-[-0.03em]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="container-x grid gap-14 py-16 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-16">
            <div className="space-y-20">
              <Block n="01" title="What you’ll be able to do">
                <ol className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
                  {course.outcomes.map((o, i) => (
                    <li key={o} className="flex gap-5">
                      <span className="w-[1.35em] shrink-0 font-display text-4xl font-[700] leading-none tracking-[-0.05em] text-electric tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span className="pt-1 text-[17px] leading-snug">{o}</span>
                    </li>
                  ))}
                </ol>
              </Block>

              <Block n="02" title={`Curriculum · ${course.modules.length} modules · ${totalLessons(course)} sessions · ~${totalHours(course)} hrs`}>
                <div className="border-t border-fg">
                  {course.modules.map((m, i) => (
                    <AccordionItem
                      key={m.id}
                      open={openModule === i}
                      onToggle={() => setOpenModule(openModule === i ? -1 : i)}
                      className="border-b border-fg/20"
                      headerClassName="py-6 group"
                      header={
                        <div className="flex items-baseline gap-5">
                          <span className="font-mono text-xs text-muted">M{i + 1}</span>
                          <span className="flex-1 font-display text-[clamp(1.35rem,2.4vw,2.2rem)] font-[620] leading-tight tracking-[-0.035em] transition-transform duration-500 ease-expo group-hover:translate-x-2">{m.title}</span>
                          <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:block">{m.weeks}</span>
                        </div>
                      }
                    >
                      <div className="pb-7 pl-0 sm:pl-12">
                        <p className="max-w-xl text-muted">{m.summary}</p>
                        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                          {m.lessons.map((l) => {
                            const Icon = lessonIcon[l.type]
                            return (
                              <li key={l.id} className="flex items-center gap-3 rounded-2xl bg-fg/[0.045] px-4 py-3 text-[15px]">
                                <Icon className={cn('size-4 shrink-0', l.type === 'live' ? 'text-flare' : l.type === 'project' ? 'text-electric' : 'text-muted')} />
                                <span className="min-w-0 flex-1 truncate">{l.title}</span>
                                <span className="font-mono text-[11px] text-muted">{l.minutes}m</span>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    </AccordionItem>
                  ))}
                </div>
              </Block>

              <Block n="03" title="What you’ll ship">
                <div className="grid gap-4 md:grid-cols-3">
                  {course.projects.map((p, i) => (
                    <div key={p.title} data-theme="ink" className="group flex min-h-[260px] flex-col rounded-[26px] bg-ink-2 p-6 text-fg transition-transform duration-700 ease-expo hover:-translate-y-2 hover:-rotate-1">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mint">Project {String(i + 1).padStart(2, '0')}</span>
                      <h4 className="mt-4 font-display text-2xl font-[640] leading-tight tracking-[-0.035em]">{p.title}</h4>
                      <p className="mt-3 text-[15px] leading-relaxed text-fg/65">{p.desc}</p>
                      <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                        {p.stack.map((s) => (
                          <span key={s} className="rounded-full border border-fg/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-fg/80">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Block>

              <Block n="04" title="Toolkit">
                <div className="flex flex-wrap gap-2.5">
                  {course.tools.map((t, i) => (
                    <span
                      key={t}
                      className={cn(
                        'rounded-full px-5 py-2.5 font-display text-lg font-[560] tracking-[-0.02em] transition-transform duration-500 ease-expo hover:-rotate-3 hover:scale-110',
                        ['bg-electric text-white', 'bg-mint text-ink', 'border border-fg/25', 'bg-lilac text-ink', 'bg-ink text-paper', 'bg-sun text-ink'][i % 6],
                      )}
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <p className="mt-8 font-serif text-2xl italic text-fg/80">
                  Roles our grads land: <span className="not-italic text-fg">{course.roles.join(' · ')}</span>
                </p>
              </Block>

              <Block n="05" title="Your mentor, start to finish">
                <div className="grid gap-6 sm:grid-cols-[220px_1fr] sm:items-end">
                  <MeshArt seed={mentor.name} hue={mentor.hue} className="flex aspect-[4/5] items-end rounded-[26px] p-5">
                    <Monogram name={mentor.name} className="relative text-7xl" />
                  </MeshArt>
                  <div>
                    <p className="font-display text-4xl font-[650] tracking-[-0.045em]">{mentor.name}</p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                      {mentor.role} · {mentor.company} · {mentor.years} yrs
                    </p>
                    <p className="mt-5 max-w-lg font-serif text-2xl italic leading-snug">“{mentor.bio}”</p>
                    <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                      <Star className="size-4 fill-sun text-sun" /> {mentor.rating} from {mentor.learners.toLocaleString('en-IN')} learners · {mentor.sessions} sessions
                    </p>
                  </div>
                </div>
              </Block>
            </div>

            {/* sticky price card */}
            <aside className="lg:relative">
              <div data-theme="ink" className="rounded-[30px] bg-ink p-6 text-fg shadow-lift sm:p-8 lg:sticky lg:top-28">
                <p className="label">Pick a cohort</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {dates.map((d, i) => (
                    <button key={i} onClick={() => setCohort(i)} className="relative rounded-2xl border border-fg/15 px-2 py-3 text-center" aria-pressed={cohort === i}>
                      {cohort === i && <motion.span layoutId="cohort-pill" className="absolute inset-0 rounded-2xl bg-mint" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                      <span className={cn('relative block font-display text-lg font-[640] tracking-[-0.03em]', cohort === i && 'text-ink')}>{fmtDate(d)}</span>
                      <span className={cn('relative block font-mono text-[10px] uppercase tracking-wider', cohort === i ? 'text-ink/70' : 'text-muted')}>{i === 0 ? 'Next' : i === 1 ? 'Then' : 'Later'}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-8">
                  <p className="font-display text-5xl font-[680] tracking-[-0.05em]">{formatINR(course.price)}</p>
                  <p className="mt-2 text-fg/70">
                    or <span className="text-mint">{formatINR(emi(course))}/mo</span> for {course.emiMonths} months · 0% interest
                  </p>
                </div>
                <div className="mt-7">
                  <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-flare">{course.seatsLeft} seats left</span>
                    <span className="text-muted">of {course.seatsTotal}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fg/10">
                    <motion.div className="h-full rounded-full bg-flare" initial={{ width: 0 }} animate={{ width: `${(1 - course.seatsLeft / course.seatsTotal) * 100}%` }} transition={{ duration: 1.4, delay: 0.9, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                </div>
                <div ref={reserveBtn} className="mt-8 grid gap-3">
                  <Button variant={held ? 'paper' : 'mint'} size="lg" onClick={reserve} className="w-full" iconRight={held ? <Check className="size-4" /> : <ArrowUpRight className="size-4" />}>
                    {held ? 'Seat held · 48h' : 'Reserve my seat'}
                  </Button>
                  <Button to={`/contact?course=${course.slug}`} variant="outline" size="lg" className="w-full">
                    Talk to a counsellor
                  </Button>
                </div>
                <ul className="mt-7 space-y-2.5 text-sm text-fg/70">
                  {['7-day no-questions refund', 'Career coach for 12 months', 'Verifiable project certificate'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <Sparkle className="size-3 text-mint" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* prev / next */}
          <div className="container-x grid gap-px border-t border-fg/15 pb-10 sm:grid-cols-2">
            {[
              [prev, 'Previous', ArrowLeft],
              [next, 'Next', ArrowRight],
            ].map(([c, l, Icon]) => {
              const cc = c as Course
              const I = Icon as typeof ArrowLeft
              return (
                <button key={l as string} onClick={() => onNavigate(cc.slug)} className={cn('group flex items-center gap-5 py-10', l === 'Next' && 'sm:flex-row-reverse sm:text-right')}>
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-fg/20 transition-all duration-500 ease-expo group-hover:border-electric group-hover:bg-electric group-hover:text-white">
                    <I className="size-5" />
                  </span>
                  <span>
                    <span className="label">{l as string} program</span>
                    <span className="mt-1 block font-display text-[clamp(1.5rem,3vw,2.75rem)] font-[640] leading-none tracking-[-0.04em]">{cc.title}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* below desktop, once the cover has scrolled away, a frosted bar sits behind Close so text
          scrolls under the bar instead of colliding with the floating button */}
      <div aria-hidden className={cn('pointer-events-none fixed inset-x-0 top-0 z-[5] flex h-[88px] items-center border-b border-fg/10 bg-paper/85 px-5 backdrop-blur-xl transition-opacity duration-300 sm:h-[112px] sm:px-8 lg:hidden', pastCover ? 'opacity-100' : 'opacity-0')}>
        <p className="max-w-[calc(100%-8.5rem)] truncate font-display text-lg font-[640] tracking-[-0.03em] text-ink">{course.short}</p>
      </div>
      <AnimatePresence>
        <motion.button
          ref={closeBtn}
          onClick={onClose}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0, transition: { delay: 0.5, type: 'spring', stiffness: 300, damping: 20 } }}
          exit={{ scale: 0, transition: { duration: 0.2 } }}
          className="fixed right-5 top-5 z-10 flex h-12 items-center gap-2 rounded-full bg-ink pl-5 pr-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper shadow-lift transition-colors hover:bg-flare sm:right-8 sm:top-8"
          aria-label="Close program"
        >
          Close <X className="size-4" />
        </motion.button>
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
