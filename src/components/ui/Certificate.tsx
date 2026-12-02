import { cn } from '@/lib/utils'
import { LogoMark } from './primitives'

/** Course-completion certificate artwork (pure HTML/SVG, prints cleanly). */
export function Certificate({
  name,
  course,
  date,
  mentor,
  id,
  locked,
  className,
}: {
  name: string
  course: string
  date: string
  mentor: string
  id: string
  locked?: boolean
  className?: string
}) {
  return (
    <div
      style={{ containerType: 'inline-size' }}
      className={cn('relative aspect-[1.414/1] w-full overflow-hidden rounded-2xl bg-[#FBFAF6] text-[#0A0E1F] shadow-lift ring-1 ring-black/5', className)}
    >
      {/* guilloche-style border */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1414 1000" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="cert-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2F5BFF" />
            <stop offset="1" stopColor="#7C5CFF" />
          </linearGradient>
        </defs>
        <rect x="28" y="28" width="1358" height="944" rx="18" fill="none" stroke="url(#cert-g)" strokeWidth="3" />
        <rect x="44" y="44" width="1326" height="912" rx="12" fill="none" stroke="#0A0E1F" strokeOpacity="0.08" strokeWidth="1.5" />
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx="1414" cy="0" r={180 + i * 26} fill="none" stroke="url(#cert-g)" strokeOpacity={0.08} />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <circle key={`b${i}`} cx="0" cy="1000" r={120 + i * 26} fill="none" stroke="#2EE6A6" strokeOpacity={0.12} />
        ))}
      </svg>
      <div className="relative flex h-full flex-col px-[7%] py-[6.5%]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[1.2cqw]">
            <LogoMark className="size-[clamp(18px,3.2cqw,34px)]" />
            <span className="font-display text-[clamp(9px,1.7cqw,18px)] font-bold tracking-tight">
              Wissens<span className="text-[#2F5BFF]">Tecknik</span>
            </span>
          </div>
          <span className="font-mono text-[clamp(6px,1cqw,11px)] uppercase tracking-[0.2em] text-black/45">ID {id}</span>
        </div>
        <div className="mt-[5%]">
          <p className="font-mono text-[clamp(6px,1.1cqw,12px)] uppercase tracking-[0.28em] text-[#2F5BFF]">Certificate of completion</p>
          <p className="mt-[2%] text-[clamp(7px,1.3cqw,14px)] text-black/55">This certifies that</p>
          <p className={cn('mt-[1%] font-display text-[clamp(16px,4.6cqw,50px)] font-extrabold leading-none tracking-tight', locked && 'blur-[6px]')}>{name}</p>
          <p className="mt-[2.5%] max-w-[80%] text-[clamp(7px,1.3cqw,14px)] leading-relaxed text-black/60">
            has successfully completed all modules, labs and the reviewed capstone project of
          </p>
          <p className="mt-[1%] font-display text-[clamp(10px,2.4cqw,26px)] font-bold tracking-tight">{course}</p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-[clamp(9px,1.8cqw,20px)] italic text-black/80" style={{ fontFamily: 'cursive' }}>
              {mentor}
            </p>
            <div className="mt-1 h-px w-[clamp(60px,16cqw,180px)] bg-black/25" />
            <p className="mt-1 text-[clamp(6px,1cqw,11px)] text-black/50">Lead Mentor</p>
          </div>
          <div className="relative flex size-[clamp(40px,11cqw,120px)] items-center justify-center rounded-full bg-[conic-gradient(from_0deg,#2F5BFF,#7C5CFF,#2EE6A6,#2F5BFF)] p-[3px]">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#FBFAF6] text-center">
              <span className="font-display text-[clamp(8px,1.8cqw,20px)] font-extrabold leading-none">A+</span>
              <span className="mt-0.5 font-mono text-[clamp(4px,0.75cqw,8px)] uppercase tracking-widest text-black/50">Verified</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[clamp(8px,1.4cqw,15px)] font-semibold">{date}</p>
            <div className="ml-auto mt-1 h-px w-[clamp(60px,14cqw,160px)] bg-black/25" />
            <p className="mt-1 text-[clamp(6px,1cqw,11px)] text-black/50">Date of issue</p>
          </div>
        </div>
      </div>
    </div>
  )
}
