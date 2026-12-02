import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { Course } from '@/data/courses'
import { gsap, reducedMotion } from '@/lib/gsap'
import { useMediaQuery } from '@/lib/hooks'
import { CourseCover } from '@/components/ui/CourseCover'
import { Button } from '@/components/ui/Button'
import { ArrowUpRight } from 'lucide-react'

/**
 * The catalogue as a 3D carousel. Drifts on its own, spins with inertia when flung,
 * and whichever program faces you is named underneath — click it to open.
 */
export function Orbit({ list, onOpen }: { list: Course[]; onOpen: (slug: string) => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const moved = useRef(0)
  const frontRef = useRef(0)
  const [front, setFront] = useState(0)
  const small = useMediaQuery('(max-width: 640px)')
  const N = list.length
  const W = small ? 180 : 260
  const step = 360 / Math.max(N, 1)
  const R = Math.max(W * 0.9, W / 2 / Math.tan(Math.PI / Math.max(N, 3)) + (small ? 20 : 50))

  useEffect(() => {
    const el = stage.current
    const r = ring.current
    if (!el || !r || !N) return
    const cards = Array.from(r.querySelectorAll<HTMLElement>('[data-orbit]'))
    const idle = reducedMotion() ? 0 : -0.08
    let rot = 0
    let vel = idle
    let drag = false
    let lastX = 0
    let visible = true

    const render = () => {
      r.style.transform = `translateZ(${-R}px) rotateX(-7deg) rotateY(${rot}deg)`
      cards.forEach((c, i) => {
        const f = Math.cos(((i * step + rot) * Math.PI) / 180) // 1 = facing you, -1 = behind
        c.style.opacity = String(0.18 + 0.82 * ((f + 1) / 2) ** 1.6)
      })
      const fi = (((Math.round(-rot / step) % N) + N) % N) | 0
      if (fi !== frontRef.current) {
        frontRef.current = fi
        setFront(fi)
      }
    }
    const tick = () => {
      if (!visible) return
      if (!drag) {
        vel += (idle - vel) * 0.03
        rot += vel
      }
      render()
    }
    render()
    gsap.ticker.add(tick)

    const down = (e: PointerEvent) => {
      drag = true
      moved.current = 0
      lastX = e.clientX
    }
    const move = (e: PointerEvent) => {
      if (!drag) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved.current += Math.abs(dx)
      vel = dx * 0.22
      rot += vel
    }
    const up = () => (drag = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [N, R, step])

  const current = list[front] ?? list[0]

  return (
    <div>
      <div ref={stage} className="relative h-[min(68vh,620px)] touch-pan-y select-none overflow-hidden [perspective:1700px]" data-cursor="Drag">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[12%] mx-auto h-24 w-[70%] rounded-[50%] bg-fg/10 blur-2xl" />
        <div ref={ring} className="preserve-3d absolute left-1/2 top-1/2">
          {list.map((c, i) => (
            <button
              key={c.slug}
              data-orbit
              onClick={() => moved.current < 6 && onOpen(c.slug)}
              className="absolute overflow-hidden rounded-[22px] shadow-lift [backface-visibility:visible]"
              style={{ width: W, height: W * 1.32, left: -W / 2, top: -(W * 1.32) / 2, transform: `rotateY(${i * step}deg) translateZ(${R}px)` }}
              aria-label={`Open ${c.title}`}
            >
              <CourseCover course={c} className="absolute inset-0" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-16 text-left font-display text-xl font-[640] leading-tight tracking-[-0.03em] text-white">{c.title}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-col items-center gap-5 text-center">
        <p className="label">Drag to spin · {String(front + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</p>
        <div className="relative h-[1.1em] w-full overflow-hidden font-display text-[clamp(2rem,4.5vw,4rem)] font-[650] leading-none tracking-[-0.045em]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p key={current?.slug} initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}>
              {current?.title}
            </motion.p>
          </AnimatePresence>
        </div>
        {current && (
          <Button variant="primary" onClick={() => onOpen(current.slug)} iconRight={<ArrowUpRight className="size-4" />}>
            Open program
          </Button>
        )}
      </div>
    </div>
  )
}
