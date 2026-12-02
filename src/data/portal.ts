import { at, addDays } from '@/lib/dates'
import { seeded } from '@/lib/utils'

export const student = {
  name: 'Aarav Kapoor',
  firstName: 'Aarav',
  email: 'aarav.kapoor@example.com',
  cohort: 'Full Stack · Cohort 14',
  hue: ['#2F5BFF', '#2EE6A6'] as [string, string],
  level: 7,
  xp: 2340,
  xpNext: 3000,
  rank: 4,
  cohortSize: 48,
  streak: 12,
  longestStreak: 21,
  city: 'Pune',
  goal: 'Frontend Developer at a product company',
}

export const instructor = {
  name: 'Arjun Malhotra',
  firstName: 'Arjun',
  role: 'Lead Mentor · Full Stack',
  hue: ['#2F5BFF', '#7C5CFF'] as [string, string],
}

export const enrolments = [
  { slug: 'full-stack-web-development', seedCompleted: 13, startedDaysAgo: 74 },
  { slug: 'python-dsa-bootcamp', seedCompleted: 22, startedDaysAgo: 121 },
]

/* ───────── Live classes ───────── */
export type SessionKind = 'Live class' | 'Doubt session' | 'Mock interview' | 'Workshop'

export interface LiveSession {
  id: string
  title: string
  course: string
  courseSlug: string
  kind: SessionKind
  host: string
  start: Date
  minutes: number
  attendees: number
  topic: string
  replayLessonId?: string
}

const roundTo5 = (d: Date) => {
  const r = new Date(d)
  r.setSeconds(0, 0)
  r.setMinutes(Math.ceil(r.getMinutes() / 5) * 5)
  return r
}

