import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Download, Loader2, MessageCircle, Phone, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { courses, getCourse, type Course } from '@/data/courses'
import { HOURS, whatsappLink } from '@/data/contact'
import { celebrateFrom } from '@/lib/confetti'
import { fmtDate } from '@/lib/dates'
import { finePointer } from '@/lib/gsap'
import { useEscape, useLockBodyScroll, useMediaQuery } from '@/lib/hooks'
import { formatPhone, normalisePhone, savedContact, submitLead, type Lead, type LeadIntent } from '@/lib/leads'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export interface LeadRequest {
  intent: LeadIntent
  course?: Course
  cohort?: Date
  /** runs after the lead is saved, e.g. to mark the seat as held on the course page */
  onDone?: (lead: Lead) => void
}

const LeadContext = createContext<(r: LeadRequest) => void>(() => {})

/** Opens the lead sheet from anywhere: useLead()({ intent: 'callback', course }). */
export const useLead = () => useContext(LeadContext)

export function LeadProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<LeadRequest | null>(null)
  const open = useCallback((r: LeadRequest) => setReq(r), [])
  const close = useCallback(() => setReq(null), [])
  return (
    <LeadContext.Provider value={open}>
      {children}
      <AnimatePresence>{req && <LeadSheet key="lead" req={req} onClose={close} />}</AnimatePresence>
    </LeadContext.Provider>
  )
}

const WHEN = [
  { v: 'now', l: 'In 15 min', say: 'in about 15 minutes' },
  { v: 'evening', l: 'This evening', say: 'this evening, between 6 and 9' },
  { v: 'weekend', l: 'Weekend', say: 'on Saturday morning' },
] as const

const copy: Record<LeadIntent, { eyebrow: string; title: (c?: Course) => string; sub: (c?: Course, d?: Date) => string; cta: string }> = {
  callback: {
    eyebrow: 'Free counselling call',
    title: () => 'Get a call back',
    sub: () => 'A counsellor calls you, answers everything and helps you pick. 20 minutes, no sales script.',
    cta: 'Call me back',
  },
  demo: {
    eyebrow: 'Free demo class',
    title: () => 'Sit in on a live class',
    sub: () => 'We’ll call to fix a seat in this week’s live class. Free, nothing to pay, nothing to install.',
    cta: 'Book my demo',
  },
  syllabus: {
    eyebrow: 'Syllabus · PDF',
    title: (c) => `${c?.short ?? 'Program'} syllabus`,
    sub: () => 'Every module, lesson and project, with fees, EMI and cohort dates. The download starts right away.',
    cta: 'Download syllabus',
  },
  reserve: {
    eyebrow: 'Reserve a seat',
    title: () => 'Hold my seat',
    sub: (c, d) => `${c?.short ?? 'This program'}${d ? `, cohort starting ${fmtDate(d)}` : ''}. Held free for 48 hours, no payment now. A counsellor calls to finish enrolment.`,
    cta: 'Hold my seat',
  },
}

function useFocusTrap(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const prev = document.activeElement as HTMLElement | null
    const first = () => el.querySelector<HTMLElement>('[data-autofocus]')
    // on phones, focusing a field would throw the keyboard up before the sheet has even arrived
    const t = window.setTimeout(() => (finePointer() && first() ? first()!.focus() : el.focus({ preventScroll: true })), 80)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = Array.from(el.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input, select, textarea')).filter((x) => x.offsetParent !== null)
      if (!items.length) return
      const a = items[0]
      const z = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) {
        e.preventDefault()
        z.focus()
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault()
        a.focus()
      }
    }
    el.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      el.removeEventListener('keydown', onKey)
      prev?.focus?.({ preventScroll: true })
    }
  }, [ref])
}

