import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useVacancySettings } from '../lib/vacancy'
import Turnstile, { TURNSTILE_SITE_KEY } from './Turnstile'

/** The questions and choices of the lab's form. The choices are stored as written, so keep them the same. */
const POSITIONS = [
  'Undergraduate Researcher',
  'Graduate Research Assistant (MS / PhD)',
  'NLP & Large Language Models Researcher',
  'Computer Vision & Edge AI Researcher',
  'Autonomous Robotics & SLAM Engineer',
  'Software Development & AI Systems Engineer',
  'Clinical AI & Healthcare Data Researcher',
  'Visiting Researcher',
]
const PROGRAMS = ['Undergraduate BS (3rd/4th Year)', 'Undergraduate BS (1st/2nd Year)', 'Postgraduate MS Candidate', 'Doctoral PhD Scholar']
const TRACKS = [
  'Foundational LLMs & Urdu NLP',
  'Adversarial AI & Robustness',
  'Cyber & Security Intelligence',
  'Software Development & AI Systems',
  'Edge AI & Low-Power Embedded Vision',
  'Autonomous Robotics & Aerial SLAM',
  'AI Safety, Interpretability & Alignment',
  'Healthcare & Clinical Multimodal AI',
]
const UNIVERSITY = 'NED University of Engineering & Technology'
const MAX_CV = 4 * 1024 * 1024

const withProtocol = (link: string) => link && `https://${link.replace(/^https?:\/\//i, '')}`

function Field({ label, required, hint, full, children }: { label: string; required?: boolean; hint?: string; full?: boolean; children: ReactNode }) {
  return (
    <label className={full ? 'full' : undefined}>
      <span className="field-name">
        {label}
        {required && <span aria-hidden="true"> *</span>}
        {hint && <span className="hint"> ({hint})</span>}
      </span>
      {children}
    </label>
  )
}

const options = (values: string[]) => values.map((v) => <option key={v}>{v}</option>)

interface Sent {
  name: string
  rollNo: string
  email: string
  position: string
  department: string
  track: string
}

