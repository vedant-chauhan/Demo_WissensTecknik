import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { cloneElement, useEffect, useRef, type ReactElement } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import { Cursor } from '@/components/fx/Cursor'
import { Preloader } from '@/components/fx/Preloader'
import { Footer } from '@/components/site/Footer'
import { MobileCta } from '@/components/site/MobileCta'
import { Navbar } from '@/components/site/Navbar'
import { gsap, reducedMotion, ScrollTrigger } from '@/lib/gsap'
import { isFirstPage, noteNavigation } from '@/lib/intro'

type LenisWindow = Window & { __lenis?: Lenis }

const labels: Record<string, string> = {
  '/': 'Home',
  '/courses': 'Courses',
  '/why-us': 'Why us',
  '/stories': 'Stories',
  '/about': 'About',
  '/contact': 'Contact',
}

const COLS = 5
const wipe = [0.76, 0, 0.24, 1] as const
/** Wipe timing (s). Click → covered ≈ OUT + 4·STAGGER; covered → clear ≈ HOLD + IN + 4·STAGGER. */
const OUT = 0.4
const IN = 0.55
const HOLD = 0.12
const STAGGER = 0.03

/**
 * Route change = a five-column ink wipe. The leaving page's columns rise from the bottom,
 * the arriving page starts covered, flashes its name, and the columns lift away top-first.
 * Kept to ~1.2s end to end: people move between pages a lot, and the wipe is a beat, not a wait.
 */
function Curtain({ label, first }: { label: string; first: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95] flex">
      {Array.from({ length: COLS }).map((_, i) => (
        <motion.div
          key={i}
          className="h-full flex-1 bg-ink"
          style={{ marginLeft: i ? -1 : 0 }}
          variants={{
            initial: { scaleY: first ? 0 : 1, originY: 0 },
            enter: { scaleY: 0, originY: 0, transition: { duration: IN, ease: wipe, delay: HOLD + i * STAGGER } },
            exit: { scaleY: 1, originY: 1, transition: { scaleY: { duration: OUT, ease: wipe, delay: i * STAGGER }, originY: { duration: 0 } } },
          }}
        />
      ))}
      {!first && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          variants={{
            initial: { opacity: 1 },
            enter: { opacity: 0, transition: { delay: HOLD + 0.1, duration: 0.2 } },
            exit: { opacity: 0 },
          }}
        >
          <motion.span
            className="font-serif text-[16vw] italic leading-none text-mint sm:text-[9vw]"
            variants={{ initial: { y: '40%', opacity: 0 }, enter: { y: '-30%', opacity: [0, 1, 1], transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } } }}
          >
            {label}
          </motion.span>
        </motion.div>
      )}
    </div>
  )
}

/**
 * Endless CSS loops (mesh blobs, equalisers, carets, marquees, pulses) cost the browser work every
 * frame even far off screen — on a phone that was most of a page's idle CPU. Each section's loops
 * pause until it (or, inside a tall section, its card) comes within half a screen of view
 * (see [data-offscreen] in index.css).
 */
function PauseOffscreen() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = ref.current?.parentElement
    if (!root) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-offscreen', !e.isIntersecting)), {
      rootMargin: '50% 0px',
    })
    const seen = new WeakSet<Element>()
    const scan = () =>
      root.querySelectorAll('main section, main article, footer').forEach((s) => {
        if (seen.has(s)) return
        seen.add(s)
        io.observe(s)
      })
    scan()
    // sections that mount later (a view switch, a filter) are picked up too
    let t = 0
    const mo = new MutationObserver(() => {
      window.clearTimeout(t)
      t = window.setTimeout(scan, 300)
    })
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      window.clearTimeout(t)
    }
  }, [])
  return <span ref={ref} hidden />
}

