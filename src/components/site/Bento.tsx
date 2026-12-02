import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { Briefcase, CheckCircle2, FileText, FlaskConical, Hand, MessageSquare, Mic, Users, Video } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Counter, ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { RevealGroup, RevealItem } from '@/components/ui/Reveal'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { Avatar, LiveDot } from '@/components/ui/primitives'

function Tile({ children, className, icon, title, desc }: { children: ReactNode; className?: string; icon: ReactNode; title: string; desc: string }) {
  return (
    <SpotlightCard className={cn('h-full', className)}>
      <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-card">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">{icon}</span>
          <h3 className="font-display text-lg font-bold tracking-tight">{title}</h3>
        </div>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{desc}</p>
        <div className="relative mt-6 flex-1">{children}</div>
      </div>
    </SpotlightCard>
  )
}

/* Live class mock: messages arrive one by one once visible. */
const chat = [
  { who: 'Isha', hue: ['#F47230', '#7C5CFF'], text: 'Why does my effect run twice in dev?' },
  { who: 'Arjun', hue: ['#2F5BFF', '#7C5CFF'], text: 'StrictMode! Let’s open your code together 👇', mentor: true },
  { who: 'Dev', hue: ['#00B894', '#2F5BFF'], text: 'Can we also cover the cleanup function?' },
]

