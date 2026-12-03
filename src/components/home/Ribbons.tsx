import { Sparkle } from '@/components/fx/Scribble'
import { VelocityMarquee } from '@/components/fx/Marquee'

const A = ['Full Stack', 'data science', 'Generative AI', 'ui/ux design', 'Cloud & DevOps', 'python & dsa']
const B = ['Data Analytics', 'java spring', 'MLOps', 'design systems', 'Advanced React', 'cloud security']

function Row({ items, star }: { items: string[]; star: string }) {
  return (
    <>
      {items.map((t, i) => (
        <span key={t} className="flex items-center">
          <span className={i % 2 ? 'serif-i px-[0.35em] text-[1.08em] normal-case' : 'px-[0.35em] font-display font-[700] uppercase tracking-[-0.04em]'}>{t}</span>
          <Sparkle className={`mx-[0.3em] size-[0.45em] shrink-0 ${star}`} />
        </span>
      ))}
    </>
  )
}

/**
 * Two crossing tape-ribbons straddle the seam between hero and manifesto. They run in
 * opposite directions and shear with scroll speed — the page feels like it has momentum.
 * On phones the angle is too shallow to read as a cross, so they part into a wedge instead
 * and neither hides half of the other's words.
 */
export function Ribbons() {
  return (
    <section aria-label="Programs we teach" className="pointer-events-none relative z-20 -my-[9vw] h-[22vw] min-h-[170px] overflow-hidden sm:-my-[6vw] sm:h-[17vw]">
      <div className="absolute inset-x-[-5%] top-[30%] -translate-y-1/2 rotate-[2.5deg] bg-mint sm:top-1/2 sm:rotate-[3deg] py-[1.1vw] text-ink shadow-lift">
        <VelocityMarquee speed={60} direction={-1} className="text-[clamp(2rem,5.4vw,5.5rem)] leading-[1.05]">
          <Row items={B} star="text-ink" />
        </VelocityMarquee>
      </div>
      <div className="absolute inset-x-[-5%] top-[72%] -translate-y-1/2 -rotate-[3deg] bg-electric sm:top-1/2 sm:-rotate-[3.5deg] py-[1.1vw] text-paper shadow-lift">
        <VelocityMarquee speed={70} className="text-[clamp(2rem,5.4vw,5.5rem)] leading-[1.05]">
          <Row items={A} star="text-mint" />
        </VelocityMarquee>
      </div>
    </section>
  )
}
