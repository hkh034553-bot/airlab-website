import { flushSync } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import Cover from '../components/Cover'
import { Loaded, Page } from '../components/Page'
import { AREAS, PROJECTS_PUNCHLINE } from '../content/site'
import type { Project } from '../content/normalize'
import { motionOK } from '../lib/motion'
import { useProjects } from '../lib/collections'

const CATEGORIES = ['Funded', 'R&D', 'Undergraduate', 'Postgraduate']

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link className="card" to={`/projects/${project.id}`} style={{ viewTransitionName: `project-${project.id.replace(/[^\w-]/g, '_')}` }}>
      <Cover src={project.cover} />
      <h3>{project.name}</h3>
      {project.subtitle && <p>{project.subtitle}</p>}
    </Link>
  )
}

export default function Projects() {
  const { items, failed } = useProjects()
  const [params, setParams] = useSearchParams()
  const area = AREAS.find((a) => a.key === params.get('area'))
  const category = CATEGORIES.find((c) => c === params.get('type'))

  /** Cards that stay glide to their new places; the others fade. */
  const choose = (type?: string) => {
    const apply = () => setParams(type ? { type } : {}, { replace: true })
    if (motionOK() && document.startViewTransition) document.startViewTransition(() => flushSync(apply))
    else apply()
  }

  return (
    <Page title="Projects" glyph={area?.key ?? 'projects'} intro={PROJECTS_PUNCHLINE}>
      {area ? (
        <div className="section-head">
          <h2>{area.name}</h2>
          <Link className="link" to="/projects">All projects</Link>
        </div>
      ) : (
        <div className="tabs" role="group" aria-label="Project type">
          {[undefined, ...CATEGORIES].map((c) => (
            <button key={c ?? 'all'} type="button" aria-pressed={c === category} onClick={() => choose(c)}>
              {c ?? 'All'}
            </button>
          ))}
        </div>
      )}
      <Loaded items={items} failed={failed} empty="No projects have been published yet.">
        {(projects) => {
          const shown = projects.filter((p) => (area ? p.areas.includes(area.key) : !category || p.category === category))
          return shown.length ? (
            <div className="cards">{shown.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
          ) : (
            <p className="note">No {area ? 'projects in this area' : `${category} projects`.replace(/^[A-Z](?=[a-z])/, (l) => l.toLowerCase())} have been published yet.</p>
          )
        }}
      </Loaded>
    </Page>
  )
}
