import type { PointerEvent } from 'react'
import { motionOK, revealImage } from '../lib/motion'

const TILT = 3.5 // degrees, at the edge of the picture

/** A card's picture. Pointing at the card washes it with purple, shows "View details" and tilts it towards the pointer. */
export default function Cover({ src }: { src?: string }) {
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !motionOK()) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    e.currentTarget.style.setProperty('--tilt', `rotateX(${(-y * 2 * TILT).toFixed(2)}deg) rotateY(${(x * 2 * TILT).toFixed(2)}deg)`)
  }
  return (
    <div className="card-frame" onPointerMove={tilt} onPointerLeave={(e) => e.currentTarget.style.removeProperty('--tilt')}>
      <div className="card-cover">
        {src && <img ref={revealImage} className="halftone" src={src} alt="" loading="lazy" onError={(e) => (e.currentTarget.hidden = true)} />}
        <span className="card-cue" aria-hidden="true"><span>View details</span></span>
      </div>
    </div>
  )
}
