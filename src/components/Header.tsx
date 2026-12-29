import { Award, BookOpen, Building, ChevronDown, FileText, GraduationCap, Image, Layers, Users, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

interface Item {
  to: string
  label: string
  about: string
  icon: LucideIcon
}
interface Menu {
  key: string
  label: string
  paths: string[]
  columns: { heading: string; items: Item[] }[]
}

const MENUS: Menu[] = [
  {
    key: 'research',
    label: 'Research',
    paths: ['/projects', '/grants', '/publications', '/blogs'],
    columns: [
      {
        heading: 'Explore portfolio',
        items: [
          { to: '/projects', label: 'Projects', about: 'Funded and student-built systems', icon: Layers },
          { to: '/grants', label: 'Research grants', about: 'Sponsored research and national programs', icon: Award },
        ],
      },
      {
        heading: 'Articles',
        items: [
          { to: '/publications', label: 'Publications', about: 'Journal and conference papers', icon: BookOpen },
          { to: '/blogs', label: 'Blogs', about: 'Research notes from the lab', icon: FileText },
        ],
      },
    ],
  },
  {
    key: 'people',
    label: 'People',
    paths: ['/team', '/performers'],
    columns: [
      {
        heading: 'Lab members',
        items: [
          { to: '/team?tab=faculty', label: 'Faculty', about: 'Supervisors and advisors', icon: Users },
          { to: '/team?tab=interns', label: 'Research interns', about: 'Current student researchers', icon: GraduationCap },
          { to: '/team?tab=previous', label: 'Past interns', about: 'Former members of the lab', icon: Users },
        ],
      },
      {
        heading: 'Community and spotlight',
        items: [{ to: '/performers', label: 'Performer of the month', about: 'Monthly recognition', icon: Award }],
      },
    ],
  },
  {
    key: 'about',
    label: 'About',
    paths: ['/about', '/gallery'],
    columns: [
      { heading: 'About us', items: [{ to: '/about', label: 'About AIR Lab', about: 'Vision, mission and objectives', icon: Building }] },
      { heading: 'Life at the lab', items: [{ to: '/gallery', label: 'Lab gallery', about: 'Sessions, events and mentoring', icon: Image }] },
    ],
  },
]

export default function Header({ pathname, overDeep }: { pathname: string; overDeep: boolean }) {
  const [open, setOpen] = useState<string | null>(null) // a drop-down on desktop, a section on phones
  const [sheet, setSheet] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const within = (paths: string[]) => paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  const closeAll = () => {
    setOpen(null)
    setSheet(false)
  }
  useEffect(closeAll, [pathname])

  const busy = Boolean(open || sheet)
  useEffect(() => {
    if (!busy) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Return focus to the button that opened the menu, since the menu is about to disappear.
      const panel = document.activeElement?.closest('.menu-panel')
      if (sheet) menuButton.current?.focus()
      else panel?.parentElement?.querySelector('button')?.focus()
      closeAll()
    }
    const outside = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && closeAll()
    window.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
    }
  }, [busy, sheet])

  // The menu comes before its button on the page, so take the keyboard into it.
  useEffect(() => {
    if (sheet) ref.current?.querySelector<HTMLElement>('#nav a')?.focus({ preventScroll: true })
  }, [sheet])

  const isDesktop = () => window.matchMedia('(min-width: 64rem)').matches

  return (
    <header ref={ref} className="site-header" data-deep={overDeep && !sheet}>
      <div className="wrap">
        <Link className="brand" to="/" onClick={closeAll}>
          <img src="/air-lab-mark.png" alt="" width="40" height="40" />
          <span>
            <strong>AIR Lab</strong>
            <span>NED University</span>
          </span>
        </Link>

        <nav id="nav" className="nav" data-open={sheet} aria-label="Main" data-lenis-prevent={sheet || undefined}>
          <Link className="nav-item" to="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={closeAll}>Home</Link>
          {MENUS.map((menu) => (
            <div
              key={menu.key}
              className="menu"
              data-open={open === menu.key}
              onPointerEnter={(e) => e.pointerType === 'mouse' && isDesktop() && setOpen(menu.key)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && isDesktop() && setOpen(null)}
              onBlur={(e) => isDesktop() && !e.currentTarget.contains(e.relatedTarget) && setOpen((o) => (o === menu.key ? null : o))}
            >
              <button
                type="button"
                className="nav-item"
                aria-expanded={open === menu.key}
                aria-controls={`menu-${menu.key}`}
                data-current={within(menu.paths)}
                onClick={(e) => {
                  // With a mouse the panel is already open from hovering, so a click must not close it again.
                  const hovering = isDesktop() && e.detail > 0 && window.matchMedia('(hover: hover)').matches
                  setOpen((o) => (o === menu.key && !hovering ? null : menu.key))
                }}
              >
                {menu.label}
                <ChevronDown aria-hidden="true" />
              </button>
              <div className="menu-panel" id={`menu-${menu.key}`}>
                <div>
                  {menu.columns.map((column) => (
                    <div key={column.heading} className="menu-column">
                      <p>{column.heading}</p>
                      <ul>
                        {column.items.map(({ to, label, about, icon: Icon }) => (
                          <li key={to}>
                            <Link to={to} onClick={closeAll} aria-current={pathname === to ? 'page' : undefined}>
                              <Icon aria-hidden="true" />
                              <span>
                                <strong>{label}</strong>
                                <span>{about}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <Link className="nav-item" to="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} onClick={closeAll}>Contact</Link>
          <Link className="btn nav-apply" to="/apply" onClick={closeAll}>Apply now</Link>
        </nav>

        <div className="header-end">
          <Link className="btn" to="/apply" onClick={closeAll}>Apply now</Link>
          <button
            ref={menuButton}
            type="button"
            className="menu-btn"
            aria-expanded={sheet}
            aria-controls="nav"
            onClick={() => {
              setOpen(null)
              setSheet((s) => !s)
            }}
          >
            {sheet ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
    </header>
  )
}
