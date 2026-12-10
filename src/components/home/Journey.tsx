import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { gsap, ScrollTrigger, useGsap } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { SplitReveal } from '@/components/fx/Text'
import { MeshArt } from '@/components/site/Art'

const steps = [
  { k: 'Discover', t: 'Find your *fit.*', d: 'A 20-minute call and a readiness check. We’ll tell you honestly if a program isn’t right for you yet.', m: '1:1 counselling' },
  { k: 'Enrol', t: 'Grab a *seat.*', d: 'Cohorts cap at 12 learners per mentor. Fixed evening slots, a learning buddy, and a Slack that never sleeps.', m: '12 per mentor' },
  { k: 'Attend', t: 'Show up *live.*', d: 'Interrupt, ask, pair-program. Forty live hours a month with people who build software for a living.', m: '40+ live hrs / mo' },
  { k: 'Practise', t: 'Ship *real* work.', d: 'Twelve portfolio projects, each reviewed line-by-line. Your GitHub becomes your resume.', m: '12 projects' },
  { k: 'Assess', t: 'Get *grilled.*', d: 'Weekly code reviews and twenty-five mock interviews with engineers from our hiring partners.', m: '25 mock rounds' },
  { k: 'Achieve', t: 'Sign the *offer.*', d: 'Referrals to 85+ partners and a career coach in your corner until you’re placed.', m: '94% placed' },
]

/* ───────── per-step micro UIs ───────── */
/** Cycles 0…n-1 every `ms`, but only while `ref` is on screen — each tick restyles the card. */
function useTicker(n: number, ms: number, ref: RefObject<Element | null>) {
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  useEffect(() => {
    if (!seen) return
    const id = window.setInterval(() => setI((v) => (v + 1) % n), ms)
    return () => window.clearInterval(id)
  }, [n, ms, seen])
  return i
}

