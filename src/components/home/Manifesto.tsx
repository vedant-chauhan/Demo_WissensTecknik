import { Arrow, Mark } from '@/components/fx/Scribble'
import { Odometer, ScrollWords } from '@/components/fx/Text'
import { Fig, SectionHead } from '@/components/site/Section'
import { MeshArt } from '@/components/site/Art'

/* Tiny live "media pills" set inline with the sentence — the text literally shows what it says. */
function PeoplePill() {
  return (
    <span className="inline-flex h-[0.95em] items-center gap-[0.08em] rounded-full bg-ink px-[0.14em] align-middle">
      {[
        ['#3D5BFF', '#2EE6A6'],
        ['#FF5B37', '#B9A6FF'],
        ['#2EE6A6', '#FFB547'],
      ].map((h, i) => (
        <MeshArt key={i} seed={`p${i}`} hue={h} className="-ml-[0.12em] size-[0.72em] rounded-full ring-2 ring-ink first:ml-0" />
      ))}
    </span>
  )
}
function CodePill() {
  return (
    <span className="inline-flex h-[0.95em] items-center rounded-full bg-electric px-[0.34em] align-middle font-mono text-[0.32em] font-medium tracking-normal text-white">
      &lt;ship/&gt;<span className="ml-[0.1em] inline-block h-[1.1em] w-[0.12em] animate-caret bg-mint" />
    </span>
  )
}
function ChartPill() {
  return (
    <span className="inline-flex h-[0.95em] items-end gap-[0.06em] rounded-full bg-mint px-[0.26em] pb-[0.2em] pt-[0.22em] align-middle">
      {[0.5, 0.8, 0.35, 1, 0.7].map((h, i) => (
        <span key={i} className="w-[0.09em] origin-bottom animate-eq rounded-full bg-ink" style={{ height: `${h * 0.5}em`, animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  )
}

const numbers = [
  { v: '94%', l: 'placed within 6 months of graduating' },
  { v: '85+', l: 'hiring partners actively recruiting' },
  { v: '18.4k', l: 'learners trained across 14 cohorts' },
  { v: '₹32L', l: 'highest package, 2025 graduating batch' },
]

export function Manifesto() {
  return (
    <section data-theme="paper" className="relative bg-bg pb-24 pt-[clamp(10rem,18vw,16rem)] sm:pb-32">
      <div className="container-x">
        <SectionHead index="01" label="Manifesto" />
        <ScrollWords
          className="mt-12 max-w-[17ch] font-display text-[clamp(2.4rem,6.2vw,6.6rem)] font-[560] leading-[0.98] tracking-[-0.045em] sm:max-w-[19ch]"
          text="We turn {0} curious people into *job-ready* engineers, analysts and designers {1} through live cohorts, real projects and mentors who’ve shipped {2} at scale."
          media={[<PeoplePill key="a" />, <CodePill key="b" />, <ChartPill key="c" />]}
        />
        <div className="mt-14 flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <Arrow className="mt-1 w-14 shrink-0 rotate-[100deg] text-electric" />
            <p className="max-w-sm font-serif text-2xl italic leading-snug sm:text-3xl">
              No playlists. No ghost mentors. And yes — we publish <Mark type="underline" color="#3D5BFF">every placement.</Mark>
            </p>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-muted">
            Every program is a 6–9 month live cohort of at most 12 learners per mentor. You build twelve portfolio projects, sit twenty-five mock interviews, and leave with referrals, not a PDF.
          </p>
        </div>

        <div className="mt-28 grid grid-cols-2 border-t border-fg/80 lg:grid-cols-4">
          {numbers.map((n, i) => (
            <div key={n.v} className={`border-fg/15 pb-6 pt-8 ${i % 2 ? 'border-l pl-5 sm:pl-8' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-8' : ''} ${i > 0 && i !== 2 ? 'lg:pl-8' : ''}`}>
              <Odometer value={n.v} className="font-display text-[clamp(3.25rem,7.4vw,7.5rem)] font-[600] leading-none tracking-[-0.06em] text-fg" />
              <p className="label mt-4 max-w-[16rem] normal-case tracking-[0.04em] text-[12px]">{n.l}</p>
            </div>
          ))}
        </div>
        <Fig n={1} className="mt-6">
          2025 graduating cohorts, audited by an independent firm. Placement = offer accepted within 180 days.
        </Fig>
      </div>
    </section>
  )
}
