import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '@/lib/gsap'
import { markIntroDone } from '@/lib/intro'

const words = ['Learn', 'Build', 'Get hired']

/**
 * First-visit curtain: a quick 0→100 count (fonts + WebGL warm up behind it), the three verbs
 * of the brand flick past, then two layers (ink, electric) wipe upward and hand off to
 * the hero exactly as it starts its own choreography.
 *
 * It plays once per browser session and only on the home page: someone opening a shared
 * program link, or coming back later in the same visit, goes straight to the content.
 */
const SEEN = 'wt-intro-seen'
let decided: boolean | undefined
// decided once per page load (React's dev double-run of effects mustn't decide twice)
const shouldPlay = () => (decided ??= decide())
function decide() {
  if (reducedMotion() || window.location.pathname !== '/' || window.location.search) return false
  try {
    if (sessionStorage.getItem(SEEN)) return false
    sessionStorage.setItem(SEEN, '1')
  } catch {
    /* storage blocked: play it */
  }
  return true
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)

  useLayoutEffect(() => {
    if (!shouldPlay()) {
      markIntroDone()
      setGone(true)
      return
    }
    const html = document.documentElement
    html.style.overflow = 'hidden'
    const ctx = gsap.context(() => {
      const counter = { v: 0 }
      const num = root.current!.querySelector<HTMLElement>('[data-num]')!
      const wordEls = gsap.utils.toArray<HTMLElement>('[data-word]')
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = ''
          setGone(true)
        },
      })
      // ~1.9s in all: long enough to read as a brand moment, short enough not to feel like loading
      tl.from('[data-chrome]', { opacity: 0, y: 12, duration: 0.45, stagger: 0.04 })
        .to(
          counter,
          {
            v: 100,
            duration: 0.85,
            ease: 'power3.inOut',
            onUpdate: () => {
              const v = Math.round(counter.v)
              num.textContent = String(v).padStart(3, '0')
              const i = Math.min(words.length - 1, Math.floor((v / 100) * words.length))
              wordEls.forEach((el, j) => el.classList.toggle('is-on', j === i))
            },
          },
          0.1,
        )
        .to('[data-bar]', { scaleX: 1, duration: 0.85, ease: 'power3.inOut' }, 0.1)
        .to('[data-chrome], [data-num-wrap]', { yPercent: -120, opacity: 0, duration: 0.35, ease: 'expo.in', stagger: 0.02 })
        .add(() => markIntroDone(), '-=0.05')
        .to('[data-layer="ink"]', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, '<')
        .to('[data-layer="electric"]', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, '<0.08')
    }, root)
    return () => {
      ctx.revert()
      html.style.overflow = ''
    }
  }, [])

  if (gone) return null
  return (
    <div ref={root} className="fixed inset-0 z-[110]" aria-hidden>
      <div data-layer="electric" className="absolute inset-0 bg-electric" style={{ clipPath: 'inset(0% 0% 0% 0%)' }} />
      <div data-layer="ink" data-theme="ink" className="absolute inset-0 flex flex-col bg-ink p-5 text-paper sm:p-8 lg:p-12" style={{ clipPath: 'inset(0% 0% 0% 0%)' }}>
        <div className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-paper/60">
          <span data-chrome>WissensTecknik®</span>
          <span data-chrome className="hidden sm:block">Careers · Bengaluru · Est. 2019</span>
          <span data-chrome>Loading the good stuff</span>
        </div>

        <div className="mt-auto flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div data-chrome className="flex flex-col gap-1 font-serif text-4xl italic sm:text-5xl">
            {words.map((w) => (
              <span key={w} data-word className="text-paper/20 transition-colors duration-300 [&.is-on]:text-mint">
                {w}.
              </span>
            ))}
          </div>
          <div data-num-wrap className="overflow-hidden">
            <span data-num className="block font-display text-[34vw] font-[700] leading-[0.8] tracking-[-0.06em] tabular sm:text-[22vw]">
              000
            </span>
          </div>
        </div>
        <div className="mt-6 h-px w-full bg-paper/15">
          <div data-bar className="h-full origin-left scale-x-0 bg-mint" />
        </div>
      </div>
    </div>
  )
}
