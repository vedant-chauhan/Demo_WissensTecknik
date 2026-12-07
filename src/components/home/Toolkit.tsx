import { Arrow } from '@/components/fx/Scribble'
import { PhysicsPlayground, type PhysicsItem } from '@/components/fx/Physics'
import { SplitReveal } from '@/components/fx/Text'

const tools = [
  'React', 'Python', 'SQL', 'Figma', 'TypeScript', 'Docker', 'AWS', 'Power BI', 'PyTorch', 'Next.js', 'Git', 'Kubernetes',
  'Pandas', 'Node.js', 'Tableau', 'PostgreSQL', 'Spring Boot', 'LangGraph', 'Terraform', 'Kafka', 'FastAPI', 'Framer',
]
const styles = [
  'bg-mint text-ink',
  'bg-electric text-white',
  'bg-paper text-ink',
  'border-2 border-paper/70 text-paper',
  'bg-lilac text-ink',
  'bg-sun text-ink',
  'bg-flare text-white',
]
const stickers = [
  { t: 'hire me', c: 'bg-mint text-ink' },
  { t: '★ 4.8', c: 'bg-sun text-ink' },
  { t: '12 projects', c: 'bg-electric text-white' },
]

const items: PhysicsItem[] = [
  ...tools.map((t, i) => ({
    key: t,
    node: <span className={`block whitespace-nowrap rounded-full px-[1.1em] py-[0.55em] font-display text-[clamp(1.05rem,1.9vw,1.9rem)] font-[620] leading-none tracking-[-0.03em] ${styles[i % styles.length]}`}>{t}</span>,
  })),
  ...stickers.map((s) => ({
    key: s.t,
    node: <span className={`flex size-[clamp(5.5rem,9vw,8.5rem)] items-center justify-center rounded-full text-center font-serif text-[clamp(1.2rem,2vw,1.9rem)] italic leading-none ${s.c}`}>{s.t}</span>,
  })),
]

/** The stack, as physical objects. They rain in, pile up, and you can fling them around. */
export function Toolkit() {
  return (
    <section data-theme="ink" className="relative bg-ink pt-28 sm:pt-36">
      <div className="container-x relative z-10 pointer-events-none">
        <p className="label flex items-center gap-3">
          <span>(04)</span>
          <span className="h-px w-10 bg-current opacity-40" />
          <span>Toolkit</span>
        </p>
        <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SplitReveal as="h2" text="The tools you’ll *actually* / use on the job." className="font-display text-huge font-[650]" />
          <div className="flex items-end gap-2 pb-2">
            <p className="font-serif text-2xl italic text-mint">go on, throw them around</p>
            <Arrow className="w-14 rotate-[110deg] text-mint" />
          </div>
        </div>
      </div>
      <PhysicsPlayground items={items} className="-mt-10 h-[78vh] min-h-[560px] w-full" />
    </section>
  )
}
