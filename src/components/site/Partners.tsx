import { partners, type PartnerMark } from '@/data/people'
import { cn } from '@/lib/utils'

function Mark({ mark }: { mark: PartnerMark }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (mark) {
    case 'wave':
      return <path d="M3 14c3-4 5-4 8 0s5 4 8 0" {...common} />
    case 'hex':
      return <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" {...common} />
    case 'sun':
      return (
        <g {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
        </g>
      )
    case 'kite':
      return <path d="M12 3l6 7-6 11-6-11zM6 10h12" {...common} />
    case 'helix':
      return <path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M7 21c0-2 1-3 2.5-4M17 21c0-2-1-3-2.5-4" {...common} />
    case 'star':
      return <path d="M12 3l2.6 6.4L21 10l-5 4.3L17.5 21 12 17.5 6.5 21 8 14.3 3 10l6.4-.6z" {...common} />
    case 'orbit':
      return (
        <g {...common}>
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </g>
      )
    case 'cloud':
      return <path d="M7 18h10a4 4 0 000-8 6 6 0 00-11.5 1.5A3.3 3.3 0 007 18z" {...common} />
    case 'block':
      return <path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" {...common} />
    case 'plus':
      return <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" {...common} />
    case 'bag':
      return <path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2" {...common} />
    case 'leaf':
    default:
      return <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19l8-8" {...common} />
  }
}

export function PartnerLogo({ name, mark, className }: { name: string; mark: PartnerMark; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2.5 font-display text-lg font-semibold tracking-tight', className)}>
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <Mark mark={mark} />
      </svg>
      {name}
    </span>
  )
}

/** Infinite logo marquee; pauses on hover so a logo can be read. */
export function PartnerMarquee({ className, reverse }: { className?: string; reverse?: boolean }) {
  const row = [...partners, ...partners]
  return (
    <div className={cn('group relative overflow-hidden mask-fade-x', className)}>
      <div className={cn('flex w-max animate-marquee gap-14 py-2 group-hover:[animation-play-state:paused]', reverse && '[animation-direction:reverse]')}>
        {row.map((p, i) => (
          <PartnerLogo key={i} name={p.name} mark={p.mark} className="text-fg/55 transition-colors hover:text-fg" />
        ))}
      </div>
    </div>
  )
}
