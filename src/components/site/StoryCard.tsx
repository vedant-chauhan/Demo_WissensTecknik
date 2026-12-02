import { ArrowRight } from 'lucide-react'
import type { Story } from '@/data/people'
import { cn } from '@/lib/utils'
import { MeshArt, Monogram } from './Art'

/** % jump in CTC — null for first jobs, where there's no 'before' salary to compare. */
export const hike = (s: Story) => (s.before.ctc > 0 ? Math.round(((s.after.ctc - s.before.ctc) / s.before.ctc) * 100) : null)
export const hikeLabel = (s: Story) => {
  const h = hike(s)
  return h === null ? `₹${s.after.ctc}L` : `+${h}%`
}

/** Story as a trading card: generative portrait, the jump in big type, then the human part. */
export function StoryCard({ story, className, onOpen }: { story: Story; className?: string; onOpen?: () => void }) {
  const Tag = onOpen ? 'button' : 'div'
  return (
    <Tag
      onClick={onOpen}
      data-cursor={onOpen ? 'Read' : undefined}
      className={cn('group flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-fg/10 bg-surface text-left shadow-card transition-[transform,box-shadow] duration-700 ease-expo hover:-translate-y-2 hover:shadow-lift', className)}
    >
      <MeshArt seed={story.id} hue={story.hue} className="relative aspect-[5/4] w-full shrink-0">
        <span className="absolute inset-0 transition-transform duration-[1.2s] ease-expo group-hover:scale-110">
          <Monogram name={story.name} className="absolute -right-[0.04em] -top-[0.16em] text-[8.5rem] leading-none opacity-60" />
        </span>
        <span className="absolute bottom-[4.6rem] left-5 rounded-full bg-black/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur">{story.track}</span>
        <span className="absolute bottom-4 left-5 font-display text-6xl font-[650] leading-none tracking-[-0.05em] text-white">{hikeLabel(story)}</span>
      </MeshArt>
      <div className="flex flex-1 flex-col p-6">
        <p className="label">{story.program}</p>
        <p className="mt-2 font-display text-[1.75rem] font-[640] leading-tight tracking-[-0.035em]">{story.name}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[15px] text-muted">
          <span className="line-through decoration-fg/30">{story.before.role}</span>
          <ArrowRight className="size-3.5 shrink-0" />
          <span className="font-medium text-fg">{story.after.role}</span>
        </p>
        <p className="mt-auto pt-5 font-serif text-xl italic leading-snug text-fg/80 line-clamp-3">“{story.quote}”</p>
        <div className="mt-5 flex items-center justify-between border-t border-fg/10 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span>
            ₹{story.before.ctc} → <span className="text-fg">₹{story.after.ctc} LPA</span>
          </span>
          <span>{story.after.org}</span>
        </div>
      </div>
    </Tag>
  )
}
