import { useEffect } from 'react'
import { useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import External from '../components/External'
import { Loaded, Page } from '../components/Page'
import Person from '../components/Person'
import Rise from '../components/Rise'
import { TEAM_LINE, TEAM_PUNCHLINE } from '../content/site'
import { glideTo } from '../lib/motion'
import { useFormerInterns, useTeam } from '../lib/collections'

/** Section order. A section appears once someone is in that category in the admin panel. */
const GROUPS: [category: string, heading: string][] = [
  ['Faculty', 'Faculty members'],
  ['Postgraduate', 'Postgraduate students'],
  ['Undergraduate', 'Undergraduate students'],
  ['Research Interns', 'Research interns'],
  ['Alumni', 'Alumni'],
]

// The menu links to a group, using the same addresses as the current site.
const TABS: Record<string, string> = { faculty: 'Faculty', interns: 'Research Interns', previous: 'former' }

export default function Team() {
  const { items, failed } = useTeam()
  const { items: former } = useFormerInterns()
  const [params] = useSearchParams()
  const tab = TABS[params.get('tab') ?? '']
  const { key } = useLocation()
  const returning = useOutletContext<boolean>()

  const ready = Boolean(items && (tab !== 'former' || former))
  useEffect(() => {
    if (!tab || !ready || returning) return
    // Faculty come first, so the top of the page is the right place for them.
    const section = tab !== 'Faculty' && document.getElementById(`team-${tab}`)
    glideTo(section ? section.getBoundingClientRect().top + window.scrollY - 110 : 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` repeats the scroll when the same link is chosen again
  }, [key, tab, ready])

  return (
    <Page title={TEAM_PUNCHLINE} glyph="team" intro={TEAM_LINE}>
      <Loaded items={items} failed={failed} empty="No team members have been published yet.">
        {(team) => (
          <div className="stack">
            {GROUPS.map(([category, heading]) => {
              const members = team.filter((m) => m.group === category)
              return members.length > 0 && (
                <section key={category} id={`team-${category}`}>
                  <Rise className="mb-10">{heading}</Rise>
                  <div className="people">
                    {members.map((m) => <Person key={m.id} person={m} />)}
                  </div>
                </section>
              )
            })}
            {!!former?.length && (
              <section id="team-former">
                <Rise className="mb-8">Former interns</Rise>
                <ul className="names">
                  {former.map((f) => (
                    <li key={f.id}><External href={f.linkedin} className="link" label={`${f.name} on LinkedIn`}>{f.name}</External></li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </Loaded>
    </Page>
  )
}
