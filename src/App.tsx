import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Curtain, { cover, curtainWanted, uncover } from './components/Curtain'
import Layout from './components/Layout'
import About from './pages/About'
import Apply from './pages/Apply'
import Contact from './pages/Contact'
import Gallery from './pages/Gallery'
import Grants from './pages/Grants'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Performers from './pages/Performers'
import Project from './pages/Project'
import Projects from './pages/Projects'
import Publications from './pages/Publications'
import Team from './pages/Team'

// The admin panel is large and rarely opened, so it is the only page loaded on demand.
const Admin = lazy(() => import('./pages/Admin'))

// Papers and blogs are two tabs of one page.
const pageOf = (path: string) => (path === '/blogs' ? '/publications' : path)

/** Keeps showing the old page until the curtain has covered it, then swaps in the new one. */
function Site() {
  const location = useLocation()
  const navigation = useNavigationType()
  const [shown, setShown] = useState({ location, navigation })
  const latest = useRef({ location, navigation })
  latest.current = { location, navigation }
  const covering = useRef(false)

  // Same page, new filter or tab: no curtain.
  const samePage = pageOf(location.pathname) === pageOf(shown.location.pathname)
  const current = samePage ? { location, navigation } : shown

  useEffect(() => {
    if (samePage) {
      if (shown.location !== location) setShown({ location, navigation })
      return
    }
    if (covering.current) return // Already closing: it will open on the latest page.
    if (!curtainWanted(location.pathname) || !curtainWanted(shown.location.pathname)) {
      setShown({ location, navigation })
      return
    }
    covering.current = true
    cover().then(() => {
      setShown(latest.current)
      covering.current = false
      requestAnimationFrame(() => requestAnimationFrame(() => void uncover()))
    })
  }, [location, navigation, samePage, shown])

  return (
    <Routes location={current.location}>
      <Route element={<Layout navigation={current.navigation} />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<Project />} />
        <Route path="grants" element={<Grants />} />
        <Route path="publications" element={<Publications />} />
        <Route path="blogs" element={<Publications />} />
        <Route path="team" element={<Team />} />
        <Route path="interns" element={<Navigate to="/team" replace />} />
        <Route path="performers" element={<Performers />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="contact" element={<Contact />} />
        <Route path="apply" element={<Apply />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<p className="wrap section">Loading</p>}>
        <Site />
      </Suspense>
      <Curtain />
    </HashRouter>
  )
}
