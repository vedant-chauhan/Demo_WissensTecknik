import { AnimatePresence, motion } from 'framer-motion'
import { cloneElement, useEffect, useState, type ReactElement } from 'react'
import { Navigate, useLocation, useOutlet } from 'react-router-dom'
import { BottomNav, CommandPalette, Sidebar, Topbar } from '@/components/portal/Shell'
import { ease } from '@/lib/motion'
import { useApp } from '@/store/app-store'

/** Group nested lesson URLs under one key so the classroom persists while lessons change. */
const viewKey = (p: string) => (p.startsWith('/app/learn') ? '/app/learn' : p)

export function PortalLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const { state } = useApp()
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch] = useState(false)

  // Apply the portal theme to the whole document so portals/drawers inherit it.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = state.theme
    return () => {
      delete root.dataset.theme
    }
  }, [state.theme])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (!state.role) {
    return <Navigate to={`/auth?next=${encodeURIComponent(location.pathname)}`} replace />
  }

  const key = viewKey(location.pathname)

  return (
    <motion.div
      className="flex min-h-screen bg-bg text-fg"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={() => setSearch(true)} />
        <AnimatePresence mode="wait">
          <motion.main
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: ease.out } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.18, ease: ease.in } }}
            className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8"
          >
            {outlet && cloneElement(outlet as ReactElement, { key })}
          </motion.main>
        </AnimatePresence>
      </div>
      <BottomNav />
      <CommandPalette open={search} onClose={() => setSearch(false)} />
    </motion.div>
  )
}
