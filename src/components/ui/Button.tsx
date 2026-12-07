import { forwardRef, type ComponentPropsWithoutRef, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'electric' | 'mint' | 'paper' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const base =
  'group/btn relative isolate inline-flex select-none items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full font-mono font-medium uppercase tracking-[0.14em] transition-[transform,color,border-color,box-shadow] duration-500 ease-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40'

/* [resting classes, fill colour, text colour over the fill]. The text colour has to sit on the
   button itself (hover: / focus-visible:), not group-hover: — a group variant only reaches
   descendants, so the label would keep its resting colour on a fill of that same colour */
const variants: Record<Variant, [string, string, string]> = {
  primary: ['bg-fg text-bg', 'bg-electric', 'hover:text-white focus-visible:text-white'],
  electric: ['bg-electric text-white shadow-[0_12px_40px_-12px_rgb(61_91_255/0.8)]', 'bg-ink', 'hover:text-white focus-visible:text-white'],
  mint: ['bg-mint text-ink', 'bg-ink', 'hover:text-mint focus-visible:text-mint'],
  paper: ['bg-paper text-ink', 'bg-mint', 'hover:text-ink focus-visible:text-ink'],
  outline: ['border border-fg/25 text-fg', 'bg-fg', 'hover:text-bg focus-visible:text-bg'],
  ghost: ['text-fg', 'bg-fg/10', ''],
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-5 text-[11px]',
  md: 'h-12 px-6 text-[12px]',
  lg: 'h-[3.75rem] px-8 text-[12.5px]',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
  iconRight?: ReactNode
  iconLeft?: ReactNode
}

type ButtonProps = CommonProps & ComponentPropsWithoutRef<'button'> & { to?: undefined; href?: undefined }
type LinkProps = CommonProps & { to: string; href?: undefined; onClick?: () => void; state?: unknown; 'aria-label'?: string }
type AnchorProps = CommonProps & ComponentPropsWithoutRef<'a'> & { href: string; to?: undefined }

/** The fill blooms from wherever the pointer enters and retreats to wherever it leaves. */
const track = (e: RPointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--bx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--by', `${e.clientY - r.top}px`)
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps | LinkProps | AnchorProps>(function Button(props, ref) {
  const { variant = 'primary', size = 'md', className, children, iconLeft, iconRight, ...rest } = props
  const [rest_, fill, hoverText] = variants[variant]
  const cls = cn(base, rest_, hoverText, sizes[size], className)
  const inner = (
    <>
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute -z-10 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full transition-transform duration-700 ease-expo group-hover/btn:scale-100 group-focus-visible/btn:scale-100',
          fill,
        )}
        style={{ left: 'var(--bx, 50%)', top: 'var(--by, 50%)' }}
      />
      {iconLeft}
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-expo group-hover/btn:-translate-y-full">{children}</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-expo group-hover/btn:translate-y-0">
          {children}
        </span>
      </span>
      {iconRight && <span className="transition-transform duration-500 ease-expo group-hover/btn:-rotate-45">{iconRight}</span>}
    </>
  )
  const handlers = { onPointerEnter: track, onPointerLeave: track }

  if ('to' in rest && rest.to !== undefined) {
    const { to, onClick, state, ...aria } = rest as LinkProps
    return (
      <Link to={to} onClick={onClick} state={state} className={cls} {...handlers} {...aria}>
        {inner}
      </Link>
    )
  }
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...handlers} {...(rest as ComponentPropsWithoutRef<'a'>)}>
        {inner}
      </a>
    )
  }
  return (
    <button ref={ref} className={cls} {...handlers} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {inner}
    </button>
  )
})
