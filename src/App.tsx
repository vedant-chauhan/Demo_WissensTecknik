import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import Home from './pages/Home'
import Courses from './pages/Courses'
import About from './pages/About'
import WhyUs from './pages/WhyUs'
import Stories from './pages/Stories'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

/** Old deep links (/courses/:slug) open the course takeover on the catalogue. */
function CourseRedirect() {
  const { slug } = useParams()
  return <Navigate to={`/courses?course=${slug}`} replace />
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:slug" element={<CourseRedirect />} />
        <Route path="why-us" element={<WhyUs />} />
        <Route path="stories" element={<Stories />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
