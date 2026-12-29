import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { useProjects } from '../lib/collections'
import { motionOK, reveal } from '../lib/motion'
import Rise from './Rise'

const SHOWN = 6

/** Projects as a plain list. With a mouse, the project's picture follows the pointer; on phones it sits in the row. */
export default function ProjectIndex() {
  const { items } = useProjects()
  const projects = items?.filter((p) => p.cover).slice(0, SHOWN) ?? []
  const [active, setActive] = useState<string | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0, atX: 0, atY: 0, frame: 0 })

  useEffect(() => {
    const p = pointer.current
    return () => cancelAnimationFrame(p.frame)
  }, [])

  const follow = () => {
    const p = pointer.current
    const pull = motionOK() ? 0.16 : 1
    const dx = (p.x - p.atX) * pull
    p.atX += dx
    p.atY += (p.y - p.atY) * pull
    const tilt = Math.max(-7, Math.min(7, dx * 0.28))
    if (previewRef.current) previewRef.current.style.transform = `translate(${p.atX}px, ${p.atY}px) translate(-50%, -50%) rotate(${tilt}deg)`
    p.frame = Math.abs(p.x - p.atX) + Math.abs(p.y - p.atY) > 0.3 ? requestAnimationFrame(follow) : 0
  }

  const place = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const p = pointer.current
    // Sideways it only drifts with the pointer, so it covers the descriptions and never the names.
    p.x = window.innerWidth * 0.7 + (e.clientX - window.innerWidth / 2) * 0.16
    p.y = Math.min(window.innerHeight - 150, Math.max(210, e.clientY))
    if (!active) Object.assign(p, { atX: p.x, atY: p.y })
    p.frame ||= requestAnimationFrame(follow)
  }

  if (!projects.length) return null
  return (
    <section className="section wrap">
      <div className="section-head">
        <Rise>Projects</Rise>
        <Link className="link" to="/projects">All projects</Link>
      </div>
      <ul
        className="index"
        onPointerMove={place}
        onPointerLeave={() => setActive(null)}
      >
        {projects.map((p) => (
          <li key={p.id} ref={reveal}>
            <Link to={`/projects/${p.id}`} onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return
              place(e)
              setActive(p.id)
            }}>
              <img src={p.cover} alt="" loading="lazy" />
              <strong>{p.name}</strong>
              <span>{p.subtitle}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={previewRef} className="index-preview" data-on={Boolean(active)} aria-hidden="true">
        {projects.map((p) => <img key={p.id} src={p.cover} alt="" loading="lazy" data-active={p.id === active} />)}
      </div>
    </section>
  )
}
