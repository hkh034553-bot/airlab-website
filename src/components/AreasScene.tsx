import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/site'
import { useProjects } from '../lib/collections'
import { GLYPH_DOTS, glyphShape } from '../lib/dots'
import { glideTo, motionOK, onProgress } from '../lib/motion'
import DotMorph from './DotMorph'
import Rise from './Rise'

/**
 * Research areas. The section stays in place while scrolling steps through the areas,
 * and one set of dots rearranges into each area's picture.
 */
export default function AreasScene() {
  const { items: projects } = useProjects()
  const ref = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [pointed, setPointed] = useState<number | null>(null)
  const settle = useRef(0)
  const active = pointed ?? step
  const pinned = () => ref.current && getComputedStyle(ref.current.firstElementChild!).position === 'sticky'

  useEffect(() => {
    if (!ref.current || !motionOK()) return
    return onProgress(ref.current, 'pinned', (p) => {
      if (!pinned()) return
      clearTimeout(settle.current)
      setPointed(null)
      setStep(Math.min(AREAS.length - 1, Math.floor(p * AREAS.length)))
    })
  }, [])

  /** A short pause before switching, so crossing other areas on the way to a project does not change it. */
  const pointAt = (i: number | null) => {
    clearTimeout(settle.current)
    settle.current = window.setTimeout(() => setPointed(i), 180)
  }
  useEffect(() => () => clearTimeout(settle.current), [])

  /** Keyboard focus moves the scene to that area, so the picture always matches. */
  const focusOn = (i: number) => {
    const section = ref.current
    if (!section || i === active) return
    if (!pinned()) return setStep(i)
    const start = section.getBoundingClientRect().top + window.scrollY
    glideTo(start + ((i + 0.5) / AREAS.length) * (section.offsetHeight - window.innerHeight))
  }

  return (
    <section ref={ref} className="scene on-deep field" style={{ '--steps': AREAS.length } as React.CSSProperties}>
      <div className="scene-stage">
        {/* The whole stage, so the pointer can travel from an area to its projects. */}
        <div className="wrap" onPointerLeave={() => pointAt(null)}>
          <div>
            <Rise>Research areas</Rise>
            <ol className="scene-list">
              {AREAS.map((area, i) => (
                <li key={area.key} data-active={i === active}>
                  <Link
                    to={`/projects?area=${area.key}`}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && pointAt(i)}
                    onPointerLeave={() => clearTimeout(settle.current)}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && focusOn(i)}
                  >
                    {area.name}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="scene-picture">
            <DotMorph shape={glyphShape(AREAS[active].key)} count={GLYPH_DOTS} />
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
