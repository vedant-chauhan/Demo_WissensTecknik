import { motion } from 'framer-motion'
import { useId, type ReactNode } from 'react'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface TabItem<T extends string> {
  value: T
  label: ReactNode
  count?: number
  icon?: ReactNode
}

/**
 * Segmented control with a shared-layout pill that glides to the active option.
 * The moving pill gives spatial continuity: you see *where* you moved from.
 */
export function PillTabs<T extends string>({
  items,
  value,
  onChange,
  className,
  size = 'md',
  variant = 'surface',
  ariaLabel,
  fullWidth,
}: {
  items: TabItem<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
  size?: 'sm' | 'md'
  variant?: 'surface' | 'ghost' | 'dark'
  ariaLabel?: string
  fullWidth?: boolean
}) {
  const id = useId()
  const wrap = {
    surface: 'bg-surface-2/80 border border-line',
    ghost: '',
    dark: 'bg-white/5 border border-white/10',
  }[variant]
  const pill = {
    surface: 'bg-surface shadow-card border border-line',
    ghost: 'bg-fg/[0.06]',
    dark: 'bg-white/10 border border-white/10',
  }[variant]
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn('relative inline-flex items-center gap-1 rounded-full p-1', wrap, fullWidth && 'flex w-full', className)}>
      {items.map((it) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={cn(
              'relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors duration-200',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-sm',
              active ? 'text-fg' : 'text-muted hover:text-fg',
              fullWidth && 'flex-1',
            )}
          >
            {active && <motion.span layoutId={`pill-${id}`} transition={spring.snappy} className={cn('absolute inset-0 rounded-full', pill)} />}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {it.icon}
              {it.label}
              {it.count !== undefined && (
                <span className={cn('rounded-full px-1.5 text-[11px] tabular', active ? 'bg-brand/12 text-brand' : 'bg-fg/5')}>{it.count}</span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Underline tabs — for content sections (lesson notes/resources, course detail). */
export function LineTabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  const id = useId()
  return (
    <div role="tablist" className={cn('relative flex gap-6 overflow-x-auto border-b border-line scrollbar-none', className)}>
      {items.map((it) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={cn('relative flex shrink-0 items-center gap-1.5 pb-3 pt-1 text-sm font-medium transition-colors', active ? 'text-fg' : 'text-muted hover:text-fg')}
          >
            {it.icon}
            {it.label}
            {it.count !== undefined && <span className="rounded-full bg-fg/5 px-1.5 text-[11px] tabular">{it.count}</span>}
            {active && <motion.span layoutId={`line-${id}`} transition={spring.snappy} className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand" />}
          </button>
        )
      })}
    </div>
  )
}