function DiscoverUI() {
  const opts = ['Frontend developer', 'Data analyst', 'Product designer', 'ML engineer']
  const box = useRef<HTMLDivElement>(null)
  const i = useTicker(opts.length, 1300, box)
  return (
    <div ref={box} data-theme="paper" className="w-full max-w-sm rounded-3xl bg-bg p-6 text-fg shadow-lift">
      <p className="label">Readiness check · Q3 of 8</p>
      <p className="mt-3 font-display text-2xl font-[620] tracking-[-0.03em]">Which role makes you lean in?</p>
      <div className="mt-5 grid gap-2">
        {opts.map((o, j) => (
          <div key={o} className={cn('flex items-center justify-between rounded-2xl border px-4 py-3 text-[15px] transition-all duration-500', i === j ? 'border-ink bg-ink text-paper' : 'border-fg/15')}>
            {o}
            <span className={cn('flex size-5 items-center justify-center rounded-full border transition-all', i === j ? 'border-mint bg-mint text-ink' : 'border-fg/25')}>{i === j && <Check className="size-3" strokeWidth={3} />}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function EnrolUI() {
  const filled = 21
  return (
    <div className="w-full max-w-sm rounded-3xl border border-line bg-ink-2 p-6">
      <div className="flex items-center justify-between">
        <p className="label">Cohort 15 · Full Stack</p>
        <span className="rounded-full bg-flare/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-flare">3 seats left</span>
      </div>
      <div className="mt-6 grid grid-cols-6 gap-2.5">
        {Array.from({ length: 24 }).map((_, j) => (
          <span key={j} className={cn('aspect-square rounded-lg', j < filled ? 'bg-mint/90' : 'animate-pulse border border-dashed border-fg/30')} style={j < filled ? { opacity: 0.35 + (j / filled) * 0.65 } : undefined} />
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
        <span className="text-muted">Mon–Thu · 8–10 PM IST</span>
        <span className="font-mono text-xs">₹7,500/mo</span>
      </div>
    </div>
  )
}

function AttendUI() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-line bg-ink-2">
      <div className="relative aspect-video">
        <MeshArt seed="live-class" hue={['#1E33C9', '#3D5BFF']} className="absolute inset-0" />
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-flare" />
            <span className="relative size-2 rounded-full bg-flare" />
          </span>
          Live · 41 watching
        </div>
        <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-black/35 p-4 font-mono text-[12px] leading-relaxed text-white/90 backdrop-blur">
          <span className="text-mint">const</span> cache = <span className="text-lilac">new</span> Map()
          <br />
          <span className="text-white/50">// read-through, 60s TTL</span>
          <span className="ml-1 inline-block h-3.5 w-1.5 animate-caret bg-mint align-middle" />
        </div>
      </div>
      <div className="flex items-center gap-3 p-4">
        <MeshArt seed="arjun" hue={['#3D5BFF', '#2EE6A6']} className="size-9 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">System design: caching</p>
          <p className="text-xs text-muted">Arjun is sharing screen</p>
        </div>
        <div className="flex h-6 items-end gap-0.5">
          {[0.4, 1, 0.6, 0.85, 0.5].map((h, j) => (
            <span key={j} className="w-1 origin-bottom animate-eq rounded-full bg-mint" style={{ height: `${h * 100}%`, animationDelay: `${j * 0.12}s` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function PractiseUI() {
  const lines = [
    ['export', ' function ', 'useDebounce', '(v, ms) {'],
    ['  const ', '[d, setD]', ' = useState(v)', ''],
    ['  useEffect', '(() => {', '', ''],
    ['    const ', 't', ' = setTimeout(setD, ms, v)', ''],
    ['    return ', '() => clearTimeout(t)', '', ''],
    ['  }, ', '[v, ms]', ')', ''],
    ['  return ', 'd', '', ''],
    ['}', '', '', ''],
  ]
  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-line bg-[#0F0F14] font-mono text-[11px] sm:text-[12.5px]">
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
        {['#FF5B37', '#FFB547', '#2EE6A6'].map((c) => (
          <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 text-[11px] text-muted">hooks/useDebounce.ts</span>
      </div>
      <div className="space-y-1 p-4 sm:p-5">
        {lines.map((l, j) => (
          <div key={j} className="flex gap-3 sm:gap-4">
            <span className="w-4 text-right text-fg/25">{j + 1}</span>
            <span className="overflow-hidden whitespace-pre">
              <span className="text-lilac">{l[0]}</span>
              <span className="text-mint">{l[1]}</span>
              <span className="text-fg/85">{l[2]}</span>
              <span className="text-fg/60">{l[3]}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[11px]">
        <span className="text-mint">✓ 12/12 tests passing</span>
        <span className="text-muted">Reviewed by Meera · 4 comments</span>
      </div>
    </div>
  )
}

function AssessUI() {
  const C = 2 * Math.PI * 52
  return (
    <div data-theme="paper" className="w-full max-w-sm rounded-3xl bg-bg p-6 text-fg shadow-lift">
      <p className="label">Mock interview #7 · Frontend</p>
      <div className="mt-5 flex items-center gap-6">
        <div className="relative size-32 shrink-0">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth="10" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="#3D5BFF" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * 0.08} data-ring />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-4xl font-[650] tracking-[-0.04em]">92</span>
            <span className="label text-[9px]">/ 100</span>
          </span>
        </div>
        <div className="flex-1 space-y-3">
          {[
            ['Problem solving', 0.95],
            ['Communication', 0.88],
            ['Code quality', 0.92],
          ].map(([k, v]) => (
            <div key={k as string}>
              <div className="flex justify-between text-xs">
                <span>{k}</span>
                <span className="font-mono text-muted">{Math.round((v as number) * 100)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-fg/10">
                <div className="h-full rounded-full bg-ink" style={{ width: `${(v as number) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-5 rounded-2xl bg-mint/25 px-4 py-3 text-sm">“Clear trade-offs on the caching question. Ready for real loops.”</p>
    </div>
  )
}

function AchieveUI() {
  return (
    <div data-theme="paper" className="relative w-full max-w-sm rotate-[-3deg] rounded-[6px] bg-[#FBF9F3] p-7 text-fg shadow-lift">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-[650] tracking-[-0.03em]">Northwind</span>
        <span className="label">Offer letter</span>
      </div>
      <div className="mt-6 space-y-1 text-sm text-muted">
        <p>Dear Riya,</p>
        <p>We’re delighted to offer you the role of</p>
      </div>
      <p className="mt-2 font-serif text-4xl italic leading-none">Frontend Developer</p>
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-fg/15 pt-4">
        <div>
          <p className="label text-[9px]">Annual CTC</p>
          <p className="mt-1 font-display text-2xl font-[650]">₹9.5 LPA</p>
        </div>
        <div>
          <p className="label text-[9px]">Previous</p>
          <p className="mt-1 font-display text-2xl font-[650] text-muted line-through decoration-flare decoration-2">₹3.6</p>
        </div>
      </div>
      <span className="absolute -right-4 -top-5 rotate-[14deg] rounded-md border-[3px] border-flare px-3 py-1 font-mono text-sm font-bold uppercase tracking-[0.2em] text-flare">Accepted</span>
    </div>
  )
}

const visuals = [DiscoverUI, EnrolUI, AttendUI, PractiseUI, AssessUI, AchieveUI]

/**
 * Six steps on a horizontal rail pinned to the viewport: vertical scroll drives sideways
 * travel, numbers parallax against their panels, and each step's mini-UI pops in as it
 * reaches centre. On small screens it unrolls into a vertical story instead.
 */
export function Journey() {
  const ref = useRef<HTMLElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(-1)

  useGsap(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pin = ref.current!.querySelector<HTMLElement>('[data-pin]')!
        const track = ref.current!.querySelector<HTMLElement>('[data-track]')!
        const dist = () => track.scrollWidth - window.innerWidth
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            pin: true,
            scrub: 0.8,
            end: () => `+=${dist()}`,
            invalidateOnRefresh: true,
            onUpdate: (s) => bar.current && (bar.current.style.transform = `scaleX(${s.progress})`),
          },
        })
        gsap.utils.toArray<HTMLElement>('[data-step]').forEach((p, i) => {
          gsap.fromTo(p.querySelector('[data-num]'), { xPercent: 25 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
          gsap.fromTo(
            p.querySelector('[data-visual]'),
            { y: 120, rotate: 8, opacity: 0, scale: 0.9 },
            { y: 0, rotate: 0, opacity: 1, scale: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 65%', toggleActions: 'play none none reverse' } },
          )
          ScrollTrigger.create({ trigger: p, containerAnimation: tween, start: 'left 55%', end: 'right 55%', onToggle: (s) => s.isActive && setActive(i) })
        })
      })
      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-visual]').forEach((v) =>
          gsap.from(v, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: v, start: 'top 85%' } }),
        )
      })
    },
    [],
    ref,
  )

  return (
    <section ref={ref} data-theme="ink" className="relative bg-ink" aria-label="The learner journey">
      <style>{`@keyframes type-line{0%{max-width:0}35%,85%{max-width:100%}100%{max-width:100%}}`}</style>
      <div data-pin className="relative overflow-hidden lg:h-screen">
        <div data-track className="flex flex-col will-change-transform lg:h-full lg:flex-row">
          <div className="flex shrink-0 flex-col justify-center px-5 pb-12 pt-32 sm:px-8 lg:w-[62vw] lg:px-12 lg:pb-0 lg:pt-24">
            <p className="label flex items-center gap-3">
              <span>(02)</span>
              <span className="h-px w-10 bg-current opacity-40" />
              <span>The journey</span>
            </p>
            <SplitReveal as="h2" text="From curious / to *hired,* / in six moves." className="mt-7 font-display text-huge font-[650]" />
            <p className="mt-8 max-w-md text-lg text-muted">The same path every one of our 18,400 learners walked. Nothing hidden, nothing skipped.</p>
            <p className="label mt-12 hidden items-center gap-3 text-fg lg:flex">
              Keep scrolling <ArrowRight className="size-4 animate-nudge" />
            </p>
          </div>

          {steps.map((s, i) => {
            const V = visuals[i]
            return (
              <article key={s.k} data-step className="relative flex shrink-0 flex-col justify-center gap-10 border-t border-line px-5 py-16 sm:px-8 lg:w-[74vw] lg:flex-row lg:items-center lg:gap-16 lg:border-l lg:border-t-0 lg:px-14 lg:py-0 lg:pt-16">
                <div className="relative min-w-0 flex-1">
                  <span data-num aria-hidden className="pointer-events-none block font-display text-[clamp(7rem,17vw,17rem)] font-[700] leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--fg)/0.45)]">
                    0{i + 1}
                  </span>
                  <p className="label mt-6 text-mint">{s.k}</p>
                  <h3 className="mt-3 font-display text-big font-[650]" dangerouslySetInnerHTML={{ __html: s.t.replace(/\*(.+?)\*/g, '<span class="serif-i">$1</span>') }} />
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{s.d}</p>
                  <p className="mt-6 inline-flex rounded-full border border-fg/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em]">{s.m}</p>
                </div>
                <div data-visual className="flex shrink-0 justify-center lg:w-[44%]">
                  <V />
                </div>
              </article>
            )
          })}
          <div aria-hidden className="hidden shrink-0 lg:block lg:w-[8vw]" />
        </div>

        {/* rail progress */}
        <div className="absolute inset-x-12 bottom-8 hidden lg:block">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
            {steps.map((s, i) => (
              <span key={s.k} className={cn('transition-colors duration-500', i <= active ? 'text-fg' : 'text-fg/30')}>
                0{i + 1} {s.k}
              </span>
            ))}
          </div>
          <div className="mt-3 h-px bg-fg/15">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-mint" />
          </div>
        </div>
      </div>
    </section>
  )
}
