import JumpNav from '../components/JumpNav'
import { Loaded, Page } from '../components/Page'
import Person from '../components/Person'
import { revealImage } from '../lib/motion'
import { usePerformers } from '../lib/collections'

const sectionId = (id: string) => `month-${id.replace(/\W+/g, '-')}`

export default function Performers() {
  const { items, failed } = usePerformers()
  return (
    <Page title="Performers of the month" glyph="performers">
      <Loaded items={items} failed={failed} empty="No performers have been published yet.">
        {(months) => (
          <>
            <JumpNav label="Months" sections={months.map((m) => ({ id: sectionId(m.id), name: m.month }))} />
            <div className="stack">
              {months.map((m) => (
                <section key={m.id} id={sectionId(m.id)} tabIndex={-1} className="month">
                  {m.photos[0] && <img ref={revealImage} className="halftone" src={m.photos[0]} alt={`Performer of the month award, ${m.month}`} loading="lazy" />}
                  <div>
                    <h2>{m.month}</h2>
                    <div className="people">{m.people.map((p) => <Person key={p.id} person={p} />)}</div>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </Loaded>
    </Page>
  )
}
