import { Fragment, type CSSProperties } from 'react'
import { scrubEnter } from '../lib/motion'

/** A statement that fills with colour word by word as it is scrolled into view. */
export default function Fill({ children }: { children: string }) {
  const words = children.split(' ')
  return (
    <p ref={scrubEnter} className="fill" style={{ '--n': words.length } as CSSProperties}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span style={{ '--i': i } as CSSProperties}>{word}</span>
        </Fragment>
      ))}
    </p>
  )
}
