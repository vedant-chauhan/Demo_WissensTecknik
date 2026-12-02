import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cohortDates, emi, type Course } from '@/data/courses'
import { getMentor, type Mentor, type Story } from '@/data/people'
import { fmtDate } from '@/lib/dates'
import { cn, formatINR, formatNumber } from '@/lib/utils'
import { CourseCover } from '@/components/ui/CourseCover'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { Avatar, Badge } from '@/components/ui/primitives'

export function CourseCard({ course, className }: { course: Course; className?: string }) {
  const mentor = getMentor(course.mentorId)
  const start = cohortDates(course)[0]
  return (
    <SpotlightCard as="article" className={cn('h-full', className)}>
      <Link
        to={`/courses/${course.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-lift"
      >
        <div className="relative aspect-[16/9] overflow-hidden">
          <CourseCover course={course} className="absolute inset-0 transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {course.bestseller && <Badge className="bg-white/90 text-ink-950 backdrop-blur">Bestseller</Badge>}
            <Badge className="bg-ink-950/50 text-white backdrop-blur">{course.level}</Badge>
          </div>
          {course.seatsLeft <= 12 && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink-950/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-warn" />
              {course.seatsLeft} seats left
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="eyebrow">{course.category}</p>
          <h3 className="mt-2 font-display text-[19px] font-bold leading-snug tracking-tight">{course.title}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> {course.months} months
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" /> Starts {fmtDate(start)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-3.5 fill-warn text-warn" /> <span className="font-medium text-fg">{course.rating}</span> ({formatNumber(course.reviews)})
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
            <Avatar name={mentor.name} hue={mentor.hue} size={34} />
            <div className="min-w-0 text-[13px] leading-tight">
              <p className="truncate font-medium">{mentor.name}</p>
              <p className="truncate text-muted">
                {mentor.role}, {mentor.company}
              </p>
            </div>
          </div>
          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <div>
              <p className="font-display text-xl font-bold tracking-tight">{formatINR(course.price)}</p>
              <p className="mt-0.5 inline-flex items-center rounded-md bg-accent/12 px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
                No-cost EMI {formatINR(emi(course))}/mo
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-full border border-line text-fg transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
              <ArrowUpRight className="size-[18px] transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  )
}

export function StoryCard({ story, onOpen, className }: { story: Story; onOpen?: () => void; className?: string }) {
  const hike = story.before.ctc > 0 ? Math.round(((story.after.ctc - story.before.ctc) / story.before.ctc) * 100) : null
  return (
    <SpotlightCard as="article" className={cn('h-full', className)} glow="var(--violet)">
      <div className="relative flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-card">
        <div className="flex items-center gap-3">
          <Avatar name={story.name} hue={story.hue} size={44} />
          <div className="min-w-0">
            <p className="font-display font-semibold tracking-tight">{story.name}</p>
            <p className="truncate text-[13px] text-muted">{story.program}</p>
          </div>
          <Badge tone="outline" className="ml-auto shrink-0">{story.track}</Badge>
        </div>
        <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-fg/85">“{story.quote}”</blockquote>
        <div className="mt-6 rounded-xl bg-surface-2/70 p-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="min-w-0">
              <p className="eyebrow !text-[10px]">Before</p>
              <p className="mt-1 truncate text-[13px] font-medium text-muted">{story.before.role}</p>
            </div>
            <motion.span
              initial={{ x: -6, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex size-7 items-center justify-center rounded-full bg-brand text-white"
            >
              <ArrowRight className="size-3.5" />
            </motion.span>
            <div className="min-w-0">
              <p className="eyebrow !text-[10px]">After</p>
              <p className="mt-1 truncate text-[13px] font-semibold">{story.after.role}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[13px]">
            <span className="text-muted">
              at <span className="font-medium text-fg">{story.after.org}</span> · {story.months} mo
            </span>
            <span className="font-semibold text-accent-ink">{hike !== null ? `+${hike}% CTC` : `${story.after.ctc} LPA`}</span>
          </div>
        </div>
        {onOpen && (
          <button onClick={onOpen} className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-brand hover:underline">
            View career timeline <ArrowRight className="size-3.5" />
          </button>
        )}
      </div>
    </SpotlightCard>
  )
}

export function MentorCard({ mentor, onOpen }: { mentor: Mentor; onOpen: () => void }) {
  return (
    <SpotlightCard as="article" className="h-full">
      <button
        onClick={onOpen}
        className="group flex h-full w-full flex-col rounded-2xl border border-line bg-surface p-5 text-left shadow-card transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-lift"
      >
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar name={mentor.name} hue={mentor.hue} size={60} />
            <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-surface bg-[#0A66C2] text-[10px] font-bold text-white">in</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[17px] font-bold tracking-tight">{mentor.name}</p>
            <p className="text-[13px] text-muted">
              {mentor.role} · <span className="font-medium text-fg">{mentor.company}</span>
            </p>
            <p className="mt-1 text-xs text-muted">{mentor.years} yrs experience</p>
          </div>
        </div>
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted">{mentor.bio}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {mentor.expertise.map((e) => (
            <span key={e} className="rounded-full border border-line px-2.5 py-1 text-xs text-fg/80">
              {e}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-4 border-t border-line pt-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-warn text-warn" />
            <span className="font-semibold text-fg">{mentor.rating}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" /> {formatNumber(mentor.learners)} learners
          </span>
          <span className="ml-auto inline-flex items-center gap-1 font-medium text-brand opacity-0 transition-opacity group-hover:opacity-100">
            Profile <ArrowRight className="size-3.5" />
          </span>
        </div>
      </button>
    </SpotlightCard>
  )
}
