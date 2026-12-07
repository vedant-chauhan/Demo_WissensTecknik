import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { SplitReveal } from '@/components/fx/Text'

/** "(03) —— Programs" editorial label + optional giant split-reveal title. */
export function SectionHead({
  index,
  label,
  title,
  className,
  titleClassName,
  action,
  sub,
}: {
  index: string
  label: string
  title?: string
  className?: string
  titleClassName?: string
  action?: ReactNode
  sub?: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between', className)}>
      <div className="min-w-0">
        <p className="label flex items-center gap-3">
          <span>({index})</span>
          <span className="h-px w-10 bg-current opacity-40" />
          <span>{label}</span>
        </p>
        {title && <SplitReveal as="h2" text={title} className={cn('mt-7 font-display text-huge font-[650]', titleClassName)} />}
        {sub && <div className="mt-6 max-w-xl text-lg text-muted">{sub}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Figure caption — a nod to print: data on this page is sourced and numbered. */
export function Fig({ n, children, className }: { n: number; children: ReactNode; className?: string }) {
  return (
    <p className={cn('font-mono text-[11px] tracking-[0.04em] text-muted', className)}>
      <span className="uppercase tracking-[0.16em]">Fig. {n}</span> — {children}
    </p>
  )
}
