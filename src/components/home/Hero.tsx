import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { fmtDate, nextCohortDate } from '@/lib/dates'
import { gsap, useGsap } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { Arrow } from '@/components/fx/Scribble'
import { ParticleText } from '@/components/fx/ParticleText'
import { Button } from '@/components/ui/Button'

const WORDS = ['LEARN', 'BUILD', 'GET HIRED']
const LABELS = ['Learn.', 'Build.', 'Get hired.']
const INTERVAL = 3.6

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [i, setI] = useState(0)
  const cohort = nextCohortDate(9)

  // chrome rises in once the preloader / page wipe clears
  useOnReveal((d) => {
    const tl = gsap.timeline({ delay: d + 0.9 })
    tl.fromTo('[data-hero-in]', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
    return () => void tl.kill()
  })

  // overlay drifts up and fades as particles scatter
  useGsap(
    () => {
      gsap.to('[data-hero-overlay]', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 30%', scrub: true } })
    },
    [],
    ref,
  )

  return (
    <section ref={ref} data-theme="ink" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink">
      <h1 className="sr-only">Learn. Build. Get hired. — live, mentor-led tech programs</h1>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_48%,rgba(61,91,255,0.16),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_at_center,transparent_30%,#000_80%)]" />

      <ParticleText words={WORDS} interval={INTERVAL} onWord={setI} className="absolute inset-0 z-0" />

      <div data-hero-overlay className="pointer-events-none relative z-10 flex h-full flex-col">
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
        <div data-hero-in className="absolute right-[5%] top-[15%] hidden w-60 rotate-[-4deg] opacity-0 md:block">
          <p className="font-serif text-2xl italic leading-tight text-mint">go on, poke it —<br />it&rsquo;s alive.</p>
          <Arrow trigger="load" delay={2} className="-ml-6 mt-1 w-16 rotate-[80deg] text-mint" flip />
        </div>

        <div className="container-x mt-auto grid items-end gap-8 pb-[max(8rem,11vw)] sm:pb-[max(7.5rem,9vw)] lg:grid-cols-[1fr_auto_1fr]">
          <div className="max-w-md">
            <p data-hero-in className="text-[17px] leading-relaxed text-fg/75 opacity-0 sm:text-lg">
              Small live cohorts. Mentors who ship for a living. Projects that end up in your interview, not your downloads folder.
            </p>
            <div data-hero-in className="pointer-events-auto mt-7 flex flex-wrap gap-3 opacity-0">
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
            <div className="flex items-baseline justify-end gap-3">
              <span className="label tabular">
                0{i + 1} / 0{WORDS.length}
              </span>
              <span className="relative block h-[1.1em] w-[7.5ch] overflow-hidden text-left font-serif text-4xl italic leading-none text-fg">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={i}
                    className="absolute inset-0 whitespace-nowrap"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-110%' }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {LABELS[i]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
            <div className="mt-3 flex justify-end gap-1.5">
              {WORDS.map((_, j) => (
                <span key={j} className="relative h-[2px] w-12 overflow-hidden bg-fg/15">
                  {j === i && <motion.span key={`${i}`} className="absolute inset-0 origin-left bg-mint" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: INTERVAL, ease: "linear" }} />}
                  {j < i && <span className="absolute inset-0 bg-fg/60" />}
                </span>
              ))}
            </div>
            <p className="label mt-3">Click anywhere to shuffle</p>
          </div>
        </div>
      </div>
    </section>
  )
}
