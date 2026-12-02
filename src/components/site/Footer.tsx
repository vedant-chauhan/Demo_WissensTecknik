import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { featuredCourses } from '@/data/courses'
import { Logo } from '@/components/ui/primitives'

const cols = [
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About us' },
      { to: '/about#mentors', label: 'Mentors' },
      { to: '/stories', label: 'Success stories' },
      { to: '/contact', label: 'Book a demo' },
    ],
  },
  {
    title: 'Portal',
    links: [
      { to: '/auth', label: 'Log in' },
      { to: '/auth?mode=signup', label: 'Create account' },
      { to: '/auth?demo=student', label: 'Student demo' },
      { to: '/auth?demo=instructor', label: 'Instructor demo' },
    ],
  },
]

export function Footer() {
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-ink-950 text-fg">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,transparent)]" />
      <div className="container-x relative pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-muted">Skills that move careers forward. Live, mentor-led programs in software, data and design.</p>
            <ul className="mt-6 space-y-2.5 text-sm text-muted">
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-brand" /> +91 80 4718 2200
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-brand" /> hello@wissenstecknik.in
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 text-brand" /> Koramangala, Bengaluru
              </li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4">Programs</p>
            <ul className="space-y-2.5">
              {featuredCourses.map((c) => (
                <li key={c.slug}>
                  <Link to={`/courses/${c.slug}`} className="text-sm text-fg/75 transition-colors hover:text-fg">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <p className="eyebrow mb-4">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="group inline-flex items-center gap-1 text-sm text-fg/75 transition-colors hover:text-fg">
                      {l.label}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} WissensTecknik Careers. Interactive prototype — all data is illustrative.</p>
          <p className="font-mono uppercase tracking-[0.14em]">Learn · Build · Get hired</p>
        </div>
      </div>
      <div aria-hidden className="relative mt-6 select-none overflow-hidden">
        <p className="whitespace-nowrap text-center font-display text-[17vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(var(--line))] [background:linear-gradient(to_bottom,rgb(var(--fg)/0.08),transparent_80%)] [background-clip:text] [-webkit-background-clip:text]">
          WissensTecknik
        </p>
      </div>
    </footer>
  )
}
