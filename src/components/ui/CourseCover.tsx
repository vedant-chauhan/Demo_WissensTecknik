import { useMemo } from 'react'
import type { Course } from '@/data/courses'
import { cn, hashString, seeded } from '@/lib/utils'

/**
 * Generated, on-brand cover art per program — no stock imagery needed.
 * Each category gets its own visual language (code lines, scatter plots, bezier paths, node graphs…).
 */
export function CourseCover({ course, className, showGlyph = true }: { course: Pick<Course, 'slug' | 'pattern' | 'hue' | 'short'>; className?: string; showGlyph?: boolean }) {
  const [a, b] = course.hue
  const rand = useMemo(() => seeded(hashString(course.slug) + 7), [course.slug])
  const id = `cv-${course.slug}`

  const art = useMemo(() => {
    const r = rand
    switch (course.pattern) {
      case 'code':
        return (
          <g>
            {Array.from({ length: 9 }).map((_, i) => {
              const indent = [0, 1, 2, 2, 1, 2, 3, 1, 0][i] * 22
              const w = 50 + r() * 140
              return (
                <g key={i}>
                  <rect x={36 + indent} y={34 + i * 22} width={w * 0.35} height={8} rx={4} fill="#fff" opacity={0.5} />
                  <rect x={36 + indent + w * 0.35 + 8} y={34 + i * 22} width={w * 0.65} height={8} rx={4} fill="#fff" opacity={0.18} />
                </g>
              )
            })}
            <rect x={36 + 66} y={34 + 6 * 22 - 4} width={3} height={16} fill="#2EE6A6" />
          </g>
        )
      case 'data': {
        const pts = Array.from({ length: 28 }).map((_, i) => {
          const x = 30 + (i / 27) * 340
          const y = 190 - (i / 27) * 120 + (r() - 0.5) * 70
          return [x, y] as const
        })
        return (
          <g>
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={40 + i * 42} y={220 - (30 + r() * 50)} width={22} height={30 + r() * 50} rx={4} fill="#fff" opacity={0.1} />
            ))}
            {pts.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3 + r() * 3} fill="#fff" opacity={0.35 + r() * 0.4} />
            ))}
            <path d="M30 196 C 150 160, 240 120, 370 64" stroke="#2EE6A6" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )
      }
      case 'design':
        return (
          <g>
            <circle cx={120} cy={120} r={70} fill="#fff" opacity={0.14} />
            <rect x={170} y={60} width={130} height={130} rx={28} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={2} />
            <path d="M60 210 C 140 80, 260 260, 350 90" stroke="#fff" strokeWidth={2.5} fill="none" opacity={0.85} />
            {[
              [60, 210],
              [350, 90],
            ].map(([x, y], i) => (
              <rect key={i} x={x - 6} y={y - 6} width={12} height={12} fill={i ? '#2EE6A6' : '#fff'} stroke="#fff" />
            ))}
            <line x1={60} y1={210} x2={140} y2={80} stroke="#fff" strokeOpacity={0.4} strokeDasharray="3 4" />
            <circle cx={140} cy={80} r={5} fill="#fff" />
          </g>
        )
      case 'cloud': {
        const nodes = Array.from({ length: 11 }).map(() => [40 + r() * 320, 40 + r() * 170] as const)
        return (
          <g>
            {nodes.map(([x, y], i) =>
              nodes.slice(i + 1).map(([x2, y2], j) =>
                Math.hypot(x - x2, y - y2) < 120 ? <line key={`${i}-${j}`} x1={x} y1={y} x2={x2} y2={y2} stroke="#fff" strokeOpacity={0.3} /> : null,
              ),
            )}
            {nodes.map(([x, y], i) => (
              <g key={i}>
                <rect x={x - 9} y={y - 9} width={18} height={18} rx={5} fill={i === 3 ? '#2EE6A6' : '#fff'} opacity={i === 3 ? 1 : 0.6} />
              </g>
            ))}
          </g>
        )
      }
      case 'ai': {
        const layers = [3, 5, 5, 2]
        const pos = layers.map((n, li) => Array.from({ length: n }).map((_, k) => [70 + li * 90, 125 + (k - (n - 1) / 2) * 38] as const))
        return (
          <g>
            {pos.slice(0, -1).map((layer, li) =>
              layer.map(([x, y], i) =>
                pos[li + 1].map(([x2, y2], j) => (
                  <line key={`${li}-${i}-${j}`} x1={x} y1={y} x2={x2} y2={y2} stroke="#fff" strokeOpacity={0.12 + r() * 0.3} />
                )),
              ),
            )}
            {pos.flat().map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={8} fill={i === 9 ? '#2EE6A6' : '#fff'} opacity={i === 9 ? 1 : 0.75} />
            ))}
          </g>
        )
      }
      case 'algo':
      default: {
        const tree: [number, number, number][] = [
          [200, 46, -1],
          [120, 104, 0],
          [280, 104, 0],
          [76, 166, 1],
          [160, 166, 1],
          [240, 166, 2],
          [320, 166, 2],
          [56, 222, 3],
          [100, 222, 3],
          [300, 222, 6],
        ]
        return (
          <g>
            {tree.map(([x, y, p], i) => (p >= 0 ? <line key={`l${i}`} x1={tree[p][0]} y1={tree[p][1]} x2={x} y2={y} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} /> : null))}
            {tree.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={11} fill={[0, 2, 6].includes(i) ? '#2EE6A6' : '#fff'} opacity={[0, 2, 6].includes(i) ? 1 : 0.7} />
            ))}
          </g>
        )
      }
    }
  }, [course.pattern, rand])

  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`${id}-glow`} cx="80%" cy="0%" r="90%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#fff" strokeOpacity="0.07" />
          </pattern>
        </defs>
        <rect width="400" height="250" fill={`url(#${id}-grid)`} />
        <rect width="400" height="250" fill={`url(#${id}-glow)`} />
        {art}
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(7,10,22,0.45),transparent_55%)]" />
      {showGlyph && (
        <span className="absolute bottom-3 left-4 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/85">{course.short}</span>
      )}
    </div>
  )
}
