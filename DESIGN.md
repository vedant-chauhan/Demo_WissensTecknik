# WissensTecknik — Design System & Architecture

A frontend-only, agency-grade prototype of the WissensTecknik Careers marketing site
and LMS portal. Everything is mock data + client-side state; there is no backend.

---

## 1. Design principles

1. **Credible first, flashy second.** Career-focused tone: cohorts, mentors, projects,
   placement outcomes. Visual craft supports trust — it never replaces information.
2. **Motion with a job.** Every animation does one of three things:
   *guide attention* (staggered reveals, active-tab pill), *give spatial context*
   (page and drawer transitions, shared-layout indicators), or *reward progress*
   (progress fills, badge unlocks, confetti on completion). No idle bouncing.
3. **One system, two surfaces.** The marketing site and the portal share tokens,
   type and components; dark "ink" sections and the portal's dark mode are the
   same token set re-scoped with `data-theme="dark"`.
4. **Data is the loudest thing in a chart.** Thin marks, hairline grids, text in text
   colours, legends for 2+ series, hover tooltips on every plot.

---

## 2. Tokens

All colours are CSS variables holding RGB channels (so Tailwind alpha modifiers
work: `bg-brand/10`). They are defined on `:root` (light) and re-defined for any
subtree under `[data-theme="dark"]`.

| Role | Light | Dark | Tailwind |
|---|---|---|---|
| Page background | `#F4F5F8` | `#070A16` | `bg-bg` |
| Surface (cards) | `#FFFFFF` | `#0D1226` | `bg-surface` |
| Surface 2 (wells, tracks) | `#EDEFF4` | `#141A33` | `bg-surface-2` |
| Foreground | `#0A0E1F` | `#EEF1FA` | `text-fg` |
| Muted text | `#596277` | `#8E97B3` | `text-muted` |
| Hairline | `#E2E5EC` | `#1E2542` | `border-line` |
| **Brand — electric blue** | `#2F5BFF` | `#5B7CFF` | `bg-brand` |
| Violet (gradients only) | `#7C5CFF` | `#9A82FF` | `bg-violet` |
| Accent — mint/emerald (progress, success) | `#0FB57E` | `#2EE6A6` | `bg-accent` |
| Warning (deadlines) | `#E59A0B` | `#FBB315` | `bg-warn` |
| Danger | `#E5484D` | `#F2686C` | `bg-danger` |

**Chart series** (validated for colour-vision deficiency, adjacent ΔE ≥ 12.6 in both modes):
`series-1` brand blue · `series-2` orange `#F47230 / #E76624` · `series-3` aqua `#00B894 / #00A888`.
Orange/aqua are under 3:1 on white, so every multi-series chart ships a legend + direct labels.

**Gradients:** `brand → violet` for identity moments (logo, hero highlight, certificate);
never on body text blocks.

### Typography

| Role | Family | Use |
|---|---|---|
| Display | **Plus Jakarta Sans** (variable, 600–800, tight tracking −0.035em) | Headlines, hero, section titles, marketing counters |
| Body / UI | **Inter** (variable) | Paragraphs, controls, dashboard figures, chart text |
| Mono | **JetBrains Mono** | Eyebrows, timestamps, codes, small meta labels |

Scale (fluid with `clamp`): `display-xl` 56→104px · `display-lg` 40→72px ·
`display-md` 32→48px · `h3` 22–24px · body 15–17px · meta 12–13px mono uppercase.

### Shape, depth, spacing

- Radii: `xl` 14px (controls), `2xl` 20px (cards), `3xl` 28px (feature panels), full (pills).
- Elevation: hairline border first, shadow second. `shadow-card` (soft, low) and
  `shadow-lift` (hover). Dark surfaces use inner highlight `ring-white/5` instead of shadow.
- 4-pt spacing grid; sections breathe at `py-24 → py-32`; content max-width 1240px.

### Motion tokens (`src/lib/motion.ts`)

| Token | Value | Used for |
|---|---|---|
| `ease.out` | `cubic-bezier(.16,1,.3,1)` | Reveals, entrances |
| `ease.inOut` | `cubic-bezier(.65,0,.35,1)` | Page wipes, progress fills |
| `spring.snappy` | stiffness 420, damping 34 | Tab pills, layout, toggles |
| `spring.soft` | stiffness 140, damping 20 | Hover lift, parallax |
| Durations | 0.18 micro · 0.4 UI · 0.7 reveal · 1.2 hero | |

`MotionConfig reducedMotion="user"` + checks in the 3D scene, counters and Lenis
make the whole app respect *prefers-reduced-motion*.

---

## 3. Component architecture

```
src/
├─ main.tsx                 Router (Browser or Hash via VITE_ROUTER), providers
├─ App.tsx                  Route table + top-level AnimatePresence
├─ index.css                Tokens, base layer, utilities (grain, grid bg, masks)
├─ lib/                     cn(), formatters, motion tokens, hooks, confetti, dates
├─ store/                   AppProvider: role, theme, progress, notes, quiz,
│                           assignments, badges, certificate (localStorage-backed)
├─ data/                    Courses (+ curricula), mentors, stories, partners,
│                           FAQs, portal data (schedule, assignments, quiz, skills)
├─ components/
│  ├─ ui/                   Button, Badge, Avatar, Logo, Reveal, Counter,
│  │                        ProgressBar, ProgressRing, SpotlightCard, PillTabs,
│  │                        Accordion, Drawer/Modal, Toast, CourseCover, Field…
│  ├─ charts/               AreaChart, ColumnChart, RadarChart, Heatmap, Sparkline
│  ├─ site/                 Navbar, Footer, HeroScene (R3F), Bento tiles,
│  │                        CourseCard, StoryCard, MentorCard, LearningLoop…
│  └─ portal/               Sidebar, Topbar, KPI cards, LessonPlayer, QuizDrawer,
│                           Certificate, LiveRoom…
├─ layouts/                 SiteLayout (Lenis, navbar, page transitions)
│                           PortalLayout (sidebar, topbar, view transitions)
└─ pages/                   Home, Courses, CourseDetail, About, Stories, Contact,
   └─ portal/               Auth, NotFound · Dashboard, MyCourses, Learn,
                            LiveClasses, Assignments, Achievements, Instructor
```

### Routes

| Path | View |
|---|---|
| `/` | Home — hero (3D node network), bento, journey, courses, outcomes, stories |
| `/courses` | Catalogue — search + category/level/duration filters + sort |
| `/courses/:slug` | Course detail — sticky enrol card, syllabus accordion, mentor, certificate |
| `/about` | Mission, learning loop, mentors directory |
| `/stories` | Alumni stories, filters, before → after timelines |
| `/contact` | Multi-step demo booking + FAQ |
| `/auth` | Split-screen login/sign-up + Quick Demo Login |
| `/app` | Student dashboard |
| `/app/courses` | My courses |
| `/app/learn/:courseSlug/:lessonId?` | Lesson player (notes, resources, syllabus) |
| `/app/live` | Live class schedule + replays + live room |
| `/app/assignments` | Assignments, quiz drawer, project submission |
| `/app/achievements` | Skills radar, badges, certificate claim |
| `/app/instructor` | Instructor overview (cohort, grading queue) |

### State model (client only)

`AppProvider` holds a single reducer persisted to `localStorage` (guarded with
try/catch so private mode still works): `role`, `theme`, `completedLessons`,
`notes`, `assignments` status, `quizResult`, `unlockedBadges`,
`certificateClaimed`, `bookings`. A "Reset demo" action in the portal menu restores
the seeded state so the client can replay the journey.
