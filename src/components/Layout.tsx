import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, type NavigationType } from 'react-router-dom'
import { CONTACT } from '../content/site'
import { WORDMARK_DOTS, wordmarkShape } from '../lib/dots'
import { glideTo, jumpTo, startSmoothScroll } from '../lib/motion'
import ApplyDialog from './ApplyDialog'
import DotMorph from './DotMorph'
import Header from './Header'
import Ribbon from './Ribbon'

const FOOTER_LINKS = [
  ['/about', 'About'],
  ['/projects', 'Projects'],
  ['/grants', 'Grants'],
  ['/publications', 'Publications'],
  ['/blogs', 'Blogs'],
  ['/team', 'Team'],
  ['/performers', 'Performers'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
  ['/apply', 'Apply'],
] as const

const HEADER_HEIGHT = 76

export default function Layout({ navigation }: { navigation: NavigationType }) {
  const { pathname, search, key } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)
  const [overDeep, setOverDeep] = useState(!pathname.startsWith('/admin'))
  const isAdmin = pathname.startsWith('/admin')

  // Each history entry remembers its scroll position, so Back returns to the same place in a list.
  const entry = useRef(key)
  const positions = useRef(new Map<string, number>())
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const save = () => positions.current.set(entry.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  // Back and Forward return to a remembered place, so pages must not scroll anywhere else.
  const returning = navigation === 'POP' && positions.current.has(key)

  const page = useRef(pathname)
  useLayoutEffect(() => {
    entry.current = key
    // A filter click adds a history entry without moving the page.
    if (page.current === pathname) positions.current.set(key, window.scrollY)
    page.current = pathname
  }, [key, pathname])

  useLayoutEffect(() => {
    jumpTo(navigation === 'POP' ? (positions.current.get(entry.current) ?? 0) : 0)
    // Move keyboard and screen-reader users to the new page, but not on first load.
    if (!firstRender.current) mainRef.current?.focus({ preventScroll: true })
    firstRender.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of page moves the scroll
  }, [pathname])

  // A link to the page already open goes back to its top.
  const here = useRef({ pathname, search, key })
  useEffect(() => {
    const before = here.current
    here.current = { pathname, search, key }
    if (before.key !== key && before.pathname === pathname && !search && !before.search && navigation !== 'POP') glideTo(0)
  }, [pathname, search, key, navigation])

  useEffect(() => (isAdmin ? undefined : startSmoothScroll()), [isAdmin])

  // The header takes the colour of the purple page top while it is over it.
  useEffect(() => {
    const check = () => {
      const deep = mainRef.current?.querySelector('[data-deep-top]')
      setOverDeep(Boolean(deep && deep.getBoundingClientRect().bottom > HEADER_HEIGHT))
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pathname])

  // Dots near the pointer light up on purple surfaces.
  useEffect(() => {
    const light = (e: PointerEvent) => {
      const field = e.pointerType === 'mouse' && (e.target as Element).closest?.<HTMLElement>('.field')
      if (!field) return
      const box = field.getBoundingClientRect()
      field.style.setProperty('--mx', `${e.clientX - box.left}px`)
      field.style.setProperty('--my', `${e.clientY - box.top}px`)
    }
    window.addEventListener('pointermove', light, { passive: true })
    return () => window.removeEventListener('pointermove', light)
  }, [])

  // Every link to the form opens it over the current page. /apply itself still works as a page.
  const [applying, setApplying] = useState(false)
  useEffect(() => {
    setApplying(false)
    if (pathname === '/apply' || isAdmin) return
    const intercept = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href="#/apply"]')
      if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      // The phone menu closes behind the form, so focus must return to its button, not to a hidden link.
      if (link.closest('#nav')) document.querySelector<HTMLElement>('.menu-btn')?.focus()
      setApplying(true)
    }
    // Before React's own handler, which leaves a link alone once its default action is cancelled.
    document.addEventListener('click', intercept, true)
    return () => document.removeEventListener('click', intercept, true)
  }, [pathname, isAdmin])

  return (
    <>
      <button type="button" className="btn skip" onClick={() => mainRef.current?.focus()}>Skip to content</button>
      {!isAdmin && <Ribbon />}
      <Header pathname={pathname} overDeep={overDeep} />

      <main ref={mainRef} tabIndex={-1}>
        <Outlet context={returning} />
      </main>

      <footer className="site-footer on-deep field">
        <div className="wrap">
          <address className="not-italic">
            <strong>Artificial Intelligence Research Lab</strong>
            {CONTACT.address.map((line) => <div key={line}>{line}</div>)}
          </address>
          <nav className="cols" aria-label="Footer">
            {FOOTER_LINKS.map(([to, label]) => <div key={to}><Link to={to}>{label}</Link></div>)}
          </nav>
          <div>
            <div><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div>
            <div><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></div>
            <div><a href="https://www.neduet.edu.pk" target="_blank" rel="noopener noreferrer">NED University</a></div>
          </div>
        </div>
        {!isAdmin && (
          <div className="wrap wordmark">
            <DotMorph shape={wordmarkShape()} count={WORDMARK_DOTS} />
          </div>
        )}
      </footer>
      {!isAdmin && pathname !== '/apply' && <ApplyDialog open={applying} onClose={() => setApplying(false)} />}
    </>
  )
}