function LeadSheet({ req, onClose }: { req: LeadRequest; onClose: () => void }) {
  const wide = useMediaQuery('(min-width: 640px)')
  const panel = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLDivElement>(null)
  const ids = useId()
  const saved = useRef(savedContact()).current
  const [intent, setIntent] = useState<LeadIntent>(req.intent)
  const [name, setName] = useState(saved.name)
  const [phone, setPhone] = useState(saved.phone)
  const [slug, setSlug] = useState(req.course?.slug ?? '')
  const [when, setWhen] = useState<(typeof WHEN)[number]['v']>('now')
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [lead, setLead] = useState<Lead | null>(null)
  const course = req.course ?? getCourse(slug)
  const c = copy[req.intent]
  const pickCourse = !req.course && (req.intent === 'callback' || req.intent === 'demo')

  useLockBodyScroll(true)
  useEscape(onClose)
  useFocusTrap(panel)

  // the PDF builder loads while the visitor types, so the download is instant on submit
  useEffect(() => {
    if (req.intent === 'syllabus') void import('@/lib/syllabusPdf')
  }, [req.intent])

  const send = async (as: LeadIntent, digits: string) => {
    const l: Lead = {
      intent: as,
      name: name.trim(),
      phone: digits,
      course: course?.slug,
      when: as === 'callback' || as === 'demo' ? when : undefined,
      cohort: req.cohort?.toISOString(),
      page: window.location.pathname,
      at: new Date().toISOString(),
    }
    setBusy(true)
    await submitLead(l)
    if (as === 'syllabus' && course) (await import('@/lib/syllabusPdf')).downloadSyllabus(course, l.name)
    setLead(l)
    setIntent(as)
    setBusy(false)
    setDone(true)
    if (as === 'reserve') celebrateFrom(submitRef.current)
    req.onDone?.(l)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const digits = normalisePhone(phone)
    const errs = {
      name: name.trim().length < 2 ? 'Please tell us your name.' : undefined,
      phone: !phone.trim() ? 'We need a number to reach you.' : !digits ? 'Enter a 10-digit Indian mobile number.' : undefined,
    }
    setErrors(errs)
    if (errs.name || errs.phone || !digits) {
      panel.current?.querySelector<HTMLElement>(errs.name ? `#${CSS.escape(ids)}-name` : `#${CSS.escape(ids)}-phone`)?.focus()
      return
    }
    void send(req.intent, digits)
  }

  const first = (lead?.name ?? name).split(' ')[0]
  const waText = `Hi WissensTecknik, I’m ${first || 'interested'}${course ? ` and I have a question about ${course.title}` : ''}.`

  return (
    <div className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center sm:p-6" data-theme="paper">
      <motion.div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={onClose} />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-title`}
        tabIndex={-1}
        data-lenis-prevent
        initial={wide ? { opacity: 0, y: 24, scale: 0.97 } : { y: '100%' }}
        animate={wide ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
        exit={wide ? { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.2 } } : { y: '100%', transition: { duration: 0.3, ease: [0.76, 0, 0.24, 1] } }}
        transition={{ type: 'spring', stiffness: 380, damping: 36 }}
        className="relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-surface text-fg shadow-lift outline-none sm:max-w-[460px] sm:rounded-[28px]"
      >
        <div className="sticky top-0 z-10 flex justify-center bg-surface pt-2.5 sm:hidden" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-fg/15" />
        </div>
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-20 flex size-10 items-center justify-center rounded-full bg-fg/[0.06] text-fg transition-colors hover:bg-fg hover:text-bg sm:right-5 sm:top-5">
          <X className="size-4" />
        </button>

        <div className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 sm:pb-8 sm:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.form key="form" onSubmit={onSubmit} noValidate exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}>
                <p className="label pr-12 text-electric">{c.eyebrow}</p>
                <h2 id={`${ids}-title`} className="mt-3 pr-10 font-display text-[2rem] font-[660] leading-[1] tracking-[-0.045em]">
                  {c.title(course)}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{c.sub(course, req.cohort)}</p>

                {req.course && req.intent === 'callback' && (
                  <p className="mt-4 inline-flex rounded-full bg-fg/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fg/70">About: {req.course.short}</p>
                )}

                <div className="mt-6 space-y-4">
                  <Field id={`${ids}-name`} label="Your name" error={errors.name}>
                    <input
                      id={`${ids}-name`}
                      data-autofocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      placeholder="Priya Sharma"
                      aria-invalid={!!errors.name || undefined}
                      aria-describedby={errors.name ? `${ids}-name-err` : undefined}
                      className="h-full w-full min-w-0 bg-transparent px-4 text-[16px] outline-none placeholder:text-fg/30"
                    />
                  </Field>
                  <Field id={`${ids}-phone`} label="Mobile number" error={errors.phone}>
                    <span className="flex h-full items-center border-r border-fg/10 pl-4 pr-3 font-mono text-sm text-muted">+91</span>
                    <input
                      id={`${ids}-phone`}
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d\s+-]/g, '').slice(0, 15))}
                      placeholder="98450 12345"
                      aria-invalid={!!errors.phone || undefined}
                      aria-describedby={errors.phone ? `${ids}-phone-err` : undefined}
                      className="h-full w-full min-w-0 bg-transparent px-3 font-mono text-[16px] tracking-wide outline-none placeholder:text-fg/30"
                    />
                  </Field>
                  {pickCourse && (
                    <Field id={`${ids}-course`} label="Interested in">
                      <select id={`${ids}-course`} value={slug} onChange={(e) => setSlug(e.target.value)} className="h-full w-full min-w-0 cursor-pointer appearance-none bg-transparent px-4 text-[16px] outline-none">
                        <option value="">Not sure yet, help me choose</option>
                        {courses.map((x) => (
                          <option key={x.slug} value={x.slug}>
                            {x.title}
                          </option>
                        ))}
                      </select>
                    </Field>
                  )}
                  {(req.intent === 'callback' || req.intent === 'demo') && (
                    <fieldset>
                      <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Best time to call</legend>
                      <div className="grid grid-cols-3 gap-2">
                        {WHEN.map((w) => (
                          <button key={w.v} type="button" onClick={() => setWhen(w.v)} aria-pressed={when === w.v} className={cn('h-11 rounded-xl border text-sm font-medium transition-colors', when === w.v ? 'border-ink bg-ink text-paper' : 'border-fg/15 hover:border-fg/40')}>
                            {w.l}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                </div>

                <div ref={submitRef} className="mt-6">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={busy}
                    className="w-full"
                    iconRight={busy ? <Loader2 className="size-4 animate-spin" /> : req.intent === 'syllabus' ? <Download className="size-4" /> : <ArrowUpRight className="size-4" />}
                  >
                    {busy ? 'Sending…' : c.cta}
                  </Button>
                </div>
                <p className="mt-4 text-[12.5px] leading-relaxed text-muted">By continuing you agree to a call and WhatsApp messages from WissensTecknik about this. We never share your number.</p>
                <a href={whatsappLink(waText)} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 border-t border-fg/10 pt-4 text-sm font-medium text-fg/80 transition-colors hover:text-fg">
                  <MessageCircle className="size-4 text-mint-deep" /> Prefer chat? WhatsApp us instead
                </a>
              </motion.form>
            ) : (
              <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }} aria-live="polite">
                <span className="flex size-14 items-center justify-center rounded-full bg-mint text-ink">
                  <Check className="size-7" strokeWidth={2.5} />
                </span>
                <Done intent={intent} lead={lead!} course={course} cohort={req.cohort} first={first} />
                <div className="mt-7 grid gap-3">
                  {intent === 'syllabus' && course && (
                    <>
                      <Button variant="primary" size="lg" className="w-full" disabled={busy} iconRight={busy ? <Loader2 className="size-4 animate-spin" /> : <Phone className="size-4" />} onClick={() => void send('callback', lead!.phone)}>
                        {busy ? 'Sending…' : 'Also call me back'}
                      </Button>
                      <Button variant="outline" size="lg" className="w-full" iconRight={<Download className="size-4" />} onClick={async () => (await import('@/lib/syllabusPdf')).downloadSyllabus(course, lead!.name)}>
                        Download again
                      </Button>
                    </>
                  )}
                  {intent !== 'syllabus' && (
                    <Button href={whatsappLink(waText)} target="_blank" rel="noreferrer" variant="mint" size="lg" className="w-full" iconLeft={<MessageCircle className="size-4" />}>
                      Chat on WhatsApp now
                    </Button>
                  )}
                  <Button variant="ghost" size="lg" className="w-full" onClick={onClose}>
                    Done
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {label}
      </label>
      <div className={cn('relative flex h-[3.25rem] items-center overflow-hidden rounded-xl border bg-bg transition-colors focus-within:border-electric', error ? 'border-flare' : 'border-fg/15')}>{children}</div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-[13px] font-medium text-flare-deep">
          {error}
        </p>
      )}
    </div>
  )
}

function Done({ intent, lead, course, cohort, first }: { intent: LeadIntent; lead: Lead; course?: Course; cohort?: Date; first: string }) {
  const num = <strong className="whitespace-nowrap text-fg">{formatPhone(lead.phone)}</strong>
  const when = WHEN.find((w) => w.v === lead.when)?.say ?? 'soon'
  const head = (t: ReactNode) => <h2 className="mt-5 font-display text-[2rem] font-[660] leading-[1.02] tracking-[-0.045em]">{t}</h2>
  const body = (t: ReactNode) => <p className="mt-3 text-[15px] leading-relaxed text-muted">{t}</p>
  if (intent === 'syllabus')
    return (
      <>
        {head(<>Downloading, {first}.</>)}
        {body(<>The {course?.short} syllabus is on its way to your downloads. Questions after reading it? A counsellor can call you on {num}.</>)}
      </>
    )
  if (intent === 'reserve')
    return (
      <>
        {head(<>Seat held for 48 hours.</>)}
        {body(
          <>
            {course?.short}
            {cohort ? `, cohort starting ${fmtDate(cohort)}` : ''}. We’ll call {num} today to finish enrolment. Nothing to pay until then.
          </>,
        )}
      </>
    )
  return (
    <>
      {head(<>Thanks, {first}.</>)}
      {body(
        <>
          {intent === 'demo' ? 'We’ll call' : 'A counsellor will call'} {num} {when}
          {course ? ` about ${course.short}` : ''}. Calls run {HOURS}.
        </>,
      )}
    </>
  )
}
