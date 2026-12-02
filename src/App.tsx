import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import { PortalLayout } from './layouts/PortalLayout'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import About from './pages/About'
import Stories from './pages/Stories'
import Contact from './pages/Contact'
import Auth from './pages/Auth'
import NotFound from './pages/NotFound'

const Dashboard = lazy(() => import('./pages/portal/Dashboard'))
const MyCourses = lazy(() => import('./pages/portal/MyCourses'))
const Learn = lazy(() => import('./pages/portal/Learn'))
const LiveClasses = lazy(() => import('./pages/portal/LiveClasses'))
const Assignments = lazy(() => import('./pages/portal/Assignments'))
const Achievements = lazy(() => import('./pages/portal/Achievements'))
const Instructor = lazy(() => import('./pages/portal/Instructor'))

function zone(pathname: string) {
  if (pathname.startsWith('/app')) return 'app'
  if (pathname.startsWith('/auth')) return 'auth'
  return 'site'
}

export default function App() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={zone(location.pathname)}>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:slug" element={<CourseDetail />} />
          <Route path="about" element={<About />} />
          <Route path="stories" element={<Stories />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="auth" element={<Auth />} />
        <Route path="app" element={<PortalLayout />}>
          <Route index element={<Suspense fallback={null}><Dashboard /></Suspense>} />
          <Route path="courses" element={<Suspense fallback={null}><MyCourses /></Suspense>} />
          <Route path="learn/:slug/:lessonId?" element={<Suspense fallback={null}><Learn /></Suspense>} />
          <Route path="live" element={<Suspense fallback={null}><LiveClasses /></Suspense>} />
          <Route path="assignments" element={<Suspense fallback={null}><Assignments /></Suspense>} />
          <Route path="achievements" element={<Suspense fallback={null}><Achievements /></Suspense>} />
          <Route path="instructor" element={<Suspense fallback={null}><Instructor /></Suspense>} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}
