import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { SplitText } from '@/components/ui/Reveal'

/** Dark header band shared by marketing sub-pages — keeps the floating nav legible and the brand consistent. */
export function PageHero({
  eyebrow,
  title,
  sub,
  children,
  className,
  align = 'left',
}: {
  eyebrow: string
  title: string
  sub?: ReactNode
  children?: ReactNode
  className?: string
  align?: 'left' | 'center'
}) {
  return (
    <section data-theme="dark" className={cn('relative overflow-hidden bg-ink-950 pb-16 pt-36 text-fg sm:pb-20 sm:pt-44', className)}>
      <div className="pointer-events-none absolute -right-32 -top-40 size-[560px] rounded-full bg-brand/25 blur-[130px]" />
      <div className="pointer-events-none absolute -left-40 bottom-[-300px] size-[520px] rounded-full bg-violet/20 blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,#000,transparent)]" />
      <div className="grain pointer-events-none absolute inset-0" />
      <div className={cn('container-x relative', align === 'center' && 'text-center')}>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.1 }}
          className={cn('eyebrow flex items-center gap-2', align === 'center' && 'justify-center')}
        >
          <span className="inline-block h-px w-6 bg-brand" />
          {eyebrow}
        </motion.p>
        <h1 className={cn('mt-5 max-w-4xl font-display text-display-lg font-extrabold text-balance', align === 'center' && 'mx-auto')}>
          <SplitText text={title} delay={0.15} stagger={0.05} />
        </h1>
        {sub && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: ease.out, delay: 0.45 }}
            className={cn('mt-5 max-w-2xl text-lg leading-relaxed text-fg/65 text-pretty', align === 'center' && 'mx-auto')}
          >
            {sub}
          </motion.p>
        )}
        {children && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: ease.out, delay: 0.6 }} className="mt-10">
            {children}
          </motion.div>
        )}
      </div>
    </section>
  )
}
