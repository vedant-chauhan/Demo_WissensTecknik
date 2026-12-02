import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Flame, GraduationCap, Lock, Mail, User, Users, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { instructor, student } from '@/data/portal'
import { stories } from '@/data/people'
import { ease, spring } from '@/lib/motion'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useApp, type Role } from '@/store/app-store'
import { useToast } from '@/store/toast'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { ProgressRing } from '@/components/ui/Progress'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, Logo } from '@/components/ui/primitives'

function BrandPanel() {
  const [i, setI] = useState(0)
  const featured = stories.slice(0, 4)
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % featured.length), 4200)
    return () => window.clearInterval(id)
  }, [featured.length])
  const s = featured[i]
  return (
    <div data-theme="dark" className="relative hidden overflow-hidden bg-ink-950 p-10 text-fg lg:flex lg:flex-col xl:p-14">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[560px] rounded-full bg-brand/30 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 size-[460px] rounded-full bg-violet/25 blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-radial" />
      <Logo className="relative" />
      <div className="relative mt-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: ease.out, delay: 0.2 }} className="max-w-md font-display text-5xl font-extrabold leading-[1.02] tracking-tight">
          Pick up right where you <span className="text-gradient">left off.</span>
        </motion.h2>

        {/* floating dashboard preview */}
        <div className="relative mt-10 h-[180px]">
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: -4 }}
            transition={{ duration: 1, ease: ease.out, delay: 0.4 }}
            className="absolute left-0 top-0 w-60 rounded-2xl border border-white/10 bg-ink-900/80 p-4 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3">
              <ProgressRing value={36} size={52} stroke={5} tone="brand" delay={0.8}>
                <span className="text-[11px] font-bold">36%</span>
              </ProgressRing>
              <div className="text-sm leading-tight">
                <p className="font-semibold">Full Stack</p>
                <p className="text-xs text-muted">Module 3 · React</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: 3 }}
            animate={{ opacity: 1, y: 0, rotate: 3 }}
            transition={{ duration: 1, ease: ease.out, delay: 0.55 }}
            className="absolute left-48 top-16 w-56 rounded-2xl border border-white/10 bg-ink-900/80 p-4 backdrop-blur-xl"
          >
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Flame className="size-4 text-warn" /> 12-day streak
            </p>
            <div className="mt-3 flex gap-1.5">
              {Array.from({ length: 7 }).map((_, k) => (
                <motion.span key={k} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.9 + k * 0.06 }} className={cn('h-6 flex-1 origin-bottom rounded', k < 6 ? 'bg-accent' : 'bg-white/10')} />
              ))}
            </div>
          </motion.div>
        </div>

        <div className="relative mt-6 min-h-[150px] rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
          <AnimatePresence mode="wait">
            <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
              <p className="text-[15px] leading-relaxed text-fg/85">“{s.quote}”</p>
              <div className="mt-4 flex items-center gap-3">
                <Avatar name={s.name} hue={s.hue} size={34} />
                <div className="text-sm leading-tight">
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted">
                    {s.after.role} at {s.after.org}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-5 right-5 flex gap-1">
            {featured.map((f, k) => (
              <span key={f.id} className={cn('h-1.5 rounded-full transition-all duration-500', k === i ? 'w-5 bg-fg' : 'w-1.5 bg-fg/25')} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Auth() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { dispatch } = useApp()
  const [mode, setMode] = useState<'login' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'login')
  usePageTitle(mode === 'login' ? 'Log in' : 'Create account')
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const [entering, setEntering] = useState<Role | null>(null)
  const highlight = params.get('demo') as Role | null
  const next = params.get('next')

  const errors = {
    name: mode === 'signup' && form.name.trim().length < 2 ? 'Tell us your name' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email) ? 'Enter a valid email' : '',
    password: form.password.length < 8 ? 'At least 8 characters' : '',
  }
  const strength = Math.min(4, [/.{8,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(form.password)).length)

  const enter = (role: Role) => {
    setEntering(role)
    window.setTimeout(() => {
      dispatch({ type: 'login', role })
      navigate(role === 'instructor' ? '/app/instructor' : next && next.startsWith('/app') ? next : '/app')
    }, 1500)
  }

  return (
    <motion.div className="grid min-h-screen bg-bg lg:grid-cols-[1.05fr_1fr]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
      <BrandPanel />
      <div className="relative flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-muted transition hover:bg-fg/5 hover:text-fg">
            <ArrowLeft className="size-4" /> Back to site
          </Link>
          <Logo className="lg:hidden" compact />
        </div>

        <div className="mx-auto my-auto w-full max-w-[440px] py-10">
          {/* Quick demo login */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out, delay: 0.1 }} className="rounded-3xl border border-brand/30 bg-brand/[0.04] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="size-4 text-brand" /> Quick demo login
              <span className="ml-auto rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand">1 click</span>
            </p>
            <p className="mt-1 text-[13px] text-muted">Skip the form and explore the portal with realistic data.</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {(
                [
                  { role: 'student' as Role, who: student, label: 'Enter as Student', sub: 'Aarav · Full Stack', icon: GraduationCap },
                  { role: 'instructor' as Role, who: instructor, label: 'Preview as Instructor', sub: 'Arjun · Lead Mentor', icon: Users },
                ] as const
              ).map((o) => (
                <motion.button
                  key={o.role}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={spring.snappy}
                  onClick={() => enter(o.role)}
                  className={cn(
                    'group relative flex items-center gap-3 overflow-hidden rounded-2xl border bg-surface p-3 text-left shadow-card transition-colors',
                    highlight === o.role ? 'border-brand shadow-glow' : 'border-line hover:border-brand/50',
                  )}
                >
                  <Avatar name={o.who.name} hue={o.who.hue} size={38} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{o.label}</span>
                    <span className="block truncate text-xs text-muted">{o.sub}</span>
                  </span>
                  <ArrowRight className="ml-auto size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                </motion.button>
              ))}
            </div>
          </motion.div>

          <div className="my-7 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" /> or use your account <span className="h-px flex-1 bg-line" />
          </div>

          <PillTabs
            fullWidth
            value={mode}
            onChange={(m) => {
              setMode(m)
              setSubmitted(false)
            }}
            ariaLabel="Authentication mode"
            items={[
              { value: 'login', label: 'Log in' },
              { value: 'signup', label: 'Sign up' },
            ]}
          />

          <form
            className="mt-6 space-y-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              setSubmitted(true)
              if (Object.values(errors).some(Boolean)) return
              enter('student')
            }}
          >
            <AnimatePresence initial={false}>
              {mode === 'signup' && (
                <motion.div key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: ease.out }} className="overflow-hidden">
                  <Field label="Full name" icon={<User className="size-4" />} placeholder="Aarav Kapoor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={submitted ? errors.name : ''} valid={!errors.name} autoComplete="name" />
                </motion.div>
              )}
            </AnimatePresence>
            <Field label="Email" type="email" icon={<Mail className="size-4" />} placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={submitted ? errors.email : ''} valid={!errors.email} autoComplete="email" />
            <div>
              <div className="relative">
                <Field
                  label="Password"
                  type={show ? 'text' : 'password'}
                  icon={<Lock className="size-4" />}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  error={submitted ? errors.password : ''}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-[38px] rounded-md p-1.5 text-muted hover:text-fg">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {mode === 'signup' && form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex flex-1 gap-1">
                    {[0, 1, 2, 3].map((k) => (
                      <motion.span key={k} className="h-1 flex-1 rounded-full" animate={{ backgroundColor: k < strength ? ['#E5484D', '#E59A0B', '#2F5BFF', '#0FB57E'][strength - 1] : 'rgb(var(--line))' }} />
                    ))}
                  </div>
                  <span className="w-14 text-right text-xs text-muted">{['Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]}</span>
                </div>
              )}
            </div>
            {mode === 'login' && (
              <div className="flex justify-end">
                <button type="button" onClick={() => toast({ title: 'Reset link sent', body: 'Check your inbox for a password reset link.', tone: 'info' })} className="text-sm font-medium text-brand hover:underline">
                  Forgot password?
                </button>
              </div>
            )}
            <Button type="submit" size="lg" className="w-full" iconRight={<ArrowRight className="size-4" />}>
              {mode === 'login' ? 'Log in' : 'Create my account'}
            </Button>
          </form>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {['Google', 'LinkedIn'].map((p) => (
              <Button key={p} variant="outline" onClick={() => enter('student')} className="w-full">
                <span className={cn('flex size-5 items-center justify-center rounded text-[11px] font-bold text-white', p === 'Google' ? 'bg-[#4285F4]' : 'bg-[#0A66C2]')}>{p === 'Google' ? 'G' : 'in'}</span>
                {p}
              </Button>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-muted">Prototype: any valid email and an 8+ character password signs you in as the demo student.</p>
        </div>
      </div>

      {/* Transition into the portal — gives spatial context for the jump from marketing site to app */}
      <AnimatePresence>
        {entering && (
          <motion.div
            data-theme="dark"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950 text-fg"
            initial={{ clipPath: 'circle(0% at 50% 50%)' }}
            animate={{ clipPath: 'circle(150% at 50% 50%)' }}
            transition={{ duration: 0.8, ease: ease.inOut }}
          >
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-radial" />
            <div className="relative text-center">
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, ...spring.snappy }} className="mx-auto w-fit">
                <Avatar name={entering === 'student' ? student.name : instructor.name} hue={entering === 'student' ? student.hue : instructor.hue} size={72} />
              </motion.div>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-5 font-display text-2xl font-bold">
                {entering === 'student' ? `Welcome back, ${student.firstName}` : `Hello, ${instructor.firstName}`}
              </motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-1 text-sm text-muted">
                {entering === 'student' ? 'Preparing your dashboard…' : 'Loading your cohort…'}
              </motion.p>
              <div className="mx-auto mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full bg-brand-gradient" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.1, delay: 0.35, ease: ease.inOut }} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
