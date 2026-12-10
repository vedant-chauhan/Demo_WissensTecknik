import { Fragment, useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap, reducedMotion, ScrollTrigger, useGsap } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { cn } from '@/lib/utils'

/* ─────────────────────────────────────────────────────────────
   Markup: "Learn. *Build.* Get hired."  → *…* renders in italic serif.
   "/" forces a line break.                                       */
type Seg = { text: string; serif: boolean }
function parse(text: string): Seg[][] {
  return text.split('/').map((line) =>
    line
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((s) => (s.startsWith('*') ? { text: s.slice(1, -1), serif: true } : { text: s, serif: false })),
  )
}

/* ───────── RollText: link label that rolls to a duplicate on hover ───────── */
export function RollText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('relative inline-flex overflow-hidden', className)}>
      <span className="flex">
        {children.split('').map((c, i) => (
          <span key={i} className="relative inline-block whitespace-pre">
            <span className="inline-block transition-transform duration-500 ease-expo group-hover:-translate-y-full" style={{ transitionDelay: `${i * 18}ms` }}>
              {c}
            </span>
            <span aria-hidden className="absolute left-0 top-full inline-block transition-transform duration-500 ease-expo group-hover:-translate-y-full" style={{ transitionDelay: `${i * 18}ms` }}>
              {c}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}

/* ───────── SplitReveal: masked word/char rise ───────── */
export function SplitReveal({
  text,
  as = 'h2',
  className,
  by = 'words',
  trigger = 'view',
  delay = 0,
  stagger,
  serifClassName = 'serif-i',
  start = 'top 88%',
}: {
  text: string
  as?: ElementType
  className?: string
  by?: 'words' | 'chars'
  trigger?: 'view' | 'load'
  delay?: number
  stagger?: number
  serifClassName?: string
  start?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const Tag = as
  const lines = parse(text)
  const st = stagger ?? (by === 'chars' ? 0.022 : 0.06)

  useLayoutEffect(() => {
    if (reducedMotion() || !ref.current) return
    const els = ref.current.querySelectorAll('[data-s]')
    gsap.set(els, { yPercent: 115, rotate: by === 'chars' ? 4 : 2 })
    if (trigger === 'view') {
      const t = ScrollTrigger.create({
        trigger: ref.current,
        start,
        once: true,
        onEnter: () => gsap.to(els, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: st, delay }),
      })
      return () => {
        t.kill()
        gsap.killTweensOf(els)
      }
    }
  }, [text, by, trigger, delay, st, start])

  useOnReveal(
    (d) => {
      if (trigger !== 'load' || reducedMotion() || !ref.current) return
      const els = ref.current.querySelectorAll('[data-s]')
      const tw = gsap.to(els, { yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: st, delay: d + delay })
      return () => void tw.kill()
    },
    [text],
  )

  let k = 0
  return (
    // the split letters are hidden from assistive tech; one plain copy is read instead
    // (aria-label would be ignored on a span or paragraph)
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text.replace(/[*/]/g, ' ').replace(/\s+/g, ' ').trim()}</span>
      {lines.map((segs, li) => (
        <span key={li} aria-hidden className="block">
          {segs.map((seg, si) =>
            seg.text.split(/(\s+)/).map((w, wi) => {
              if (!w) return null
              if (/^\s+$/.test(w)) return <Fragment key={`${si}-${wi}`}> </Fragment>
              const cls = seg.serif ? serifClassName : undefined
              if (by === 'words')
                return (
                  <span key={`${si}-${wi}`} className={cn('split-mask', cls)}>
                    <span data-s className="inline-block will-change-transform" style={{ ['--i' as string]: k++ }}>
                      {w}
                    </span>
                  </span>
                )
              return (
                <span key={`${si}-${wi}`} className={cn('inline-block whitespace-nowrap', cls)}>
                  {w.split('').map((c, ci) => (
                    <span key={ci} className="split-mask">
                      <span data-s className="inline-block will-change-transform">
                        {c}
                      </span>
                    </span>
                  ))}
                </span>
              )
            }),
          )}
        </span>
      ))}
    </Tag>
  )
}

/* ───────── ScrollWords: scrubbed read-along highlight, with inline media ───────── */
export function ScrollWords({ text, media = [], className, from = 0.14 }: { text: string; media?: ReactNode[]; className?: string; from?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(
    () => {
      if (reducedMotion() || !ref.current) return
      const items = ref.current.querySelectorAll('[data-w]')
      gsap.fromTo(
        items,
        { opacity: from },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 55%', scrub: 0.6 },
        },
      )
      ref.current.querySelectorAll<HTMLElement>('[data-m]').forEach((m) => {
        gsap.from(m, { scale: 0, rotate: -12, ease: 'back.out(2)', duration: 0.8, scrollTrigger: { trigger: m, start: 'top 82%', toggleActions: 'play none none reverse' } })
      })
    },
    [text],
  )
  const tokens = text.split(/(\{\d+\}|\*[^*]+\*|\s+)/).filter(Boolean)
  return (
    <div ref={ref} className={className}>
      {tokens.map((t, i) => {
        const m = t.match(/^\{(\d+)\}$/)
        if (m)
          return (
            <span key={i} data-w className="mx-[0.12em] inline-block align-middle">
              <span data-m className="inline-block">
                {media[+m[1]]}
              </span>
            </span>
          )
        if (/^\s+$/.test(t)) return ' '
        if (t.startsWith('*'))
          return (
            <span key={i} data-w className="serif-i">
              {t.slice(1, -1)}
            </span>
          )
        return (
          <span key={i} data-w>
            {t}
          </span>
        )
      })}
    </div>
  )
}

/* ───────── Odometer: each digit is a reel that spins into place ───────── */
export function Odometer({ value, className, duration = 2.2 }: { value: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useGsap(
    () => {
      if (!ref.current) return
      const reels = gsap.utils.toArray<HTMLElement>(ref.current.querySelectorAll('[data-reel]'))
      if (reducedMotion()) {
        reels.forEach((r) => gsap.set(r, { yPercent: -(+r.dataset.reel! + 10) * 5 }))
        return
      }
      gsap.set(reels, { yPercent: 0 })
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top 90%',
        once: true,
        onEnter: () =>
          reels.forEach((r, i) =>
            gsap.to(r, { yPercent: -(+r.dataset.reel! + 10) * 5, duration: duration + (reels.length - i) * 0.18, ease: 'expo.inOut', delay: i * 0.04 }),
          ),
      })
    },
    [value],
  )
  return (
    <span ref={ref} className={cn('inline-flex tabular', className)}>
      <span className="sr-only">{value}</span>
      {value.split('').map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="relative inline-block h-[1em] overflow-hidden leading-none">
            <span data-reel={ch} className="flex flex-col will-change-transform">
              {Array.from({ length: 20 }).map((_, n) => (
                <span key={n} className="block h-[1em] leading-none">
                  {n % 10}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden className="inline-block leading-none">
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

/* ───────── Scramble: decodes from noise, left to right ───────── */
const GLYPHS = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
export function Scramble({ text, className, trigger = 'view', delay = 0, speed = 1 }: { text: string; className?: string; trigger?: 'view' | 'load' | 'hover'; delay?: number; speed?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const run = useRef<() => void>(() => {})

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    run.current = () => {
      if (reducedMotion()) return
      cancelAnimationFrame(raf)
      const start = performance.now()
      const total = (text.length * 38 + 500) / speed
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / total)
        const reveal = Math.floor(p * text.length * 1.15)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          const c = text[i]
          if (c === ' ' || i < reveal) out += c
          else out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
        }
        el.textContent = out
        if (p < 1) raf = requestAnimationFrame(tick)
        else el.textContent = text
      }
      raf = requestAnimationFrame(tick)
    }
    if (trigger === 'view') {
      const st = ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => window.setTimeout(() => run.current(), delay * 1000) })
      return () => {
        st.kill()
        cancelAnimationFrame(raf)
      }
    }
    return () => cancelAnimationFrame(raf)
  }, [text, trigger, delay, speed])

  useOnReveal(
    (d) => {
      if (trigger !== 'load') return
      const t = window.setTimeout(() => run.current(), (d + delay) * 1000)
      return () => window.clearTimeout(t)
    },
    [text],
  )

  return (
    <span className={className} onPointerEnter={trigger === 'hover' ? () => run.current() : undefined}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  )
}

