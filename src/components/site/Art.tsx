import type { ReactNode } from 'react'
import { hashString, initials, seeded } from '@/lib/utils'
import { cn } from '@/lib/utils'

const noise =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/**
 * Generative "portrait": a slowly breathing gradient mesh, seeded by a name so the same
 * person always gets the same artwork. Stands in for photography without looking like a stock gap.
 */
export function MeshArt({ seed, hue, className, children, still }: { seed: string; hue: readonly [string, string] | readonly string[]; className?: string; children?: ReactNode; still?: boolean }) {
  const r = seeded(hashString(seed))
  const blobs = [hue[0], hue[1], '#2EE6A6', '#B9A6FF'].map((c, i) => ({
    c,
    x: 10 + r() * 70,
    y: 5 + r() * 70,
    s: 55 + r() * 50,
    d: -(r() * 14) - i,
  }))
  return (
    <div className={cn('relative isolate overflow-hidden', className)} style={{ background: hue[0] }}>
      {blobs.map((b, i) => (
        <span
          key={i}
          className={cn('absolute rounded-full blur-2xl', !still && 'animate-blob')}
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}%`, height: `${b.s}%`, background: b.c, opacity: i > 1 ? 0.55 : 0.9, animationDelay: `${b.d}s`, transform: 'translate(-30%,-30%)' }}
        />
      ))}
      <span className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay" style={{ backgroundImage: noise }} />
      {children}
    </div>
  )
}

export function Monogram({ name, className }: { name: string; className?: string }) {
  return <span className={cn('font-display font-[700] tracking-[-0.06em] text-white mix-blend-overlay', className)}>{initials(name)}</span>
}
