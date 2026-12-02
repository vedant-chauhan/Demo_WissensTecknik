import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

const tags = { div: motion.div, section: motion.section, li: motion.li, p: motion.p, span: motion.span }

/** Fade-up on first scroll into view. The workhorse for section entrances. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = 'div',
  amount = 0.3,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: keyof typeof tags
  amount?: number
}) {
  const reduce = useReducedMotion()
  const MotionTag = tags[as] as typeof motion.div
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, ease: ease.out, delay }}
    >
      {children}
    </MotionTag>
  )
}

const groupVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: ease.out } },
}

/** Staggers its <RevealItem> children as the group enters the viewport. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  amount = 0.15,
}: {
  children: ReactNode
  className?: string
  stagger?: number
  delay?: number
  amount?: number
}) {
  return (
    <motion.div
      className={className}
      variants={groupVariants(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  )
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  )
}

/**
 * Kinetic headline: each word rises out of a mask, staggered.
 * Words are kept as real text for accessibility (aria-label on the wrapper).
 */
export function SplitText({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  animateOn = 'mount',
}: {
  text: string
  className?: string
  wordClassName?: (word: string, i: number) => string | undefined
  delay?: number
  stagger?: number
  animateOn?: 'mount' | 'view'
}) {
  const reduce = useReducedMotion()
  const words = text.split(' ')
  const trigger = animateOn === 'mount' ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.6 } }
  return (
    <motion.span
      className={cn('inline', className)}
      aria-label={text}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-flex overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className={cn('inline-block will-change-transform', wordClassName?.(w, i))}
            variants={{
              hidden: { y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 },
              show: { y: '0%', opacity: 1, transition: { duration: 1, ease: ease.out } },
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  )
}
