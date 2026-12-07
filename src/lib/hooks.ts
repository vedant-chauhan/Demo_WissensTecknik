import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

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
 * Escape closes the top-most layer only. One window listener hands the key to the most recently
 * opened layer, so Escape in a sheet doesn't also close the page under it.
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
