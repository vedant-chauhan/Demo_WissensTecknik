import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useRef, type ReactNode, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'

/**
 * Card with a cursor-tracking spotlight on its border and surface.
 * The glow tells the user which card is "live" under the pointer — a tactile cue, not decoration.
 */
export function SpotlightCard({
  children,
  className,
  glow = 'var(--brand)',
  as = 'div',
}: {
  children: ReactNode
  className?: string
  glow?: string
  as?: 'div' | 'article' | 'li'
}) {
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const border = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgb(${glow} / 0.55), transparent 65%)`
  const fill = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgb(${glow} / 0.07), transparent 60%)`

  function onMove(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    x.set(e.clientX - r.left)
    y.set(e.clientY - r.top)
  }

  const Tag = { div: motion.div, article: motion.article, li: motion.li }[as]

  return (
    <Tag
      onPointerMove={onMove}
      onPointerLeave={() => {
        x.set(-400)
        y.set(-400)
      }}
      className={cn('group/spot relative rounded-2xl', className)}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: border,
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          padding: 1,
        }}
      />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" style={{ background: fill }} />
      {children}
    </Tag>
  )
}

/** Pointer-driven 3D tilt with a moving sheen — used on the certificate and hero cards. */
export function Tilt({ children, className, max = 10, sheen = true }: { children: ReactNode; className?: string; max?: number; sheen?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 160, damping: 18 })
  const sy = useSpring(py, { stiffness: 160, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const sheenX = useTransform(sx, [0, 1], ['0%', '100%'])
  const sheenBg = useMotionTemplate`radial-gradient(600px circle at ${sheenX} 30%, rgba(255,255,255,0.22), transparent 45%)`

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          if (reduce) return
          const r = e.currentTarget.getBoundingClientRect()
          px.set((e.clientX - r.left) / r.width)
          py.set((e.clientY - r.top) / r.height)
        }}
        onPointerLeave={() => {
          px.set(0.5)
          py.set(0.5)
        }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        {children}
        {sheen && <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay" style={{ background: sheenBg }} />}
      </motion.div>
    </div>
  )
}
