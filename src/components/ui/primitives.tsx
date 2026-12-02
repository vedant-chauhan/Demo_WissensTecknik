import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn, initials } from '@/lib/utils'
import { Reveal } from './Reveal'

/* ───────── Logo ───────── */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden>
      <defs>
        <linearGradient id="wt-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2F5BFF" />
          <stop offset="1" stopColor="#7C5CFF" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#wt-logo)" />
      <path d="M7 10l4.5 12L16 14l4.5 8L25 10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="14" r="2.2" fill="#2EE6A6" />
    </svg>
  )
}

export function Logo({ className, to = '/', compact }: { className?: string; to?: string; compact?: boolean }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="WissensTecknik home">
      <LogoMark className="transition-transform duration-500 ease-out group-hover:rotate-[-8deg]" />
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-tight">
          Wissens<span className="text-brand">Tecknik</span>
        </span>
      )}
    </Link>
  )
}

/* ───────── Badge / Chip ───────── */
type Tone = 'neutral' | 'brand' | 'accent' | 'warn' | 'danger' | 'violet' | 'outline'
const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-fg/80',
  brand: 'bg-brand/10 text-brand',
  accent: 'bg-accent/15 text-accent-ink',
  warn: 'bg-warn/15 text-warn-ink',
  danger: 'bg-danger/10 text-danger',
  violet: 'bg-violet/10 text-violet',
  outline: 'border border-line text-muted',
}

export function Badge({ tone = 'neutral', className, children, dot }: { tone?: Tone; className?: string; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn('relative inline-flex size-2', className)}>
      <span className="absolute inset-0 animate-pulse-ring rounded-full bg-danger" />
      <span className="relative inline-flex size-2 rounded-full bg-danger" />
    </span>
  )
}

/* ───────── Avatar ───────── */
export function Avatar({
  name,
  hue = ['#2F5BFF', '#7C5CFF'],
  size = 40,
  className,
  ring,
}: {
  name: string
  hue?: [string, string] | readonly string[]
  size?: number
  className?: string
  ring?: boolean
}) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-semibold text-white',
        ring && 'ring-2 ring-surface',
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36), backgroundImage: `linear-gradient(135deg, ${hue[0]}, ${hue[1]})` }}
      aria-hidden
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="relative">{initials(name)}</span>
    </span>
  )
}

export function AvatarStack({ people, size = 32, max = 4 }: { people: { name: string; hue: readonly string[] }[]; size?: number; max?: number }) {
  return (
    <div className="flex -space-x-2">
      {people.slice(0, max).map((p) => (
        <Avatar key={p.name} name={p.name} hue={p.hue} size={size} ring />
      ))}
    </div>
  )
}

/* ───────── Section header ───────── */
export function SectionHeader({
  eyebrow,
  title,
  sub,
  align = 'left',
  className,
  action,
}: {
  eyebrow?: string
  title: ReactNode
  sub?: ReactNode
  align?: 'left' | 'center'
  className?: string
  action?: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', align === 'center' && 'items-center text-center md:flex-col md:items-center', className)}>
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-2 justify-[inherit]">
              <span className="inline-block h-px w-6 bg-brand" />
              {eyebrow}
            </p>
          </Reveal>
        )}
        <Reveal delay={0.05}>
          <h2 className="text-display-md font-bold text-balance">{title}</h2>
        </Reveal>
        {sub && (
          <Reveal delay={0.1}>
            <p className="mt-4 text-[17px] leading-relaxed text-muted text-pretty">{sub}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.15}>{action}</Reveal>}
    </div>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{children}</kbd>
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${rating} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i))
        return (
          <svg key={i} viewBox="0 0 20 20" className="size-3.5">
            <defs>
              <linearGradient id={`star-${i}-${rating}`}>
                <stop offset={`${fill * 100}%`} stopColor="#FBB315" />
                <stop offset={`${fill * 100}%`} stopColor="rgb(var(--line))" />
              </linearGradient>
            </defs>
            <path fill={`url(#star-${i}-${rating})`} d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
          </svg>
        )
      })}
    </span>
  )
}
