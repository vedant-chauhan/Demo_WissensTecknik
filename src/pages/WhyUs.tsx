import { motion } from 'framer-motion'
import { ArrowLeftRight, ArrowUpRight, Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion, ScrollTrigger, useGsap } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { Flashlight } from '@/components/fx/Flashlight'
import { Mark, Sparkle } from '@/components/fx/Scribble'
import { Odometer, Scramble, SplitReveal } from '@/components/fx/Text'
import { Fig, SectionHead } from '@/components/site/Section'
import { MeshArt } from '@/components/site/Art'
import { Button } from '@/components/ui/Button'
import { CircleCTA } from '@/components/fx/Magnetic'
import { useLead } from '@/store/lead'

/* ───────── Hero: the page corrects itself ───────── */
function Hero() {
  const [fixed, setFixed] = useState(false)
  useOnReveal((d) => {
    const t = window.setTimeout(() => setFixed(true), (d + 1.9) * 1000)
    return () => window.clearTimeout(t)
  })
  return (
    <section data-theme="ink" className="relative overflow-hidden bg-ink pb-24 pt-40 sm:pb-32 sm:pt-48">
      <div aria-hidden className="pointer-events-none absolute -right-[20vw] -top-[20vw] size-[60vw] rounded-full bg-electric/25 blur-[120px]" />
      <div className="container-x relative">
        <p className="label">(Why us) — the honest version</p>
        {/* z-10: the headline spans the full width and would otherwise sit on top of it and take its clicks */}
        <CircleCTA to="/contact" label="Sit in on a live class" className="absolute right-12 top-0 z-10 hidden xl:flex" />
        <h1 className="mt-8 font-display text-mega font-[680]" aria-label="Not another course. A career engine.">
          <SplitReveal as="span" by="chars" trigger="load" text="Not another" className="block" />
          <span className="block">
            <Mark type="strike" trigger="load" delay={1.2} color="#FF5B37" className="text-fg/90">
              <SplitReveal as="span" by="chars" trigger="load" delay={0.25} text="*course.*" serifClassName="serif-i" />
            </Mark>
            <motion.span
              aria-hidden
              initial={{ opacity: 0, y: 24, rotate: -8 }}
              animate={fixed ? { opacity: 1, y: 0, rotate: -3 } : {}}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 block origin-bottom-left font-serif text-[0.5em] italic leading-none tracking-[-0.02em] text-mint sm:ml-[0.25em] sm:mt-0 sm:inline-block sm:align-[0.5em] sm:text-[0.3em]"
            >
              a career engine.
            </motion.span>
          </span>
        </h1>
        <div className="mt-16 grid gap-10 border-t border-line pt-10 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <p className="max-w-md text-lg leading-relaxed text-muted">
            <Scramble text="Courses sell content. We sell outcomes" trigger="load" delay={0.8} className="font-mono text-sm uppercase tracking-[0.12em] text-fg" />
            <br />
            and then publish whether we delivered them. Here’s exactly what that means, and what we refuse to do.
          </p>
          {[
            ['1:12', 'mentor to learner ratio'],
            ['40+', 'live hours every month'],
            ['94%', 'placed in 6 months'],
          ].map(([v, l]) => (
            <div key={l}>
              <Odometer value={v} className="font-display text-big font-[620]" />
              <p className="label mt-3">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── Flashlight: what we refuse to do ───────── */
const refuse = ['Pre-recorded video dumps.', '300-seat “live” webinars.', 'Mentors you never meet.', '“100% placement guaranteed.”', 'Certificates nobody checks.']
function Refusals() {
  return (
    <section data-theme="ink" className="relative bg-ink py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="01" label="Things we refuse to do" sub={<span className="font-serif text-2xl italic text-fg/80">Move your torch across the page. These are the industry’s dirty secrets.</span>} />
      </div>
      <div className="container-x mt-14">
      <Flashlight radius={240}>
        <ul className="divide-y divide-fg/15 border-y border-fg/15">
          {refuse.map((r, i) => (
            <li key={r} className="flex items-baseline gap-6 py-5 sm:py-7">
              <span className="font-mono text-xs text-flare">0{i + 1}</span>
              {/* below desktop the titles wrap, so the strike is a real per-line line-through;
                  on desktop they fit one line and get the tilted hand-drawn bar */}
              <span className="relative font-display text-[clamp(2rem,5.6vw,5.75rem)] font-[650] leading-[0.95] tracking-[-0.045em] decoration-flare decoration-[0.08em] [text-decoration-skip-ink:none] max-lg:line-through">
                {r}
                <span className="absolute left-0 right-0 top-[55%] hidden h-[0.08em] -rotate-1 rounded-full bg-flare lg:block" />
              </span>
            </li>
          ))}
        </ul>
      </Flashlight>
      </div>
    </section>
  )
}

/* ───────── Stacked reasons ───────── */
const reasons = [
  { n: '1:12', t: 'Live, or it *doesn’t count.*', d: 'Every class is live and capped at twelve learners per mentor. You can interrupt, share your screen, and get unstuck in minutes, not forum days.', f: ['40+ live hours a month', 'Recordings up in 2 hours', 'Daily doubt rooms'], theme: 'electric', art: ['#1E33C9', '#7D92FF'] },
  { n: '9 yrs', t: 'Mentors who *ship.*', d: 'Our 120 mentors build products for a living — and you keep the same mentor from week one to your final mock interview.', f: ['Avg. 9 years in industry', 'Same mentor, whole program', 'Weekly 1:1 check-ins'], theme: 'mint', art: ['#067A58', '#2EE6A6'] },
  { n: '12', t: 'Projects, *not quizzes.*', d: 'You ship twelve portfolio projects, each reviewed line-by-line in pull requests, ending in a capstone with real users.', f: ['PR-style code reviews', 'Capstone with real users', 'Portfolio site included'], theme: 'lilac', art: ['#3D5BFF', '#B9A6FF'] },
  { n: '25', t: 'Interview-grade, *early.*', d: 'Twenty-five mock rounds — DSA, system design, case studies and HR — scored on the same rubric our partners use.', f: ['Partner-run mock loops', 'Scored rubrics', 'Recorded for self-review'], theme: 'ink', art: ['#FF5B37', '#FFB547'] },
  { n: '94%', t: 'Outcomes we *publish.*', d: 'Every offer, every CTC, audited by an independent firm and released twice a year. If the number drops, you’ll see it.', f: ['Independent audit', 'Career coach for 12 months', 'Referrals to 85+ partners'], theme: 'sun', art: ['#3D5BFF', '#2EE6A6'] },
] as const
const themeOf: Record<string, [string, string]> = { electric: ['electric', 'bg-electric'], mint: ['mint', 'bg-mint'], lilac: ['paper', 'bg-lilac'], ink: ['ink', 'bg-ink-2'], sun: ['paper', 'bg-sun'] }

function Reasons() {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(
    () => {
      if (reducedMotion()) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-reason]')
      cards.forEach((c, i) => {
        const next = cards[i + 1]
        if (!next) return
        // The card being covered shrinks, tilts and dims. The dim waits until the next card is a
        // third of the way up, so the one being read stays as it is. It's a dark layer fading in
        // rather than a brightness filter: a filter repaints the whole card (blurred art and all)
        // on every scroll frame, which made this section stutter; opacity and transform don't.
        const st = { trigger: next, start: 'top 65%', end: 'top 15%', scrub: true }
        gsap.fromTo(c.querySelector('[data-reason-inner]'), { scale: 1, rotate: 0 }, { scale: 0.9, rotate: i % 2 ? 1.5 : -1.5, ease: 'none', scrollTrigger: st })
        gsap.fromTo(c.querySelector('[data-reason-shade]'), { opacity: 0 }, { opacity: 0.2, ease: 'none', scrollTrigger: st })
      })
    },
    [],
    ref,
  )
  return (
    <section data-theme="paper" className="relative bg-bg py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="02" label="Five promises" title="What you get, / *in writing.*" />
      </div>
      <div ref={ref} className="container-x mt-16">
        {reasons.map((r, i) => (
          <div key={r.n} data-reason className="sticky pb-6" style={{ top: `calc(6rem + ${i * 14}px)` }}>
            <div
              data-reason-inner
              data-theme={themeOf[r.theme][0]}
              className={cn('relative grid min-h-[72vh] origin-top gap-10 overflow-hidden rounded-[36px] p-7 text-fg shadow-lift will-change-transform sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:p-16', themeOf[r.theme][1])}
            >
              <div className="flex flex-col">
                <p className="label flex items-center gap-3 text-fg">
                  <span>Promise 0{i + 1}</span>
                  <span className="h-px w-10 bg-current opacity-40" />
                  <span>of 05</span>
                </p>
                <SplitReveal as="h3" text={r.t} className="mt-6 font-display text-big font-[650]" />
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-fg">{r.d}</p>
                <ul className="mt-auto space-y-3 pt-10">
                  {r.f.map((f) => (
                    <li key={f} className="flex items-center gap-3 border-t border-fg/15 pt-3 text-[15px]">
                      <Sparkle className="size-3.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <MeshArt seed={r.n} hue={r.art} className="relative flex min-h-[280px] items-end justify-start rounded-[28px] p-6 sm:p-8">
                <span className="relative font-display text-[clamp(5rem,13vw,12rem)] font-[700] leading-[0.8] tracking-[-0.06em] text-white">{r.n}</span>
              </MeshArt>
              <span data-reason-shade aria-hidden className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ───────── Compare slider ───────── */
const them = ['Pre-recorded video library', '1 mentor : 300+ learners', 'Multiple-choice quizzes', 'Generic completion certificate', 'A link to a job portal', 'You’re on your own after']
const us = ['Live cohorts, 40+ hrs a month', '1 mentor : 12 learners', '12 reviewed portfolio projects', 'Verifiable project certificate', 'Referrals to 85+ partners', 'Career coach for 12 months']

// where the wipe settles: phones need nearly the full width to show the WissensTecknik lines whole
const compareEnd = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 92 : 86)

function Compare() {
  const box = useRef<HTMLDivElement>(null)
  // pos = how much of the width the WissensTecknik side covers, from the left edge
  const [pos, setPos] = useState(() => (reducedMotion() ? compareEnd() : 8))
  const dragging = useRef(false)

  useEffect(() => {
    const el = box.current
    if (!el || reducedMotion()) return
    const o = { p: 8 }
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 65%',
      once: true,
      onEnter: () =>
        gsap
          .timeline({ onUpdate: () => void (!dragging.current && setPos(o.p)) })
          // one wipe, left to right: the blue side takes over the typical course
          .to(o, { p: compareEnd(), duration: 2.2, ease: 'power3.inOut' }),
    })
    return () => st.kill()
  }, [])

  const set = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  return (
    <section data-theme="ink" className="relative bg-ink py-24 sm:py-32">
      <div className="container-x">
        <SectionHead index="03" label="Side by side" title="Us *vs.* them." sub="Drag the handle. Same price range — very different deal." />
        <div
          ref={box}
          className="relative mt-14 select-none overflow-hidden rounded-[32px] border border-line"
          onPointerDown={(e) => {
            dragging.current = true
            ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
            set(e.clientX)
          }}
          onPointerMove={(e) => dragging.current && set(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          style={{ touchAction: 'pan-y' }}
          role="slider"
          aria-label="Compare WissensTecknik with a typical course"
          aria-valuenow={Math.round(pos)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5))
            if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5))
          }}
        >
          {/* them — full width underneath, set from the right so the part still showing reads cleanly */}
          <div className="bg-ink-3 p-7 sm:p-12">
            <p className="label text-right">A typical online course</p>
            <ul className="mt-8">
              {them.map((t, i) => (
                <li key={t} className="flex flex-row-reverse items-center gap-5 border-t border-fg/10 py-4 text-right font-display text-[clamp(1.4rem,3.2vw,3rem)] font-[560] leading-none tracking-[-0.04em] text-fg/40">
                  <span className="w-8 shrink-0 font-mono text-xs tracking-normal text-fg/30">0{i + 1}</span>
                  <X className="size-[0.8em] shrink-0 text-flare/70" /> {t}
                </li>
              ))}
            </ul>
          </div>
          {/* us — grows from the left edge up to the handle */}
          <div data-theme="electric" className="absolute inset-0 bg-electric p-7 sm:p-12" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <p className="label text-fg">WissensTecknik</p>
            <ul className="mt-8">
              {us.map((t, i) => (
                <li key={t} className="flex items-center gap-5 border-t border-fg/20 py-4 font-display text-[clamp(1.4rem,3.2vw,3rem)] font-[620] leading-none tracking-[-0.04em]">
                  <span className="w-8 shrink-0 font-mono text-xs tracking-normal text-fg">0{i + 1}</span>
                  <span className="flex size-[0.8em] shrink-0 items-center justify-center rounded-full bg-mint text-ink">
                    <Check className="size-[0.55em]" strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
            <div className="absolute inset-y-0 -left-px w-0.5 bg-mint" />
            <div className="absolute top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-mint text-ink shadow-lift">
              <ArrowLeftRight className="size-6" />
            </div>
          </div>
        </div>
        <Fig n={2} className="mt-6">
          “Typical” is the median of 14 popular online programs we reviewed in 2025. Prices within ±20%.
        </Fig>
      </div>
    </section>
  )
}

/* ───────── CTA band ───────── */
function TryIt() {
  const lead = useLead()
  return (
    <section data-theme="mint" className="relative overflow-hidden bg-bg py-24 sm:py-32">
      <div className="container-x flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <SplitReveal as="h2" text="Still comparing? / Sit in on a *live* class." className="font-display text-huge font-[650]" />
        <div className="flex flex-col items-start gap-4">
          <p className="max-w-xs text-fg/75">Free, 90 minutes, no card. Watch a real cohort work through a real problem.</p>
          <Button variant="primary" size="lg" onClick={() => lead({ intent: 'demo' })} iconRight={<ArrowUpRight className="size-4" />}>
            Book a free demo class
          </Button>
        </div>
      </div>
    </section>
  )
}

export default function WhyUs() {
  usePageTitle('Why us')
  return (
    <>
      <Hero />
      <Refusals />
      <Reasons />
      <Compare />
      <TryIt />
    </>
  )
}
