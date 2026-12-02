import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { allLessons, getCourse } from '@/data/courses'
import { assignmentsSeed, badgesSeed, enrolments, type AssignmentStatus } from '@/data/portal'

export type Role = 'student' | 'instructor'
export type Theme = 'light' | 'dark'

export interface Note {
  id: string
  lessonId: string
  time: number
  text: string
  created: number
}

interface State {
  role: Role | null
  theme: Theme
  completed: string[]
  notes: Note[]
  assignments: Record<string, { status: AssignmentStatus; score?: number; file?: string }>
  badges: string[]
  certificateClaimed: boolean
  quizBest: number | null
  bookings: { course: string; date: string; slot: string; name: string }[]
  graded: string[]
}

type Action =
  | { type: 'login'; role: Role }
  | { type: 'logout' }
  | { type: 'theme'; theme: Theme }
  | { type: 'complete'; lessonId: string }
  | { type: 'completeMany'; lessonIds: string[] }
  | { type: 'addNote'; note: Note }
  | { type: 'deleteNote'; id: string }
  | { type: 'assignment'; id: string; status: AssignmentStatus; score?: number; file?: string }
  | { type: 'unlockBadge'; id: string }
  | { type: 'claimCertificate' }
  | { type: 'quizScore'; score: number }
  | { type: 'booking'; booking: State['bookings'][number] }
  | { type: 'grade'; id: string }
  | { type: 'reset' }

const STORAGE_KEY = 'wt-demo-state-v1'

function seedState(): State {
  const completed = enrolments.flatMap((e) => {
    const c = getCourse(e.slug)
    return c ? allLessons(c).slice(0, e.seedCompleted).map((l) => l.id) : []
  })
  return {
    role: null,
    theme: 'light',
    completed,
    notes: [
      { id: 'n-seed-1', lessonId: 'full-stack-web-development-m3-l2', time: 96, text: 'Props flow in, state lives inside. Snapshot per render!', created: Date.now() - 3600_000 },
      { id: 'n-seed-2', lessonId: 'full-stack-web-development-m3-l2', time: 312, text: 'Use updater fn c => c + 1 when updating twice in one handler.', created: Date.now() - 1800_000 },
    ],
    assignments: Object.fromEntries(assignmentsSeed.map((a) => [a.id, { status: a.status, score: a.score }])),
    badges: badgesSeed.filter((b) => b.earned).map((b) => b.id),
    certificateClaimed: false,
    quizBest: null,
    bookings: [],
    graded: [],
  }
}

function load(): State {
  const seed = seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    return { ...seed, ...JSON.parse(raw) }
  } catch {
    return seed
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'login':
      return { ...state, role: action.role }
    case 'logout':
      return { ...state, role: null }
    case 'theme':
      return { ...state, theme: action.theme }
    case 'complete':
      return state.completed.includes(action.lessonId) ? state : { ...state, completed: [...state.completed, action.lessonId] }
    case 'completeMany':
      return { ...state, completed: Array.from(new Set([...state.completed, ...action.lessonIds])) }
    case 'addNote':
      return { ...state, notes: [...state.notes, action.note] }
    case 'deleteNote':
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) }
    case 'assignment':
      return { ...state, assignments: { ...state.assignments, [action.id]: { status: action.status, score: action.score, file: action.file } } }
    case 'unlockBadge':
      return state.badges.includes(action.id) ? state : { ...state, badges: [...state.badges, action.id] }
    case 'claimCertificate':
      return { ...state, certificateClaimed: true, badges: state.badges.includes('certified') ? state.badges : [...state.badges, 'certified'] }
    case 'quizScore':
      return { ...state, quizBest: Math.max(state.quizBest ?? 0, action.score) }
    case 'booking':
      return { ...state, bookings: [...state.bookings, action.booking] }
    case 'grade':
      return { ...state, graded: [...state.graded, action.id] }
    case 'reset':
      return { ...seedState(), role: state.role, theme: state.theme }
    default:
      return state
  }
}

interface Ctx {
  state: State
  dispatch: React.Dispatch<Action>
  courseProgress: (slug: string) => { done: number; total: number; pct: number }
  isComplete: (lessonId: string) => boolean
}

const AppContext = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable (private mode) — state still works in memory */
    }
  }, [state])

  const completedSet = useMemo(() => new Set(state.completed), [state.completed])

  const courseProgress = useCallback(
    (slug: string) => {
      const c = getCourse(slug)
      if (!c) return { done: 0, total: 0, pct: 0 }
      const lessons = allLessons(c)
      const done = lessons.filter((l) => completedSet.has(l.id)).length
      return { done, total: lessons.length, pct: Math.round((done / lessons.length) * 100) }
    },
    [completedSet],
  )

  const isComplete = useCallback((id: string) => completedSet.has(id), [completedSet])

  const value = useMemo(() => ({ state, dispatch, courseProgress, isComplete }), [state, courseProgress, isComplete])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
