import Lenis from 'lenis'
import { useEffect, useState } from 'react'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
export const motionOK = () => !reduced.matches

/** Hidden "before" states in the CSS apply only under .motion, so nothing is ever hidden without it. */
const root = document.documentElement
const mark = () => root.classList.toggle('motion', motionOK())
mark()
reduced.addEventListener('change', mark)

/* ---------- Reveals: ref callbacks that set data-in once, when the element is first seen ---------- */

const seen = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting && boundingClientRect.top >= 0) continue
      target.setAttribute('data-in', '')
      seen.unobserve(target)
    }
  },
  { rootMargin: '0px 0px -10% 0px' },
)

export const reveal = (el: Element | null) => {
  if (!el) return
  seen.observe(el)
  return () => seen.unobserve(el)
}

/** Images wait until they have loaded, so the dots never open onto an empty box. */
export const revealImage = (img: HTMLImageElement | null) => {
  if (!img) return
  const start = () => seen.observe(img)
  const finish = (e: TransitionEvent) => e.propertyName === '--dot-r' && img.setAttribute('data-done', '')
  img.addEventListener('transitionend', finish)
  if (img.complete) start()
  else {
    img.addEventListener('load', start, { once: true })
    img.addEventListener('error', start, { once: true })
  }
  return () => {
    seen.unobserve(img)
    img.removeEventListener('load', start)
    img.removeEventListener('error', start)
    img.removeEventListener('transitionend', finish)
  }
}

/* ---------- Scroll progress: one listener for every scroll-driven element ---------- */

type Track = 'enter' | 'leave' | 'pinned'
const tracked = new Map<Element, { track: Track; update: (p: number) => void; last: number }>()
let queued = 0

const measure = () => {
  queued = 0
  const view = window.innerHeight
  for (const [el, item] of tracked) {
    const { top, height } = el.getBoundingClientRect()
    const raw =
      item.track === 'enter' ? (view - top) / Math.min(height + view * 0.35, view * 0.95) // first seen → comfortably in view
      : item.track === 'leave' ? -top / height // top edge at the top → scrolled past
      : -top / Math.max(1, height - view) // start → end of a tall section with sticky content
    const p = Math.min(1, Math.max(0, raw))
    if (p === item.last) continue
    item.last = p
    item.update(p)
  }
}
const queue = () => {
  queued ||= requestAnimationFrame(measure)
}
window.addEventListener('scroll', queue, { passive: true })
window.addEventListener('resize', queue)
new ResizeObserver(queue).observe(document.body)

export function onProgress(el: Element, track: Track, update: (p: number) => void) {
  tracked.set(el, { track, update, last: -1 })
  queue()
  return () => void tracked.delete(el)
}

/** Ref callback: writes scroll progress to --p, which the CSS turns into movement. */
export const scrubbed = (track: Track) => (el: HTMLElement | null) => {
  if (!el || !motionOK()) return
  return onProgress(el, track, (p) => el.style.setProperty('--p', p.toFixed(4)))
}
export const scrubEnter = scrubbed('enter')

/* ---------- Smooth wheel scrolling ---------- */

let lenis: Lenis | null = null

export function startSmoothScroll() {
  // Touch screens already scroll smoothly.
  if (!motionOK() || !window.matchMedia('(pointer: fine)').matches) return
  lenis = new Lenis({ autoRaf: true, lerp: 0.13 })
  return () => {
    lenis?.destroy()
    lenis = null
  }
}
/** Lenis measures the page only now and then, so remeasure first: a new page may be taller than the last one. */
const scroller = () => {
  lenis?.resize()
  return lenis
}
export const jumpTo = (y: number) => {
  const smooth = scroller()
  if (smooth) smooth.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo(0, y)
}
export const glideTo = (y: number) => {
  const smooth = scroller()
  if (smooth) smooth.scrollTo(y)
  else window.scrollTo({ top: y, behavior: motionOK() ? 'smooth' : 'auto' })
}
export const pauseScroll = (paused: boolean) => (paused ? lenis?.stop() : lenis?.start())

/* ---------- Hold: while a curtain covers the page, reveals underneath wait ---------- */

export const setHold = (on: boolean) => root.toggleAttribute('data-hold', on)

/* ---------- Logo intro: once per visit ---------- */

const INTRO_KEY = 'airlab_intro_seen'
const wantsIntro = () => {
  if (!motionOK() || window.location.hash.startsWith('#/admin')) return false
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return false
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    // Storage blocked: the intro plays on every load, which is harmless.
  }
  return true
}
let introRunning = wantsIntro()
if (introRunning) setHold(true)
const waiting = new Set<() => void>()

export const introPending = () => introRunning
export const endIntro = () => {
  introRunning = false
  for (const done of waiting) done()
  waiting.clear()
}
export const afterIntro = (done: () => void) => {
  if (!introRunning) {
    done()
    return () => {}
  }
  waiting.add(done)
  return () => void waiting.delete(done)
}
export function useIntroDone() {
  const [done, setDone] = useState(!introRunning)
  useEffect(() => afterIntro(() => setDone(true)), [])
  return done
}
