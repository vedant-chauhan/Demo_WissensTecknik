import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useEscape, useLockBodyScroll } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { RollText } from '@/components/fx/Text'
import { Button } from '@/components/ui/Button'
import { EMAIL, PHONE } from '@/data/contact'
import { useLead } from '@/store/lead'

export const navLinks = [
  { to: '/courses', label: 'Courses' },
  { to: '/why-us', label: 'Why us' },
  { to: '/stories', label: 'Stories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline font-display text-[21px] font-[620] leading-none tracking-[-0.04em]', className)}>
      Wissens<span className="serif-i text-[1.12em] tracking-[-0.01em]">Tecknik</span>
      <sup className="ml-0.5 font-mono text-[9px] font-medium tracking-normal">®</sup>
    </span>
  )
}

/**
 * Two fixed layers: links in `mix-blend-difference` (white text that inverts over cream
 * sections, so the bar never needs a background), and the CTA pill on its own so its
 * colour stays true. Both duck away on scroll-down and return on scroll-up.
 */
export function Navbar() {
  const { pathname } = useLocation()
  const lead = useLead()
  const [open, setOpen] = useState(false)
  const blend = useRef<HTMLDivElement>(null)
  const cta = useRef<HTMLDivElement>(null)
  const glass = useRef<HTMLDivElement>(null)
  useLockBodyScroll(open)
  useEscape(() => setOpen(false), open)
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    let hidden = false
    let scrolled = false
    const root = document.documentElement
    root.dataset.nav = 'shown'
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => {
        // once the page has moved, the bar comes back as dark frosted glass with plain white text,
        // so it never sits as see-through type on top of page text
        const past = s.scroll() > 40
        if (past !== scrolled) {
          scrolled = past
          root.toggleAttribute('data-scrolled', past)
          gsap.to(glass.current, { opacity: past ? 1 : 0, duration: 0.25, overwrite: 'auto' })
        }
        const hide = s.direction === 1 && s.scroll() > 160
        if (hide === hidden) return
        hidden = hide
        root.dataset.nav = hide ? 'hidden' : 'shown'
        gsap.to([blend.current, cta.current, glass.current], { yPercent: hide ? -140 : 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' })
      },
    })
    return () => {
      st.kill()
      delete root.dataset.nav
      root.removeAttribute('data-scrolled')
    }
  }, [])

  return (
    <>
      <div ref={glass} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[79] h-20 border-b border-white/10 bg-ink/75 opacity-0 backdrop-blur-xl backdrop-saturate-150 sm:h-24" />
      <div ref={blend} className="nav-blend pointer-events-none fixed inset-x-0 top-0 z-[80] text-white mix-blend-difference">
        <div className="container-x flex h-20 items-center justify-between sm:h-24">
          <Link to="/" aria-label="WissensTecknik — home" className="pointer-events-auto">
            <Wordmark />
          </Link>
          <nav aria-label="Primary" className="pointer-events-auto hidden items-center gap-9 lg:flex lg:pr-[235px]">
            {navLinks.map((l, i) => (
              <NavLink key={l.to} to={l.to} className="group relative flex items-start gap-1 text-[15px] font-medium">
                {({ isActive }) => (
                  <>
                    <span className={cn('absolute -left-3 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-white transition-transform duration-500 ease-expo', isActive ? 'scale-100' : 'scale-0')} />
                    <RollText>{l.label}</RollText>
                    <sup className="font-mono text-[9px] opacity-50">0{i + 1}</sup>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <button
            onClick={() => setOpen(true)}
            className="pointer-events-auto group flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
          >
            Menu
            <span className="flex w-7 flex-col gap-[5px]">
              <span className="h-[1.5px] w-full bg-white transition-transform duration-500 group-hover:scale-x-75" />
              <span className="h-[1.5px] w-full bg-white transition-transform duration-500 group-hover:-scale-x-50" />
            </span>
          </button>
        </div>
      </div>

      <div ref={cta} className="pointer-events-none fixed right-0 top-0 z-[81] hidden lg:block">
        <div className="flex h-24 items-center pr-12">
          <Button variant="electric" size="sm" className="pointer-events-auto" onClick={() => lead({ intent: 'demo' })} iconRight={<ArrowUpRight className="size-3.5" />}>
            Book a free demo
          </Button>
        </div>
      </div>

      <AnimatePresence>{open && <MenuOverlay onClose={() => setOpen(false)} pathname={pathname} />}</AnimatePresence>
    </>
  )
}

function MenuOverlay({ onClose, pathname }: { onClose: () => void; pathname: string }) {
  const lead = useLead()
  const all = [{ to: '/', label: 'Home' }, ...navLinks]
  return (
    <motion.div
      data-theme="ink"
      className="fixed inset-0 z-[100] flex flex-col bg-ink"
      initial={{ clipPath: 'circle(0% at 92% 4%)' }}
      animate={{ clipPath: 'circle(150% at 92% 4%)', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
      exit={{ clipPath: 'circle(0% at 92% 4%)', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
    >
      <div className="container-x flex h-20 items-center justify-between sm:h-24">
        <Wordmark />
        <button onClick={onClose} className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em]" aria-label="Close menu">
          Close
          <span className="relative block size-7">
            <span className="absolute left-0 top-1/2 h-[1.5px] w-full rotate-45 bg-fg" />
            <span className="absolute left-0 top-1/2 h-[1.5px] w-full -rotate-45 bg-fg" />
          </span>
        </button>
      </div>
      <nav aria-label="Menu" className="container-x mt-6 flex flex-1 flex-col justify-center">
        {all.map((l, i) => (
          <div key={l.to} className="overflow-hidden border-b border-line/70">
            <motion.div initial={{ y: '110%' }} animate={{ y: 0, transition: { delay: 0.25 + i * 0.06, duration: 0.9, ease: [0.16, 1, 0.3, 1] } }} exit={{ y: '110%', transition: { duration: 0.3 } }}>
              <Link to={l.to} onClick={onClose} className="group flex items-baseline justify-between py-2">
                <span className={cn('font-display text-[13vw] font-[650] leading-[1] tracking-[-0.05em] transition-all duration-500 ease-expo group-hover:translate-x-3 sm:text-[9vw]', pathname === l.to && 'serif-i text-mint')}>{l.label}</span>
                <span className="font-mono text-xs text-muted">0{i}</span>
              </Link>
            </motion.div>
          </div>
        ))}
      </nav>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.7 } }} className="container-x flex flex-wrap items-end justify-between gap-6 pb-8 pt-10 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
        <div className="space-y-1">
          <p>{EMAIL}</p>
          <p>{PHONE}</p>
        </div>
        <Button
          variant="mint"
          size="sm"
          onClick={() => {
            onClose()
            lead({ intent: 'demo' })
          }}
        >
          Book a free demo
        </Button>
      </motion.div>
    </motion.div>
  )
}
