import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { whatsappLink } from '@/data/contact'
import { useScrollLocked } from '@/lib/hooks'
import { useLead } from '@/store/lead'

/**
 * Phones only: WhatsApp and a callback stay one thumb away once the visitor has scrolled past
 * the first screen. It steps aside for the footer (which has its own call to action), for any
 * open overlay, and on the contact page, where the form is the page.
 */
export function MobileCta() {
  const { pathname } = useLocation()
  const lead = useLead()
  const locked = useScrollLocked()
  const [past, setPast] = useState(false)
  const [atFooter, setAtFooter] = useState(false)

  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      setPast(window.scrollY > window.innerHeight * 0.6)
      const foot = document.querySelector('footer')
      setAtFooter(!!foot && foot.getBoundingClientRect().top < window.innerHeight - 40)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  const show = past && !atFooter && !locked && !pathname.startsWith('/contact')

  // toasts lift above the bar while it's up
  useEffect(() => {
    const root = document.documentElement
    root.toggleAttribute('data-cta-bar', show)
    return () => root.removeAttribute('data-cta-bar')
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          data-theme="ink"
          className="fixed inset-x-0 bottom-0 z-[70] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          initial={{ y: '130%' }}
          animate={{ y: 0 }}
          exit={{ y: '130%' }}
          transition={{ type: 'spring', stiffness: 380, damping: 38 }}
        >
          <div className="mx-auto flex max-w-md gap-2 rounded-full border border-white/10 bg-ink/90 p-1.5 shadow-lift backdrop-blur-xl">
            <a
              href={whatsappLink('Hi WissensTecknik, I’d like to know more about your programs.')}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-mint font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink active:scale-[0.97]"
            >
              <MessageCircle className="size-4" /> WhatsApp
            </a>
            <button
              onClick={() => lead({ intent: 'callback' })}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-paper font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink active:scale-[0.97]"
            >
              <Phone className="size-4" /> Free callback
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
