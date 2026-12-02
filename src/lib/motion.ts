import type { Transition, Variants } from 'framer-motion'

export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  in: [0.7, 0, 0.84, 0] as const,
}

export const spring = {
  snappy: { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } satisfies Transition,
  soft: { type: 'spring', stiffness: 140, damping: 20 } satisfies Transition,
  layout: { type: 'spring', stiffness: 300, damping: 30 } satisfies Transition,
}

export const duration = { micro: 0.18, ui: 0.4, reveal: 0.7, hero: 1.2 }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: ease.out } },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.reveal, ease: ease.out } },
}

export const stagger = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
})

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 14 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.5, ease: ease.out } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.22, ease: ease.in } },
}

/**
 * framer-motion's SVG typings clash with lib.dom's `pathLength` (SVGAnimatedNumber),
 * so we build the target through this helper. Runtime behaviour is unchanged.
 */
// eslint-disable-next-line @typescript-eslint/ban-types
export const draw = (v: number) => ({ pathLength: v }) as {}
