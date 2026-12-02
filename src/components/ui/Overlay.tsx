import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useEscape, useLockBodyScroll } from '@/lib/hooks'
import { ease, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

function useFocusTrap(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const t = window.setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>('[data-autofocus], button, [href], input, textarea, select')
      el?.focus()
    }, 60)
    return () => {
      window.clearTimeout(t)
      prev?.focus?.()
    }
  }, [open])
  return ref
}

/** Right-hand sheet (bottom sheet on mobile). Used for quiz, submissions, grading, profiles. */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 'max-w-xl',
  theme,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  width?: string
  theme?: 'light' | 'dark'
}) {
  useLockBodyScroll(open)
  useEscape(onClose, open)
  const ref = useFocusTrap(open)
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]" data-theme={theme}>
          <motion.div
            className="absolute inset-0 bg-ink-950/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.6, transition: { duration: 0.3, ease: ease.in } }}
            transition={{ duration: 0.55, ease: ease.out }}
            className={cn('absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-surface text-fg shadow-lift', width)}
          >
            <div className="flex items-start gap-4 border-b border-line px-6 py-5">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold tracking-tight">{title}</h2>
                {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="rounded-full p-2 text-muted transition hover:bg-fg/5 hover:text-fg">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin" data-lenis-prevent>
              {children}
            </div>
            {footer && <div className="border-t border-line px-6 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Centered dialog with a spring scale-in. */
export function Modal({
  open,
  onClose,
  children,
  className,
  label,
  theme,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  label: string
  theme?: 'light' | 'dark'
}) {
  useLockBodyScroll(open)
  useEscape(onClose, open)
  const ref = useFocusTrap(open)
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" data-theme={theme}>
          <motion.div
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.18 } }}
            transition={spring.snappy}
            className={cn('relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface text-fg shadow-lift scrollbar-thin', className)}
            data-lenis-prevent
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