function LiveClassMock() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [shown, setShown] = useState(0)
  const [hand, setHand] = useState(false)
  useEffect(() => {
    if (!inView) return
    const timers = chat.map((_, i) => window.setTimeout(() => setShown(i + 1), 700 + i * 1100))
    return () => timers.forEach(clearTimeout)
  }, [inView])

  return (
    <div ref={ref} data-theme="dark" className="relative grid h-full min-h-[300px] grid-cols-1 gap-2 rounded-xl border border-line bg-ink-950 p-2 text-fg sm:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_40%,rgb(var(--brand)/0.35),transparent_70%)] bg-ink-900">
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium backdrop-blur">
            <LiveDot /> LIVE · 41 watching
          </div>
          <div className="relative">
            <motion.span
              className="absolute -inset-2 rounded-full border-2 border-accent"
              animate={{ scale: [1, 1.12, 1], opacity: [0.9, 0.3, 0.9] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <Avatar name="Arjun Malhotra" hue={['#2F5BFF', '#7C5CFF']} size={72} />
          </div>
          <div className="absolute bottom-3 left-3 rounded-md bg-black/40 px-2 py-0.5 text-[11px] backdrop-blur">Arjun · Mentor</div>
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            {[Mic, Video].map((I, i) => (
              <span key={i} className="flex size-7 items-center justify-center rounded-full bg-white/10">
                <I className="size-3.5" />
              </span>
            ))}
            <button
              onClick={() => setHand((h) => !h)}
              aria-label="Raise hand"
              className={cn('flex size-7 items-center justify-center rounded-full transition', hand ? 'bg-warn text-ink-950' : 'bg-white/10 hover:bg-white/20')}
            >
              <Hand className="size-3.5" />
            </button>
          </div>
          <AnimatePresence>
            {hand && (
              <motion.span
                initial={{ opacity: 0, y: 10, scale: 0.6 }}
                animate={{ opacity: 1, y: -30, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: ease.out }}
                className="absolute bottom-10 right-4 text-2xl"
              >
                ✋
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            ['Isha Rao', ['#F47230', '#7C5CFF']],
            ['Dev Khanna', ['#00B894', '#2F5BFF']],
            ['Tara Pillai', ['#F2A600', '#E5484D']],
            ['Kabir Anand', ['#E5484D', '#F2A600']],
          ].map(([n, h]) => (
            <div key={n as string} className="flex aspect-[4/3] items-center justify-center rounded-lg bg-ink-900">
              <Avatar name={n as string} hue={h as string[]} size={28} />
            </div>
          ))}
        </div>
      </div>
      <div className="hidden flex-col rounded-lg bg-ink-900 p-3 sm:flex">
        <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-fg/50">
          <MessageSquare className="size-3" /> Live chat
        </p>
        <div className="flex flex-1 flex-col justify-end gap-2.5">
          <AnimatePresence>
            {chat.slice(0, shown).map((m) => (
              <motion.div key={m.text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: ease.out }} className="flex gap-2">
                <Avatar name={m.who} hue={m.hue} size={22} />
                <div className={cn('rounded-lg px-2.5 py-1.5 text-[12px] leading-snug', m.mentor ? 'bg-brand/25 text-fg' : 'bg-white/[0.06] text-fg/85')}>
                  <span className="block text-[10px] font-semibold text-fg/50">
                    {m.who}
                    {m.mentor && ' · Mentor'}
                  </span>
                  {m.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {shown < chat.length && inView && (
            <div className="flex gap-1 pl-8">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-1.5 rounded-full bg-fg/40" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const codeLines = ['function debounce(fn, ms) {', '  let t', '  return (...args) => {', '    clearTimeout(t)', '    t = setTimeout(() => fn(...args), ms)', '  }', '}']

function LabMock() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const full = codeLines.join('\n')
  const [n, setN] = useState(reduce ? full.length : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const id = window.setInterval(() => setN((v) => (v >= full.length ? v : v + 2)), 28)
    return () => window.clearInterval(id)
  }, [inView, full.length, reduce])
  const done = n >= full.length
  return (
    <div ref={ref} data-theme="dark" className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-ink-950 text-fg">
      <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
        {['#F2686C', '#FBB315', '#2EE6A6'].map((c) => (
          <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-2 font-mono text-[11px] text-fg/45">lab-07/debounce.js</span>
      </div>
      <pre className="min-h-[132px] flex-1 overflow-hidden px-3 py-3 font-mono text-[11.5px] leading-[1.6] text-fg/85">
        <code>
          {full.slice(0, n)}
          {!done && <span className="ml-px inline-block h-3.5 w-[2px] translate-y-0.5 animate-caret bg-accent" />}
        </code>
      </pre>
      <div className="flex items-center gap-2 border-t border-white/5 px-3 py-2 font-mono text-[11px]">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.span key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-1.5 text-accent">
              <CheckCircle2 className="size-3.5" /> 3 tests passed · 42ms
            </motion.span>
          ) : (
            <motion.span key="run" exit={{ opacity: 0 }} className="text-fg/45">
              Running tests…
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function BatchMock() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[190px] items-center justify-center">
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <motion.span
            key={i}
            className="absolute size-3.5 rounded-full bg-line transition-colors duration-300 group-hover:bg-brand"
            style={{ left: `calc(50% + ${Math.cos(a) * 42}% - 7px)`, top: `calc(50% + ${Math.sin(a) * 42}% - 7px)`, transitionDelay: `${i * 40}ms` }}
          />
        )
      })}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <line
              key={i}
              x1={50}
              y1={50}
              x2={50 + Math.cos(a) * 42}
              y2={50 + Math.sin(a) * 42}
              className="stroke-brand/0 transition-[stroke] duration-500 group-hover:stroke-brand/40"
              strokeWidth={0.6}
              style={{ transitionDelay: `${i * 40}ms` }}
            />
          )
        })}
      </svg>
      <div className="relative flex size-16 flex-col items-center justify-center rounded-full bg-brand text-white shadow-glow">
        <span className="font-display text-lg font-bold leading-none">1:12</span>
      </div>
    </div>
  )
}

const projects = [
  { t: 'Realtime Kanban', c: 'from-brand to-violet' },
  { t: 'Sales Dashboard', c: 'from-[#00B894] to-brand' },
  { t: 'Fintech Redesign', c: 'from-violet to-[#F47230]' },
]

function ProjectsMock() {
  return (
    <div className="relative flex h-full min-h-[150px] items-center justify-center">
      {projects.map((p, i) => (
        <div
          key={p.t}
          className={cn(
            'absolute w-[58%] rounded-xl border border-white/20 bg-gradient-to-br p-3 text-white shadow-lift transition-transform duration-500 ease-out',
            p.c,
            i === 0 && 'z-30 group-hover:-translate-y-2',
            i === 1 && 'z-20 -rotate-6 -translate-x-6 translate-y-2 group-hover:-translate-x-[72%] group-hover:-rotate-[10deg]',
            i === 2 && 'z-10 rotate-6 translate-x-6 translate-y-2 group-hover:translate-x-[72%] group-hover:rotate-[10deg]',
          )}
        >
          <div className="mb-6 h-1.5 w-8 rounded-full bg-white/50" />
          <p className="text-[12px] font-semibold">{p.t}</p>
          <p className="text-[10px] text-white/70">Deployed · reviewed</p>
        </div>
      ))}
    </div>
  )
}

function CareerMock() {
  return (
    <div className="flex items-center gap-5">
      <ProgressRing value={92} size={92} stroke={8} tone="accent" label="Resume score 92">
        <div className="text-center leading-none">
          <span className="font-display text-xl font-bold">92</span>
          <span className="block text-[10px] text-muted">resume</span>
        </div>
      </ProgressRing>
      <ul className="flex-1 space-y-2.5 text-[13px]">
        <li className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-accent-ink" /> Resume & LinkedIn review
        </li>
        <li className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-accent-ink" /> Referrals to 85+ partners
        </li>
        <li>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-muted">Mock rounds</span>
            <span className="font-medium tabular">18 / 25</span>
          </div>
          <ProgressBar value={72} height={6} tone="brand" />
        </li>
      </ul>
    </div>
  )
}

export function Bento() {
  return (
    <RevealGroup className="grid auto-rows-auto grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6" stagger={0.07}>
      <RevealItem className="md:col-span-2 lg:col-span-4 lg:row-span-2">
        <Tile icon={<Video className="size-[18px]" />} title="Live mentorship, not playlists" desc="40+ live hours a month with engineers, analysts and designers who do this work daily. Ask, interrupt, pair — in real time.">
          <LiveClassMock />
        </Tile>
      </RevealItem>
      <RevealItem className="lg:col-span-2">
        <Tile icon={<Briefcase className="size-[18px]" />} title="Placed, not just trained" desc="Of our last five cohorts, learners placed within six months of graduating.">
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-[64px] font-extrabold leading-none tracking-tighter">
              <Counter value={94} suffix={<span className="text-brand">%</span>} />
            </p>
            <div className="flex h-16 items-end gap-1.5 pb-1" aria-hidden>
              {[86, 89, 91, 92, 94].map((v, i) => (
                <motion.span
                  key={i}
                  className={cn('w-2.5 rounded-t-[3px]', i === 4 ? 'bg-brand' : 'bg-brand/30')}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${(v - 70) * 2.6}px` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: ease.out, delay: 0.3 + i * 0.08 }}
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">Placement rate · cohorts 10 → 14</p>
        </Tile>
      </RevealItem>
      <RevealItem className="lg:col-span-2">
        <Tile icon={<FlaskConical className="size-[18px]" />} title="Hands-on labs" desc="Every concept ends in a browser lab with instant tests.">
          <LabMock />
        </Tile>
      </RevealItem>
      <RevealItem className="lg:col-span-2">
        <Tile icon={<Users className="size-[18px]" />} title="Small batches" desc="One mentor for every 12 learners — so nobody hides at the back.">
          <BatchMock />
        </Tile>
      </RevealItem>
      <RevealItem className="lg:col-span-2">
        <Tile icon={<FileText className="size-[18px]" />} title="12 portfolio projects" desc="Industry-style briefs, deployed and reviewed line by line.">
          <ProjectsMock />
        </Tile>
      </RevealItem>
      <RevealItem className="md:col-span-2 lg:col-span-2">
        <Tile icon={<Briefcase className="size-[18px]" />} title="Career support until placed" desc="25 mock interviews, resume reviews and warm referrals.">
          <CareerMock />
        </Tile>
      </RevealItem>
    </RevealGroup>
  )
}
