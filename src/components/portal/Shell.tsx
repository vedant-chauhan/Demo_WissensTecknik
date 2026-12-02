import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Bell,
  BookOpen,
  ChevronsLeft,
  ClipboardCheck,
  CornerDownLeft,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  RadioTower,
  RotateCcw,
  Search,
  Sun,
  Users,
  Globe,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { allLessons, courses, getCourse } from '@/data/courses'
import { enrolments, instructor, liveSessions, notifications, sessionStatus, student } from '@/data/portal'
import { useOnClickOutside } from '@/lib/hooks'
import { ease, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useApp } from '@/store/app-store'
import { useToast } from '@/store/toast'
import { Modal } from '@/components/ui/Overlay'
import { PillTabs } from '@/components/ui/Tabs'
import { Avatar, Kbd, LiveDot, Logo } from '@/components/ui/primitives'

export const studentNav = [
  { to: '/app', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/app/courses', label: 'My courses', short: 'Courses', icon: BookOpen },
  { to: '/app/live', label: 'Live classes', short: 'Live', icon: RadioTower },
  { to: '/app/assignments', label: 'Assignments', short: 'Tasks', icon: ClipboardCheck },
  { to: '/app/achievements', label: 'Achievements', short: 'Awards', icon: Award },
]

export const instructorNav = [
  { to: '/app/instructor', label: 'Cohort overview', short: 'Cohort', icon: Users, end: true },
  { to: '/app/live', label: 'Live classes', short: 'Live', icon: RadioTower },
]

export function useNavItems() {
  const { state } = useApp()
  return state.role === 'instructor' ? instructorNav : studentNav
}

/* ───────── Sidebar (desktop) ───────── */
export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const items = useNavItems()
  const { state } = useApp()
  const live = liveSessions.find((s) => sessionStatus(s) === 'live')
  const isInstructor = state.role === 'instructor'
  const who = isInstructor ? instructor : student

  return (
    <motion.aside
      animate={{ width: collapsed ? 84 : 264 }}
      transition={{ duration: 0.45, ease: ease.out }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface/70 backdrop-blur-xl lg:flex"
    >
      <div className={cn('flex h-[72px] items-center px-5', collapsed && 'justify-center px-0')}>
        <Logo to="/" compact={collapsed} />
      </div>
      <p className={cn('eyebrow px-6 pb-2 pt-4 transition-opacity', collapsed && 'opacity-0')}>{isInstructor ? 'Teach' : 'Learn'}</p>
      <nav aria-label="Portal" className="flex flex-col gap-1 px-3">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            title={collapsed ? it.label : undefined}
            className={({ isActive }) =>
              cn(
                'group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                isActive ? 'text-fg' : 'text-muted hover:bg-fg/[0.04] hover:text-fg',
                collapsed && 'justify-center px-0',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span layoutId="side-active" transition={spring.snappy} className="absolute inset-0 rounded-xl border border-line bg-surface-2">
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-x-[13px] -translate-y-1/2 rounded-full bg-brand" />
                  </motion.span>
                )}
                <it.icon className={cn('relative size-[18px] shrink-0', isActive && 'text-brand')} />
                {!collapsed && <span className="relative truncate">{it.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3 p-3">
        {!collapsed && live && !isInstructor && (
          <Link to="/app/live" className="group relative overflow-hidden rounded-2xl bg-ink-900 p-4 text-white" data-theme="dark">
            <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-brand/40 blur-2xl transition-transform duration-700 group-hover:scale-125" />
            <p className="relative flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              <LiveDot /> Live now
            </p>
            <p className="relative mt-2 text-sm font-semibold leading-snug">{live.title}</p>
            <p className="relative mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent">Join the room →</p>
          </Link>
        )}
        <button
          onClick={onToggle}
          className={cn('flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted transition hover:bg-fg/[0.04] hover:text-fg', collapsed && 'justify-center px-0')}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronsLeft className={cn('size-[18px] transition-transform duration-500', collapsed && 'rotate-180')} />
          {!collapsed && 'Collapse'}
        </button>
        <div className={cn('flex items-center gap-3 rounded-2xl border border-line p-2.5', collapsed && 'justify-center border-transparent p-0')}>
          <Avatar name={who.name} hue={who.hue} size={36} />
          {!collapsed && (
            <div className="min-w-0 text-sm leading-tight">
              <p className="truncate font-semibold">{who.name}</p>
              <p className="truncate text-xs text-muted">{isInstructor ? instructor.role : student.cohort}</p>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  )
}

/* ───────── Bottom nav (mobile) ───────── */
export function BottomNav() {
  const items = useNavItems()
  return (
    <nav aria-label="Portal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => cn('relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium', isActive ? 'text-brand' : 'text-muted')}>
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="bottom-active" transition={spring.snappy} className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" />}
                <it.icon className="size-5" />
                <span className="truncate">{it.short}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

/* ───────── Topbar ───────── */
const titles: [RegExp, string][] = [
  [/^\/app\/?$/, 'Dashboard'],
  [/^\/app\/courses/, 'My courses'],
  [/^\/app\/learn/, 'Classroom'],
  [/^\/app\/live/, 'Live classes'],
  [/^\/app\/assignments/, 'Assignments'],
  [/^\/app\/achievements/, 'Achievements'],
  [/^\/app\/instructor/, 'Cohort overview'],
]

export function Topbar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { state, dispatch } = useApp()
  const toast = useToast()
  const title = titles.find(([re]) => re.test(pathname))?.[1] ?? 'Portal'
  const [panel, setPanel] = useState<'notif' | 'menu' | null>(null)
  const [unread, setUnread] = useState(true)
  const notifRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useOnClickOutside(notifRef, () => panel === 'notif' && setPanel(null), panel === 'notif')
  useOnClickOutside(menuRef, () => panel === 'menu' && setPanel(null), panel === 'menu')
  const isInstructor = state.role === 'instructor'
  const who = isInstructor ? instructor : student

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <div className="lg:hidden">
          <Logo compact to="/" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: ease.out }}
            className="font-display text-lg font-bold tracking-tight lg:text-xl"
          >
            {title}
          </motion.h1>
        </AnimatePresence>

        <button
          onClick={onOpenSearch}
          className="ml-auto hidden h-10 w-64 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-muted transition hover:border-fg/20 md:flex xl:w-80"
        >
          <Search className="size-4" />
          Search lessons, pages…
          <span className="ml-auto flex gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>
        <button onClick={onOpenSearch} aria-label="Search" className="ml-auto flex size-10 items-center justify-center rounded-full text-muted hover:bg-fg/5 md:hidden">
          <Search className="size-[18px]" />
        </button>

        <PillTabs
          className="hidden sm:inline-flex"
          size="sm"
          ariaLabel="Switch view"
          value={state.role ?? 'student'}
          onChange={(r) => {
            dispatch({ type: 'login', role: r })
            navigate(r === 'instructor' ? '/app/instructor' : '/app')
            toast({ title: r === 'instructor' ? 'Instructor view' : 'Student view', body: r === 'instructor' ? 'Previewing as Arjun Malhotra, Lead Mentor.' : 'Back to Aarav’s learning journey.', tone: 'info' })
          }}
          items={[
            { value: 'student', label: 'Student', icon: <GraduationCap className="size-3.5" /> },
            { value: 'instructor', label: 'Instructor', icon: <Users className="size-3.5" /> },
          ]}
        />

        <button
          onClick={() => dispatch({ type: 'theme', theme: state.theme === 'dark' ? 'light' : 'dark' })}
          aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="relative flex size-10 items-center justify-center overflow-hidden rounded-full text-muted transition hover:bg-fg/5 hover:text-fg"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={state.theme} initial={{ y: 18, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -18, rotate: 90, opacity: 0 }} transition={{ duration: 0.3, ease: ease.out }}>
              {state.theme === 'dark' ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
            </motion.span>
          </AnimatePresence>
        </button>

        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setPanel(panel === 'notif' ? null : 'notif')
              setUnread(false)
            }}
            aria-label="Notifications"
            aria-expanded={panel === 'notif'}
            className="relative flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-fg/5 hover:text-fg"
          >
            <Bell className="size-[18px]" />
            {unread && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-danger ring-2 ring-bg" />}
          </button>
          <Popover open={panel === 'notif'} className="w-[340px]">
            <div className="flex items-center justify-between px-4 pb-2 pt-3">
              <p className="text-sm font-semibold">Notifications</p>
              <span className="text-xs text-muted">{notifications.length} new</span>
            </div>
            <ul className="max-h-80 overflow-y-auto px-2 pb-2">
              {notifications.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    to={n.kind === 'live' ? '/app/live' : n.kind === 'badge' ? '/app/achievements' : '/app/assignments'}
                    onClick={() => setPanel(null)}
                    className="flex gap-3 rounded-xl p-2.5 transition hover:bg-fg/[0.04]"
                  >
                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', { review: 'bg-accent', live: 'bg-danger', due: 'bg-warn', badge: 'bg-violet' }[n.kind])} />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium leading-snug">{n.title}</span>
                      <span className="mt-0.5 block text-xs text-muted">{n.body}</span>
                      <span className="mt-1 block text-[11px] text-muted/80">{n.time}</span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </Popover>
        </div>

        <div ref={menuRef} className="relative">
          <button onClick={() => setPanel(panel === 'menu' ? null : 'menu')} aria-label="Account menu" aria-expanded={panel === 'menu'} className="rounded-full transition hover:opacity-90">
            <Avatar name={who.name} hue={who.hue} size={36} />
          </button>
          <Popover open={panel === 'menu'} className="w-64">
            <div className="border-b border-line px-4 py-3">
              <p className="text-sm font-semibold">{who.name}</p>
              <p className="text-xs text-muted">{isInstructor ? instructor.role : student.email}</p>
            </div>
            <div className="p-1.5">
              <div className="p-1.5 sm:hidden">
                <PillTabs
                  fullWidth
                  size="sm"
                  value={state.role ?? 'student'}
                  onChange={(r) => {
                    dispatch({ type: 'login', role: r })
                    setPanel(null)
                    navigate(r === 'instructor' ? '/app/instructor' : '/app')
                  }}
                  items={[
                    { value: 'student', label: 'Student' },
                    { value: 'instructor', label: 'Instructor' },
                  ]}
                />
              </div>
              {!isInstructor && <MenuItem icon={Award} label="Profile & achievements" onClick={() => { setPanel(null); navigate('/app/achievements') }} />}
              <MenuItem icon={Globe} label="Back to website" onClick={() => navigate('/')} />
              <MenuItem
                icon={RotateCcw}
                label="Reset demo data"
                onClick={() => {
                  dispatch({ type: 'reset' })
                  setPanel(null)
                  toast({ title: 'Demo reset', body: 'Progress, quiz and certificate are back to the starting state.', tone: 'info' })
                }}
              />
              <MenuItem
                icon={LogOut}
                label="Log out"
                onClick={() => {
                  dispatch({ type: 'logout' })
                  navigate('/auth')
                }}
              />
            </div>
          </Popover>
        </div>
      </div>
    </header>
  )
}

function MenuItem({ icon: Icon, label, onClick }: { icon: typeof Award; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm text-fg/85 transition hover:bg-fg/[0.05] hover:text-fg">
      <Icon className="size-4 text-muted" />
      {label}
    </button>
  )
}

function Popover({ open, className, children }: { open: boolean; className?: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12 } }}
          transition={spring.snappy}
          style={{ transformOrigin: 'top right' }}
          className={cn('absolute right-0 top-12 z-50 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-surface shadow-lift', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ───────── Command palette ───────── */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const items = useNavItems()

  const results = useMemo(() => {
    const pages = items.map((i) => ({ group: 'Pages', label: i.label, to: i.to, icon: i.icon }))
    const lessons = enrolments.flatMap((e) => {
      const c = getCourse(e.slug)!
      return allLessons(c).map((l) => ({ group: `Lessons · ${c.short}`, label: l.title, to: `/app/learn/${c.slug}/${l.id}`, icon: BookOpen }))
    })
    const catalog = courses.map((c) => ({ group: 'Catalogue', label: c.title, to: `/courses/${c.slug}`, icon: GraduationCap }))
    const all = [...pages, ...lessons, ...catalog]
    const term = q.trim().toLowerCase()
    return (term ? all.filter((r) => r.label.toLowerCase().includes(term)) : [...pages, ...lessons.slice(12, 16)]).slice(0, 9)
  }, [q, items])

  useEffect(() => {
    setIdx(0)
  }, [q])
  useEffect(() => {
    if (!open) setQ('')
  }, [open])

  const go = useCallback(
    (to: string) => {
      onClose()
      navigate(to)
    },
    [navigate, onClose],
  )

  return (
    <Modal open={open} onClose={onClose} label="Search" className="max-w-xl self-start sm:mt-[12vh]">
      <div className="flex items-center gap-3 border-b border-line px-5">
        <Search className="size-5 text-muted" />
        <input
          data-autofocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setIdx((i) => Math.min(results.length - 1, i + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setIdx((i) => Math.max(0, i - 1))
            } else if (e.key === 'Enter' && results[idx]) go(results[idx].to)
          }}
          placeholder="Jump to a lesson, page or program…"
          className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
          aria-label="Search"
        />
        <Kbd>esc</Kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
        {results.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">No matches for “{q}”.</li>}
        {results.map((r, i) => (
          <li key={r.to + r.label} role="option" aria-selected={i === idx}>
            {(i === 0 || results[i - 1].group !== r.group) && <p className="eyebrow px-3 pb-1 pt-3">{r.group}</p>}
            <button
              onMouseEnter={() => setIdx(i)}
              onClick={() => go(r.to)}
              className={cn('relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm', i === idx ? 'text-fg' : 'text-fg/80')}
            >
              {i === idx && <motion.span layoutId="cmdk-active" transition={spring.snappy} className="absolute inset-0 rounded-xl bg-brand/[0.08]" />}
              <r.icon className={cn('relative size-4', i === idx ? 'text-brand' : 'text-muted')} />
              <span className="relative truncate">{r.label}</span>
              {i === idx && <CornerDownLeft className="relative ml-auto size-3.5 text-muted" />}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
