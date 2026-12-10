import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CalendarPlus, Check, ChevronDown, Copy, Plus } from 'lucide-react'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { courses } from '@/data/courses'
import { EMAIL, HOURS, PHONE, PHONE_HREF, WHATSAPP, whatsappLink } from '@/data/contact'
import { faqs } from '@/data/site'
import { celebrateFrom } from '@/lib/confetti'
import { addDays, fmtDate, fmtWeekday } from '@/lib/dates'
import { useMediaQuery } from '@/lib/hooks'
import { useOnReveal } from '@/lib/intro'
import { formatPhone, normalisePhone, savedContact, submitLead } from '@/lib/leads'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { PhysicsPlayground, type PhysicsItem } from '@/components/fx/Physics'
import { Arrow, Sparkle } from '@/components/fx/Scribble'
import { SplitReveal } from '@/components/fx/Text'
import { SectionHead } from '@/components/site/Section'
import { AccordionItem } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'


/* ───────── Hero: the greeting is a pile of letters you can throw ───────── */
const letterTones = ['bg-electric text-white', 'bg-mint text-ink', 'bg-paper text-ink', 'bg-lilac text-ink', 'bg-sun text-ink', 'bg-flare text-white', 'bg-electric text-white', 'bg-mint text-ink']

function Hero() {
  const [live, setLive] = useState(false)
  const [copied, setCopied] = useState(false)
  useOnReveal((d) => {
    const t = window.setTimeout(() => setLive(true), d * 1000 + 200)
    return () => window.clearTimeout(t)
  })
  const small = useMediaQuery('(max-width: 767px)')
  // Letters drop in order into slots so the pile first reads SAY HELLO — then it's yours to wreck.
  // Wide screens: one row with a gap. Phones: HELLO lands first, SAY drops on top.
  const items: PhysicsItem[] = useMemo(() => {
    // slot (fraction of width) per letter of S A Y H E L L O. Desktop: one even row.
    // Phones: HELLO lands as a touching row, SAY settles into the dips on top of it.
    const W = typeof window === 'undefined' ? 390 : window.innerWidth
    const step = 66 / W
    const slots = small ? [-1.5, -0.5, 0.5, -2, -1, 0, 1, 2].map((k) => 0.5 + k * step) : Array.from({ length: 8 }, (_, i) => 0.06 + ((i + 0.5) / 8) * 0.88)
    const order = small ? [3, 4, 5, 6, 7, 0, 1, 2] : [0, 1, 2, 3, 4, 5, 6, 7]
    return [
      ...order.map((i) => {
        const ch = 'SAYHELLO'[i]
        return {
          key: `${ch}${i}`,
          x: slots[i],
          node: <span className={cn('flex size-[clamp(64px,10.4vw,158px)] items-center justify-center rounded-full font-display text-[clamp(2.25rem,6vw,5.75rem)] font-[700] leading-none tracking-[-0.04em]', letterTones[i])}>{ch}</span>,
        }
      }),
      { key: 'star', node: <span className="flex size-[clamp(64px,8vw,120px)] items-center justify-center rounded-full border-2 border-paper/40 text-paper"><Sparkle className="size-1/2" /></span> },
      { key: 'at', node: <span className="flex size-[clamp(64px,8vw,120px)] items-center justify-center rounded-full bg-ink-3 font-serif text-[clamp(2rem,4vw,4rem)] italic text-mint">@</span> },
      { key: 'wave', node: <span className="flex h-[clamp(56px,6vw,84px)] items-center rounded-full bg-paper px-7 font-mono text-[clamp(11px,1vw,14px)] uppercase tracking-[0.16em] text-ink">reply in 4h</span> },
    ]
  }, [small])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      /* clipboard may be blocked; the address is still visible */
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section data-theme="ink" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink">
      <h1 className="sr-only">Say hello to WissensTecknik</h1>
      {live && <PhysicsPlayground key={small ? 's' : 'l'} items={items} startOnView={false} className="absolute inset-0" />}
      <div className="pointer-events-none container-x relative flex h-full flex-col pt-32 sm:pt-40">
        <div className="flex items-start justify-between gap-6">
          <p className="label">(Contact) — humans, not bots</p>
          <p className="label hidden text-right sm:block">{HOURS}</p>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <p className="max-w-xl font-display text-[clamp(2rem,4.2vw,4rem)] font-[640] leading-[0.98] tracking-[-0.045em]">
              Questions, doubts, <span className="serif-i text-mint">wild career plans</span> — we answer all of them.
            </p>
            <div className="mt-6 flex items-center gap-3 text-fg/60">
              <Arrow className="h-10 w-16 rotate-[70deg] text-mint" trigger="load" delay={1.4} />
              <span className="font-serif text-xl italic">the letters are throwable.</span>
            </div>
          </div>
          <div className="pointer-events-auto flex flex-col items-start gap-3 lg:items-end">
            <button onClick={copy} className="group flex items-center gap-3 rounded-full border border-fg/20 bg-ink/60 py-2 pl-5 pr-2 backdrop-blur transition-colors hover:border-mint">
              <span className="font-display text-xl font-[560] tracking-[-0.02em]">{EMAIL}</span>
              <span className={cn('flex size-10 items-center justify-center rounded-full transition-colors', copied ? 'bg-mint text-ink' : 'bg-fg/10 group-hover:bg-mint group-hover:text-ink')}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />}</span>
            </button>
            <a href={PHONE_HREF} className="font-mono text-xs uppercase tracking-[0.16em] text-fg/60 transition-colors hover:text-fg">
              or call {PHONE}
            </a>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {copied && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-1/2 top-24 z-10 -translate-x-1/2 rounded-full bg-mint px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">
            Email copied
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  )
}

