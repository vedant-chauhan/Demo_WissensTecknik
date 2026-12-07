import type { Transition } from 'framer-motion'

export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  in: [0.7, 0, 0.84, 0] as const,
}

export const spring = {
  snappy: { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } satisfies Transition,
}
