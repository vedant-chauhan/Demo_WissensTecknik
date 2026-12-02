import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { cloneElement, useEffect, useRef, type ReactElement } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { Footer } from '@/components/site/Footer'
import { Navbar } from '@/components/site/Navbar'
import { ease } from '@/lib/motion'

type LenisWindow = Window & { __lenis?: Lenis }

function scrollToHash(hash: string, lenis?: Lenis) {
  if (!hash) return false
  const el = document.getElementById(hash.slice(1))
  if (!el) return false
  if (lenis) lenis.scrollTo(el, { offset: -96 })
  else el.scrollIntoView({ behavior: 'smooth' })
  return true
}

export function SiteLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const lenisRef = useRef<Lenis>()

  // Lenis: inertia-smoothed scrolling for the marketing site (off for reduced-motion users).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
    lenisRef.current = lenis
    ;(window as LenisWindow).__lenis = lenis
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      delete (window as LenisWindow).__lenis
    }
  }, [])

  // Same-page hash changes (e.g. footer "Mentors" while already on /about)
  useEffect(() => {
    if (location.hash) {
      const t = window.setTimeout(() => scrollToHash(location.hash, lenisRef.current), 80)
      return () => window.clearTimeout(t)
    }
  }, [location.hash])

  return (
    <motion.div className="relative min-h-screen bg-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
      <Navbar />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          lenisRef.current?.scrollTo(0, { immediate: true })
          window.scrollTo(0, 0)
          if (location.hash) window.setTimeout(() => scrollToHash(location.hash, lenisRef.current), 350)
        }}
      >
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: ease.out } }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.25, ease: ease.in } }}
        >
          {outlet && cloneElement(outlet as ReactElement, { key: location.pathname })}
        </motion.main>
      </AnimatePresence>
      <Footer />
    </motion.div>
  )
}
