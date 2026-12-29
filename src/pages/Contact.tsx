import { Page } from '../components/Page'
import { CONTACT } from '../content/site'
import { revealImage } from '../lib/motion'

export default function Contact() {
  return (
    <Page title="Contact" glyph="contact">
      <div className="split !items-start">
        <dl className="facts text-lg">
          <div>
            <dt>{CONTACT.person}</dt>
            <dd><a className="link break-words" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd>
          </div>
          <div>
            <dt>Department phone</dt>
            <dd><a className="link" href={CONTACT.phoneHref}>{CONTACT.phone}</a></dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>
              {CONTACT.address.map((line) => <div key={line}>{line}</div>)}
              <a className="link inline-block mt-2" href={CONTACT.map} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </dd>
          </div>
        </dl>
        <img ref={revealImage} className="halftone" src="/carousel-images/cb2f092f-f6df-418b-b84c-04085f274522.jpg" alt="The AI Research Lab sign at the lab entrance" width="960" height="1280" />
      </div>
    </Page>
  )
}
