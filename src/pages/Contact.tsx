import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Clock, Compass, Mail, MapPin, MessageCircle, Phone, Rocket, TrendingUp, User } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { courses, featuredCourses, getCourse } from '@/data/courses'
import { faqs } from '@/data/site'
import { celebrateFrom } from '@/lib/confetti'
import { addDays, fmtDate, fmtWeekday, isSameDay } from '@/lib/dates'
import { draw, ease, spring } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn, hashString } from '@/lib/utils'
import { useApp } from '@/store/app-store'
import { PageHero } from '@/components/site/PageHero'
import { AccordionItem } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { CourseCover } from '@/components/ui/CourseCover'
import { Field } from '@/components/ui/Field'
import { Reveal } from '@/components/ui/Reveal'
import { LiveDot, SectionHeader } from '@/components/ui/primitives'

const goals = [
  { id: 'switch', label: 'Switch careers', icon: Compass },
  { id: 'first', label: 'Land my first job', icon: Rocket },
  { id: 'upskill', label: 'Grow in my role', icon: TrendingUp },
]
const slots = ['10:00 AM', '11:30 AM', '1:00 PM', '3:30 PM', '5:00 PM', '6:30 PM', '8:00 PM']
const steps = ['Interest', 'Slot', 'Details', 'Done']

const validators = {
  name: (v: string) => (v.trim().length < 2 ? 'Please enter your full name' : ''),
  email: (v: string) => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Enter a valid email address' : ''),
  phone: (v: string) => (v.replace(/\D/g, '').length !== 10 ? 'Enter a 10-digit mobile number' : ''),
}

