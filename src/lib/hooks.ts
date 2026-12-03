import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

/** Counts from 0 → value the first time the element scrolls into view. */
export function useCountUp(value: number, { duration = 1.6, decimals = 0, delay = 0 } = {}) {
  const ref = useRef<HTMLElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(reduce ? value : 0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(0, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Number(v.toFixed(decimals))),
    })
    return () => controls.stop()
  }, [inView, value, duration, decimals, delay, reduce])

  return { ref, display }
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return matches
}

/** Re-renders every `ms` — used by live countdowns. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms)
    return () => window.clearInterval(id)
  }, [ms])
  return now
}

export function useOnClickOutside(ref: React.RefObject<HTMLElement>, handler: () => void, active = true) {
  useEffect(() => {
    if (!active) return
    const listener = (e: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return
      handler()
    }
    document.addEventListener('mousedown', listener)
    document.addEventListener('touchstart', listener)
    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('touchstart', listener)
    }
  }, [ref, handler, active])
}

/*
 * Scroll lock is counted, so a sheet opened on top of the course page (both lock) can close
 * without unlocking the page underneath. Components can also ask whether anything is open.
 */
let locks = 0
let savedOverflow = ''
const lockSubs = new Set<() => void>()
type LenisLike = { stop: () => void; start: () => void }
const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis

function lock() {
  if (locks++ === 0) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis()?.stop()
  }
  lockSubs.forEach((f) => f())
}
function unlock() {
  if (--locks === 0) {
    document.body.style.overflow = savedOverflow
    lenis()?.start()
  }
  lockSubs.forEach((f) => f())
}

export function useLockBodyScroll(active: boolean) {
  useEffect(() => {
    if (!active) return
    lock()
    return unlock
  }, [active])
}

/** True while any overlay (menu, course page, sheet) holds the scroll lock. */
export const useScrollLocked = () =>
  useSyncExternalStore(
    (cb) => {
      lockSubs.add(cb)
      return () => void lockSubs.delete(cb)
    },
    () => locks > 0,
    () => false,
  )

/**
 * Escape closes the top-most layer only. Layers listen in the capture phase and the most
 * recently opened one handles the key, so Escape in a sheet doesn't also close the page under it.
 */
const escStack: { current: () => void }[] = []
let escBound = false
function onEscKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !escStack.length) return
  escStack[escStack.length - 1].current()
}

export function useEscape(handler: () => void, active = true) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!active) return
    if (!escBound) {
      window.addEventListener('keydown', onEscKey)
      escBound = true
    }
    const entry = { current: () => ref.current() }
    escStack.push(entry)
    return () => {
      const i = escStack.indexOf(entry)
      if (i >= 0) escStack.splice(i, 1)
    }
  }, [active])
}
