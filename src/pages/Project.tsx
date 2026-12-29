import { Link, useParams } from 'react-router-dom'
import { Loaded, PageHead, useTitle } from '../components/Page'
import { revealImage } from '../lib/motion'
import { useProjects } from '../lib/collections'

export default function Project() {
  const { id } = useParams()
  const { items, failed } = useProjects()
  const project = items?.find((p) => p.id === id)
  useTitle(project?.name ?? 'Projects')

  return (
    <>
      <PageHead title={project?.name ?? ''} intro={project?.subtitle} glyph={project?.areas[0] ?? 'projects'}>
        <Link className="link inline-block mb-6" to="/projects">All projects</Link>
      </PageHead>
      <div className="wrap page-body">
      <Loaded items={items && (project ? [project] : [])} failed={failed} empty="This project is no longer listed.">
        {([p]) => {
          const facts: [string, string | undefined][] = [
            ['Type', p.category],
            ['Status', p.ongoing ? 'Ongoing' : 'Completed'],
            ['Period', p.period],
            ['Supervisor', p.supervisor],
            ['Co-supervisor', p.coSupervisor],
            ['Industry advisor', p.industryAdvisor],
            ['Funded by', p.funder],
            ['Program', p.programme],
            ['Grant', p.amount],
          ]
          return (
            <div className="detail">
              <div>
                {p.cover && <img ref={revealImage} className="halftone" src={p.cover} alt={`${p.name} project poster`} onError={(e) => (e.currentTarget.hidden = true)} />}
                <p>{p.description}</p>
              </div>
              <dl className="facts">
                {facts.map(([label, value]) => value && (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                {p.team.length > 0 && (
                  <div>
                    <dt>Team</dt>
                    {p.team.map((name) => <dd key={name}>{name}</dd>)}
                  </div>
                )}
              </dl>
            </div>
          )
        }}
      </Loaded>
      </div>
    </>
  )
}
