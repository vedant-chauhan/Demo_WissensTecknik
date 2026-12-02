import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { draw, ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

/* ───────── shared ───────── */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setSize({ width: e.contentRect.width, height: e.contentRect.height }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export interface Series {
  name: string
  color: string // css color, e.g. 'rgb(var(--series-1))'
}

function ChartTooltip({ x, y, children, containerWidth }: { x: number; y: number; children: ReactNode; containerWidth: number }) {
  const flip = x > containerWidth * 0.62
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="pointer-events-none absolute z-10 min-w-[120px] rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs shadow-lift backdrop-blur"
      style={{ left: x, top: y, transform: `translate(${flip ? 'calc(-100% - 12px)' : '12px'}, -50%)` }}
    >
      {children}
    </motion.div>
  )
}

export function Legend({ series, className }: { series: Series[]; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted', className)}>
      {series.map((s) => (
        <span key={s.name} className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 rounded-full" style={{ background: s.color, height: 3 }} />
          {s.name}
        </span>
      ))}
    </div>
  )
}

/* ───────── Area / line chart with crosshair ───────── */
export function AreaChart({
  labels,
  values,
  series,
  height = 240,
  yMax = 100,
  yTicks = [0, 25, 50, 75, 100],
  format = (v: number) => `${v}`,
  xTitle,
  className,
  showEndLabel = true,
}: {
  labels: string[]
  values: number[][] // values[seriesIndex][pointIndex]
  series: Series[]
  height?: number
  yMax?: number
  yTicks?: number[]
  format?: (v: number) => string
  xTitle?: string
  className?: string
  showEndLabel?: boolean
}) {
  const [wrapRef, { width }] = useSize<HTMLDivElement>()
  const inView = useInView(wrapRef, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { l: 36, r: showEndLabel ? 44 : 12, t: 12, b: xTitle ? 44 : 28 }
  const w = Math.max(0, width - pad.l - pad.r)
  const h = height - pad.t - pad.b
  const n = labels.length
  const xAt = (i: number) => pad.l + (n === 1 ? 0 : (i / (n - 1)) * w)
  const yAt = (v: number) => pad.t + h - (v / yMax) * h

  const paths = useMemo(
    () =>
      values.map((vals) => {
        // monotone cubic (Fritsch–Carlson): smooth without overshooting the data
        const pts = vals.map((v, i) => [xAt(i), yAt(v)] as const)
        const n2 = pts.length
        const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0])
        const sl = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (dx[i] || 1))
        const m = pts.map((_, i) => (i === 0 ? sl[0] : i === n2 - 1 ? sl[n2 - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : (sl[i - 1] + sl[i]) / 2))
        for (let i = 0; i < n2 - 1; i++) {
          if (sl[i] === 0) {
            m[i] = 0
            m[i + 1] = 0
            continue
          }
          const a = m[i] / sl[i]
          const b = m[i + 1] / sl[i]
          const t = a * a + b * b
          if (t > 9) {
            const k = 3 / Math.sqrt(t)
            m[i] = k * a * sl[i]
            m[i + 1] = k * b * sl[i]
          }
        }
        let d = `M${pts[0][0]},${pts[0][1]}`
        for (let i = 0; i < n2 - 1; i++) {
          const h3 = dx[i] / 3
          d += ` C${pts[i][0] + h3},${pts[i][1] + m[i] * h3} ${pts[i + 1][0] - h3},${pts[i + 1][1] - m[i + 1] * h3} ${pts[i + 1][0]},${pts[i + 1][1]}`
        }
        const area = `${d} L${pts[pts.length - 1][0]},${pad.t + h} L${pts[0][0]},${pad.t + h} Z`
        return { line: d, area, last: pts[pts.length - 1] }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, width, height],
  )

  return (
    <div ref={wrapRef} className={cn('relative w-full select-none', className)} style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} className="overflow-visible" role="img" aria-label={`${series.map((s) => s.name).join(', ')} chart`}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={yAt(t)} y2={yAt(t)} stroke={t === 0 ? 'rgb(var(--axis))' : 'rgb(var(--grid))'} strokeWidth={1} />
              <text x={pad.l - 8} y={yAt(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular">
                {format(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) => (
            <text key={l + i} x={xAt(i)} y={pad.t + h + 18} textAnchor="middle" className="fill-muted text-[11px]">
              {l}
            </text>
          ))}
          {xTitle && (
            <text x={pad.l + w / 2} y={height - 4} textAnchor="middle" className="fill-muted text-[11px]">
              {xTitle}
            </text>
          )}
          {paths.map((p, si) => (
            <g key={series[si].name}>
              <motion.path
                initial={{ d: p.area, opacity: 0 }}
                animate={{ d: p.area, opacity: inView ? 1 : 0 }}
                transition={{ duration: reduce ? 0 : 0.9, ease: ease.out }}
                fill={series[si].color}
                fillOpacity={0.1}
              />
              <motion.path
                initial={{ ...draw(reduce ? 1 : 0), d: p.line }}
                animate={{ ...draw(inView ? 1 : 0), d: p.line }}
                transition={{ pathLength: { duration: reduce ? 0 : 1.6, ease: ease.inOut }, d: { duration: reduce ? 0 : 0.9, ease: ease.out } }}
                fill="none"
                stroke={series[si].color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <motion.circle
                initial={false}
                animate={{ cx: p.last[0], cy: p.last[1], opacity: inView ? 1 : 0 }}
                transition={{ duration: reduce ? 0 : 0.9, ease: ease.out, opacity: { delay: reduce ? 0 : 1.4 } }}
                r={4}
                fill={series[si].color}
                stroke="rgb(var(--surface))"
                strokeWidth={2}
              />
              {showEndLabel && (
                <motion.text
                  initial={false}
                  animate={{ x: p.last[0] + 10, y: p.last[1], opacity: inView ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.9, ease: ease.out, opacity: { delay: reduce ? 0 : 1.5 } }}
                  dy="0.32em"
                  className="fill-fg text-[12px] font-semibold tabular"
                >
                  {format(values[si][values[si].length - 1])}
                </motion.text>
              )}
            </g>
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xAt(hover)} x2={xAt(hover)} y1={pad.t} y2={pad.t + h} stroke="rgb(var(--axis))" strokeWidth={1} />
              {values.map((vals, si) => (
                <circle key={si} cx={xAt(hover)} cy={yAt(vals[hover])} r={4.5} fill={series[si].color} stroke="rgb(var(--surface))" strokeWidth={2} />
              ))}
            </g>
          )}
          <rect
            x={pad.l - 10}
            y={pad.t}
            width={w + 20}
            height={h}
            fill="transparent"
            onPointerMove={(e) => {
              const r = (e.currentTarget as SVGRectElement).getBoundingClientRect()
              const rel = (e.clientX - r.left - 10) / w
              setHover(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))))
            }}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      )}
      <AnimatePresence>
        {hover !== null && (
          <ChartTooltip x={xAt(hover)} y={yAt(Math.max(...values.map((v) => v[hover])))} containerWidth={width}>
            <p className="mb-1 font-medium text-fg">{labels[hover]}{xTitle ? ` · ${xTitle.toLowerCase()}` : ''}</p>
            {series.map((s, si) => (
              <p key={s.name} className="flex items-center justify-between gap-4 text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="font-semibold text-fg tabular">{format(values[si][hover])}</span>
              </p>
            ))}
          </ChartTooltip>
        )}
      </AnimatePresence>
    </div>
  )
}