/* ───────── Mad-libs form ───────── */
/** Keeps punctuation on the same line as the field before it, so a comma never starts a line. */
function Glue({ after, children }: { after?: string; children: ReactNode }) {
  if (!after) return <>{children}</>
  return (
    <span className="inline-flex max-w-full items-baseline">
      {children}
      <span className="shrink-0">{after}</span>
    </span>
  )
}

function Blank({ value, onChange, placeholder, error, type = 'text', label, inputMode, shake, after }: { value: string; onChange: (v: string) => void; placeholder: string; error?: boolean; type?: string; label: string; inputMode?: 'email' | 'tel' | 'text'; shake: number; after?: string }) {
  return (
    <Glue after={after}>
      <motion.span key={error ? `e${shake}` : 'ok'} animate={error ? { x: [0, -10, 9, -6, 4, 0] } : {}} transition={{ duration: 0.45 }} className="relative mx-[0.15em] inline-grid min-w-0 max-w-full align-baseline">
        <span aria-hidden className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre px-[0.1em]">{value || placeholder}</span>
        <input
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          aria-invalid={error || undefined}
          className={cn(
            'col-start-1 row-start-1 w-full min-w-[3ch] border-b-[0.06em] bg-transparent px-[0.1em] text-electric outline-none transition-colors placeholder:text-fg/25 focus:border-electric',
            error ? 'border-flare placeholder:text-flare/60' : 'border-fg/25',
          )}
        />
      </motion.span>
    </Glue>
  )
}

