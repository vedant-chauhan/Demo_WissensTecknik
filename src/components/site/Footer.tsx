import { ArrowUp, ArrowUpRight, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL, PHONE, PHONE_HREF, WHATSAPP, whatsappLink } from '@/data/contact'
import { featuredCourses } from '@/data/courses'
import { getLenis, gsap, useGsap } from '@/lib/gsap'
import { useLead } from '@/store/lead'
import { useToast } from '@/store/toast'
import { Button } from '@/components/ui/Button'
import { ProximityText, RollText, SplitReveal } from '@/components/fx/Text'
import { navLinks } from './Navbar'

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
    const tick = () => setT(f.format(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span className="tabular">{t}</span>
}

/**
 * The footer is a destination, not a dump of links: a last call-to-action, then a full-bleed
 * wordmark whose letters swell under the cursor. It rises out from under the page as you arrive.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const toast = useToast()
  const lead = useLead()
  const [email, setEmail] = useState('')

  useGsap(
    () => {
      gsap.from('[data-foot-inner]', {
        yPercent: -35,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'top 20%', scrub: true },
      })
    },
    [],
    ref,
  )

  const subscribe = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast({ title: 'That email looks off', body: 'Try something like you@domain.com', tone: 'info' })
    toast({ title: 'You’re on the list', body: 'The 2026 placement report lands in your inbox this week.' })
    setEmail('')
  }

  return (
    <footer ref={ref} data-theme="ink" className="relative overflow-hidden bg-ink">
      <div data-foot-inner className="relative">
        <div className="container-x pt-28 sm:pt-36">
          <div>
            <p className="label">(→) Next step</p>
            <SplitReveal as="h2" text="Got a goal? / We’ve got a *cohort.*" className="mt-6 font-display text-big font-[650] tracking-[-0.045em]" />
            <div className="mt-10 flex flex-wrap gap-3">
              <Button variant="mint" size="lg" onClick={() => lead({ intent: 'callback' })} iconLeft={<Phone className="size-4" />}>
                Get a free callback
              </Button>
              <Button href={whatsappLink('Hi WissensTecknik, I’d like to know more about your programs.')} target="_blank" rel="noreferrer" variant="outline" size="lg" iconLeft={<MessageCircle className="size-4" />}>
                WhatsApp us
              </Button>
            </div>
          </div>

          <div className="mt-24 grid gap-12 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
            <div>
              <p className="label mb-5">Sitemap</p>
              <ul className="space-y-2.5">
                {[{ to: '/', label: 'Home' }, ...navLinks].map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="group text-[15px] text-fg/80 hover:text-fg">
                      <RollText>{l.label}</RollText>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-5">Programs</p>
              <ul className="space-y-2.5">
                {featuredCourses.slice(0, 6).map((c) => (
                  <li key={c.slug}>
                    <Link to={`/courses/${c.slug}`} className="group text-[15px] text-fg/80 hover:text-fg">
                      <RollText>{c.short}</RollText>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-5">Say hello</p>
              <ul className="space-y-2.5 text-[15px] text-fg/80">
                <li>
                  <a href={`mailto:${EMAIL}`} className="group hover:text-fg">
                    <RollText>{EMAIL}</RollText>
                  </a>
                </li>
                <li>
                  <a href={PHONE_HREF} className="group hover:text-fg">
                    <RollText>{PHONE}</RollText>
                  </a>
                </li>
                <li>
                  <a href={whatsappLink()} target="_blank" rel="noreferrer" className="group hover:text-fg">
                    <RollText>{`WhatsApp ${WHATSAPP}`}</RollText>
                  </a>
                </li>
                <li className="text-muted">
                  4th Block, Koramangala
                  <br />
                  Bengaluru 560034
                </li>
              </ul>
            </div>
            <form onSubmit={subscribe} className="sm:col-span-2 lg:col-span-1">
              <p className="label mb-5">The placement report</p>
              <p className="max-w-sm text-[15px] text-fg/70">Every offer, every CTC, audited. One email a quarter, no spam.</p>
              <div className="group mt-6 flex items-center border-b border-fg/30 pb-3 transition-colors focus-within:border-mint">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@domain.com"
                  aria-label="Email address"
                  className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-fg/30"
                />
                <button type="submit" aria-label="Subscribe" className="flex size-10 items-center justify-center rounded-full bg-fg text-bg transition-transform duration-500 ease-expo hover:rotate-45 hover:bg-mint hover:text-ink">
                  <ArrowUpRight className="size-5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-24 select-none overflow-hidden px-2 sm:mt-32" data-cursor="hide">
          <ProximityText text="WissensTecknik" className="block w-full text-center text-[16.8vw] leading-[0.8] tracking-[-0.05em] text-fg" radius={360} min={{ wght: 340, wdth: 75 }} max={{ wght: 800, wdth: 100 }} />
        </div>

        <div className="container-x flex flex-col gap-4 border-t border-line py-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} WissensTecknik Careers · All data illustrative</p>
          <p className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-mint" />
              <span className="relative size-2 rounded-full bg-mint" />
            </span>
            Bengaluru · <Clock /> IST
          </p>
          <button
            onClick={() => {
              const l = getLenis()
              if (l) l.scrollTo(0, { duration: 2.2 })
              else window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="group flex items-center gap-2 hover:text-fg">
            <RollText>Back to top</RollText>
            <ArrowUp className="size-3.5 transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  )
}
