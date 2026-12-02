import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function AccordionItem({
  open,
  onToggle,
  header,
  children,
  className,
  headerClassName,
  icon,
}: {
  open: boolean
  onToggle: () => void
  header: ReactNode
  children: ReactNode
  className?: string
  headerClassName?: string
  icon?: ReactNode
}) {
  const id = useId()
  return (
    <div className={cn('overflow-hidden', className)}>
      <button
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={cn('flex w-full items-center gap-4 text-left', headerClassName)}
      >
        <div className="min-w-0 flex-1">{header}</div>
        {icon ?? (
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-300',
              open ? 'rotate-45 border-brand bg-brand text-white' : 'text-muted',
            )}
          >
            <Plus className="size-4" />
          </span>
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { height: { duration: 0.45, ease: ease.out }, opacity: { duration: 0.3, delay: 0.08 } } }}
            exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.32, ease: ease.inOut }, opacity: { duration: 0.15 } } }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