function Choice({ value, onChange, options, label, after }: { value: string; onChange: (v: string) => void; options: { v: string; l: string }[]; label: string; after?: string }) {
  const current = options.find((o) => o.v === value)?.l ?? options[0].l
  return (
    <Glue after={after}>
      <span className="relative mx-[0.15em] inline-grid min-w-0 max-w-full align-baseline">
        <span aria-hidden className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre pr-[0.9em]">{current}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="col-start-1 row-start-1 w-full min-w-0 cursor-pointer truncate appearance-none border-b-[0.06em] border-fg/25 bg-transparent pr-[0.9em] text-electric outline-none focus:border-electric">
          {options.map((o) => (
            <option key={o.v} value={o.v} className="bg-paper font-sans text-base text-ink">
              {o.l}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-[0.5em] -translate-y-1/2 text-electric" />
      </span>
    </Glue>
  )
}

const statuses = [
  { v: 'student', l: 'student' },
  { v: 'working', l: 'working professional' },
  { v: 'switching', l: 'career switcher' },
  { v: 'returning', l: 'returning to work' },
]
const times = ['10:00', '12:30', '15:00', '18:00', '20:00']

const pad = (n: number) => String(n).padStart(2, '0')
const icsDate = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`

function downloadIcs(start: Date, name: string, topic: string) {
  const end = new Date(start.getTime() + 20 * 60 * 1000)
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WissensTecknik//Counselling//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@wissenstecknik.in`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:WissensTecknik counselling call — ${topic}`,
    `DESCRIPTION:20-minute call with a WissensTecknik counsellor for ${name}. We'll call you — nothing to install.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'wissenstecknik-call.ics'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Form() {
  const [params] = useSearchParams()
  const presetCourse = params.get('course')
  const topic = params.get('topic')
  const programOptions = useMemo(
    () => [{ v: 'unsure', l: 'not sure — help me pick' }, ...courses.map((c) => ({ v: c.slug, l: c.title })), { v: 'mentor', l: 'becoming a mentor' }, { v: 'hiring', l: 'hiring your graduates' }],
    [],
  )
  const days = useMemo(() => {
    const out: Date[] = []
    for (let i = 1; out.length < 5; i++) {
      const d = addDays(new Date(), i)
      if (d.getDay() !== 0) out.push(d)
    }
    return out
  }, [])

  const saved = useMemo(() => savedContact(), [])
  const [name, setName] = useState(params.get('name') ?? saved.name)
  const [program, setProgram] = useState(presetCourse && courses.some((c) => c.slug === presetCourse) ? presetCourse : topic === 'mentor' ? 'mentor' : 'unsure')
  const [status, setStatus] = useState('working')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState(saved.phone)
  const [day, setDay] = useState(0)
  const [time, setTime] = useState(3)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [shake, setShake] = useState(0)
  const [done, setDone] = useState(false)
  const submit = useRef<HTMLDivElement>(null)

  const programLabel = programOptions.find((o) => o.v === program)?.l ?? ''
  // slots are IST (UTC+5:30) whatever the visitor's own timezone is
  const when = () => {
    const d = days[day]
    const [h, m] = times[time].split(':').map(Number)
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), h, m) - 330 * 60 * 1000)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // counsellors call, so the mobile number is the one thing we must have; email is a bonus
    const digits = normalisePhone(phone)
    const errs = {
      name: name.trim().length < 2,
      phone: !digits,
      email: email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()),
    }
    setErrors(errs)
    setShake((s) => s + 1)
    if (Object.values(errs).some(Boolean) || !digits) return
    void submitLead({ intent: 'callback', name: name.trim(), phone: digits, course: courses.some((c) => c.slug === program) ? program : undefined, when: when().toISOString(), page: '/contact', at: new Date().toISOString() })
    celebrateFrom(submit.current)
    setDone(true)
  }

  const first = name.trim().split(' ')[0]

  return (
    <section data-theme="paper" className="relative bg-bg py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="01" label="Book a free 20-minute call" />
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.form key="form" onSubmit={onSubmit} noValidate exit={{ opacity: 0, y: -40, transition: { duration: 0.4 } }} className="mt-10">
              <p className="font-display text-[clamp(1.6rem,4.1vw,4.1rem)] font-[560] leading-[1.32] tracking-[-0.04em]">
                Hi, I’m <Blank value={name} onChange={setName} placeholder="your name" label="Your name" error={errors.name} shake={shake} after="," /> and I’d like to talk about <Choice value={program} onChange={setProgram} options={programOptions} label="Topic" after="." /> Right now I’m a <Choice value={status} onChange={setStatus} options={statuses} label="Current status" after="." /> Call me on <Blank value={phone} onChange={setPhone} placeholder="your mobile" type="tel" inputMode="tel" label="Mobile number" error={errors.phone} shake={shake} /> or email <Blank value={email} onChange={setEmail} placeholder="email (optional)" type="email" inputMode="email" label="Email, optional" error={errors.email} shake={shake} after="." />
              </p>

              <div className="mt-12 grid gap-8 border-t border-fg/15 pt-8 lg:grid-cols-[auto_1fr] lg:gap-14">
                <p className="label pt-3">Best time to call</p>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {days.map((d, i) => (
                      <button type="button" key={i} onClick={() => setDay(i)} className="relative rounded-2xl border border-fg/15 px-4 py-2.5 text-left" aria-pressed={day === i}>
                        {day === i && <motion.span layoutId="day-pill" className="absolute inset-0 rounded-2xl bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <span className={cn('relative block font-mono text-[10px] uppercase tracking-[0.14em]', day === i ? 'text-paper/60' : 'text-muted')}>{i === 0 ? 'Tomorrow' : fmtWeekday(d)}</span>
                        <span className={cn('relative block font-display text-lg font-[620] tracking-[-0.02em]', day === i && 'text-paper')}>{fmtDate(d)}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {times.map((t, i) => (
                      <button type="button" key={t} onClick={() => setTime(i)} className="relative rounded-full border border-fg/15 px-5 py-2.5 font-mono text-sm" aria-pressed={time === i}>
                        {time === i && <motion.span layoutId="time-pill" className="absolute inset-0 rounded-full bg-electric" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <span className={cn('relative', time === i && 'text-white')}>{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
                <AnimatePresence>
                  {Object.values(errors).some(Boolean) && (
                    <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-serif text-xl italic text-flare-deep" role="alert">
                      {errors.name ? 'We’d love to know your name. ' : ''}
                      {errors.phone ? 'We need a 10-digit mobile number to call you. ' : ''}
                      {errors.email ? 'That email doesn’t look right — or leave it blank.' : ''}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div ref={submit} className="sm:ml-auto">
                  <Button type="submit" variant="primary" size="lg" iconRight={<ArrowUpRight className="size-4" />}>
                    Book my call
                  </Button>
                </div>
              </div>
            </motion.form>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }} className="mt-10">
              <p className="font-display text-huge font-[680]">
                Booked, <span className="serif-i text-electric">{first}.</span>
              </p>
              <p className="mt-6 max-w-2xl text-xl leading-relaxed text-fg/75">
                A counsellor will call <strong className="whitespace-nowrap text-fg">{normalisePhone(phone) ? formatPhone(normalisePhone(phone)!) : phone}</strong> on <strong className="text-fg">{fmtWeekday(days[day], 'long')}, {fmtDate(days[day])}</strong> at <strong className="text-fg">{times[time]} IST</strong> about <strong className="text-fg">{programLabel}</strong>. {email.trim() ? `We’ve sent the details to ${email.trim()}.` : 'We’ll WhatsApp you a reminder an hour before.'}
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button variant="primary" size="lg" onClick={() => downloadIcs(when(), name.trim(), programLabel)} iconLeft={<CalendarPlus className="size-4" />}>
                  Add to calendar
                </Button>
                <Button to="/courses" variant="outline" size="lg">
                  Browse programs meanwhile
                </Button>
                <Button variant="ghost" size="lg" onClick={() => setDone(false)}>
                  Edit details
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ───────── Channels ───────── */
function Channels() {
  const rows: [string, string, string, string, ReactNode?][] = [
    ['Email', EMAIL, `mailto:${EMAIL}`, 'bg-electric'],
    ['WhatsApp', WHATSAPP, whatsappLink(), 'bg-mint'],
    ['Call', PHONE, PHONE_HREF, 'bg-sun'],
    ['Visit', '4th Block, Koramangala, Bengaluru', 'https://www.google.com/maps/search/?api=1&query=Koramangala+4th+Block+Bengaluru', 'bg-lilac'],
  ]
  return (
    <section data-theme="ink" className="relative bg-ink py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="02" label="Other ways in" title="Pick a *channel.*" />
        <ul className="mt-14 border-t border-fg/20">
          {rows.map(([k, v, href, tone]) => (
            <li key={k}>
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group relative flex items-center gap-6 overflow-hidden border-b border-fg/20 px-2 py-7 sm:px-4 sm:py-9">
                <span className={cn('absolute inset-0 origin-left scale-x-0 transition-transform duration-700 ease-expo group-hover:scale-x-100', tone)} />
                {/* phones: label above the value, and the value wraps — contact details are never cut off */}
                <span className="relative flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors duration-500 group-hover:text-ink/70 sm:w-40">{k}</span>
                  <span className="min-w-0 font-display text-[clamp(1.5rem,4vw,4rem)] font-[620] leading-[1.1] tracking-[-0.045em] transition-[color,transform] duration-700 ease-expo [overflow-wrap:anywhere] group-hover:translate-x-3 group-hover:text-ink sm:truncate">{v}</span>
                </span>
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full border border-fg/25 transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                  <ArrowUpRight className="size-5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────── FAQ ───────── */
function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" data-theme="paper" className="relative scroll-mt-24 bg-bg py-24 sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead index="03" label="FAQ" />
          <SplitReveal as="h2" text="Asked *a lot.*" className="mt-7 font-display text-huge font-[650]" />
          <p className="mt-6 max-w-sm text-lg text-muted">Still unsure? The form above books a real person — no sales script, promise.</p>
        </div>
        <div className="border-t border-fg">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              open={open === i}
              onToggle={() => setOpen(open === i ? -1 : i)}
              className="border-b border-fg/20"
              headerClassName="group py-7"
              icon={
                <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-expo', open === i ? 'rotate-45 border-electric bg-electric text-white' : 'border-fg/20 group-hover:border-fg')}>
                  <Plus className="size-5" />
                </span>
              }
              header={
                <span className="flex items-baseline gap-5">
                  <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-display text-[clamp(1.35rem,2.3vw,2.1rem)] font-[600] leading-tight tracking-[-0.035em] transition-transform duration-500 ease-expo group-hover:translate-x-2">{f.q}</span>
                </span>
              }
            >
              <p className="max-w-2xl pb-8 pl-9 text-lg leading-relaxed text-fg/70">{f.a}</p>
            </AccordionItem>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Contact() {
  usePageTitle('Contact')
  return (
    <>
      <Hero />
      <Form />
      <Channels />
      <Faq />
    </>
  )
}