const now = Date.now()
export const liveSessions: LiveSession[] = [
  { id: 's-live', title: 'Component architecture review', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: roundTo5(new Date(now - 25 * 60000)), minutes: 90, attendees: 41, topic: 'Splitting a dashboard into composable components — live refactor', replayLessonId: 'full-stack-web-development-m3-l5' },
  { id: 's-next', title: 'Doubt session: hooks & effects', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Doubt session', host: 'Tanya Bhatia', start: roundTo5(new Date(now + 134 * 60000)), minutes: 60, attendees: 18, topic: 'Bring your useEffect bugs — we will fix them together' },
  { id: 's3', title: 'Forms, validation & UX', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(1, 19, 30), minutes: 90, attendees: 44, topic: 'Controlled inputs, schema validation and accessible errors' },
  { id: 's4', title: 'DP pattern drill', course: 'Python & DSA', courseSlug: 'python-dsa-bootcamp', kind: 'Workshop', host: 'Rohan Verma', start: at(2, 8, 0), minutes: 75, attendees: 52, topic: 'Knapsack, LIS and grid DP in 75 minutes' },
  { id: 's5', title: 'Mock interview — frontend round', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Mock interview', host: 'Tanya Bhatia', start: at(3, 18, 0), minutes: 45, attendees: 1, topic: '1:1 timed round with written feedback' },
  { id: 's6', title: 'Node.js runtime deep dive', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(4, 19, 30), minutes: 90, attendees: 46, topic: 'Event loop, streams and modules' },
  { id: 's7', title: 'Portfolio clinic', course: 'Career', courseSlug: 'full-stack-web-development', kind: 'Workshop', host: 'Career team', start: at(5, 11, 0), minutes: 60, attendees: 120, topic: 'Turn projects into stories recruiters remember' },
  { id: 's8', title: 'Express routing & middleware', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(6, 19, 30), minutes: 90, attendees: 45, topic: 'Designing clean route handlers' },
  { id: 'r1', title: 'Effects and data fetching', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(-1, 19, 30), minutes: 88, attendees: 43, topic: 'Race conditions, cleanup and suspense-ready fetching', replayLessonId: 'full-stack-web-development-m3-l3' },
  { id: 'r2', title: 'Thinking in components', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(-3, 19, 30), minutes: 92, attendees: 45, topic: 'From mockup to component tree', replayLessonId: 'full-stack-web-development-m3-l1' },
  { id: 'r3', title: 'Graph BFS & DFS clinic', course: 'Python & DSA', courseSlug: 'python-dsa-bootcamp', kind: 'Doubt session', host: 'Rohan Verma', start: at(-4, 8, 0), minutes: 64, attendees: 37, topic: 'Visual walkthroughs of traversal problems', replayLessonId: 'python-dsa-bootcamp-m4-l3' },
  { id: 'r4', title: 'Async JavaScript & promises', course: 'Full Stack', courseSlug: 'full-stack-web-development', kind: 'Live class', host: 'Arjun Malhotra', start: at(-6, 19, 30), minutes: 85, attendees: 46, topic: 'Promise chains, async/await and error handling', replayLessonId: 'full-stack-web-development-m2-l3' },
]

export const sessionEnd = (s: LiveSession) => s.start.getTime() + s.minutes * 60000
export const sessionStatus = (s: LiveSession, t = Date.now()): 'live' | 'upcoming' | 'ended' =>
  t < s.start.getTime() ? 'upcoming' : t <= sessionEnd(s) ? 'live' : 'ended'

/* ───────── Assignments & quiz ───────── */
export type AssignmentStatus = 'pending' | 'submitted' | 'graded'
export interface Assignment {
  id: string
  title: string
  course: string
  kind: 'Quiz' | 'Project' | 'Lab'
  due: Date
  points: number
  status: AssignmentStatus
  score?: number
  feedback?: string
  brief: string
  estimate: string
}

export const assignmentsSeed: Assignment[] = [
  { id: 'a-quiz', title: 'React state & hooks — checkpoint quiz', course: 'Full Stack', kind: 'Quiz', due: at(0, 23, 59), points: 30, status: 'pending', brief: '3 questions on state snapshots, refs and re-renders. Instant feedback after each answer.', estimate: '5 min' },
  { id: 'a-movie', title: 'Movie explorer — React lab', course: 'Full Stack', kind: 'Lab', due: at(2, 23, 59), points: 100, status: 'pending', brief: 'Build a searchable movie explorer with debounced search, loading states and a details drawer.', estimate: '4–6 hrs' },
  { id: 'a-notes', title: 'Notes API — design doc', course: 'Full Stack', kind: 'Project', due: at(5, 23, 59), points: 50, status: 'pending', brief: 'Write a one-page API design: resources, endpoints, auth and error model. Mentor reviews within 48h.', estimate: '2 hrs' },
  { id: 'a-dp', title: 'DP pattern drill — 6 problems', course: 'Python & DSA', kind: 'Lab', due: at(-1, 23, 59), points: 60, status: 'submitted', brief: 'Six classic DP problems with complexity analysis.', estimate: '3 hrs' },
  { id: 'a-js', title: 'JavaScript core quiz', course: 'Full Stack', kind: 'Quiz', due: at(-9, 23, 59), points: 30, status: 'graded', score: 27, feedback: 'Strong on closures. Revisit the event loop ordering question.', brief: 'Closures, scope, async ordering.', estimate: '10 min' },
  { id: 'a-landing', title: 'Landing page lab', course: 'Full Stack', kind: 'Lab', due: at(-16, 23, 59), points: 100, status: 'graded', score: 92, feedback: 'Excellent semantic structure and responsive grid. Tighten the focus states on the nav.', brief: 'Responsive marketing page with Grid.', estimate: '4 hrs' },
  { id: 'a-graphs', title: 'Route planner — graphs lab', course: 'Python & DSA', kind: 'Lab', due: at(-21, 23, 59), points: 100, status: 'graded', score: 96, feedback: 'Clean Dijkstra implementation and great tests.', brief: 'Shortest paths on a metro network.', estimate: '5 hrs' },
]

export interface QuizQuestion {
  id: string
  prompt: string
  code?: string
  kind: 'single' | 'multi'
  options: string[]
  answer: number[]
  explain: string
}

export const quiz: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'count starts at 0. After this click handler runs once, what does the next render show?',
    code: `function onClick() {\n  setCount(count + 1)\n  setCount(count + 1)\n}`,
    kind: 'single',
    options: ['2', '1', '0 — state updates are ignored', 'It throws an error'],
    answer: [1],
    explain: 'Both calls read the same snapshot of count (0), so React sets it to 1 twice. Use the updater form setCount(c => c + 1) to queue increments.',
  },
  {
    id: 'q2',
    prompt: 'You need a value that survives re-renders but should NOT trigger one when it changes. Which hook fits?',
    kind: 'single',
    options: ['useState', 'useMemo', 'useRef', 'useEffect'],
    answer: [2],
    explain: 'useRef returns a mutable object whose .current persists across renders. Mutating it never schedules a re-render.',
  },
  {
    id: 'q3',
    prompt: 'Which of these cause a component to re-render? Select all that apply.',
    kind: 'multi',
    options: ['Calling its state setter with a new value', 'Its parent re-renders', 'Mutating ref.current', 'A context value it reads changes'],
    answer: [0, 1, 3],
    explain: 'State changes, parent renders and context changes all re-render. Refs are deliberately outside the render cycle.',
  },
]

