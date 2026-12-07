import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { cloneElement, useEffect, useRef, type ReactElement } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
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

/**
 * Route change = a five-column ink wipe. The leaving page's columns rise from the bottom,
 * the arriving page starts covered, flashes its name, and the columns lift away top-first.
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
            enter: { scaleY: 0, originY: 0, transition: { duration: 0.75, ease: wipe, delay: 0.3 + i * 0.045 } },
            exit: { scaleY: 1, originY: 1, transition: { scaleY: { duration: 0.55, ease: wipe, delay: i * 0.045 }, originY: { duration: 0 } } },
          }}
        />
      ))}
      {!first && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          variants={{
            initial: { opacity: 1 },
            enter: { opacity: 0, transition: { delay: 0.35, duration: 0.3 } },
            exit: { opacity: 0 },
          }}
        >
          <motion.span
            className="font-serif text-[16vw] italic leading-none text-mint sm:text-[9vw]"
            variants={{ initial: { y: '40%', opacity: 0 }, enter: { y: '-30%', opacity: [0, 1, 1], transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } } }}
          >
            {label}
          </motion.span>
        </motion.div>
      )}
    </div>
  )
}

export function SiteLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const lenisRef = useRef<Lenis>()
  // a "page" is the first path segment: /courses and /courses/ui-ux-design are the same page,
  // so opening a program doesn't wipe the screen, reset the scroll or lose the filters
  const page = `/${location.pathname.split('/')[1] ?? ''}`
  // count navigations during render so the arriving page already knows it isn't the first
  const prevPage = useRef(page)
  if (prevPage.current !== page) {
    prevPage.current = page
    noteNavigation()
  }
  const first = isFirstPage()

  // Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
  useEffect(() => {
    history.scrollRestoration = 'manual'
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

  const scrollToHash = () => {
    if (!location.hash) return
    const el = document.getElementById(location.hash.slice(1))
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -40, duration: 1.6 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    const t = window.setTimeout(scrollToHash, 1200)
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
        }}
      >
        <motion.div key={page} initial="initial" animate="enter" exit="exit">
          <Curtain label={labels[page] ?? 'Lost?'} first={first} />
          <main>{outlet && cloneElement(outlet as ReactElement, { key: page })}</main>
          <Footer />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
