import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { whatsappLink, WHATSAPP } from '@/data/contact'
import { stats } from '@/data/site'
import { fmtDate, nextCohortDate } from '@/lib/dates'
import { finePointer, gsap, reducedMotion, useGsap } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { Arrow } from '@/components/fx/Scribble'
import { LiquidField } from '@/components/fx/LiquidField'
import { Button } from '@/components/ui/Button'
import { useLead } from '@/store/lead'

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
  const lead = useLead()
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
    // a column, not layers: labels, the word, then the copy — so they can never sit on top of each
    // other. On short screens the word shrinks (svh cap); if it still can't fit, the hero grows.
    <section ref={ref} data-theme="ink" onClick={next} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink [background:radial-gradient(ellipse_70%_55%_at_60%_50%,rgba(61,91,255,0.35),transparent_70%),#0A0A0C]">
      <h1 className="sr-only">Learn. Build. Get hired. — live, mentor-led tech programs</h1>
      <LiquidField className="absolute inset-0" />

      <div data-hero-overlay className="pointer-events-none relative z-20">
        <div className="container-x flex items-start justify-between gap-6 pt-24 sm:pt-28">
          <p data-hero-in className="label max-w-[16rem] leading-relaxed opacity-0 lg:max-w-[22rem]">
            (Est. 2019) Live, mentor-led programs in software, data &amp; design
          </p>
          <div className="relative">
            <p data-hero-in className="label hidden items-center gap-2 opacity-0 sm:flex">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-mint" />
                <span className="relative size-2 rounded-full bg-mint" />
              </span>
              Cohort 15 — starts {fmtDate(cohort)}
            </p>
            {/* margin note, the way you'd scribble on a printout; hangs off the label so it keeps its distance */}
            <div data-hero-in className="absolute right-0 top-full mt-10 hidden w-60 rotate-[-4deg] opacity-0 lg:block">
              <p className="font-serif text-2xl italic leading-tight text-mint">
                run your cursor
                <br />
                through the type.
              </p>
              <Arrow trigger="load" delay={2} className="-ml-6 mt-1 w-16 rotate-[80deg] text-mint" flip />
            </div>
          </div>
        </div>
      </div>

      {/* the word takes the space left between the two rows */}
      <div aria-hidden className="pointer-events-none relative z-10 flex flex-1 items-center py-6">
        <div className="container-x w-full">
          <div ref={type} className="origin-left font-display text-[length:min(calc((100vw_-_2.5rem)/4.1),13svh)] leading-[0.84] tracking-[-0.06em] text-paper sm:text-[length:min(16.4vw,27svh,16.5rem)]">
            {/* fixed one-line height so changing words never shifts the layout; the longest word,
                "Get hired.", is ~3.8em wide, so phones size the type to the container width / 4.1 to keep it on one line */}
            <div className="h-[0.9em]">
              <AnimatePresence mode="wait" initial={false}>
                {live && <KineticWord key={WORDS[i]} word={WORDS[i]} />}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div data-hero-overlay className="pointer-events-none relative z-20">
        <div className="container-x grid items-end gap-8 pb-[max(2rem,8vw)] sm:pb-[max(4.5rem,6vw)] lg:grid-cols-[1fr_auto_1fr]">
          <div className="max-w-md lg:max-w-xl">
            <p data-hero-in className="text-[17px] leading-relaxed text-fg/80 opacity-0 sm:text-lg">
              Small live cohorts. Mentors who ship for a living. Projects that end up in your interview, not your downloads folder.
            </p>
            <div data-hero-in className="pointer-events-auto mt-7 flex flex-wrap gap-3 opacity-0">
              <Button to="/courses" variant="mint" size="lg" iconRight={<ArrowUpRight className="size-4" />}>
                Explore programs
              </Button>
              <Button variant="outline" size="lg" onClick={() => lead({ intent: 'callback' })} iconLeft={<Phone className="size-4" />}>
                Free callback
              </Button>
            </div>
            <a
              data-hero-in
              href={whatsappLink('Hi WissensTecknik, I’d like to know more about your programs.')}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto mt-4 inline-flex items-center gap-2 text-sm text-fg/65 opacity-0 transition-colors hover:text-mint"
            >
              <MessageCircle className="size-4 text-mint" /> or WhatsApp a counsellor · {WHATSAPP}
            </a>
          </div>

          <div data-hero-in className="hidden flex-col items-center gap-3 opacity-0 lg:flex">
            <span className="label">Scroll</span>
            <span className="relative h-14 w-px overflow-hidden bg-fg/15">
              <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-mint" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
            </span>
            <ArrowDown className="size-3.5 text-muted" />
          </div>

          {/* proof, in the first screen: the three numbers people ask a counsellor about first */}
          <ul data-hero-in className="grid grid-cols-3 gap-4 border-t border-fg/15 pt-5 opacity-0 sm:max-w-lg lg:justify-self-end lg:border-0 lg:pt-0 lg:text-right">
            {[
              [`${stats.placementRate}%`, 'placed in 6 months'],
              [`${stats.partners}+`, 'hiring partners'],
              [`₹${stats.highestCtc}L`, 'highest package'],
            ].map(([v, k]) => (
              <li key={k} className="min-w-0">
                <p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-[680] leading-none tracking-[-0.05em] text-paper">{v}</p>
                <p className="mt-1.5 font-mono text-[10px] uppercase leading-snug tracking-[0.14em] text-fg/55">{k}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
