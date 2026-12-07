import { Route, Routes } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import Home from './pages/Home'
import Courses from './pages/Courses'
import About from './pages/About'
import WhyUs from './pages/WhyUs'
import Stories from './pages/Stories'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        {/* same page: a program opens as a full-screen layer over the catalogue */}
        <Route path="courses/:slug" element={<Courses />} />
        <Route path="why-us" element={<WhyUs />} />
        <Route path="stories" element={<Stories />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
