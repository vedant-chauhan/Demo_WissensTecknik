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

/* ───────── Column chart ───────── */
export function ColumnChart({
  data,
  height = 180,
  format = (v: number) => `${v}`,
  highlight,
  yTicks,
  className,
  unit = '',
}: {
  data: { label: string; value: number; sub?: string }[]
  height?: number
  format?: (v: number) => string
  highlight?: number
  yTicks?: number[]
  className?: string
  unit?: string
}) {
  const [wrapRef, { width }] = useSize<HTMLDivElement>()
  const inView = useInView(wrapRef, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.value))
  const ticks = yTicks ?? [0, Math.ceil(max / 2), Math.ceil(max)]
  const yMax = ticks[ticks.length - 1]
  const pad = { l: 28, r: 4, t: 18, b: 26 }
  const w = Math.max(0, width - pad.l - pad.r)
  const h = height - pad.t - pad.b
  const band = w / data.length
  const barW = Math.min(24, band * 0.56)
  const yAt = (v: number) => pad.t + h - (v / yMax) * h

  return (
    <div ref={wrapRef} className={cn('relative w-full', className)} style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Column chart">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={yAt(t)} y2={yAt(t)} stroke={t === 0 ? 'rgb(var(--axis))' : 'rgb(var(--grid))'} />
              <text x={pad.l - 8} y={yAt(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular">
                {t}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = pad.l + band * i + (band - barW) / 2
            const bh = (d.value / yMax) * h
            const y = pad.t + h - bh
            const r = Math.min(4, bh)
            const path = `M${x},${pad.t + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + barW - r},${y} Q${x + barW},${y} ${x + barW},${y + r} L${x + barW},${pad.t + h} Z`
            const isHi = highlight === i
            const dim = hover !== null && hover !== i
            return (
              <g key={d.label + i}>
                <motion.path
                  d={path}
                  fill={isHi ? 'rgb(var(--brand))' : 'rgb(var(--brand) / 0.35)'}
                  style={{ transformOrigin: `${x + barW / 2}px ${pad.t + h}px` }}
                  initial={{ scaleY: reduce ? 1 : 0, opacity: 1 }}
                  animate={{ scaleY: inView ? 1 : 0, opacity: dim ? 0.5 : 1 }}
                  transition={{ scaleY: { duration: 0.9, ease: ease.out, delay: reduce ? 0 : 0.05 * i }, opacity: { duration: 0.15 } }}
                />
                {isHi && (
                  <motion.text
                    x={x + barW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-fg text-[11px] font-semibold tabular"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: inView ? 1 : 0 }}
                    transition={{ delay: 0.9 }}
                  >
                    {format(d.value)}
                  </motion.text>
                )}
                <text x={x + barW / 2} y={pad.t + h + 17} textAnchor="middle" className={cn('text-[11px]', isHi ? 'fill-fg font-semibold' : 'fill-muted')}>
                  {d.label}
                </text>
                <rect x={pad.l + band * i} y={pad.t} width={band} height={h} fill="transparent" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />
              </g>
            )
          })}
        </svg>
      )}
      <AnimatePresence>
        {hover !== null && (
          <ChartTooltip x={pad.l + band * hover + band / 2} y={yAt(data[hover].value)} containerWidth={width}>
            <p className="font-medium text-fg">{data[hover].sub ?? data[hover].label}</p>
            <p className="text-muted">
              <span className="font-semibold text-fg tabular">{format(data[hover].value)}</span> {unit}
            </p>
          </ChartTooltip>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Radar ───────── */
export function RadarChart({
  axes,
  series,
  values,
  size = 300,
  className,
}: {
  axes: string[]
  series: Series[]
  values: number[][]
  size?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const cx = size / 2
  const cy = size / 2
  const R = size / 2 - 52
  const n = axes.length
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2
    return [cx + Math.cos(a) * R * (v / 100), cy + Math.sin(a) * R * (v / 100)] as const
  }
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(',')).join(' ')

  return (
    <div ref={ref} className={cn('relative mx-auto w-full', className)} style={{ maxWidth: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full overflow-visible" role="img" aria-label="Skill mastery radar">
        {[25, 50, 75, 100].map((ring) => (
          <polygon key={ring} points={poly(axes.map(() => ring))} fill="none" stroke="rgb(var(--grid))" strokeWidth={1} />
        ))}
        {axes.map((a, i) => {
          const [x, y] = pt(i, 100)
          const [lx, ly] = pt(i, 124)
          return (
            <g key={a}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgb(var(--grid))" />
              <text
                x={lx}
                y={ly}
                textAnchor={Math.abs(lx - cx) < 4 ? 'middle' : lx > cx ? 'start' : 'end'}
                dy="0.32em"
                className={cn('text-[11px] transition-colors', hover === i ? 'fill-fg font-semibold' : 'fill-muted')}
              >
                {a}
              </text>
            </g>
          )
        })}
        {values.map((vals, si) => (
          <motion.g
            key={series[si].name}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            initial={{ scale: reduce ? 1 : 0, opacity: 0 }}
            animate={{ scale: inView ? 1 : 0, opacity: inView ? 1 : 0 }}
            transition={{ duration: 1.1, ease: ease.out, delay: reduce ? 0 : si * 0.15 }}
          >
            <polygon points={poly(vals)} fill={series[si].color} fillOpacity={0.1} stroke={series[si].color} strokeWidth={2} strokeLinejoin="round" />
            {vals.map((v, i) => {
              const [x, y] = pt(i, v)
              return <circle key={i} cx={x} cy={y} r={hover === i ? 5.5 : 4} fill={series[si].color} stroke="rgb(var(--surface))" strokeWidth={2} />
            })}
          </motion.g>
        ))}
        {axes.map((a, i) => {
          const [x, y] = pt(i, Math.max(...values.map((v) => v[i])))
          return <circle key={a} cx={x} cy={y} r={18} fill="transparent" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />
        })}
      </svg>
      <AnimatePresence>
        {hover !== null && (
          <ChartTooltip
            x={(pt(hover, Math.max(...values.map((v) => v[hover])))[0] / size) * (ref.current?.clientWidth ?? size)}
            y={(pt(hover, Math.max(...values.map((v) => v[hover])))[1] / size) * (ref.current?.clientWidth ?? size)}
            containerWidth={ref.current?.clientWidth ?? size}
          >
            <p className="mb-1 font-medium text-fg">{axes[hover]}</p>
            {series.map((s, si) => (
              <p key={s.name} className="flex items-center justify-between gap-4 text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="font-semibold text-fg tabular">{values[si][hover]}</span>
              </p>
            ))}
          </ChartTooltip>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Activity heatmap (sequential, single hue) ───────── */
export function Heatmap({ days, className }: { days: { date: Date; minutes: number; future?: boolean }[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null)
  const weeks = Math.ceil(days.length / 7)
  const level = (m: number) => (m === 0 ? 0 : m < 30 ? 1 : m < 60 ? 2 : m < 95 ? 3 : 4)
  const fills = ['rgb(var(--surface-2))', 'rgb(var(--brand) / 0.25)', 'rgb(var(--brand) / 0.48)', 'rgb(var(--brand) / 0.74)', 'rgb(var(--brand))']
  const fmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const months = new Intl.DateTimeFormat('en-IN', { month: 'short' })

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div className="flex gap-2">
        <div className="grid shrink-0 grid-rows-7 gap-[3px] pt-5 text-[10px] text-muted">
          {['Mon', '', 'Wed', '', 'Fri', '', ''].map((d, i) => (
            <span key={i} className="flex h-full items-center leading-none">
              {d}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 grid h-3.5 text-[10px] text-muted" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
            {Array.from({ length: weeks }).map((_, w) => {
              const d = days[w * 7]?.date
              const show = d && (w === 0 || d.getDate() <= 7)
              return <span key={w}>{show ? months.format(d) : ''}</span>
            })}
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-[3px]" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
            {days.map((d, i) => (
              <motion.span
                key={i}
                className="aspect-square w-full rounded-[3px]"
                style={{ background: d.future ? 'transparent' : fills[level(d.minutes)], outline: hover?.i === i ? '1.5px solid rgb(var(--fg))' : undefined }}
                initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.4 }}
                animate={inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: reduce ? 0 : Math.floor(i / 7) * 0.025, ease: ease.out }}
                onPointerEnter={(e) => {
                  if (d.future) return
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
                  const pr = ref.current!.getBoundingClientRect()
                  setHover({ i, x: r.left - pr.left + r.width / 2, y: r.top - pr.top })
                }}
                onPointerLeave={() => setHover(null)}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted">
        Less
        {fills.map((f) => (
          <span key={f} className="size-2.5 rounded-[3px]" style={{ background: f }} />
        ))}
        More
      </div>
      <AnimatePresence>
        {hover && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs shadow-lift"
            style={{ left: hover.x, top: hover.y }}
          >
            <span className="font-semibold text-fg tabular">{days[hover.i].minutes} min</span>
            <span className="text-muted"> · {fmt.format(days[hover.i].date)}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Sparkline ───────── */
export function Sparkline({ values, className, color = 'rgb(var(--brand))', height = 36 }: { values: number[]; className?: string; color?: string; height?: number }) {
  const w = 120
  const max = Math.max(...values)
  const min = Math.min(...values)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, height - 4 - ((v - min) / (max - min || 1)) * (height - 8)] as const)
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className={cn('w-full overflow-visible', className)} preserveAspectRatio="none" style={{ height }} aria-hidden>
      <path d={`${d} L${w},${height} L0,${height} Z`} fill={color} fillOpacity={0.1} />
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        initial={draw(0)}
        whileInView={draw(1)}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: ease.out }}
      />
    </svg>
  )
}
