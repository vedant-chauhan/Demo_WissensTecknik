import Matter from 'matter-js'
import { useEffect, useRef, type ReactNode } from 'react'
import { gsap, reducedMotion, ScrollTrigger } from '@/lib/gsap'
import { cn } from '@/lib/utils'

export interface PhysicsItem {
  key: string
  node: ReactNode
  className?: string
  /** Optional drop position as a fraction of the width (0–1). Unset = random. */
  x?: number
}

/**
 * A real rigid-body playground: items rain in when the section arrives, pile up, and can be
 * grabbed, flung, or shoved with the cursor. Rendering stays in the DOM (crisp text, real
 * links), Matter.js only owns position + rotation.
 */
export function PhysicsPlayground({ items, className, gravity = 1, startOnView = true }: { items: PhysicsItem[]; className?: string; gravity?: number; startOnView?: boolean }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-body]'))
    const reduce = reducedMotion()
    let engine: Matter.Engine | null = null
    let bodies: Matter.Body[] = []
    let walls: Matter.Body[] = []
    let pointer: Matter.Body | null = null
    let drag: Matter.Constraint | null = null
    let W = 0
    let H = 0
    let visible = false
    let started = false
    // frames in a row with every body at rest: past CALM the simulation sleeps until a pointer touches it
    let calm = 0
    const CALM = 45
    let sizes: [number, number][] = []
    let shown: number[] = []
    const last = { x: 0, y: 0 }

    const layoutStatic = () => {
      // reduced motion / pre-start: a tidy wrapped pile at the bottom
      let x = 12
      let y = el.clientHeight - 12
      let rowH = 0
      nodes.forEach((n) => {
        const w = n.offsetWidth
        const h = n.offsetHeight
        if (x + w > el.clientWidth - 12) {
          x = 12
          y -= rowH + 8
          rowH = 0
        }
        n.style.transform = `translate(${x}px, ${y - h}px) rotate(${(Math.random() - 0.5) * 8}deg)`
        x += w + 8
        rowH = Math.max(rowH, h)
      })
    }

    const build = () => {
      W = el.clientWidth
      H = el.clientHeight
      engine = Matter.Engine.create({ gravity: { x: 0, y: gravity, scale: 0.0012 } })
      const t = 400
      walls = [
        Matter.Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
        Matter.Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
        Matter.Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
      ]
      calm = 0
      shown = []
      sizes = nodes.map((n) => [Math.max(n.offsetWidth, 4), Math.max(n.offsetHeight, 4)])
      bodies = sizes.map(([w, h], i) => {
        const fx = items[i]?.x
        const b = Matter.Bodies.rectangle(
          fx === undefined ? gsap.utils.random(w / 2 + 10, Math.max(w / 2 + 11, W - w / 2 - 10)) : gsap.utils.clamp(w / 2 + 2, W - w / 2 - 2, fx * W),
          -h - i * (H / nodes.length) * 0.9 - Math.random() * 80,
          w,
          h,
          { chamfer: { radius: Math.min(h / 2, w / 2) - 0.5 }, restitution: 0.45, friction: 0.08, frictionAir: 0.014, density: 0.0018 },
        )
        Matter.Body.setAngle(b, fx === undefined ? (Math.random() - 0.5) * 0.8 : (Math.random() - 0.5) * 0.06)
        return b
      })
      pointer = Matter.Bodies.circle(-999, -999, 46, { isStatic: true })
      Matter.Composite.add(engine.world, [...walls, ...bodies, pointer])
    }

    // sizes are measured once per build (reading offsetWidth every frame forced a style pass),
    // and a body that hasn't moved since the last frame isn't written again
    const sync = () => {
      bodies.forEach((b, i) => {
        const x = b.position.x - sizes[i][0] / 2
        const y = b.position.y - sizes[i][1] / 2
        const k = i * 3
        if (Math.abs(shown[k] - x) < 0.05 && Math.abs(shown[k + 1] - y) < 0.05 && Math.abs(shown[k + 2] - b.angle) < 0.0005) return
        shown[k] = x
        shown[k + 1] = y
        shown[k + 2] = b.angle
        nodes[i].style.transform = `translate(${x}px, ${y}px) rotate(${b.angle}rad)`
      })
    }

    const tick = (_t: number, dt: number) => {
      if (!engine || !visible || (calm > CALM && !drag)) return
      Matter.Engine.update(engine, Math.min(dt, 1000 / 60))
      calm = bodies.some((b) => b.speed > 0.05 || b.angularSpeed > 0.002) ? 0 : calm + 1
      sync()
    }

    const start = () => {
      if (started) return
      started = true
      if (reduce) return layoutStatic()
      build()
      nodes.forEach((n) => (n.style.opacity = '1'))
      gsap.ticker.add(tick)
    }

    // pointer: shove when hovering, grab + throw when pressed
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onMove = (e: PointerEvent) => {
      if (!engine || !pointer) return
      const p = local(e)
      if (drag) {
        drag.pointA = p
        calm = 0
      } else if (e.pointerType === 'mouse' && p.x > 0 && p.y > 0 && p.x < W && p.y < H) {
        Matter.Body.setVelocity(pointer, { x: p.x - last.x, y: p.y - last.y })
        Matter.Body.setPosition(pointer, p)
        calm = 0
      } else {
        Matter.Body.setPosition(pointer, { x: -999, y: -999 })
      }
      last.x = p.x
      last.y = p.y
    }
    const onDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-body]')
      if (!target || !engine) return
      const i = nodes.indexOf(target)
      const b = bodies[i]
      if (!b) return
      e.preventDefault()
      calm = 0
      target.setPointerCapture(e.pointerId)
      const p = local(e)
      Matter.Body.setPosition(pointer!, { x: -999, y: -999 })
      drag = Matter.Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.18, damping: 0.08, length: 0 })
      Matter.Composite.add(engine.world, drag)
      target.style.zIndex = '5'
    }
    const onUp = () => {
      if (drag && engine) {
        Matter.Composite.remove(engine.world, drag)
        const n = nodes[bodies.indexOf(drag.bodyB!)]
        if (n) n.style.zIndex = ''
        drag = null
      }
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    layoutStatic()
    if (!reduce) nodes.forEach((n) => (n.style.opacity = '0'))
    const st = startOnView ? ScrollTrigger.create({ trigger: el, start: 'top 75%', once: true, onEnter: start }) : null
    if (!startOnView) start()

    let rw = el.clientWidth
    const ro = new ResizeObserver(() => {
      // a page on its way out reports zero size; rebuilding then gives matter-js degenerate bodies
      if (!started || reduce || el.clientWidth === 0 || Math.abs(el.clientWidth - rw) < 40) return
      rw = el.clientWidth
      if (engine) Matter.Engine.clear(engine)
      build()
    })
    ro.observe(el)

    return () => {
      gsap.ticker.remove(tick)
      st?.kill()
      io.disconnect()
      ro.disconnect()
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (engine) Matter.Engine.clear(engine)
    }
  }, [items.length, gravity, startOnView])

  return (
    <div ref={box} className={cn('relative overflow-hidden', className)}>
      {items.map((it) => (
        <div
          key={it.key}
          data-body
          className={cn('absolute left-0 top-0 touch-none select-none will-change-transform', it.className)}
          style={{ transition: 'opacity .4s' }}
        >
          {it.node}
        </div>
      ))}
    </div>
  )
}
