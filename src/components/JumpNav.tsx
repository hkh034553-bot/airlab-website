import { useEffect, useRef, useState } from 'react'
import { glideTo } from '../lib/motion'

/** Where a section's top comes to rest: below the header and this row. */
const OFFSET = 148

/**
 * Glides to a section, then checks that it arrived: photos that load on the way make the page
 * longer, which moves the section. Any scrolling by the visitor ends it.
 */
function goTo(id: string) {
  const stop = new AbortController()
  const quit = () => stop.abort()
  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(event, quit, { passive: true, signal: stop.signal })
  const aim = (tries: number) => {
    const section = document.getElementById(id)
    if (stop.signal.aborted || !section || !tries) return quit()
    const off = section.getBoundingClientRect().top - OFFSET
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
    if (Math.abs(off) < 6 || (off > 0 && atEnd)) return quit()
    glideTo(off + window.scrollY)
    window.setTimeout(() => aim(tries - 1), 750)
  }
  aim(8)
  return quit
}

/** A row of buttons that jumps to each section of a long page and shows which one is on screen. */
export default function JumpNav({ label, sections }: { label: string; sections: { id: string; name: string }[] }) {
  const ref = useRef<HTMLElement>(null)
  const cancel = useRef(() => {})
  const [active, setActive] = useState(sections[0]?.id)
  const ids = sections.map((s) => s.id).join('|')

  useEffect(() => {
    const check = () => {
      const page = document.documentElement
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 4
      const passed = ids.split('|').filter((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        return top !== undefined && (atEnd ? top < window.innerHeight : top < Math.max(OFFSET + 8, window.innerHeight * 0.4))
      })
      setActive(passed.at(-1) ?? ids.split('|')[0])
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [ids])

  useEffect(() => () => cancel.current(), [])

  // On phones the row scrolls sideways, so keep the current button in view.
  useEffect(() => {
    const row = ref.current
    const button = row?.querySelector<HTMLElement>('[aria-current]')
    if (row && button) row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])

  if (sections.length < 2) return null
  return (
    <nav ref={ref} className="tabs jump" aria-label={label}>
      {sections.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-current={id === active ? 'true' : undefined}
          onClick={(e) => {
            const section = document.getElementById(id)
            if (!section) return
            cancel.current()
            cancel.current = goTo(id)
            // From the keyboard, continue from the section itself.
            if (e.detail === 0) section.focus({ preventScroll: true })
          }}
        >
          {name}
        </button>
      ))}
    </nav>
  )
}
