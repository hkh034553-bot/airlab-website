import type { CSSProperties } from 'react'
import DotMorph from '../components/DotMorph'
import Fill from '../components/Fill'
import { useTitle } from '../components/Page'
import Rise from '../components/Rise'
import { ABOUT, AIMS, LAB_PUNCHLINE, MISSION, OBJECTIVES, VISION } from '../content/site'
import { GLYPH_DOTS, glyphShape } from '../lib/dots'
import { reveal, revealImage } from '../lib/motion'

const Goals = ({ title, items }: { title: string; items: string[] }) => (
  <section className="goals">
    <Rise>{title}</Rise>
    <ul>{items.map((item) => <li key={item} ref={reveal}>{item}</li>)}</ul>
  </section>
)

export default function About() {
  useTitle('About')
  return (
    <>
      <header className="page-head on-deep field" data-deep-top>
        <div className="wrap">
          <div className="lines">
            <h1 ref={reveal} className="rise">
              {LAB_PUNCHLINE.map((line, i) => <span key={line}><span style={{ '--i': i * 2 } as CSSProperties}>{line}</span></span>)}
            </h1>
          </div>
          <DotMorph shape={glyphShape('mark')} count={GLYPH_DOTS} scatter />
        </div>
      </header>

      <div className="wrap section">
        <div className="split">
          <div className="prose">{ABOUT.map((p) => <p key={p}>{p}</p>)}</div>
          <img ref={revealImage} className="halftone" src="/gallery/e9e86d80-6dd9-4f04-9a26-47608f53e97c.jpg" alt="AIR Lab members in the lab" width="1200" height="900" />
        </div>
      </div>

      <div className="band on-deep field">
        <div className="wrap statements">
          <section>
            <Rise>Vision</Rise>
            <Fill>{VISION}</Fill>
          </section>
          <section>
            <Rise>Mission</Rise>
            <Fill>{MISSION}</Fill>
          </section>
        </div>
      </div>

      <div className="wrap section stack">
        <Goals title="Aims" items={AIMS} />
        <Goals title="Objectives" items={OBJECTIVES} />
      </div>
    </>
  )
}
