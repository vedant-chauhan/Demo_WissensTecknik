import { partners } from '@/data/people'
import { VelocityMarquee } from '@/components/fx/Marquee'
import { PartnerLogo } from '@/components/site/Partners'

export function PartnersBand() {
  return (
    <section data-theme="electric" className="relative overflow-hidden bg-bg py-14 sm:py-20">
      <div className="container-x flex items-center justify-between">
        <p className="label text-fg/80">Our alumni now ship at</p>
        <p className="label hidden text-fg/80 sm:block">85+ hiring partners</p>
      </div>
      <VelocityMarquee speed={50} className="mt-10" copies={3}>
        {partners.map((p) => (
          <PartnerLogo key={p.name} name={p.name} mark={p.mark} className="mx-8 text-[clamp(1.5rem,3vw,2.75rem)] text-fg [&_svg]:size-[1.1em] sm:mx-12" />
        ))}
      </VelocityMarquee>
    </section>
  )
}