/** The application form, shown on /apply and in the dialog (`onClose` is set only there). */
export default function ApplyForm({ onClose, onSent }: { onClose?: () => void; onSent?: () => void }) {
  const { settings, failed } = useVacancySettings()
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<Sent | null>(null)
  const [error, setError] = useState('')
  const [hasCv, setHasCv] = useState(false)
  const cvRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error || sent) messageRef.current?.focus()
  }, [error, sent])

  const clearCv = () => {
    if (cvRef.current) cvRef.current.value = ''
    setHasCv(false)
  }
  /** Checked as soon as it is chosen, so a file that cannot be sent never blocks the form. */
  const checkCv = () => {
    const file = cvRef.current?.files?.[0]
    setError('')
    setHasCv(Boolean(file))
    if (!file || (file.size <= MAX_CV && /\.pdf$/i.test(file.name))) return
    clearCv()
    setError(file.size > MAX_CV ? 'That file is larger than 4 MB. Please choose a smaller PDF, or paste a link to it instead.' : 'Please choose a PDF file.')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    setError('')

    const cv = form.get('cv') as File
    if (TURNSTILE_SITE_KEY && !token) return setError('Please complete the verification before submitting.')

    const link = withProtocol(field('link'))
    const body = new FormData()
    for (const name of ['name', 'email', 'phone', 'rollNo', 'department', 'program', 'track', 'statement', 'website']) body.set(name, field(name))
    body.set('university', UNIVERSITY)
    body.set('degreeYear', field('program'))
    body.set('designation', field('position'))
    body.set('positionTitle', field('position'))
    body.set('resumeUrl', link)
    // The notification email shows only these two of the optional fields.
    body.set('github', link)
    body.set('coverNote', `[Designation: ${field('position')} | Track: ${field('track')}] ${field('statement')}`.slice(0, 3000))
    if (cv.size) body.set('cv', cv)
    if (token) body.set('turnstileToken', token)

    setSending(true)
    try {
      const res = await fetch('/api/applications', { method: 'POST', body })
      if (res.ok) {
        setSent({ name: field('name'), rollNo: field('rollNo'), email: field('email'), position: field('position'), department: field('department'), track: field('track') })
        onSent?.()
        return
      }
      const data = await res.json().catch(() => null)
      const details: { path?: string; message?: string }[] = Array.isArray(data?.details) ? data.details : []
      const badLink = details.some((d) => d.path === 'github')
      setError((badLink ? 'Please correct the GitHub or portfolio link, or leave it empty.' : details.map((d) => d.message).filter(Boolean).join('. ')) || data?.error || 'Your application could not be sent. Please try again.')
    } catch {
      setError('Your application could not be sent. Check your connection and try again.')
    } finally {
      setSending(false)
    }
    setToken('')
    setAttempt((a) => a + 1)
  }

  if (sent)
    return (
      <div className="apply">
        <div ref={messageRef} tabIndex={-1} className="apply-body outline-none" data-lenis-prevent={onClose && true}>
          <h3 className="mb-2">Application submitted</h3>
          <p className="mb-6">Thank you for applying to the Artificial Intelligence Research Lab at NED University. The lab will review your application and contact you at <strong>{sent.email}</strong>.</p>
          <dl className="note apply-summary">
            <dt>Applicant</dt><dd>{sent.name} ({sent.rollNo})</dd>
            <dt>Position</dt><dd>{sent.position}</dd>
            {sent.department && <><dt>Department</dt><dd>{sent.department}</dd></>}
            <dt>Research track</dt><dd>{sent.track}</dd>
          </dl>
        </div>
        {onClose && <div className="apply-foot"><button type="button" className="btn" onClick={onClose}>Done</button></div>}
      </div>
    )

  if (!settings || settings.status === 'Closed')
    return (
      <div className="apply">
        <div className="apply-body">
          {settings ? (
            <p className="note">{settings.closedMessage}</p>
          ) : failed ? (
            <p className="note" role="alert">The application form is not available right now. Please try again shortly.</p>
          ) : (
            <p className="loading" role="status">Loading</p>
          )}
        </div>
      </div>
    )

  return (
    <form className="apply" onSubmit={submit}>
      <div className="apply-body form" data-lenis-prevent={onClose && true}>
        <Field label="Position / designation applied for" required full>
          <select name="position" required>{options(POSITIONS)}</select>
        </Field>
        <Field label="Full name" required>
          <input name="name" required maxLength={120} autoComplete="name" placeholder="e.g. Muhammad Ali" />
        </Field>
        <Field label="Email address" required>
          <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="yourname@cloud.neduet.edu.pk" />
        </Field>
        <Field label="Roll / reg number" required>
          <input name="rollNo" required maxLength={100} placeholder="e.g. CS-2022045" />
        </Field>
        <Field label="Phone / WhatsApp" required>
          <input name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="e.g. 03001234567" />
        </Field>
        <Field label="Academic program">
          <select name="program">{options(PROGRAMS)}</select>
        </Field>
        <Field label="Department">
          <input name="department" maxLength={100} defaultValue="Computer Science & IT" placeholder="e.g. Computer Science & IT" />
        </Field>
        <Field label="Primary research track of interest" required full>
          <select name="track" required>{options(TRACKS)}</select>
        </Field>
        <div>
          <Field label="Upload resume" hint="PDF, max 4 MB">
            <input ref={cvRef} name="cv" type="file" accept="application/pdf,.pdf" onChange={checkCv} />
          </Field>
          {hasCv && <button type="button" className="link" onClick={clearCv}>Remove file</button>}
        </div>
        <Field label="GitHub / portfolio link">
          <input name="link" maxLength={490} inputMode="url" autoComplete="url" placeholder="https://github.com/..." />
        </Field>
        <Field label="Brief statement of interest / past projects" full>
          <textarea data-lenis-prevent name="statement" rows={4} maxLength={2800} placeholder="Relevant technical skills, projects or research interests" />
        </Field>
        <label className="trap" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        {TURNSTILE_SITE_KEY && <div className="full"><Turnstile key={attempt} onToken={setToken} /></div>}
      </div>
      <div className="apply-foot">
        {error && <div ref={messageRef} tabIndex={-1} role="alert" className="error">{error}</div>}
        <p>Applications open, reviewed on a rolling basis</p>
        {onClose && <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>}
        <button className="btn" disabled={sending}>{sending ? 'Submitting' : 'Submit application'}</button>
      </div>
    </form>
  )
}