/* ───────── Achievements ───────── */
export interface Badge {
  id: string
  title: string
  desc: string
  icon: 'flame' | 'rocket' | 'bug' | 'target' | 'users' | 'radio' | 'git' | 'moon' | 'medal' | 'award' | 'zap' | 'star'
  tier: 'bronze' | 'silver' | 'gold'
  earned: boolean
  date?: string
  progress?: [number, number]
}

export const badgesSeed: Badge[] = [
  { id: 'first-commit', title: 'First Commit', desc: 'Submitted your first lab for review.', icon: 'git', tier: 'bronze', earned: true, date: '64 days ago' },
  { id: 'streak-7', title: '7-Day Streak', desc: 'Learned something every day for a week.', icon: 'flame', tier: 'silver', earned: true, date: '18 days ago' },
  { id: 'live-regular', title: 'Live Regular', desc: 'Attended 10 live classes.', icon: 'radio', tier: 'silver', earned: true, date: '9 days ago' },
  { id: 'bug-hunter', title: 'Bug Hunter', desc: 'Found and fixed 5 bugs flagged in code review.', icon: 'bug', tier: 'bronze', earned: true, date: '22 days ago' },
  { id: 'team-player', title: 'Team Player', desc: 'Answered 10 questions from peers.', icon: 'users', tier: 'gold', earned: true, date: '3 days ago' },
  { id: 'night-owl', title: 'Night Owl', desc: 'Completed 5 lessons after 10 PM.', icon: 'moon', tier: 'bronze', earned: true, date: '30 days ago' },
  { id: 'quiz-ace', title: 'Quiz Ace', desc: 'Score 100% on a checkpoint quiz.', icon: 'target', tier: 'gold', earned: false },
  { id: 'streak-30', title: '30-Day Streak', desc: 'Keep learning for 30 days in a row.', icon: 'zap', tier: 'gold', earned: false, progress: [12, 30] },
  { id: 'certified', title: 'Certified', desc: 'Claim your first course certificate.', icon: 'award', tier: 'gold', earned: false },
  { id: 'capstone', title: 'Capstone Shipped', desc: 'Deploy your capstone project to production.', icon: 'rocket', tier: 'gold', earned: false, progress: [0, 1] },
]

export const skills = [
  { skill: 'Frontend', you: 84, cohort: 71 },
  { skill: 'JavaScript', you: 76, cohort: 68 },
  { skill: 'React', you: 62, cohort: 55 },
  { skill: 'Backend', you: 34, cohort: 38 },
  { skill: 'Databases', you: 28, cohort: 31 },
  { skill: 'Problem solving', you: 88, cohort: 64 },
]

/* ───────── Activity ───────── */
export function activityHeatmap(weeks = 20) {
  const rand = seeded(42)
  const today = new Date()
  const mondayIndex = (today.getDay() + 6) % 7
  const start = addDays(today, -(weeks - 1) * 7 - mondayIndex)
  const days: { date: Date; minutes: number; future: boolean }[] = []
  for (let i = 0; i < weeks * 7; i++) {
    const date = addDays(start, i)
    const daysAgo = Math.round((addDays(today, 0).getTime() - date.getTime()) / 86_400_000)
    let minutes = rand() < 0.24 ? 0 : Math.round(15 + rand() * 120)
    if (daysAgo >= 0 && daysAgo < student.streak) minutes = Math.max(minutes, 25 + Math.round(rand() * 80))
    if (daysAgo === student.streak) minutes = 0
    days.push({ date, minutes: daysAgo < 0 ? 0 : minutes, future: daysAgo < 0 })
  }
  return days
}

