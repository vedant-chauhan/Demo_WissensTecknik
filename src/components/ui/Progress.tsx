import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useCountUp } from '@/lib/hooks'
import { ease } from '@/lib/motion'
import { cn, formatNumber } from '@/lib/utils'

/** Number that counts up the first time it scrolls into view. */
export function Counter({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = 1.8,
  className,
  format = true,
}: {
  value: number
  suffix?: ReactNode
  prefix?: ReactNode
  decimals?: number
  duration?: number
  className?: string
  format?: boolean
}) {
  const { ref, display } = useCountUp(value, { duration, decimals })
  return (
    <span ref={ref as React.RefObject<HTMLSpanElement>} className={cn('tabular', className)}>
      {prefix}
      {format ? formatNumber(display) : display.toFixed(decimals)}
      {suffix}
    </span>
  )
}

/** Horizontal meter — fill animates from 0 when visible. */
export function ProgressBar({
  value,
  className,
  barClassName,
  height = 8,
  tone = 'brand',
  delay = 0,
  label,
}: {
  value: number
  className?: string
  barClassName?: string
  height?: number
  tone?: 'brand' | 'accent' | 'warn' | 'gradient'
  delay?: number
  label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const toneCls = {
    brand: 'bg-brand',
    accent: 'bg-accent',
    warn: 'bg-warn',
    gradient: 'bg-[linear-gradient(90deg,rgb(var(--brand)),rgb(var(--violet))_60%,rgb(var(--accent)))]',
  }[tone]
  const trackCls = {
    brand: 'bg-brand/12',
    accent: 'bg-accent/15',
    warn: 'bg-warn/15',
    gradient: 'bg-brand/10',
  }[tone]
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('relative w-full overflow-hidden rounded-full', trackCls, className)}
      style={{ height }}
    >
      <motion.div
        className={cn('h-full rounded-full', toneCls, barClassName)}
        initial={{ width: reduce ? `${value}%` : '0%' }}
        animate={{ width: inView ? `${value}%` : reduce ? `${value}%` : '0%' }}
        transition={{ duration: 1.3, ease: ease.out, delay }}
      />
    </div>
  )
}

/** Circular meter with an optional centre label. */
export function ProgressRing({
  value,
  size = 72,
  stroke = 7,
  tone = 'brand',
  children,
  className,
  delay = 0,
  label,
}: {
  value: number
  size?: number
  stroke?: number
  tone?: 'brand' | 'accent' | 'warn' | 'white'
  children?: ReactNode
  className?: string
  delay?: number
  label?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const color = { brand: 'rgb(var(--brand))', accent: 'rgb(var(--accent))', warn: 'rgb(var(--warn))', white: '#fff' }[tone]
  const track = { brand: 'rgb(var(--brand) / 0.12)', accent: 'rgb(var(--accent) / 0.15)', warn: 'rgb(var(--warn) / 0.15)', white: 'rgb(255 255 255 / 0.18)' }[tone]
  const target = circ * (1 - Math.min(100, Math.max(0, value)) / 100)
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(value)}%`}>
      <svg ref={ref} width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: reduce ? target : circ }}
          animate={{ strokeDashoffset: inView || reduce ? target : circ }}
          transition={{ duration: 1.4, ease: ease.out, delay }}
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
}

/** Tweens smoothly whenever `value` changes (used where filters recompute a metric). */
export function AnimatedNumber({ value, decimals = 0, className, suffix }: { value: number; decimals?: number; className?: string; suffix?: ReactNode }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [display, setDisplay] = useState(0)
  const from = useRef(0)
  const latest = useRef(0)
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setDisplay(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        latest.current = v
        setDisplay(v)
      },
    })
    return () => {
      from.current = latest.current
      controls.stop()
    }
  }, [value, inView, reduce])
  return (
    <span ref={ref} className={cn('tabular', className)}>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}
