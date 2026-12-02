import { motion, useMotionValue, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { stories } from '@/data/people'
import { SectionHead } from '@/components/site/Section'
import { StoryCard } from '@/components/site/StoryCard'
import { Button } from '@/components/ui/Button'

/** A flick-able rail of alumni: drag (or swipe) with inertia; the bar shows where you are. */
export function StoriesRail() {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [max, setMax] = useState(0)
  const x = useMotionValue(0)
  const progress = useTransform(x, (v) => (max ? Math.min(1, Math.max(0, -v / max)) : 0))

  useEffect(() => {
    const measure = () => box.current && track.current && setMax(Math.max(0, track.current.scrollWidth - box.current.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    return () => ro.disconnect()
  }, [])

  return (
    <section data-theme="paper" className="relative overflow-hidden bg-bg py-28 sm:py-36">
      <div className="container-x">
        <SectionHead
          index="05"
          label="Proof"
          title="Real people. / Real *offers.*"
          action={
            <Button to="/stories" variant="outline" iconRight={<ArrowUpRight className="size-4" />}>
              All stories
            </Button>
          }
        />
      </div>
      <div ref={box} className="container-x mt-16" data-cursor="Drag">
        <motion.div
          ref={track}
          drag="x"
          style={{ x }}
          dragConstraints={{ left: -max, right: 0 }}
          dragElastic={0.12}
          dragTransition={{ power: 0.35, timeConstant: 320 }}
          className="flex w-max cursor-grab gap-5 active:cursor-grabbing"
        >
          {stories.map((s) => (
            <div key={s.id} className="w-[300px] shrink-0 select-none sm:w-[360px]" draggable={false}>
              <StoryCard story={s} />
            </div>
          ))}
        </motion.div>
        <div className="mt-12 flex items-center gap-6">
          <div className="h-px flex-1 bg-fg/15">
            <motion.div className="h-full origin-left bg-fg" style={{ scaleX: progress }} />
          </div>
          <span className="label">Drag to explore · {stories.length} stories</span>
        </div>
      </div>
    </section>
  )
}
