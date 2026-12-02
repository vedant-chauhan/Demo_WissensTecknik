import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'inverse' | 'accent' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const base =
  'group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,background-color,color,box-shadow,border-color] duration-200 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

const variants: Record<Variant, string> = {
  primary:
    'bg-brand text-white shadow-[0_1px_0_0_rgb(255_255_255/0.25)_inset,0_8px_24px_-8px_rgb(var(--brand)/0.7)] hover:bg-brand/90 hover:shadow-[0_1px_0_0_rgb(255_255_255/0.25)_inset,0_12px_32px_-8px_rgb(var(--brand)/0.8)]',
  secondary: 'bg-surface-2 text-fg hover:bg-line/70',
  ghost: 'text-fg hover:bg-fg/5',
  outline: 'border border-line bg-surface/60 text-fg backdrop-blur hover:border-fg/25 hover:bg-surface',
  inverse: 'bg-fg text-bg hover:bg-fg/90',
  accent: 'bg-accent text-ink-950 hover:bg-accent/90 shadow-[0_8px_24px_-8px_rgb(var(--accent)/0.7)]',
  danger: 'bg-danger/10 text-danger hover:bg-danger/15',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-13 px-7 text-base h-[3.25rem]',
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

export const Button = forwardRef<HTMLButtonElement, ButtonProps | LinkProps | AnchorProps>(function Button(props, ref) {
  const { variant = 'primary', size = 'md', className, children, iconLeft, iconRight, ...rest } = props
  const cls = cn(base, variants[variant], sizes[size], className)
  const inner = (
    <>
      {iconLeft}
      <span className="relative">{children}</span>
      {iconRight && <span className="transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5">{iconRight}</span>}
    </>
  )

  if ('to' in rest && rest.to !== undefined) {
    const { to, onClick, state, ...aria } = rest as LinkProps
    return (
      <Link to={to} onClick={onClick} state={state} className={cls} {...aria}>
        {inner}
      </Link>
    )
  }
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as ComponentPropsWithoutRef<'a'>)}>
        {inner}
      </a>
    )
  }
  return (
    <button ref={ref} className={cls} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {inner}
    </button>
  )
})

export function IconButton({
  label,
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<'button'> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg active:scale-95',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
