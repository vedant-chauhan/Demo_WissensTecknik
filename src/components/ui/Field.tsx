import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FieldProps extends ComponentPropsWithoutRef<'input'> {
  label: string
  error?: string
  valid?: boolean
  icon?: ReactNode
  hint?: string
}

/** Text field with live validation feedback: a check slides in when valid, the error animates below. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, valid, icon, hint, className, ...rest }, ref) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg/90">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">{icon}</span>}
        <input
          ref={ref}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(
            'h-12 w-full rounded-xl border bg-surface px-4 text-[15px] text-fg outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70',
            icon && 'pl-10',
            error ? 'border-danger/60 focus:shadow-[0_0_0_4px_rgb(var(--danger)/0.12)]' : 'border-line focus:border-brand focus:shadow-[0_0_0_4px_rgb(var(--brand)/0.12)]',
          )}
          {...rest}
        />
        <AnimatePresence>
          {valid && !error && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-accent/15 text-accent-ink"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-err`}
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            className="mt-1.5 text-[13px] text-danger"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <p className="mt-1.5 text-[13px] text-muted">{hint}</p>
        ) : null}
      </AnimatePresence>
    </div>
  )
})

export function TextArea({ label, className, ...rest }: ComponentPropsWithoutRef<'textarea'> & { label: string }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg/90">
        {label}
      </label>
      <textarea
        id={id}
        className="min-h-[110px] w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-fg outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-brand focus:shadow-[0_0_0_4px_rgb(var(--brand)/0.12)]"
        {...rest}
      />
    </div>
  )
}

export function Select({
  label,
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<'select'> & { label?: string }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg/90">
          {label}
        </label>
      )}
      <select
        id={id}
        className="h-10 w-full cursor-pointer appearance-none rounded-full border border-line bg-surface bg-[length:16px] bg-[right_12px_center] bg-no-repeat pl-4 pr-9 text-sm text-fg outline-none transition focus:border-brand"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238E97B3' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...rest}
      >
        {children}
      </select>
    </div>
  )
}
