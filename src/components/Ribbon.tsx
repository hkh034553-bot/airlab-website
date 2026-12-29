import { Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CONTACT } from '../content/site'
import { useVacancySettings } from '../lib/vacancy'

const LAB = 'Artificial Intelligence Research Lab — Department of CSIT, NED University of Engineering & Technology'

/** The scrolling announcement above the header. Its text comes from the admin panel. */
export default function Ribbon() {
  const { settings } = useVacancySettings()
  const closed = settings?.status === 'Closed'
  const label = closed && /open/i.test(settings.ribbonLabel) ? 'Applications Closed:' : settings?.ribbonLabel

  const line = (
    <>
      {settings && (
        <>
          <strong data-closed={closed}>{label}</strong>
          <span>{closed ? settings.closedMessage : settings.ribbonText}</span>
          <i />
        </>
      )}
      <span>{LAB}</span>
      <i />
    </>
  )

  return (
    <aside className="ribbon" aria-label="Announcement">
      <div className="wrap">
        <Link className="ribbon-view" to="/apply" draggable={false}>
          <span className="ribbon-track">
            <span>{line}</span>
            <span aria-hidden="true">{line}</span>
          </span>
        </Link>
        <div className="ribbon-links">
          <a href={`mailto:${CONTACT.email}`}><Mail aria-hidden="true" />{CONTACT.email}</a>
          <a href={CONTACT.department} target="_blank" rel="noopener noreferrer">NED University</a>
        </div>
      </div>
    </aside>
  )
}