function downloadIcs(title: string, start: Date) {
  const end = new Date(start.getTime() + 20 * 60000)
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WissensTecknik//Demo//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@wissenstecknik.demo`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:${title}`,
    'DESCRIPTION:Free counselling call with WissensTecknik. A counsellor will call you on the number you shared.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'wissenstecknik-demo.ics'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function BookingWidget() {
  const [params] = useSearchParams()
  const { dispatch } = useApp()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [course, setCourse] = useState(getCourse(params.get('course') ?? '')?.slug ?? '')
  const [goal, setGoal] = useState('')
  const days = useMemo(() => Array.from({ length: 16 }).map((_, i) => addDays(new Date(), i + 1)).filter((d) => d.getDay() !== 0).slice(0, 12), [])
  const [day, setDay] = useState<Date | null>(null)
  const [slot, setSlot] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const doneRef = useRef<HTMLDivElement>(null)

  const errors = { name: validators.name(form.name), email: validators.email(form.email), phone: validators.phone(form.phone) }
  const canNext = [!!course && !!goal, !!day && !!slot, !errors.name && !errors.email && !errors.phone][step] ?? true
  const chosen = courses.find((c) => c.slug === course)
  const taken = (d: Date, s: string) => hashString(d.toDateString() + s) % 4 === 0

  const go = (n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
    if (n === 3) {
      dispatch({ type: 'booking', booking: { course: chosen?.title ?? 'Not sure yet', date: day!.toISOString(), slot, name: form.name } })
      window.setTimeout(() => celebrateFrom(doneRef.current), 450)
    }
  }

  const slotDate = () => {
    if (!day) return new Date()
    const [t, mer] = slot.split(' ')
    const [h, m] = t.split(':').map(Number)
    const d = new Date(day)
    d.setHours((h % 12) + (mer === 'PM' ? 12 : 0), m, 0, 0)
    return d
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-lift">
      {/* Stepper */}
      <div className="border-b border-line px-6 pb-5 pt-6 sm:px-8">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold tracking-tight">Book your free demo</p>
          <p className="text-sm text-muted tabular">Step {Math.min(step + 1, 4)} of 4</p>
        </div>
        <ol className="mt-5 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <li key={s}>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <motion.div className="h-full rounded-full bg-brand" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.5, ease: ease.out }} />
              </div>
              <p className={cn('mt-2 hidden text-xs font-medium sm:block', i <= step ? 'text-fg' : 'text-muted')}>{s}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative min-h-[460px] overflow-hidden">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: ease.out }}
            className="p-6 sm:p-8"
          >
            {step === 0 && (
              <div>
                <p className="font-medium">Which program are you curious about?</p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {[...featuredCourses, { slug: 'unsure', title: 'Not sure yet — help me choose', short: '?', pattern: 'ai', hue: ['#596277', '#0A0E1F'] }].map((c) => {
                    const on = course === c.slug
                    return (
                      <button
                        key={c.slug}
                        onClick={() => setCourse(c.slug)}
                        aria-pressed={on}
                        className={cn('group relative flex items-center gap-3 rounded-2xl border p-2.5 text-left text-sm transition', on ? 'border-brand bg-brand/[0.06] shadow-[0_0_0_3px_rgb(var(--brand)/0.12)]' : 'border-line hover:border-fg/20')}
                      >
                        <CourseCover course={c as never} className="size-11 shrink-0 rounded-xl" showGlyph={false} />
                        <span className="font-medium leading-snug">{c.title}</span>
                        <AnimatePresence>
                          {on && (
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.snappy} className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                              <Check className="size-3" strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-7 font-medium">What’s your goal?</p>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {goals.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setGoal(g.id)}
                      aria-pressed={goal === g.id}
                      className={cn('flex flex-col items-center gap-2 rounded-2xl border p-4 text-center text-[13px] font-medium transition', goal === g.id ? 'border-brand bg-brand/[0.06] text-fg' : 'border-line text-muted hover:border-fg/20 hover:text-fg')}
                    >
                      <g.icon className={cn('size-5', goal === g.id && 'text-brand')} />
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="font-medium">Pick a day</p>
                <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2 scrollbar-none">
                  {days.map((d) => {
                    const on = day && isSameDay(d, day)
                    return (
                      <button
                        key={d.toISOString()}
                        onClick={() => {
                          setDay(d)
                          setSlot('')
                        }}
                        className={cn('relative flex w-16 shrink-0 flex-col items-center rounded-2xl border py-3 transition', on ? 'border-brand text-white' : 'border-line hover:border-fg/20')}
                      >
                        {on && <motion.span layoutId="day-pill" transition={spring.snappy} className="absolute inset-0 rounded-2xl bg-brand" />}
                        <span className={cn('relative text-[11px] uppercase', on ? 'text-white/80' : 'text-muted')}>{fmtWeekday(d)}</span>
                        <span className="relative font-display text-xl font-bold">{d.getDate()}</span>
                        <span className={cn('relative text-[11px]', on ? 'text-white/80' : 'text-muted')}>{fmtDate(d, { month: 'short' })}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-6 font-medium">Choose a time <span className="font-normal text-muted">(IST · 20 min call)</span></p>
                <AnimatePresence mode="wait">
                  {day ? (
                    <motion.div key={day.toISOString()} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {slots.map((s, i) => {
                        const off = taken(day, s)
                        return (
                          <motion.button
                            key={s}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.03 }}
                            disabled={off}
                            onClick={() => setSlot(s)}
                            className={cn(
                              'rounded-xl border py-2.5 text-sm font-medium transition',
                              off ? 'cursor-not-allowed border-dashed border-line text-muted/50 line-through' : slot === s ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand/50',
                            )}
                          >
                            {s}
                          </motion.button>
                        )
                      })}
                    </motion.div>
                  ) : (
                    <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
                      Select a day to see available slots
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <p className="font-medium">Where should we reach you?</p>
                {(['name', 'email', 'phone'] as const).map((k) => (
                  <Field
                    key={k}
                    label={{ name: 'Full name', email: 'Email', phone: 'Mobile number' }[k]}
                    type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'}
                    inputMode={k === 'phone' ? 'numeric' : undefined}
                    autoComplete={k === 'name' ? 'name' : k === 'email' ? 'email' : 'tel'}
                    placeholder={{ name: 'Priya Sharma', email: 'you@example.com', phone: '98765 43210' }[k]}
                    icon={k === 'name' ? <User className="size-4" /> : k === 'email' ? <Mail className="size-4" /> : <Phone className="size-4" />}
                    value={form[k]}
                    onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                    onBlur={() => setTouched((t) => ({ ...t, [k]: true }))}
                    error={touched[k] ? errors[k] : ''}
                    valid={!errors[k]}
                  />
                ))}
                <p className="text-xs text-muted">We’ll only use this to schedule your call. No spam, ever.</p>
              </div>
            )}

            {step === 3 && (
              <div className="py-4 text-center">
                <div ref={doneRef} className="mx-auto flex size-20 items-center justify-center rounded-full bg-accent/15 text-accent-ink">
                  <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={draw(0)} animate={draw(1)} transition={{ duration: 0.6, delay: 0.2, ease: ease.out }} />
                  </svg>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">You’re booked, {form.name.split(' ')[0]}!</h3>
                <p className="mx-auto mt-2 max-w-sm text-muted">A counsellor will call you on {form.phone} at the time below. A confirmation is on its way to {form.email}.</p>
                <div className="mx-auto mt-6 max-w-sm space-y-2.5 rounded-2xl bg-surface-2 p-5 text-left text-sm">
                  <p className="flex items-center gap-3">
                    <Clock className="size-4 text-brand" />
                    {day && fmtDate(day, { weekday: 'long', day: 'numeric', month: 'long' })} · {slot}
                  </p>
                  <p className="flex items-center gap-3">
                    <Compass className="size-4 text-brand" /> {chosen?.title ?? 'Program guidance call'}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <Button variant="outline" iconLeft={<CalendarPlus className="size-4" />} onClick={() => downloadIcs(`WissensTecknik demo · ${chosen?.short ?? 'Counselling'}`, slotDate())}>
                    Add to calendar
                  </Button>
                  <Button to={chosen ? `/courses/${chosen.slug}` : '/courses'} iconRight={<ArrowRight className="size-4" />}>
                    {chosen ? 'Explore the syllabus' : 'Browse programs'}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step < 3 && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-8">
          <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0} iconLeft={<ArrowLeft className="size-4" />}>
            Back
          </Button>
          <Button
            onClick={() => {
              if (step === 2) setTouched({ name: true, email: true, phone: true })
              if (canNext) go(step + 1)
            }}
            disabled={step !== 2 && !canNext}
            iconRight={<ArrowRight className="size-4" />}
          >
            {step === 2 ? 'Confirm booking' : 'Continue'}
          </Button>
        </div>
      )}
    </div>
  )
}

export default function Contact() {
  usePageTitle('Book a free demo')
  const [open, setOpen] = useState<number | null>(0)
  const channels = [
    { icon: Phone, t: 'Call a counsellor', d: '+91 80 4718 2200', s: 'Mon–Sat · 9 AM – 9 PM' },
    { icon: MessageCircle, t: 'WhatsApp us', d: '+91 98450 12345', s: 'Replies in ~10 minutes' },
    { icon: Mail, t: 'Email', d: 'hello@wissenstecknik.in', s: 'Replies within one working day' },
    { icon: MapPin, t: 'Visit the campus', d: 'Koramangala 5th Block, Bengaluru', s: 'Walk-ins welcome on Saturdays' },
  ]
  return (
    <>
      <PageHero eyebrow="Contact · Book a demo" title="Talk to a counsellor. Leave with a plan." sub="A free 20-minute call to understand your goals, check your readiness and map the right program — with zero pressure to enrol." />
      <section className="container-x py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
          <Reveal>
            <BookingWidget />
          </Reveal>
          <div className="space-y-4">
            <Reveal delay={0.05}>
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
                <LiveDot className="[&>span]:!bg-accent" />
                <p className="text-sm">
                  <span className="font-semibold">6 counsellors online</span> <span className="text-muted">· average callback in 2 hours</span>
                </p>
              </div>
            </Reveal>
            {channels.map((c, i) => (
              <Reveal key={c.t} delay={0.08 + i * 0.05}>
                <div className="group flex gap-4 rounded-2xl border border-line bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-card">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <c.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm text-muted">{c.t}</p>
                    <p className="font-semibold">{c.d}</p>
                    <p className="mt-0.5 text-xs text-muted">{c.s}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x pb-24">
        <SectionHeader eyebrow="FAQ" title="Questions we hear every day." align="center" />
        <div className="mx-auto mt-10 max-w-3xl divide-y divide-line rounded-3xl border border-line bg-surface">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} open={open === i} onToggle={() => setOpen(open === i ? null : i)} headerClassName="px-6 py-5" header={<p className="font-medium sm:text-[17px]">{f.q}</p>}>
              <p className="px-6 pb-6 leading-relaxed text-muted">{f.a}</p>
            </AccordionItem>
          ))}
        </div>
      </section>
    </>
  )
}
