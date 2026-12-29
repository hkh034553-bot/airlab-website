import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import AreasScene from '../components/AreasScene'
import External from '../components/External'
import Hero from '../components/Hero'
import { useTitle } from '../components/Page'
import ProjectIndex from '../components/ProjectIndex'
import Rise from '../components/Rise'
import { LAB_PUNCHLINE, TEAM_LINE, TEAM_PUNCHLINE } from '../content/site'
import { imageUrl } from '../content/normalize'
import { useCollaborators } from '../lib/collections'
import { scrubEnter } from '../lib/motion'

export default function Home() {
  useTitle()
  const { items: collaborators } = useCollaborators()

  return (
    <>
      <Hero />

      <section className="section statement">
        <h2 ref={scrubEnter} className="wrap">
          {LAB_PUNCHLINE.map((line, i) => <span key={line} style={{ '--i': i } as CSSProperties}>{line}</span>)}
        </h2>
        <div className="wrap">
          <Link className="btn" to="/about">About AIR Lab</Link>
        </div>
      </section>

      <AreasScene />
      <ProjectIndex />

      <section className="section wrap team-scene">
        <div ref={scrubEnter} className="expand">
          <img src="/team-group.jpg" alt="AIR Lab team members standing together in the lab" width="1024" height="768" loading="lazy" />
        </div>
        <div className="team-text">
          <Rise>{TEAM_PUNCHLINE}</Rise>
          <div>
            <p>{TEAM_LINE}</p>
            <Link className="btn" to="/team">Our team</Link>
          </div>
        </div>
      </section>

      {!!collaborators?.length && (
        <section className="section wrap collaborators">
          <Rise className="mb-12">Collaborators</Rise>
          <div className="logos">
            {collaborators.map((c) => (
              <External key={c.id} href={c.url} label={c.name}>
                <img src={imageUrl(c.logo)} alt={c.name} data-id={c.id} loading="lazy" />
              </External>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