export const weeklyHours = (() => {
  const vals = [1.6, 2.4, 0.9, 2.8, 2.1, 3.3, 1.4]
  return vals.map((h, i) => ({ date: addDays(new Date(), i - 6), hours: h }))
})()

export const notifications = [
  { id: 'n1', title: 'Arjun reviewed your Landing page lab', body: '92/100 — “Excellent semantic structure.”', time: '2h ago', kind: 'review' as const },
  { id: 'n2', title: 'Live now: Component architecture review', body: 'Your cohort is in the room — join from Live Classes.', time: 'now', kind: 'live' as const },
  { id: 'n3', title: 'Quiz due tonight', body: 'React state & hooks — checkpoint quiz closes at 11:59 PM.', time: '5h ago', kind: 'due' as const },
  { id: 'n4', title: 'You earned “Team Player”', body: 'You answered 10 questions from peers. Nice!', time: '3d ago', kind: 'badge' as const },
]

/* ───────── Lesson content (lecture slides for the simulated player) ───────── */
export interface Slide {
  at: number // 0..1 of lesson duration
  kind: 'title' | 'bullets' | 'code' | 'diagram'
  title: string
  subtitle?: string
  bullets?: string[]
  code?: string
}

export const lessonContent: Record<string, { slides: Slide[]; captions: { at: number; text: string }[] }> = {
  'State & the useState hook': {
    slides: [
      { at: 0, kind: 'title', title: 'State & the useState hook', subtitle: 'Module 3 · React & Modern UI' },
      { at: 0.12, kind: 'bullets', title: 'Why components need memory', bullets: ['Props come from outside — state lives inside', 'Changing state schedules a re-render', 'Each render sees a snapshot of state'] },
      { at: 0.34, kind: 'code', title: 'Declaring state', code: `const [count, setCount] = useState(0)\n\nreturn (\n  <button onClick={() => setCount(c => c + 1)}>\n    Clicked {count} times\n  </button>\n)` },
      { at: 0.58, kind: 'diagram', title: 'Render → Commit → Repaint', subtitle: 'A state update triggers a new render with fresh values' },
      { at: 0.78, kind: 'bullets', title: 'Rules of thumb', bullets: ['Keep state minimal — derive the rest', 'Use updater functions for sequential updates', 'Lift state up only when siblings must share it'] },
    ],
    captions: [
      { at: 0.0, text: 'Welcome back — today we give our components a memory.' },
      { at: 0.08, text: 'Props are like function arguments: they flow in from the parent.' },
      { at: 0.18, text: 'State is different. It belongs to the component itself.' },
      { at: 0.3, text: 'Let’s declare our first piece of state with useState.' },
      { at: 0.44, text: 'Notice the updater function — c => c + 1 — that reads the latest value.' },
      { at: 0.56, text: 'Every update triggers a render, then React commits the changes to the DOM.' },
      { at: 0.7, text: 'A render is a snapshot. Values inside it never change mid-render.' },
      { at: 0.82, text: 'Keep your state minimal and derive everything else you can.' },
      { at: 0.94, text: 'In the lab, you will use this to build the movie explorer search.' },
    ],
  },
}

export const lessonResources = [
  { name: 'Lecture slides', type: 'PDF', size: '2.4 MB' },
  { name: 'Starter code', type: 'ZIP', size: '184 KB' },
  { name: 'Hooks cheat sheet', type: 'PDF', size: '620 KB' },
  { name: 'Practice exercises', type: 'Notebook', size: '42 KB' },
]

