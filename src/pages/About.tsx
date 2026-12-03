import { ArrowUpRight, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { courses } from '@/data/courses'
import { mentors, type Mentor } from '@/data/people'
import { gsap, reducedMotion, ScrollTrigger, useGsap } from '@/lib/gsap'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { ScrollWords, SplitReveal } from '@/components/fx/Text'
import { Mark, Sparkle } from '@/components/fx/Scribble'
import { MeshArt, Monogram } from '@/components/site/Art'
import { Fig, SectionHead } from '@/components/site/Section'
import { Drawer } from '@/components/ui/Overlay'
import { Button } from '@/components/ui/Button'

/* ───────── Hero + a window that opens as you scroll ───────── */
function Hero() {
  const wrap = useRef<HTMLDivElement>(null)
  useGsap(
    () => {
      if (reducedMotion()) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        gsap
          .timeline({ scrollTrigger: { trigger: '[data-window]', start: 'top top', end: '+=120%', scrub: 0.8, pin: true } })
          .fromTo('[data-window-art]', { clipPath: 'inset(22% 34% 22% 34% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' })
          .fromTo('[data-window-scale]', { scale: 1.35 }, { scale: 1, ease: 'none' }, 0)
          .fromTo('[data-window-copy] > *', { opacity: 0, y: 60 }, { opacity: 1, y: 0, stagger: 0.08, ease: 'power2.out', duration: 0.3 }, 0.72)
      })
      mm.add('(max-width: 1023px)', () => {
        gsap.fromTo('[data-window-art]', { clipPath: 'inset(8% 8% 8% 8% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '[data-window]', start: 'top 80%', end: 'top 10%', scrub: true } })
      })
      return () => mm.revert()
    },
    [],
    wrap,
  )
  return (
    <div ref={wrap}>
      <section data-theme="paper" className="relative bg-bg pb-16 pt-40 sm:pt-48">
        <div className="container-x">
          <div className="flex items-start justify-between gap-6">
            <p className="label">(About) — est. 2019, Bengaluru</p>
            <p className="label hidden sm:block">18,400 learners · 120 mentors · 85+ partners</p>
          </div>
          <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <SplitReveal as="h1" by="chars" trigger="load" text="We build / *builders.*" className="font-display text-mega font-[680]" />
            <p className="max-w-xs pb-4 text-lg leading-relaxed text-muted">
              An education company run like an engineering team: small batches, tight feedback loops, and{' '}
              <Mark type="underline" color="#3D5BFF" trigger="load" delay={2}>
                <span className="text-fg">numbers we publish.</span>
              </Mark>
            </p>
          </div>
        </div>
      </section>
      <section data-window data-theme="ink" className="relative h-[100svh] overflow-hidden bg-bg">
        <div data-window-art className="absolute inset-0">
          <div data-window-scale className="absolute inset-0">
            <MeshArt seed="wissenstecknik-founders" hue={['#1E33C9', '#3D5BFF']} className="absolute inset-0" />
          </div>
          <div data-window-copy className="container-x relative flex h-full flex-col justify-end pb-16 text-white">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/70">Why we started</p>
            <p className="mt-6 max-w-5xl font-serif text-[clamp(2rem,4.6vw,4.6rem)] italic leading-[1.02] tracking-[-0.02em]">“We were three engineers tired of interviewing people who had only ever watched videos. So we built the program we wished they’d taken.”</p>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70">— Founders, WissensTecknik</p>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ───────── Origin, read along ───────── */
function Origin() {
  const pills = [
    <span key="a" className="inline-flex h-[0.9em] items-center gap-1 rounded-full bg-ink px-[0.3em] align-middle">
      {['#3D5BFF', '#2EE6A6', '#B9A6FF', '#FFB547'].map((c) => (
        <span key={c} className="size-[0.55em] rounded-full ring-2 ring-ink" style={{ background: c }} />
      ))}
      <span className="pl-1 font-mono text-[0.28em] text-paper">+7</span>
    </span>,
    <span key="b" className="inline-flex h-[0.9em] items-center rounded-full bg-mint px-[0.35em] font-display text-[0.55em] font-[700] text-ink">9/11 hired</span>,
    <MeshArt key="c" seed="origin" hue={['#FF5B37', '#FFB547']} className="inline-block h-[0.9em] w-[1.8em] rounded-full align-middle" />,
  ]
  return (
    <section data-theme="paper" className="relative bg-bg py-24 sm:py-36">
      <div className="container-x">
        <SectionHead index="01" label="Origin" />
        <ScrollWords
          className="mt-10 max-w-[18ch] font-display text-[clamp(2.25rem,5.6vw,5.5rem)] font-[600] leading-[1.02] tracking-[-0.045em] lg:max-w-none"
          text="In 2019 our first cohort was eleven people {0} in a borrowed classroom in Koramangala. Nine got hired {1} — and we kept the rules that got them there: *small* batches, mentors who ship, and outcomes {2} we publish."
          media={pills}
        />
      </div>
    </section>
  )
}

/* ───────── Timeline with a line that draws itself ───────── */
const milestones = [
  ['2019', 'Eleven people, one classroom', 'Our first cohort met in a borrowed room in Koramangala. Nine of eleven got hired within four months.'],
  ['2020', 'Live, online, in three weeks', 'Lockdown moved everything online. We kept classes live and capped at twelve — and grew to 400 learners.'],
  ['2021', 'A hiring network', 'Twenty companies agreed to interview our graduates directly. Mock rounds became part of every program.'],
  ['2022', 'The first audited report', 'We published every placement — offers, CTCs and the misses — checked by an independent firm.'],
  ['2023', 'Data & AI, and 120 mentors', 'Data Science and Analytics launched with mentors from banks, labs and product companies.'],
  ['2024', 'Ten thousand learners', 'Still one mentor for every twelve learners. Scaling the team, never the batch.'],
  ['2025', 'Generative AI Engineering', 'A program built with partner teams already shipping LLM features. 85+ hiring partners.'],
  ['2026', 'Cohort 15', '18,400 learners and counting. The next chapter starts with your application.'],
] as const

function Timeline() {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(
    () => {
      const list = ref.current?.querySelector('[data-tl]')
      if (!list) return
      if (!reducedMotion())
        gsap.fromTo('[data-tl-progress]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 55%', end: 'bottom 55%', scrub: 0.4 } })
      gsap.utils.toArray<HTMLElement>('[data-ms]').forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', toggleClass: { targets: el, className: 'is-on' } })
        if (!reducedMotion()) gsap.from(el.querySelector('[data-ms-card]'), { y: 80, opacity: 0, duration: 1.2, scrollTrigger: { trigger: el, start: 'top 85%' } })
      })
    },
    [],
    ref,
  )
  return (
    <section ref={ref} data-theme="ink" className="relative bg-ink py-24 sm:py-36">
      <div className="container-x">
        <SectionHead index="02" label="Timeline" title="Seven years, / *one* obsession." />
        <div data-tl className="relative mt-20">
          <span className="absolute bottom-0 left-[11px] top-0 w-px bg-fg/15 lg:left-1/2" />
          <span data-tl-progress className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top -translate-x-[0.5px] bg-mint shadow-[0_0_24px_rgb(46_230_166/0.8)] lg:left-1/2" />
          <ol className="space-y-20 lg:space-y-6">
            {milestones.map(([y, t, d], i) => (
              <li key={y} data-ms className="group relative grid pl-12 lg:grid-cols-2 lg:gap-24 lg:pl-0">
                <span className="absolute left-[3px] top-3 size-[17px] rounded-full border-2 border-fg/30 bg-ink transition-all duration-500 group-[.is-on]:scale-125 group-[.is-on]:border-mint group-[.is-on]:bg-mint lg:left-1/2 lg:-translate-x-1/2" />
                <div className={cn('lg:py-10', i % 2 ? 'lg:col-start-2' : 'lg:text-right')}>
                  <div data-ms-card>
                    <p className="font-display text-[clamp(4rem,9vw,8.5rem)] font-[700] leading-[0.85] tracking-[-0.06em] text-transparent transition-colors duration-700 [-webkit-text-stroke:1.5px_rgb(var(--fg)/0.35)] group-[.is-on]:text-mint group-[.is-on]:[-webkit-text-stroke:0px]">{y}</p>
                    <p className="mt-4 font-display text-3xl font-[640] tracking-[-0.04em]">{t}</p>
                    <p className={cn('mt-3 max-w-md text-[17px] leading-relaxed text-fg/65', i % 2 ? '' : 'lg:ml-auto')}>{d}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ───────── Values: panels that open on hover ───────── */
const values = [
  ['Live beats recorded', 'If you can’t interrupt it, it isn’t teaching. Every class is live, small and recorded only as a backup.', 'bg-electric text-white'],
  ['Small beats scale', 'Twelve learners per mentor, always. When demand grows, we hire mentors — we never grow the batch.', 'bg-mint text-ink'],
  ['Shipped beats certified', 'Your portfolio is the certificate. Twelve projects, reviewed like production code.', 'bg-lilac text-ink'],
  ['Honest beats impressive', 'We publish the misses next to the wins. A real 94% beats a fake 100%.', 'bg-sun text-ink'],
  ['Outcomes beat everything', 'We measure ourselves by one number: did you get the job you came for?', 'bg-flare text-white'],
] as const

function Values() {
  const [active, setActive] = useState(0)
  return (
    <section data-theme="paper" className="relative bg-bg py-24 sm:py-36">
      <div className="container-x">
        <SectionHead index="03" label="Values" title="Five rules / we *don’t* bend." sub="Hover — or tap — a panel to open it." />
        <div className="mt-14 flex flex-col gap-2 lg:h-[64vh] lg:min-h-[520px] lg:flex-row">
          {values.map(([t, d, tone], i) => {
            const on = active === i
            return (
              <button
                key={t}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-expanded={on}
                className={cn('relative shrink-0 overflow-hidden rounded-[28px] text-left transition-[flex-grow,height] duration-[900ms] ease-expo lg:shrink lg:basis-0', tone, on ? 'h-[380px] lg:h-auto lg:grow-[5]' : 'h-[76px] lg:h-auto lg:grow')}
              >
                <span className="absolute left-6 top-6 font-mono text-xs opacity-70">0{i + 1}</span>
                <span className={cn('absolute right-5 top-5 flex size-10 items-center justify-center rounded-full border border-current opacity-60 transition-transform duration-700 ease-expo', on && 'rotate-45')}>
                  <Plus className="size-4" />
                </span>
                {/* collapsed: vertical title (desktop) */}
                <span className={cn('absolute bottom-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-display text-2xl font-[620] tracking-[-0.03em] transition-opacity duration-300 [writing-mode:vertical-rl] lg:block', on ? 'opacity-0' : 'rotate-180 opacity-100')}>{t}</span>
                {/* phones: the title stops short of the + button and wraps to two lines rather than running under it */}
                <span className={cn('absolute left-16 right-[4.25rem] top-1/2 -translate-y-1/2 font-display text-xl font-[620] leading-[1.1] tracking-[-0.03em] transition-opacity duration-300 sm:text-2xl lg:hidden', on && 'opacity-0')}>{t}</span>
                {/* open */}
                <span className={cn('absolute inset-x-6 bottom-6 block transition-[opacity,transform] duration-700 ease-expo sm:inset-x-10 sm:bottom-10', on ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-8 opacity-0')}>
                  <span className="block font-display text-[clamp(2.25rem,4.4vw,4.75rem)] font-[680] leading-[0.92] tracking-[-0.05em] lg:min-w-[30rem]">{t}</span>
                  <span className="mt-5 block max-w-md text-[17px] leading-relaxed opacity-80">{d}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ───────── Mentors ───────── */
function MentorDrawer({ mentor, onClose }: { mentor: Mentor | null; onClose: () => void }) {
  const navigate = useNavigate()
  const m = mentor
  const teaches = m ? courses.filter((c) => c.mentorId === m.id) : []
  return (
    <Drawer open={!!m} onClose={onClose} title={m?.name ?? ''} subtitle={m ? `${m.role} · ${m.company}` : ''} width="max-w-xl">
      {m && (
        <div>
          <MeshArt seed={m.name} hue={m.hue} className="relative flex aspect-[16/10] items-end rounded-[24px] p-6">
            <Monogram name={m.name} className="relative text-8xl leading-none" />
          </MeshArt>
          <p className="mt-7 font-serif text-[1.75rem] italic leading-[1.15]">“{m.bio}”</p>
          <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {[
              [`${m.years} yrs`, 'Industry'],
              [m.learners.toLocaleString('en-IN'), 'Learners'],
              [`${m.rating} ★`, 'Rating'],
            ].map(([v, l]) => (
              <div key={l} className="bg-surface p-4">
                <p className="font-display text-2xl font-[650] tracking-[-0.03em]">{v}</p>
                <p className="label mt-1">{l}</p>
              </div>
            ))}
          </div>
          <p className="label mt-8">Experience</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {m.experience.map((x) => (
              <li key={x.period} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  <span className="font-medium">{x.role}</span> <span className="text-muted">· {x.org}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-muted">{x.period}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{m.education}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {m.expertise.map((e) => (
              <span key={e} className="rounded-full bg-fg/[0.06] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider">
                {e}
              </span>
            ))}
          </div>
          {teaches.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {teaches.map((c) => (
                <Button
                  key={c.slug}
                  variant="primary"
                  iconRight={<ArrowUpRight className="size-4" />}
                  onClick={() => {
                    onClose()
                    navigate(`/courses?course=${c.slug}`)
                  }}
                >
                  Learn {c.short} with {m.name.split(' ').slice(-2, -1)[0] ?? m.name}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </Drawer>
  )
}

function Mentors() {
  const [open, setOpen] = useState<Mentor | null>(null)
  return (
    <section data-theme="paper" className="relative bg-bg pb-24 sm:pb-36">
      <div className="container-x">
        <SectionHead index="04" label="Mentors" title="The people / *in the room.*" sub="120 mentors, nine years in industry on average. Here are nine of them — click one to meet them." />
        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((m, i) => (
            <li key={m.id}>
              <button onClick={() => setOpen(m)} className="group block w-full text-left">
                <MeshArt seed={m.name} hue={m.hue} className="relative aspect-[4/5] rounded-[28px]">
                  <span className="absolute inset-0 transition-transform duration-[1.2s] ease-expo group-hover:scale-110">
                    <Monogram name={m.name} className="absolute bottom-4 left-5 text-[9rem] leading-none" />
                  </span>
                  <span className="absolute left-5 top-5 rounded-full bg-black/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur">{m.domain}</span>
                  <span className="absolute inset-x-3 bottom-3 translate-y-[110%] rounded-[20px] bg-paper/95 p-5 text-ink backdrop-blur transition-transform duration-700 ease-expo group-hover:translate-y-0">
                    <span className="line-clamp-3 font-serif text-xl italic leading-snug">“{m.bio}”</span>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {m.expertise.slice(0, 3).map((e) => (
                        <span key={e} className="rounded-full bg-ink/[0.07] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider">
                          {e}
                        </span>
                      ))}
                    </span>
                  </span>
                </MeshArt>
                <div className="mt-5 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="font-display text-[1.9rem] font-[640] leading-none tracking-[-0.04em]">{m.name}</p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                      {m.role} · {m.company} · {m.years} yrs
                    </p>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-20 flex flex-col items-start justify-between gap-8 rounded-[32px] bg-ink p-8 text-paper sm:p-12 lg:flex-row lg:items-center">
          <p className="font-display text-big font-[650]">
            Shipping things? <span className="serif-i text-mint">Teach them.</span>
          </p>
          <Button to="/contact?topic=mentor" variant="mint" size="lg" iconRight={<Sparkle className="size-4" />}>
            Become a mentor
          </Button>
        </div>
        <Fig n={4} className="mt-6">
          Mentors are paid per cohort and keep their day jobs — that’s the point.
        </Fig>
      </div>
      <MentorDrawer mentor={open} onClose={() => setOpen(null)} />
    </section>
  )
}

export default function About() {
  usePageTitle('About')
  return (
    <>
      <Hero />
      <Origin />
      <Timeline />
      <Values />
      <Mentors />
    </>
  )
}
