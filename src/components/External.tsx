import type { ReactNode } from 'react'
import { safeHref } from '../lib/safeUrl'

/** A link to another site. Renders plain text if the stored address is missing or unsafe. */
export default function External({ href, className, label, children }: { href?: string; className?: string; label?: string; children: ReactNode }) {
  const safe = safeHref(href)
  if (!safe) return <>{children}</>
  return (
    <a href={safe} className={className} aria-label={label} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