/* ───────── ProximityText: variable-font letters that swell toward the cursor ───────── */
export function ProximityText({
  text,
  className,
  radius = 260,
  min = { wght: 260, wdth: 78 },
  max = { wght: 800, wdth: 100 },
}: {
  text: string
  className?: string
  radius?: number
  min?: { wght: number; wdth: number }
  max?: { wght: number; wdth: number }
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chars = Array.from(el.querySelectorAll<HTMLElement>('[data-c]'))
    const cur = chars.map(() => 0)
    const mouse = { x: -9999, y: -9999 }
    let raf = 0
    let active = false
    const apply = () => {
      chars.forEach((c, i) => {
        const t = cur[i]
        c.style.fontVariationSettings = `'wght' ${(min.wght + (max.wght - min.wght) * t).toFixed(0)}, 'wdth' ${(min.wdth + (max.wdth - min.wdth) * t).toFixed(1)}`
      })
    }
    const loop = () => {
      const rects = chars.map((c) => c.getBoundingClientRect())
      let moving = false
      rects.forEach((r, i) => {
        const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2))
        const target = Math.max(0, 1 - d / radius) ** 1.6
        cur[i] += (target - cur[i]) * 0.14
        if (Math.abs(target - cur[i]) > 0.002) moving = true
      })
      apply()
      raf = moving || active ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      const r = el.getBoundingClientRect()
      active = e.clientX > r.left - radius && e.clientX < r.right + radius && e.clientY > r.top - radius && e.clientY < r.bottom + radius
      if (active) kick()
    }
    // touch / no-hover: a slow wave rolls through the word instead — only while it's on screen,
    // since every step re-lays out the text (it sits in the footer of every page)
    let wave: gsap.core.Tween | undefined
    let io: IntersectionObserver | undefined
    if (!window.matchMedia('(hover: hover)').matches && !reducedMotion()) {
      const o = { p: -0.3 }
      wave = gsap.to(o, {
        p: 1.3,
        duration: 3.2,
        repeat: -1,
        ease: 'sine.inOut',
        yoyo: true,
        paused: true,
        onUpdate: () => {
          chars.forEach((_, i) => (cur[i] = Math.max(0, 1 - Math.abs(i / Math.max(1, chars.length - 1) - o.p) * 3) ** 1.4))
          apply()
        },
      })
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? wave?.play() : wave?.pause()))
      io.observe(el)
    }
    apply()
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
      io?.disconnect()
      wave?.kill()
    }
  }, [text, radius, min.wght, min.wdth, max.wght, max.wdth])

  return (
    <span ref={ref} className={cn('inline-block whitespace-nowrap font-display', className)}>
      <span className="sr-only">{text}</span>
      {text.split('').map((c, i) => (
        <span key={i} data-c aria-hidden className="inline-block whitespace-pre" style={{ fontVariationSettings: `'wght' ${min.wght}, 'wdth' ${min.wdth}` }}>
          {c}
        </span>
      ))}
    </span>
  )
}
