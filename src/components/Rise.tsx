import { Fragment, type CSSProperties, type ElementType } from 'react'
import { reveal } from '../lib/motion'

/** A heading whose words rise into place, one after another, when it is first seen. */
export default function Rise({ as: Tag = 'h2', children, className = '' }: { as?: ElementType; children: string; className?: string }) {
  return (
    <Tag ref={reveal} className={`rise ${className}`}>
      {children.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span><span style={{ '--i': i } as CSSProperties}>{word}</span></span>
        </Fragment>
      ))}
    </Tag>
  )
}
