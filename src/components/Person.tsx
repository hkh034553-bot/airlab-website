import type { Member } from '../content/normalize'
import { revealImage } from '../lib/motion'
import External from './External'

export default function Person({ person }: { person: Pick<Member, 'name' | 'focus' | 'image' | 'linkedin'> & Partial<Member> }) {
  const { name, role, focus, image, email, linkedin, profile } = person
  return (
    <article className="person">
      <img
        ref={revealImage}
        className="portrait halftone"
        src={image ?? '/placeholder-avatar.svg'}
        alt={image ? name : ''}
        decoding="async"
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = '/placeholder-avatar.svg'
        }}
      />
      <div>
        <h3>{name}</h3>
        {role && <p>{role}</p>}
        {focus && <p className="focus">{focus}</p>}
        <div className="person-links">
          {email && <a className="link" href={`mailto:${email}`} aria-label={`Email ${name}`}>Email</a>}
          {linkedin && <External className="link" href={linkedin} label={`${name} on LinkedIn`}>LinkedIn</External>}
          {profile && (
            <External className="link" href={profile} label={`${name}, ${/\.pdf$/i.test(profile) ? 'CV' : 'profile'}`}>
              {/\.pdf$/i.test(profile) ? 'CV' : 'Profile'}
            </External>
          )}
        </div>
      </div>
    </article>
  )
}
