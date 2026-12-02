import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fmtDate, nextCohortDate } from '@/lib/dates'
import { finePointer, gsap, reducedMotion, useGsap } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { Arrow } from '@/components/fx/Scribble'
import { LiquidField } from '@/components/fx/LiquidField'
import { Button } from '@/components/ui/Button'

const WORDS = ['Learn.', 'Build.', 'Get hired.']
const INTERVAL = 3.6
const ease = [0.76, 0, 0.24, 1] as const

/** Letters near the cursor melt from heavy/wide to thin/condensed — the type reacts like the field behind it. */
function useMelt(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el || !finePointer() || reducedMotion()) return
    const mouse = { x: -1e4, y: -1e4 }
    const cur = new WeakMap<HTMLElement, number>()
    let raf = 0
    let on = true
    const loop = () => {
      el.querySelectorAll<HTMLElement>('[data-c]').forEach((c) => {
        const r = c.getBoundingClientRect()
        const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2))
        const target = Math.max(0, 1 - d / 320) ** 1.5
        const v = cur.get(c) ?? 0
        const n = v + (target - v) * 0.12
        cur.set(c, n)
        c.style.fontVariationSettings = `'wght' ${(720 - 500 * n).toFixed(0)}, 'wdth' ${(100 - 25 * n).toFixed(1)}`
      })
      raf = on ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      if (on && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      on = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [ref])
}

function KineticWord({ word }: { word: string }) {
  // words stay unbroken; on narrow screens "Get hired." wraps between words, never mid-word
  return (
    <motion.span
      key={word}
      className="flex flex-wrap gap-x-[0.22em]"
      initial="in"
      animate="show"
      exit="out"
      variants={{ show: { transition: { staggerChildren: 0.04 } }, out: { transition: { staggerChildren: 0.025 } } }}
    >
      {word.split(' ').map((w, wi) => (
        <span key={wi} className="flex whitespace-nowrap">
          {w.split('').map((ch, k) => (
            <span key={k} className="inline-block overflow-hidden pb-[0.06em] pr-[0.01em]">
              <motion.span
                data-c=""
                className={ch === '.' ? 'inline-block text-mint' : 'inline-block'}
                style={{ fontVariationSettings: "'wght' 720, 'wdth' 100" }}
                variants={{
                  in: { y: '108%', rotate: 6 },
                  show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
                  out: { y: '-108%', rotate: -4, transition: { duration: 0.5, ease } },
                }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.span>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const type = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [live, setLive] = useState(false)
  const cohort = nextCohortDate(9)
  useMelt(type)

  // chrome + first word arrive once the preloader / page wipe clears
  useOnReveal((d) => {
    const t = window.setTimeout(() => setLive(true), d * 1000 + 250)
    const tl = gsap.timeline({ delay: d + 0.9 })
    tl.fromTo('[data-hero-in]', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
    return () => {
      window.clearTimeout(t)
      tl.kill()
    }
  })

  // the word changes on a timer; any click restarts the timer on the next word
  useEffect(() => {
    if (!live || reducedMotion()) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % WORDS.length), INTERVAL * 1000)
    return () => window.clearTimeout(t)
  }, [live, i])

  // overlay drifts up and fades as the field sinks into ink
  useGsap(
    () => {
      gsap.to('[data-hero-overlay]', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 30%', scrub: true } })
      gsap.to(type.current, { yPercent: -30, scale: 0.92, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
    },
    [],
    ref,
  )

  const next = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('a,button')) return
    setI((n) => (n + 1) % WORDS.length)
  }

  return (
    <section ref={ref} data-theme="ink" onClick={next} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink [background:radial-gradient(ellipse_70%_55%_at_60%_50%,rgba(61,91,255,0.35),transparent_70%),#0A0A0C]" data-cursor="Next">
      <h1 className="sr-only">Learn. Build. Get hired. — live, mentor-led tech programs</h1>
      <LiquidField className="absolute inset-0" />

      {/* the word */}
      <div ref={type} aria-hidden className="pointer-events-none absolute inset-x-0 top-[22%] z-10 origin-left sm:top-[24%]">
        <div className="container-x">
          <div className="font-display text-[25vw] leading-[0.84] tracking-[-0.06em] text-paper sm:text-[clamp(4.25rem,16.4vw,16.5rem)]">
            <AnimatePresence mode="wait" initial={false}>
              {live && <KineticWord key={WORDS[i]} word={WORDS[i]} />}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div data-hero-overlay className="pointer-events-none relative z-20 flex h-full flex-col">
        <div className="container-x flex items-start justify-between gap-6 pt-28 sm:pt-32">
          <p data-hero-in className="label max-w-[16rem] leading-relaxed opacity-0">
            (Est. 2019) Live, mentor-led programs in software, data &amp; design
          </p>
          <p data-hero-in className="label hidden items-center gap-2 opacity-0 sm:flex">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-mint" />
              <span className="relative size-2 rounded-full bg-mint" />
            </span>
            Cohort 15 — starts {fmtDate(cohort)}
          </p>
        </div>

        {/* margin note, the way you'd scribble on a printout */}
        <div data-hero-in className="absolute right-[5%] top-[20%] hidden w-64 rotate-[-4deg] opacity-0 lg:block">
          <p className="font-serif text-2xl italic leading-tight text-mint">
            run your cursor
            <br />
            through the type.
          </p>
          <Arrow trigger="load" delay={2} className="-ml-6 mt-1 w-16 rotate-[80deg] text-mint" flip />
        </div>

        <div className="container-x mt-auto grid items-end gap-8 pb-[max(8rem,11vw)] sm:pb-[max(7.5rem,9vw)] lg:grid-cols-[1fr_auto_1fr]">
          <div className="max-w-md">
            <p data-hero-in className="text-[17px] leading-relaxed text-fg/80 opacity-0 sm:text-lg">
              Small live cohorts. Mentors who ship for a living. Projects that end up in your interview, not your downloads folder.
            </p>
            <div data-hero-in data-cursor="auto" className="pointer-events-auto mt-7 flex flex-wrap gap-3 opacity-0">
              <Button to="/courses" variant="mint" size="lg" iconRight={<ArrowUpRight className="size-4" />}>
                Explore programs
              </Button>
              <Button to="/contact" variant="outline" size="lg">
                Free demo class
              </Button>
            </div>
          </div>

          <div data-hero-in className="hidden flex-col items-center gap-3 opacity-0 lg:flex">
            <span className="label">Scroll</span>
            <span className="relative h-14 w-px overflow-hidden bg-fg/15">
              <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-mint" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
            </span>
            <ArrowDown className="size-3.5 text-muted" />
          </div>

          <div data-hero-in className="hidden justify-self-end text-right opacity-0 sm:block">
            <span className="label tabular">
              0{i + 1} / 0{WORDS.length}
            </span>
            <div className="mt-3 flex justify-end gap-1.5">
              {WORDS.map((_, j) => (
                <span key={j} className="relative h-[2px] w-12 overflow-hidden bg-fg/15">
                  {j === i && live && <motion.span key={`${i}`} className="absolute inset-0 origin-left bg-mint" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: INTERVAL, ease: 'linear' }} />}
                  {j < i && <span className="absolute inset-0 bg-fg/60" />}
                </span>
              ))}
            </div>
            <p className="label mt-3">Click anywhere for the next word</p>
          </div>
        </div>
      </div>
    </section>
  )
}
