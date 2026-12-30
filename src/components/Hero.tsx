import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { NEEDS, type NeedKey } from '../content/site'
import { useProjects } from '../lib/collections'
import { WORD_DOTS, wordShape } from '../lib/dots'
import { motionOK, reveal, useIntroDone } from '../lib/motion'
import DotMorph from './DotMorph'
import PhotoStrip from './PhotoStrip'

const HOLD = 4000
const HEADLINE = 'Where Intelligence Meets'.split(' ')
/** The headline's last word, changing together with the project beside it. */
const WORDS = ['Engineering.', 'Creativity.', 'Innovation.', 'Discovery.', 'Impact.']

export default function Hero() {
  const { items: projects } = useProjects()
  const [active, setActive] = useState<NeedKey>(NEEDS[0].key)
  const introDone = useIntroDone()
  const [held, setHeld] = useState(false)
  const figureRef = useRef<HTMLDivElement>(null)

  const needs = NEEDS.map((need) => ({ ...need, match: projects?.find((p) => p.title.startsWith(need.project)) })).filter(
    (need) => !projects || need.match,
  )
  const index = Math.max(0, needs.findIndex((n) => n.key === active))
  const need = needs[index]
  const next = needs.length > 1 ? needs[(index + 1) % needs.length].key : undefined

  useEffect(() => {
    if (!motionOK() || held || !introDone || !next || !figureRef.current) return
    let timer = 0
    let onScreen = true
    const schedule = () => {
      clearTimeout(timer)
      if (onScreen && !document.hidden) timer = window.setTimeout(() => setActive(next), HOLD)
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      schedule()
    })
    observer.observe(figureRef.current)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [held, next, introDone])

  return (
    <section className="hero on-deep field" data-deep-top>
      <div className="wrap">
        <div>
          <h1 ref={reveal} className="rise" aria-label={`Where Intelligence Meets ${WORDS.join(' ')}`}>
            {HEADLINE.map((word, i) => <Fragment key={i}><span><span style={{ '--i': i + 1 } as CSSProperties}>{word}</span></span>{' '}</Fragment>)}
            <em className="hero-words">
              {WORDS.map((word, i) => {
                const now = index % WORDS.length
                return <b key={word} data-state={i === now ? 'now' : i === (now + WORDS.length - 1) % WORDS.length ? 'past' : undefined}>{word}</b>
              })}
            </em>
          </h1>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/projects">Explore projects</Link>
            <Link className="btn btn-line" to="/about">About the lab</Link>
          </div>
        </div>
        {need && (
          <div ref={figureRef} className="hero-figure">
            <DotMorph shape={wordShape(need.key)} count={WORD_DOTS} label={`“${need.label}” written in Urdu`} scatter afterLogo />
            <div className="needs" role="group" aria-label="What people need">
              {needs.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={n.key === need.key}
                  onClick={() => setActive(n.key)}
                >
                  {n.label}
                </button>
              ))}
            </div>
            {/* Hold the word while its link is in use, so the link never changes under the pointer or focus. */}
            <p
              className="answer"
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
            >
              {/* All answers share one cell, so the tallest sets the height and the page never shifts. */}
              {needs.map((n) => n.match && (
                <span key={n.key} data-active={n.key === need.key}>
                  <Link className="link" to={`/projects/${n.match.id}`}>{n.match.name}</Link>
                  <span>{n.match.subtitle}</span>
                </span>
              ))}
            </p>
          </div>
        )}
      </div>
      <PhotoStrip playing={introDone && motionOK()} />
    </section>
  )
}
