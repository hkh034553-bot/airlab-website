import External from '../components/External'
import { Loaded, Page } from '../components/Page'
import { useGrants } from '../lib/collections'

export default function Grants() {
  const { items, failed } = useGrants()
  return (
    <Page title="Grants" glyph="grants">
      <Loaded items={items} failed={failed} empty="No grants have been published yet.">
        {(grants) => (
          <div className="stack">
            {grants.map((g) => (
              <article key={g.id} className="detail">
                <div>
                  <h2 className="mb-5">{g.title}</h2>
                  <p>{g.description}</p>
                </div>
                <dl className="facts">
                  <div>
                    <dt>Funded by</dt>
                    <dd><External href={g.url} className="link">{g.funder}</External></dd>
                  </div>
                  {([['Program', g.programme], ['Grant', g.amount], ['Period', g.period], ['Supervisor', g.supervisor]] as const).map(
                    ([label, value]) => value && (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </article>
            ))}
          </div>
        )}
      </Loaded>
    </Page>
  )
}
