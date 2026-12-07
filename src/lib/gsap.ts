import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type DependencyList, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'expo.out', duration: 1 })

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
