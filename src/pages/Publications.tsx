import { useLocation, useNavigate } from 'react-router-dom'
import Cover from '../components/Cover'
import External from '../components/External'
import { Loaded, Page } from '../components/Page'
import { reveal } from '../lib/motion'
import { useBlogs, usePapers } from '../lib/collections'

function Papers() {
  const { items, failed } = usePapers()
  return (
    <Loaded items={items} failed={failed} empty="No papers have been published yet.">
      {(papers) => (
        <ul className="rows">
          {papers.map((p) => (
            <li key={p.id} ref={reveal} className="paper">
              <span>{p.year || ''}</span>
              <div>
                <h3><External href={p.link}>{p.title}</External></h3>
                <p>{p.authors}</p>
                {p.venue && <p>{p.venue}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Loaded>
  )
}

function Blogs() {
  const { items, failed } = useBlogs()
  return (
    <Loaded items={items} failed={failed} empty="No blogs have been published yet.">
      {(blogs) => (
        <ul className="cards">
          {blogs.map((b) => (
            <li key={b.id}>
              <External href={b.link} className="card">
                <Cover src={b.image} />
                <h3>{b.title}</h3>
                <p>{b.author}</p>
                <p>{b.date}</p>
              </External>
            </li>
          ))}
        </ul>
      )}
    </Loaded>
  )
}

export default function Publications() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const onBlogs = pathname.startsWith('/blogs')
  return (
    <Page title={onBlogs ? 'Blogs' : 'Research papers'} glyph={onBlogs ? 'blogs' : 'papers'}>
      <div className="tabs" role="group" aria-label="Papers or blogs">
        <button type="button" aria-pressed={!onBlogs} onClick={() => navigate('/publications')}>Research papers</button>
        <button type="button" aria-pressed={onBlogs} onClick={() => navigate('/blogs')}>Blogs</button>
      </div>
      {onBlogs ? <Blogs /> : <Papers />}
    </Page>
  )
}