export function SiteLayout() {
  const location = useLocation()
  const navType = useNavigationType()
  const outlet = useOutlet()
  const lenisRef = useRef<Lenis>()
  // how far down each history entry was when the visitor left it, so Back returns them there
  const scrollMemory = useRef(new Map<string, number>())
  const lastKey = useRef(location.key)
  const restoreTo = useRef(0)
  const cancelRestore = useRef<() => void>()
  // a "page" is the first path segment: /courses and /courses/ui-ux-design are the same page,
  // so opening a program doesn't wipe the screen, reset the scroll or lose the filters
  const page = `/${location.pathname.split('/')[1] ?? ''}`
  // count navigations during render so the arriving page already knows it isn't the first
  const prevPage = useRef(page)
  if (prevPage.current !== page) {
    prevPage.current = page
    noteNavigation()
    cancelRestore.current?.() // a restore still settling on the page being left must not follow us
    scrollMemory.current.set(lastKey.current, window.scrollY)
    restoreTo.current = navType === 'POP' ? (scrollMemory.current.get(location.key) ?? 0) : 0
  }
  lastKey.current = location.key
  const first = isFirstPage()

  // Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
  useEffect(() => {
    history.scrollRestoration = 'manual' // see lib/gsap — scroll position is handled below
    if (reducedMotion()) return
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, touchMultiplier: 1.4 })
    lenisRef.current = lenis
    ;(window as LenisWindow).__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      delete (window as LenisWindow).__lenis
    }
  }, [])

  useEffect(() => {
    // fonts and late layout shift trigger positions — re-measure once things settle
    const ids = [120, 900].map((ms) => window.setTimeout(() => ScrollTrigger.refresh(), ms))
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => ids.forEach(window.clearTimeout)
  }, [page])

  useEffect(() => {
    // Content that changes the page's height (a filter, a view switch, an accordion) leaves every
    // scroll-driven effect below it measuring the old page — the footer then stays half-risen
    // behind the last section and its buttons can't be clicked. Re-measure when the height settles.
    let last = document.documentElement.scrollHeight
    let t = 0
    const ro = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight
      if (Math.abs(h - last) < 2) return
      last = h
      window.clearTimeout(t)
      t = window.setTimeout(() => {
        ScrollTrigger.refresh()
        last = document.documentElement.scrollHeight
      }, 250)
    })
    ro.observe(document.body)
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    // a link to the page you're already on scrolls back to its top instead of doing nothing
    const onClick = (e: MouseEvent) => {
      // (no defaultPrevented check: router links always prevent the browser's own navigation)
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.origin !== window.location.origin) return
      if (a.pathname !== window.location.pathname || a.hash || a.search !== window.location.search) return
      if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.1, force: true })
      else window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const scrollToHash = () => {
    if (!location.hash) return
    const el = document.getElementById(location.hash.slice(1))
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -40, duration: 1.6 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    // after the wipe has uncovered the page and its layout has settled
    const t = window.setTimeout(scrollToHash, 950)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash])

  return (
    <div className="relative min-h-screen bg-bg">
      <Preloader />
      <Cursor />
      <div className="grain-overlay" aria-hidden />
      <Navbar />
      <MobileCta />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          lenisRef.current?.scrollTo(0, { immediate: true, force: true })
          window.scrollTo(0, 0)
          // Back/Forward: once the arriving page has mounted and measured, jump to where it was left.
          // Pins and late layout can still grow the page after the first jump, so check again as it
          // settles — but never fight the visitor once they've started scrolling themselves.
          const y = restoreTo.current
          if (!y) return
          let touched = false
          const stop = () => (touched = true)
          const input = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
          input.forEach((ev) => window.addEventListener(ev, stop, { passive: true, once: true }))
          let busy = false
          const jump = () => {
            if (busy || touched || Math.abs(window.scrollY - y) < 3) return
            busy = true
            ScrollTrigger.refresh()
            busy = false
            const lenis = lenisRef.current as (Lenis & { resize?: () => void }) | undefined
            if (lenis) {
              lenis.resize?.()
              lenis.scrollTo(y, { immediate: true, force: true })
            } else window.scrollTo(0, y)
          }
          ScrollTrigger.addEventListener('refresh', jump)
          const timers = [90, 400, 1100, 1700].map((ms) => window.setTimeout(jump, ms))
          const end = () => {
            timers.forEach(window.clearTimeout)
            window.clearTimeout(endTimer)
            ScrollTrigger.removeEventListener('refresh', jump)
            input.forEach((ev) => window.removeEventListener(ev, stop))
            cancelRestore.current = undefined
          }
          const endTimer = window.setTimeout(end, 2000)
          cancelRestore.current = end
        }}
      >
        <motion.div key={page} initial="initial" animate="enter" exit="exit">
          <Curtain label={labels[page] ?? 'Lost?'} first={first} />
          <main>{outlet && cloneElement(outlet as ReactElement, { key: page })}</main>
          <Footer />
          <PauseOffscreen />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