export const discussion = [
  { id: 'd1', author: 'Isha Rao', hue: ['#F47230', '#7C5CFF'] as [string, string], time: '2h ago', text: 'Why does my console.log show the old value right after setState?', replies: 3, answered: true, mentorReply: 'Each render has its own snapshot — the log runs before the next render. Log in the body of the component instead.' },
  { id: 'd2', author: 'Dev Khanna', hue: ['#00B894', '#2F5BFF'] as [string, string], time: '5h ago', text: 'Is it bad to have 8 useState calls in one component?', replies: 5, answered: true, mentorReply: 'Not inherently — but if they always change together, consider useReducer or a single object.' },
  { id: 'd3', author: 'Mira S.', hue: ['#7C5CFF', '#2EE6A6'] as [string, string], time: '1d ago', text: 'When should I lift state up vs. use context?', replies: 2, answered: false },
]

/* ───────── Instructor view ───────── */
export const cohortEngagement = [
  { week: 'W1', attendance: 96, submissions: 92 },
  { week: 'W2', attendance: 94, submissions: 90 },
  { week: 'W3', attendance: 93, submissions: 88 },
  { week: 'W4', attendance: 89, submissions: 84 },
  { week: 'W5', attendance: 91, submissions: 86 },
  { week: 'W6', attendance: 86, submissions: 79 },
  { week: 'W7', attendance: 88, submissions: 83 },
  { week: 'W8', attendance: 92, submissions: 87 },
  { week: 'W9', attendance: 90, submissions: 85 },
  { week: 'W10', attendance: 87, submissions: 82 },
  { week: 'W11', attendance: 91, submissions: 88 },
  { week: 'W12', attendance: 94, submissions: 90 },
]

export const cohortStudents = [
  { name: 'Aarav Kapoor', progress: 36, attendance: 96, score: 91, lastActive: '12 min ago', risk: false, hue: ['#2F5BFF', '#2EE6A6'] },
  { name: 'Isha Rao', progress: 41, attendance: 98, score: 94, lastActive: '1h ago', risk: false, hue: ['#F47230', '#7C5CFF'] },
  { name: 'Dev Khanna', progress: 33, attendance: 88, score: 82, lastActive: '3h ago', risk: false, hue: ['#00B894', '#2F5BFF'] },
  { name: 'Mira Sen', progress: 18, attendance: 61, score: 64, lastActive: '6 days ago', risk: true, hue: ['#7C5CFF', '#2EE6A6'] },
  { name: 'Kabir Anand', progress: 39, attendance: 92, score: 88, lastActive: '30 min ago', risk: false, hue: ['#E5484D', '#F2A600'] },
  { name: 'Zoya Merchant', progress: 22, attendance: 70, score: 71, lastActive: '4 days ago', risk: true, hue: ['#00A888', '#7C5CFF'] },
  { name: 'Nikhil Joshi', progress: 35, attendance: 90, score: 85, lastActive: '2h ago', risk: false, hue: ['#2F5BFF', '#F47230'] },
  { name: 'Tara Pillai', progress: 44, attendance: 100, score: 97, lastActive: '5 min ago', risk: false, hue: ['#F2A600', '#E5484D'] },
] as { name: string; progress: number; attendance: number; score: number; lastActive: string; risk: boolean; hue: [string, string] }[]

export const gradingQueue = [
  { id: 'g1', student: 'Isha Rao', title: 'Movie explorer — React lab', submitted: '40 min ago', kind: 'Lab', hue: ['#F47230', '#7C5CFF'] as [string, string] },
  { id: 'g2', student: 'Kabir Anand', title: 'Movie explorer — React lab', submitted: '2h ago', kind: 'Lab', hue: ['#E5484D', '#F2A600'] as [string, string] },
  { id: 'g3', student: 'Tara Pillai', title: 'Notes API — design doc', submitted: '3h ago', kind: 'Project', hue: ['#F2A600', '#E5484D'] as [string, string] },
  { id: 'g4', student: 'Nikhil Joshi', title: 'Movie explorer — React lab', submitted: '5h ago', kind: 'Lab', hue: ['#2F5BFF', '#F47230'] as [string, string] },
  { id: 'g5', student: 'Dev Khanna', title: 'Notes API — design doc', submitted: '1d ago', kind: 'Project', hue: ['#00B894', '#2F5BFF'] as [string, string] },
]
