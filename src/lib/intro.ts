import { useEffect, useSyncExternalStore } from 'react'

/**
 * The preloader owns the first ~2s of a visit. Hero choreography subscribes here so it
 * starts exactly when the curtain lifts (or right after the page-wipe on later navigations).
 */
let done = false
const subs = new Set<() => void>()

export const markIntroDone = () => {
  if (done) return
  done = true
  subs.forEach((f) => f())
}
export const isIntroDone = () => done
const subscribe = (cb: () => void) => {
  subs.add(cb)
  return () => void subs.delete(cb)
}
export const useIntroDone = () => useSyncExternalStore(subscribe, () => done)

/** Delay (s) a page's entrance should wait: the wipe takes ~0.55s to uncover. */
export const ENTER_DELAY = 0.5

let navigations = 0
/** SiteLayout calls this on every route change after the first page. */
export const noteNavigation = () => void navigations++
export const isFirstPage = () => navigations === 0

/** Run `cb` once the page is visible: after the preloader on first load, after the wipe otherwise. */
export function useOnReveal(cb: (delay: number) => void | (() => void), deps: unknown[] = []) {
  const ready = useIntroDone()
  useEffect(() => {
    if (!ready) return
    return cb(isFirstPage() ? 0.05 : ENTER_DELAY) || undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, ...deps])
}
