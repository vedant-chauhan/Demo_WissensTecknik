import { motion } from 'framer-motion'
import { ArrowRight, BellRing, CalendarClock, ClipboardList, Flame, PlayCircle, Radio, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { allLessons, getCourse } from '@/data/courses'
import { activityHeatmap, assignmentsSeed, enrolments, liveSessions, sessionStatus, student, weeklyHours } from '@/data/portal'
import { countdownParts, fmtTime, fmtWeekday, greeting, isSameDay, relativeDay } from '@/lib/dates'
import { useNow } from '@/lib/hooks'
import { ease } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn, pad2 } from '@/lib/utils'
import { useApp } from '@/store/app-store'
import { useToast } from '@/store/toast'
import { ColumnChart, Heatmap } from '@/components/charts/Charts'
import { KpiCard, Panel, Stagger, StaggerItem } from '@/components/portal/Widgets'
import { Button } from '@/components/ui/Button'
import { CourseCover } from '@/components/ui/CourseCover'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { Avatar, Badge, LiveDot } from '@/components/ui/primitives'

const heat = activityHeatmap(20)

export default function Dashboard() {
  usePageTitle('Dashboard')
  const now = useNow(1000)
  const toast = useToast()
  const { state, courseProgress, isComplete } = useApp()

  const main = getCourse(enrolments[0].slug)!
  const prog = courseProgress(main.slug)
  const lessons = allLessons(main)
  const nextLesson = lessons.find((l) => !isComplete(l.id)) ?? lessons[lessons.length - 1]
  const mod = main.modules.find((m) => m.id === nextLesson.moduleId)!
  const modDone = mod.lessons.filter((l) => isComplete(l.id)).length

  const live = liveSessions.find((s) => sessionStatus(s, now) === 'live')
  const upcoming = liveSessions.filter((s) => sessionStatus(s, now) === 'upcoming').sort((a, b) => a.start.getTime() - b.start.getTime())
  const next = upcoming[0]
  const cd = next ? countdownParts(next.start.getTime(), now) : null

  const pending = assignmentsSeed.filter((a) => state.assignments[a.id]?.status === 'pending').sort((a, b) => a.due.getTime() - b.due.getTime())
  const dueToday = pending.filter((a) => isSameDay(a.due, new Date())).length

  const week = weeklyHours.map((d, i) => ({ label: fmtWeekday(d.date).slice(0, 2), value: d.hours, sub: i === 6 ? 'Today' : relativeDay(d.date) }))
  const weekTotal = weeklyHours.reduce((a, b) => a + b.hours, 0)

  const leaderboard = [
    { name: 'Tara Pillai', xp: 2810, hue: ['#F2A600', '#E5484D'] },
    { name: 'Isha Rao', xp: 2655, hue: ['#F47230', '#7C5CFF'] },
    { name: 'Kabir Anand', xp: 2410, hue: ['#E5484D', '#F2A600'] },
    { name: student.name, xp: student.xp, hue: student.hue, me: true },
    { name: 'Nikhil Joshi', xp: 2205, hue: ['#2F5BFF', '#F47230'] },
  ]

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-muted">
            {new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
          </motion.p>
          <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out }} className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {greeting()}, {student.firstName}{' '}
            <motion.span className="inline-block origin-[70%_70%]" animate={{ rotate: [0, 16, -8, 14, 0] }} transition={{ duration: 1.4, delay: 0.6 }}>
              👋
            </motion.span>
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-1.5 text-muted">
            {mod.lessons.length - modDone} lessons left in <span className="font-medium text-fg">{mod.title}</span>. Keep your {student.streak}-day streak alive!
          </motion.p>
        </div>
        <Button to={`/app/learn/${main.slug}/${nextLesson.id}`} iconLeft={<PlayCircle className="size-4" />}>
          Resume lesson
        </Button>
      </div>

      <Stagger className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <KpiCard
            label="Course progress"
            value={
              <>
                {prog.pct}
                <span className="text-lg text-muted">%</span>
              </>
            }
            visual={<ProgressRing value={prog.pct} size={56} stroke={6} label={`Full Stack ${prog.pct}% complete`} />}
            foot={
              <span>
                <span className="font-medium text-fg">{prog.done}</span>/{prog.total} lessons · Full Stack
              </span>
            }
          />
        </StaggerItem>
        <StaggerItem>
          <KpiCard
            label="Learning streak"
            accent="warn"
            value={
              <span className="inline-flex items-center gap-2">
                {student.streak}
                <span className="text-lg text-muted">days</span>
              </span>
            }
            visual={
              <motion.span animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }} className="flex size-12 items-center justify-center rounded-2xl bg-warn/15 text-warn">
                <Flame className="size-6" />
              </motion.span>
            }
            foot={
              <div className="flex items-center gap-1.5">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
                  const today = (new Date().getDay() + 6) % 7
                  const done = i <= today
                  return (
                    <motion.span
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.05, type: 'spring', stiffness: 400, damping: 20 }}
                      className={cn('flex size-6 items-center justify-center rounded-full text-[10px] font-semibold', done ? 'bg-warn text-ink-950' : 'bg-surface-2 text-muted', i === today && 'ring-2 ring-warn/40 ring-offset-1 ring-offset-surface')}
                    >
                      {d}
                    </motion.span>
                  )
                })}
                <span className="ml-1">Best: {student.longestStreak}</span>
              </div>
            }
          />
        </StaggerItem>
        <StaggerItem>
          <KpiCard
            label="Next live class"
            accent="danger"
            value={
              cd ? (
                <span className="tabular">
                  {cd.d > 0 && `${cd.d}d `}
                  {pad2(cd.h)}:{pad2(cd.m)}
                  <span className="text-lg text-muted">:{pad2(cd.s)}</span>
                </span>
              ) : (
                '—'
              )
            }
            visual={
              <span className="flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
                <CalendarClock className="size-6" />
              </span>
            }
            foot={
              next && (
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {next.title} · {fmtTime(next.start)}
                  </span>
                  <button onClick={() => toast({ title: 'Reminder set', body: `We’ll nudge you 10 minutes before “${next.title}”.` })} className="inline-flex shrink-0 items-center gap-1 font-medium text-brand hover:underline">
                    <BellRing className="size-3.5" /> Remind
                  </button>
                </div>
              )
            }
          />
        </StaggerItem>
        <StaggerItem>
          <KpiCard
            label="Assignments due"
            accent="brand"
            value={
              <>
                {pending.length}
                <span className="text-lg text-muted"> open</span>
              </>
            }
            visual={
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <ClipboardList className="size-6" />
              </span>
            }
            foot={
              <Link to="/app/assignments" className="flex items-center justify-between gap-2 hover:text-fg">
                {dueToday > 0 ? <Badge tone="warn">{dueToday} due tonight</Badge> : <span>Nothing due today</span>}
                <span className="inline-flex items-center gap-1 font-medium text-brand">
                  View <ArrowRight className="size-3.5" />
                </span>
              </Link>
            }
          />
        </StaggerItem>

        {/* Continue learning */}
        <StaggerItem className="sm:col-span-2 xl:col-span-3">
          <div data-theme="dark" className="group relative h-full overflow-hidden rounded-2xl bg-ink-900 text-fg shadow-lift">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(var(--brand)/0.45),transparent_60%)]" />
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
            <div className="relative grid h-full gap-6 p-6 sm:grid-cols-[1fr_220px] sm:p-7">
              <div className="flex flex-col">
                <p className="eyebrow !text-fg/55">Continue learning</p>
                <p className="mt-3 text-sm text-fg/60">
                  {main.title} · {mod.title}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">{nextLesson.title}</h3>
                <div className="mt-5 max-w-md">
                  <div className="mb-2 flex justify-between text-xs text-fg/60">
                    <span>Module progress</span>
                    <span className="tabular">
                      {modDone}/{mod.lessons.length} lessons
                    </span>
                  </div>
                  <ProgressBar value={(modDone / mod.lessons.length) * 100} tone="gradient" height={8} delay={0.3} label="Module progress" />
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                  <Button to={`/app/learn/${main.slug}/${nextLesson.id}`} iconLeft={<PlayCircle className="size-4" />}>
                    Resume · {nextLesson.minutes} min
                  </Button>
                  <Link to="/app/courses" className="text-sm font-medium text-fg/70 transition hover:text-fg">
                    View syllabus
                  </Link>
                </div>
              </div>
              <Link to={`/app/learn/${main.slug}/${nextLesson.id}`} className="relative hidden aspect-[4/5] overflow-hidden rounded-xl sm:block" aria-label="Open lesson">
                <CourseCover course={main} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-ink-950 shadow-lift transition-transform duration-300 group-hover:scale-110">
                    <PlayCircle className="size-7" />
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </StaggerItem>

        {/* Live now */}
        <StaggerItem>
          <Panel className="h-full" title={live ? 'Happening now' : 'Up next'}>
            {live ? (
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-danger">
                  <LiveDot /> Live · {Math.max(1, Math.round((now - live.start.getTime()) / 60000))} min in
                </div>
                <p className="mt-3 font-display text-lg font-bold leading-snug tracking-tight">{live.title}</p>
                <p className="mt-1 text-sm text-muted">{live.topic}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Avatar name={live.host} hue={['#2F5BFF', '#7C5CFF']} size={28} />
                  <span className="text-sm">{live.host}</span>
                  <span className="ml-auto text-xs text-muted">{live.attendees} in room</span>
                </div>
                <Button to="/app/live?join=s-live" className="mt-auto w-full" iconLeft={<Radio className="size-4" />}>
                  Join live room
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted">No live session right now.</p>
            )}
          </Panel>
        </StaggerItem>

        {/* Weekly activity */}
        <StaggerItem className="sm:col-span-2">
          <Panel
            className="h-full"
            title="Learning time this week"
            subtitle={`${weekTotal.toFixed(1)} hours · 18% more than last week`}
            action={<Badge tone="accent">Goal 12h · {Math.round((weekTotal / 12) * 100)}%</Badge>}
          >
            <ColumnChart data={week} highlight={6} format={(v) => `${v}h`} unit="learning" yTicks={[0, 1, 2, 3, 4]} height={190} />
          </Panel>
        </StaggerItem>

        {/* Upcoming */}
        <StaggerItem className="sm:col-span-2">
          <Panel className="h-full" title="Upcoming schedule" action={<Link to="/app/live" className="text-sm font-medium text-brand hover:underline">Calendar</Link>}>
            <ul className="space-y-2">
              {upcoming.slice(0, 4).map((s, i) => (
                <motion.li key={s.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.06 }}>
                  <Link to="/app/live" className="flex items-center gap-4 rounded-xl p-2.5 transition hover:bg-fg/[0.03]">
                    <div className="w-14 shrink-0 rounded-xl bg-surface-2 py-1.5 text-center">
                      <p className="text-[10px] font-medium uppercase text-muted">{relativeDay(s.start).slice(0, 3)}</p>
                      <p className="text-sm font-semibold tabular">{fmtTime(s.start).replace(' ', '')}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.title}</p>
                      <p className="truncate text-xs text-muted">
                        {s.kind} · {s.host} · {s.minutes} min
                      </p>
                    </div>
                    <Badge tone={s.kind === 'Mock interview' ? 'violet' : s.kind === 'Doubt session' ? 'accent' : 'brand'} className="hidden sm:inline-flex">
                      {s.kind}
                    </Badge>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </Panel>
        </StaggerItem>

        {/* Heatmap */}
        <StaggerItem className="sm:col-span-2 xl:col-span-3">
          <Panel title="Activity" subtitle="Minutes learned per day · last 20 weeks" className="h-full">
            <Heatmap days={heat} />
          </Panel>
        </StaggerItem>

        {/* Leaderboard */}
        <StaggerItem>
          <Panel title="Cohort leaderboard" subtitle="XP this month" className="h-full" action={<Trophy className="size-4 text-warn" />}>
            <ol className="space-y-1.5">
              {leaderboard.map((p, i) => (
                <li key={p.name} className={cn('flex items-center gap-3 rounded-xl px-2 py-1.5', p.me && 'bg-brand/[0.08] ring-1 ring-brand/25')}>
                  <span className={cn('w-4 text-center text-xs font-semibold tabular', i < 3 ? 'text-warn-ink' : 'text-muted')}>{i + 1}</span>
                  <Avatar name={p.name} hue={p.hue} size={26} />
                  <span className={cn('min-w-0 flex-1 truncate text-sm', p.me && 'font-semibold')}>{p.me ? 'You' : p.name}</span>
                  <span className="text-xs text-muted tabular">{p.xp.toLocaleString('en-IN')}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </StaggerItem>

        {/* Assignments preview */}
        <StaggerItem className="sm:col-span-2">
          <Panel title="Due soon" action={<Link to="/app/assignments" className="text-sm font-medium text-brand hover:underline">All assignments</Link>} className="h-full">
            {pending.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">All caught up — nice work! 🎉</p>
            ) : (
              <ul className="divide-y divide-line">
                {pending.slice(0, 3).map((a) => {
                  const today = isSameDay(a.due, new Date())
                  return (
                    <li key={a.id}>
                      <Link to={`/app/assignments?open=${a.id}`} className="flex items-center gap-3 py-3 transition hover:opacity-80">
                        <span className={cn('flex size-9 items-center justify-center rounded-xl text-xs font-bold', a.kind === 'Quiz' ? 'bg-violet/10 text-violet' : 'bg-brand/10 text-brand')}>{a.kind[0]}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{a.title}</p>
                          <p className="text-xs text-muted">
                            {a.course} · {a.points} pts · {a.estimate}
                          </p>
                        </div>
                        <Badge tone={today ? 'warn' : 'neutral'}>{today ? 'Due tonight' : `Due ${relativeDay(a.due)}`}</Badge>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </StaggerItem>

        {/* Courses */}
        <StaggerItem className="sm:col-span-2">
          <Panel title="My courses" action={<Link to="/app/courses" className="text-sm font-medium text-brand hover:underline">View all</Link>} className="h-full">
            <ul className="space-y-4">
              {enrolments.map((e) => {
                const c = getCourse(e.slug)!
                const p = courseProgress(c.slug)
                return (
                  <li key={c.slug}>
                    <Link to={`/app/learn/${c.slug}`} className="group flex items-center gap-4">
                      <CourseCover course={c} className="size-14 shrink-0 rounded-xl" showGlyph={false} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold group-hover:text-brand">{c.title}</p>
                          <span className="text-xs font-semibold tabular">{p.pct}%</span>
                        </div>
                        <ProgressBar value={p.pct} height={6} className="mt-2" tone={p.pct >= 90 ? 'accent' : 'brand'} />
                        <p className="mt-1.5 text-xs text-muted">
                          {p.done}/{p.total} lessons{p.pct >= 90 && ' · certificate almost ready'}
                        </p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Panel>
        </StaggerItem>
      </Stagger>
    </div>
  )
}
