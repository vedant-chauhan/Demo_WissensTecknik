import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight, CheckCircle2, PlayCircle, Sparkles } from 'lucide-react'
import { Component, lazy, Suspense, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cohortDates, getCourse } from '@/data/courses'
import { stories } from '@/data/people'
import { fmtDate } from '@/lib/dates'
import { draw, ease } from '@/lib/motion'
import { Button } from '@/components/ui/Button'
import { Magnetic } from '@/components/ui/Magnetic'
import { ProgressRing } from '@/components/ui/Progress'
import { Avatar, AvatarStack, LiveDot } from '@/components/ui/primitives'
import { PartnerMarquee } from './Partners'

const HeroScene = lazy(() => import('./HeroScene'))

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Orb() {
  return (
    <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(var(--brand)/0.55),rgb(var(--violet)/0.25)_45%,transparent_70%)] blur-2xl" />
  )
}

function FloatCard({
  children,
  className,
  mx,
  my,
  depth,
  delay,
}: {
  children: ReactNode
  className?: string
  mx: MotionValue<number>
  my: MotionValue<number>
  depth: number
  delay: number
}) {
  const x = useTransform(mx, [-1, 1], [-depth, depth])
  const y = useTransform(my, [-1, 1], [-depth, depth])
  return (
    <motion.div style={{ x, y }} className={`absolute z-10 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: ease.out, delay }}
        className="rounded-2xl border border-white/10 bg-ink-900/70 p-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const mxRaw = useMotionValue(0)
  const myRaw = useMotionValue(0)
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 18 })
  const my = useSpring(myRaw, { stiffness: 60, damping: 18 })

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120])
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  const fs = getCourse('full-stack-web-development')!
  const next = cohortDates(fs)[0]
  const riya = stories[0]

  return (
    <section
      ref={ref}
      data-theme="dark"
      className="relative overflow-hidden bg-ink-950 text-fg"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1
        pointer.current = { x: nx, y: ny }
        mxRaw.set(nx)
        myRaw.set(ny)
      }}
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 size-[720px] rounded-full bg-brand/25 blur-[140px]" />
        <div className="absolute -bottom-60 -left-40 size-[620px] rounded-full bg-violet/20 blur-[140px]" />
        <div className="absolute inset-0 bg-grid opacity-[0.35] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000,transparent)]" />
      </div>
      <div className="grain pointer-events-none absolute inset-0" />

      <div className="container-x relative grid min-h-[100svh] items-center gap-6 pb-10 pt-28 lg:grid-cols-[1.08fr_1fr] lg:gap-4 lg:pb-16 lg:pt-32">
        <motion.div style={{ y: contentY, opacity: fade }} className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: ease.out, delay: 0.1 }}>
            <Link
              to={`/courses/${fs.slug}`}
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-4 text-[13px] text-fg/80 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.07]"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
                <Sparkles className="size-3" /> New cohort
              </span>
              Full Stack starts {fmtDate(next)} · {fs.seatsLeft} seats left
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          <h1 className="mt-7 font-display text-display-xl font-extrabold" aria-label="Learn. Build. Get hired.">
            {['Learn.', 'Build.', 'Get hired.'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]" aria-hidden>
                <motion.span
                  className="relative inline-block"
                  initial={{ y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 1.1, ease: ease.out, delay: 0.2 + i * 0.12 }}
                >
                  {i === 2 ? (
                    <>
                      Get <span className="text-gradient">hired.</span>
                      <svg viewBox="0 0 300 20" className="absolute -bottom-[0.12em] left-[38%] w-[62%] overflow-visible" aria-hidden>
                        <motion.path
                          d="M2 14 C 80 4, 180 4, 298 12"
                          fill="none"
                          stroke="rgb(var(--accent))"
                          strokeWidth={5}
                          strokeLinecap="round"
                          initial={draw(0)}
                          animate={draw(1)}
                          transition={{ duration: 0.9, ease: ease.inOut, delay: 1.1 }}
                        />
                      </svg>
                    </>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.65 }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-fg/70 text-pretty sm:text-xl"
          >
            Live classes with working mentors in programming, data and design. Build a portfolio that proves it — and get referred to 85+ hiring partners.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.8 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <Button to="/courses" size="lg" iconRight={<ArrowRight className="size-4" />}>
                Explore courses
              </Button>
            </Magnetic>
            <Button to="/contact" size="lg" variant="outline" iconLeft={<PlayCircle className="size-[18px] text-accent" />}>
              Book a free demo
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.05 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-fg/65"
          >
            <div className="flex items-center gap-3">
              <AvatarStack people={stories.slice(0, 4)} size={30} />
              <span>
                <span className="font-semibold text-fg">4.8/5</span> from 6,200+ reviews
              </span>
            </div>
            <span className="hidden h-4 w-px bg-white/15 sm:block" />
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-accent" /> 94% placed within 6 months
            </span>
          </motion.div>
        </motion.div>

        {/* 3D scene + floating UI */}
        <motion.div style={{ y: sceneY }} className="relative mx-auto aspect-square w-full max-w-[600px]">
          <SceneBoundary fallback={<Orb />}>
            <Suspense fallback={<Orb />}>
              <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease: ease.out, delay: 0.2 }}>
                <HeroScene pointer={pointer} />
              </motion.div>
            </Suspense>
          </SceneBoundary>

          <FloatCard mx={mx} my={my} depth={18} delay={1.0} className="left-0 top-[12%] sm:-left-2">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar name="Arjun Malhotra" hue={['#2F5BFF', '#7C5CFF']} size={36} />
                <span className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-ink-900">
                  <LiveDot />
                </span>
              </div>
              <div className="text-[13px] leading-tight">
                <p className="flex items-center gap-1.5 font-semibold text-fg">Live class · 7:00 PM</p>
                <p className="text-fg/55">41 learners in the room</p>
              </div>
            </div>
          </FloatCard>

          <FloatCard mx={mx} my={my} depth={-24} delay={1.15} className="right-0 top-[6%] hidden sm:block">
            <div className="flex items-center gap-3">
              <ProgressRing value={82} size={48} stroke={5} tone="accent" delay={1.2}>
                <span className="text-[11px] font-bold text-fg">82%</span>
              </ProgressRing>
              <div className="text-[13px] leading-tight">
                <p className="font-semibold text-fg">Course progress</p>
                <p className="text-fg/55">Module 5 · Databases</p>
              </div>
            </div>
          </FloatCard>

          <FloatCard mx={mx} my={my} depth={26} delay={1.3} className="bottom-[10%] right-0 sm:right-2">
            <div className="flex items-center gap-3">
              <Avatar name={riya.name} hue={riya.hue} size={36} />
              <div className="text-[13px] leading-tight">
                <p className="font-semibold text-fg">{riya.name} got hired 🎉</p>
                <p className="text-fg/55">
                  {riya.after.role} · <span className="text-accent">+164% CTC</span>
                </p>
              </div>
            </div>
          </FloatCard>

          <FloatCard mx={mx} my={my} depth={-14} delay={1.45} className="bottom-[22%] left-[2%] hidden md:block">
            <div className="flex items-center gap-2.5 text-[13px]">
              <span className="flex size-7 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <CheckCircle2 className="size-4" />
              </span>
              <span className="font-medium text-fg">PR approved by mentor</span>
              <span className="font-mono text-[11px] text-fg/45">#128</span>
            </div>
          </FloatCard>
        </motion.div>
      </div>

      <div className="relative border-t border-white/[0.06] py-8">
        <p className="eyebrow mb-5 text-center">Our alumni build products at</p>
        <PartnerMarquee />
      </div>
    </section>
  )
}
