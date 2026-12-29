import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import Turnstile, { TURNSTILE_SITE_KEY } from '../components/Turnstile'
import { AREAS } from '../content/site'
import { useVacancySettings } from '../lib/vacancy'

const POSITIONS = ['Undergraduate researcher', 'Graduate research assistant (MS or PhD)', 'Visiting researcher']
const PROGRAMS = ['BS, 1st or 2nd year', 'BS, 3rd or 4th year', 'MS', 'PhD', 'Not currently enrolled']
const MAX_CV = 4 * 1024 * 1024

const withProtocol = (link: string) => link && `https://${link.replace(/^https?:\/\//i, '')}`

export default function Apply() {
  const { settings, failed } = useVacancySettings()
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')
  const messageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error || state === 'sent') messageRef.current?.focus()
  }, [error, state])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    setError('')

    const cv = form.get('cv') as File
    if (cv.size > MAX_CV) return setError('Your CV is larger than 4 MB. Please attach a smaller PDF.')
    if (TURNSTILE_SITE_KEY && !token) return setError('Please complete the verification above the button.')

    const link = withProtocol(field('link'))
    const body = new FormData()
    for (const name of ['name', 'email', 'phone', 'university', 'rollNo', 'department', 'program', 'track', 'statement', 'website']) body.set(name, field(name))
    body.set('degreeYear', field('program'))
    body.set('designation', field('position'))
    body.set('positionTitle', field('position'))
    body.set('resumeUrl', link)
    // The notification email shows only these two of the optional fields.
    body.set('github', link)
    body.set('coverNote', `[${field('position')}, ${field('track')}] ${field('statement')}`.slice(0, 3000))
    if (cv.size) body.set('cv', cv)
    if (token) body.set('turnstileToken', token)

    setState('sending')
    try {
      const res = await fetch('/api/applications', { method: 'POST', body })
      if (res.ok) return setState('sent')
      const data = await res.json().catch(() => null)
      const details: { path?: string; message?: string }[] = Array.isArray(data?.details) ? data.details : []
      const badLink = details.some((d) => d.path === 'github')
      setError((badLink ? 'Please correct the GitHub, LinkedIn or portfolio link, or leave it empty.' : details.map((d) => d.message).filter(Boolean).join('. ')) || data?.error || 'Your application could not be sent. Please try again.')
    } catch {
      setError('Your application could not be sent. Check your connection and try again.')
    }
    setState('idle')
    setToken('')
    setAttempt((a) => a + 1)
  }

  if (state === 'sent')
    return (
      <Page title="Application sent" glyph="apply">
        <div ref={messageRef} tabIndex={-1} className="outline-none">
          <p className="mb-8 text-lg">Thank you. The lab will review your application and reply by email.</p>
          <Link className="btn" to="/">Go to the home page</Link>
        </div>
      </Page>
    )

  if (!settings || settings.status === 'Closed')
    return (
      <Page title="Apply" glyph="apply">
        {settings ? (
          <p className="note">{settings.closedMessage}</p>
        ) : failed ? (
          <p className="note" role="alert">The application form is not available right now. Please try again shortly.</p>
        ) : (
          <p className="loading" role="status">Loading</p>
        )}
      </Page>
    )

  return (
    <Page title="Apply" glyph="apply">
      <form className="form" onSubmit={submit}>
        <div>
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" required maxLength={120} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required maxLength={254} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="phone">Phone or WhatsApp</label>
          <input id="phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="university">University</label>
          <input id="university" name="university" required maxLength={200} defaultValue="NED University of Engineering and Technology" autoComplete="organization" />
        </div>
        <div>
          <label htmlFor="department">Department</label>
          <input id="department" name="department" required maxLength={100} />
        </div>
        <div>
          <label htmlFor="rollNo">Roll number <span className="hint">(if enrolled)</span></label>
          <input id="rollNo" name="rollNo" maxLength={100} />
        </div>
        <div>
          <label htmlFor="program">Program</label>
          <select id="program" name="program" required defaultValue="">
            <option value="" disabled>Choose one</option>
            {PROGRAMS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="position">Position</label>
          <select id="position" name="position" required defaultValue="">
            <option value="" disabled>Choose one</option>
            {POSITIONS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="full">
          <label htmlFor="track">Research area</label>
          <select id="track" name="track" required defaultValue="">
            <option value="" disabled>Choose one</option>
            {AREAS.map((a) => <option key={a.key}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cv">CV <span className="hint">(optional, PDF up to 4 MB)</span></label>
          <input id="cv" name="cv" type="file" accept="application/pdf,.pdf" />
        </div>
        <div>
          <label htmlFor="link">GitHub, LinkedIn or portfolio <span className="hint">(optional)</span></label>
          <input id="link" name="link" maxLength={500} inputMode="url" autoComplete="url" />
        </div>
        <div className="full">
          <label htmlFor="statement">Why do you want to join? <span className="hint">(optional)</span></label>
          <textarea data-lenis-prevent id="statement" name="statement" rows={5} maxLength={2800} />
        </div>
        <div className="trap" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        {TURNSTILE_SITE_KEY && <div className="full"><Turnstile key={attempt} onToken={setToken} /></div>}
        {error && <div ref={messageRef} tabIndex={-1} role="alert" className="error full">{error}</div>}
        <div className="full">
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send application'}</button>
        </div>
      </form>
    </Page>
  )
}
