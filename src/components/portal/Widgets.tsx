import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Portal card shell with a consistent header row. */
export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
  subtitle,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('card flex flex-col', className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            {title && <h2 className="font-display text-[15px] font-bold tracking-tight">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

/** Stagger container for dashboard grids — cards rise in sequence on first view. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } } }}
    >
      {children}
    </motion.div>
  )
}

export function KpiCard({
  label,
  value,
  foot,
  visual,
  accent,
  className,
}: {
  label: string
  value: ReactNode
  foot?: ReactNode
  visual?: ReactNode
  accent?: 'brand' | 'accent' | 'warn' | 'danger'
  className?: string
}) {
  const ring = { brand: 'from-brand/10', accent: 'from-accent/12', warn: 'from-warn/12', danger: 'from-danger/10' }[accent ?? 'brand']
  return (
    <div className={cn('card group relative h-full overflow-hidden p-5 transition-shadow duration-300 hover:shadow-lift', className)}>
      <div className={cn('pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-gradient-to-br to-transparent blur-2xl transition-transform duration-700 group-hover:scale-125', ring)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{label}</p>
          <div className="mt-2 text-[28px] font-semibold leading-none tracking-tight">{value}</div>
        </div>
        {visual}
      </div>
      {foot && <div className="relative mt-4 text-xs text-muted">{foot}</div>}
    </div>
  )
}
