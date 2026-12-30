import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/site'
import { useProjects } from '../lib/collections'
import { GLYPH_DOTS, glyphShape } from '../lib/dots'
import DotMorph from './DotMorph'
import Rise from './Rise'

/** Research areas. Pointing at one rearranges the dots into its picture. */
export default function AreasScene() {
  const { items: projects } = useProjects()
  const [active, setActive] = useState(0)
  const timer = useRef(0)
  const wanted = useRef(-1)
  useEffect(() => () => clearTimeout(timer.current), [])

  /** A moment's pause, so crossing other areas on the way to a project does not change it. */
  const pointAt = (i: number) => {
    if (wanted.current === i) return
    clearTimeout(timer.current)
    wanted.current = i
    timer.current = window.setTimeout(() => setActive(i), 90)
  }

  return (
    <section className="scene on-deep field">
      <div className="scene-stage">
        <div className="wrap">
          <div>
            <Rise>Research areas</Rise>
            <ol className="scene-list">
              {AREAS.map((area, i) => (
                <li key={area.key} data-active={i === active}>
                  <Link
                    to={`/projects?area=${area.key}`}
                    // Only when the mouse itself moves, not when the page scrolls under it.
                    onPointerMove={(e) => e.pointerType === 'mouse' && (e.movementX || e.movementY) && pointAt(i)}
                    onPointerLeave={() => {
                      clearTimeout(timer.current)
                      wanted.current = -1
                    }}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(i)}
                  >
                    {area.name}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="scene-picture">
            <DotMorph shape={glyphShape(AREAS[active].key)} count={GLYPH_DOTS} quick />
            {/* All lists share one cell, so the height never changes between areas. */}
            <div className="scene-projects">
              {AREAS.map((area, i) => (
                <ul key={area.key} data-active={i === active}>
                  {projects?.filter((p) => p.areas.includes(area.key)).slice(0, 3).map((p) => (
                    <li key={p.id}><Link className="link" to={`/projects/${p.id}`}>{p.name}</Link></li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
