import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type DependencyList, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'expo.out', duration: 1 })
// The site restores scroll itself (top of page on a new visit, where you were on Back). ScrollTrigger
// remembers the browser setting it saw at load ('auto') and writes it back on every refresh, which
// let the browser jump the leaving page on Back/Forward — tell it the setting we want instead.
if (typeof window !== 'undefined') ScrollTrigger.clearScrollMemory('manual')

export { gsap, ScrollTrigger }

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * GSAP inside React: everything created in `fn` (tweens, ScrollTriggers, matchMedia)
 * is recorded in a context and reverted on unmount / dep change — no leaked triggers
 * between page transitions.
 */
export function useGsap(fn: (ctx: gsap.Context) => void | (() => void), deps: DependencyList = [], scope?: RefObject<Element | null>) {
  useLayoutEffect(() => {
    const ctx = gsap.context(fn, scope?.current ?? undefined)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

type LenisLike = { velocity: number; scrollTo: (t: number | string | HTMLElement, o?: Record<string, unknown>) => void; stop: () => void; start: () => void }
export const getLenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis
