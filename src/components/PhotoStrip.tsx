import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

/** The five photos from the first site's slideshow, with three from the gallery. `at` keeps the subject in the crop. */
const PHOTOS = [
  { src: '/carousel-images/6530466a-3815-4434-a181-85e97c3ae385.jpg', at: '50% 70%' },
  { src: '/gallery/2fd3d390-40da-430f-bb33-6fae568577b3.jpg', at: '50% 40%' },
  { src: '/carousel-images/cb2f092f-f6df-418b-b84c-04085f274522.jpg', at: '50% 34%' },
  { src: '/carousel-images/a4ddd83a-92b4-4c4a-abaa-fd36bff46d3b.jpg', at: '50% 78%' },
  { src: '/gallery/060415af-6c88-4507-be6f-72c298e9f831.jpg', at: '50% 30%' },
  { src: '/carousel-images/6a392586-ef4f-41db-9be7-cee1a0018f1f.jpg', at: '50% 52%' },
  { src: '/gallery/9649e8d0-f077-452c-a10c-38b6a724406f.jpg', at: '50% 60%' },
  { src: '/carousel-images/adc711cf-26d5-4a13-ac9f-4e29f0cf13d7.jpg', at: '50% 52%' },
]

const SECONDS = 6 // for the strip to move on by one photo
const RATIO = 1.42 // width of a photo, by its height
const GAP = 0.05
const SLICES = 8 // flat strips that make up one curved photo
const BEND = (50 * Math.PI) / 180 // how far round the strip has turned at the edge of the screen
const CAMERA = 1.6 // viewing distance, in radii
/** How much larger the ends look than the centre, so the photos can fill the height exactly. */
const SWELL = CAMERA / (CAMERA - 1 + Math.cos(BEND))

const degrees = (radians: number) => (radians * 180) / Math.PI

/** Sizes in pixels and angles in degrees for a strip of this size. */
function arrange(width: number, height: number) {
  const tall = height / SWELL
  const radius = (width * (CAMERA - 1 + Math.cos(BEND))) / (2 * CAMERA * Math.sin(BEND))
  const unit = degrees(tall / radius) // the turn covered by one photo-height
  const pitch = (RATIO + GAP) * unit
  const limit = degrees(BEND) + (RATIO * unit) / 2 // where a photo has fully left the screen
  // At least one photo spare on each side, so a photo only ever changes out of sight.
  const count = Math.min(24, Math.ceil((2 * limit) / pitch) + 1)
  return { tall, wide: tall * RATIO, radius, unit, count, sweep: (count * pitch) / 2, limit }
}

/**
 * The lab photo slideshow: a row of photos streaming around the inside of a curve.
 * Browsers cannot bend a box, so each photo is cut into narrow flat strips set along the curve.
 * All movement is one CSS animation per photo, so it costs no script time.
 */
export default function PhotoStrip({ playing }: { playing: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const orbit = `orbit-${useId().replace(/\W/g, '')}`
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [visible, setVisible] = useState(true)
  const [laps, setLaps] = useState<Record<number, number>>({})

  useEffect(() => {
    if (!ref.current) return
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width: Math.round(width), height: Math.round(height) })
    })
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    resize.observe(ref.current)
    watch.observe(ref.current)
    return () => {
      resize.disconnect()
      watch.disconnect()
    }
  }, [])

  const { tall, wide, radius, unit, count, sweep, limit } = arrange(size.width || 1, size.height || 1)
  useEffect(() => setLaps({}), [count])

  /** Out to the centre of the curve, round it, and back: the place on the curve at this angle. */
  const turn = (angle: number) => `translateZ(${radius}px) rotateY(${angle.toFixed(3)}deg) translateZ(${-radius}px)`
  const hidden = Math.max(0, ((sweep - limit) / (2 * sweep)) * 100)
  const slice = wide / SLICES

  return (
    <Link ref={ref} className="strip" to="/gallery" aria-label="Lab photos, open the gallery" data-playing={playing && visible} draggable={false}>
      {size.width > 0 && (
        <>
          <style>
            {`@keyframes ${orbit}{from{transform:${turn(-sweep)}}to{transform:${turn(sweep)}}0%,${hidden}%,${100 - hidden}%,100%{visibility:hidden}${hidden + 0.01}%,${100 - hidden - 0.01}%{visibility:visible}}`}
          </style>
          {/* A new number of photos means new spacing, so all of them start again together. */}
          <span key={count} className="strip-view" style={{ perspective: radius * CAMERA }}>
            {Array.from({ length: count }, (_, i) => {
              const order = count - 1 - i
              const photo = PHOTOS[((laps[i] ?? 0) * count + order) % PHOTOS.length]
              return (
                <span
                  key={i}
                  className="strip-photo"
                  style={{ width: wide, height: tall, margin: `${-tall / 2}px 0 0 ${-wide / 2}px`, animation: `${orbit} 1s linear ${-i * SECONDS}s infinite`, '--loop': `${count * SECONDS}s` } as CSSProperties}
                  // A photo takes its next picture each time it comes round, while it is out of sight.
                  onAnimationIteration={(e) => {
                    const lap = Math.round(e.elapsedTime / (count * SECONDS))
                    setLaps((all) => (all[i] === lap ? all : { ...all, [i]: lap }))
                  }}
                >
                  {Array.from({ length: SLICES }, (_, k) => (
                    <span
                      key={k}
                      style={{
                        left: (wide - slice) / 2,
                        // One pixel of overlap, so no gap opens between strips.
                        width: k === SLICES - 1 ? slice : slice + 1,
                        transform: turn((RATIO / 2 - ((k + 0.5) * RATIO) / SLICES) * unit),
                      }}
                    >
                      <img src={photo.src} alt="" draggable={false} decoding="async" style={{ left: -k * slice, width: wide, height: tall, objectPosition: photo.at }} />
                    </span>
                  ))}
                </span>
              )
            })}
          </span>
        </>
      )}
    </Link>
  )
}
