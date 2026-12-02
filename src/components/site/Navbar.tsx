import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/primitives'
import { useLockBodyScroll } from '@/lib/hooks'
import { setNavHidden } from '@/lib/navState'
import { ease, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

const links = [
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/stories', label: 'Success stories' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { pathname } = useLocation()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  useLockBodyScroll(open)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    // Hide on scroll down (more reading room), reveal on scroll up.
    setHidden(y > 320 && y > prev + 4 && !open)
    if (y < prev - 4) setHidden(false)
  })

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => setNavHidden(hidden), [hidden])
  useEffect(() => () => setNavHidden(false), [])

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`)

  return (
    <>
      <motion.header
        data-theme="dark"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: ease.out }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      >
        <nav
          aria-label="Primary"
          className={cn(
            'mx-auto flex h-14 max-w-content items-center gap-2 rounded-full border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:h-[60px] sm:pl-5',
            scrolled || open
              ? 'border-white/10 bg-ink-900/75 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl'
              : 'border-transparent bg-transparent',
          )}
        >
          <Logo />
          <ul className="mx-auto hidden items-center gap-1 lg:flex" onPointerLeave={() => setHovered(null)}>
            {links.map((l) => {
              const active = isActive(l.to)
              return (
                <li key={l.to} className="relative">
                  <NavLink
                    to={l.to}
                    onPointerEnter={() => setHovered(l.to)}
                    className={cn('relative block rounded-full px-4 py-2 text-sm font-medium transition-colors', active ? 'text-white' : 'text-white/65 hover:text-white')}
                  >
                    {hovered === l.to && !active && (
                      <motion.span layoutId="nav-hover" transition={spring.snappy} className="absolute inset-0 rounded-full bg-white/[0.06]" />
                    )}
                    {active && <motion.span layoutId="nav-active" transition={spring.snappy} className="absolute inset-0 rounded-full border border-white/10 bg-white/10" />}
                    <span className="relative">{l.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <Link to="/auth" className="hidden rounded-full px-4 py-2 text-sm font-medium text-white/75 transition-colors hover:text-white sm:block">
              Log in
            </Link>
            <Button to="/contact" size="sm" className="hidden sm:inline-flex" iconRight={<ArrowRight className="size-4" />}>
              Book free demo
            </Button>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-theme="dark"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 44px) 44px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)', transition: { duration: 0.45, ease: ease.inOut } }}
            transition={{ duration: 0.7, ease: ease.inOut }}
            className="fixed inset-0 z-40 flex flex-col bg-ink-950 px-6 pb-10 pt-28 lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 mask-radial" />
            <motion.ul
              className="relative flex flex-col gap-1"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
            >
              {[{ to: '/', label: 'Home' }, ...links].map((l) => (
                <motion.li key={l.to} variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } } }}>
                  <Link
                    to={l.to}
                    className={cn('flex items-center justify-between border-b border-white/10 py-4 font-display text-3xl font-semibold tracking-tight', (l.to === '/' ? pathname === '/' : isActive(l.to)) ? 'text-white' : 'text-white/55')}
                  >
                    {l.label}
                    <ArrowRight className="size-5 opacity-50" />
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.5 } }} className="relative mt-auto grid gap-3">
              <Button to="/contact" size="lg">Book free demo</Button>
              <Button to="/auth" size="lg" variant="outline">Log in to portal</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
