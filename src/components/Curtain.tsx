import { useEffect, useRef, useState } from 'react'
import { clamp01, ease, glyphShape, radius, WORD_DOTS, wordShape } from '../lib/dots'
import { endIntro, introPending, motionOK, setHold } from '../lib/motion'
import { NEEDS } from '../content/site'

/** Runs `step` every frame until it returns false. A hidden tab gets no frames, so a timer always finishes the job. */
const animate = (length: number, step: (elapsed: number) => void) =>
  new Promise<void>((resolve) => {
    let over = false
    const started = performance.now()
    const end = () => {
      if (over) return
      over = true
      clearTimeout(limit)
      step(length)
      resolve()
    }
    const limit = window.setTimeout(end, length + 400)
    const tick = () => {
      if (over) return
      const elapsed = performance.now() - started
      if (elapsed >= length) return end()
      step(elapsed)
      requestAnimationFrame(tick)
    }
    tick()
  })

let canvas: HTMLCanvasElement | null = null
/** Each wipe takes the next number. An older one still running stops drawing, so two never fight over the canvas. */
let latest = 0
let releaseHold = 0
const origin = { x: 0.5, y: 0.4 }
window.addEventListener('pointerdown', (e) => Object.assign(origin, { x: e.clientX / innerWidth, y: e.clientY / innerHeight }), { capture: true, passive: true })
window.addEventListener('popstate', () => Object.assign(origin, { x: 0.5, y: 0.4 }))

const prepare = () => {
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return null
  const ratio = Math.min(1.5, window.devicePixelRatio || 1)
  const w = window.innerWidth
  const h = window.innerHeight
  canvas.width = w * ratio
  canvas.height = h * ratio
  canvas.style.visibility = 'visible'
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return { ctx, w, h }
}

/** Dots grow until they cover the page (or shrink to uncover it), spreading from the last click. */
const wipe = async (closing: boolean) => {
  const stage = prepare()
  if (!stage) return
  const mine = ++latest
  const { ctx, w, h } = stage
  const pitch = Math.min(46, Math.max(24, w / 34))
  const full = pitch * 0.74
  const spread = closing ? 230 : 300
  const grow = closing ? 260 : 380
  const farthest = Math.hypot(Math.max(origin.x, 1 - origin.x) * w, Math.max(origin.y, 1 - origin.y) * h)
  const deep = getComputedStyle(document.documentElement).getPropertyValue('--deep')
  await animate(spread + grow, (elapsed) => {
    if (mine !== latest) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = deep
    ctx.beginPath()
    for (let y = pitch / 2; y < h + pitch; y += pitch)
      for (let x = pitch / 2; x < w + pitch; x += pitch) {
        const wait = (Math.hypot(x - origin.x * w, y - origin.y * h) / farthest) * spread
        const t = ease(clamp01((elapsed - wait) / grow))
        const r = full * (closing ? t : 1 - t)
        if (r < 0.3) continue
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
    ctx.fill()
  })
  if (!closing && mine === latest) canvas!.style.visibility = 'hidden'
}

export const curtainWanted = (path: string) => motionOK() && !introPending() && !path.startsWith('/admin')

export async function cover() {
  clearTimeout(releaseHold)
  setHold(true)
  await wipe(true)
}
export async function uncover() {
  // Let the new page start its own reveal while the dots are still clearing.
  releaseHold = window.setTimeout(() => setHold(false), 160)
  await wipe(false)
}

/**
 * Opening: scattered dots gather into the lab's mark, the mark turns solid, then the same dots
 * fly on into the first Urdu word of the home page (or clear away on any other page).
 */
async function playIntro(overlay: HTMLElement, skipped: Promise<void>) {
  const stage = prepare()
  if (!stage) return
  const { ctx, w, h } = stage
  const mark = glyphShape('mark')
  const size = Math.min(h * 0.36, w * 0.56)
  const cell = size / mark.cols
  const left = (w - size) / 2
  const top = (h - size) / 2 - h * 0.07
  const count = WORD_DOTS

  const from = new Float32Array(count * 3)
  const to = new Float32Array(count * 3)
  const now = new Float32Array(count * 3)
  const delay = new Float32Array(count)
  const pitch = Math.sqrt((w * h) / count)
  const across = Math.ceil(w / pitch)
  for (let i = 0; i < count; i++) {
    const [x, y, s] = mark.dots[Math.floor((i * mark.dots.length) / count)]
    // Each dot leaves from a resting grid over the whole screen; 7 steps through it in a mixed order.
    const g = (i * 677) % count
    now.set([((g % across) + 0.5) * pitch, (Math.floor(g / across) + 0.5) * pitch, 0], i * 3)
    to.set([left + (x + 0.5) * cell, top + (y + 0.5) * cell, radius(s) * cell], i * 3)
    delay[i] = (Math.hypot(now[i * 3] - w / 2, now[i * 3 + 1] - h / 2) / Math.hypot(w, h)) * 700
  }
  from.set(now)

  const styles = getComputedStyle(overlay)
  const wash = (x0: number, y0: number, x1: number, y1: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0.1, styles.getPropertyValue('--dot-a'))
    g.addColorStop(0.95, styles.getPropertyValue('--dot-b'))
    return g
  }
  const dots = (elapsed: number, travel: number, ink: CanvasGradient, plump = 1) => {
    ctx.fillStyle = ink
    ctx.beginPath()
    for (let i = 0; i < count; i++) {
      const k = i * 3
      const t = ease(clamp01((elapsed - delay[i]) / travel))
      for (let a = 0; a < 3; a++) now[k + a] = from[k + a] + (to[k + a] - from[k + a]) * t
      const r = Math.max(0.6 * (1 - t), now[k + 2]) * plump
      ctx.moveTo(now[k] + r, now[k + 1])
      ctx.arc(now[k], now[k + 1], r, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  let skip = false
  void skipped.then(() => (skip = true))
  const logo = overlay.querySelector('img')!
  Object.assign(logo.style, { left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px` })
  overlay.style.setProperty('--name-top', `${top + size + h * 0.045}px`)

  const markInk = wash(left, top, left + size, top + size)
  await Promise.race([
    skipped,
    (async () => {
      await animate(1250, (elapsed) => {
        if (skip) return
        ctx.clearRect(0, 0, w, h)
        dots(elapsed, 900, markInk)
        if (elapsed > 700) overlay.dataset.step = 'name'
      })
      if (skip) return
      overlay.dataset.step = 'solid'
      await animate(300, (elapsed) => {
        if (skip) return
        ctx.clearRect(0, 0, w, h)
        ctx.globalAlpha = 1 - clamp01((elapsed - 120) / 180)
        dots(Infinity, 1, markInk, 1 + elapsed / 600)
        ctx.globalAlpha = 1
      })
      await animate(620, () => {})
    })(),
  ])

  overlay.dataset.step = 'out'
  const target = document.querySelector<HTMLCanvasElement>('.hero .dots')
  if (!target) {
    ctx.fillStyle = styles.getPropertyValue('--deep')
    ctx.fillRect(0, 0, w, h)
    Object.assign(origin, { x: 0.5, y: 0.4 })
    overlay.hidden = true
    endIntro()
    await uncover()
    return
  }

  const box = target.getBoundingClientRect()
  const startY = window.scrollY
  const word = wordShape(NEEDS[0].key)
  const unit = box.width / word.cols
  from.set(now)
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => now[b * 3] - now[a * 3])
  order.forEach((dot, i) => {
    const [x, y, s] = word.dots[Math.floor((i * word.dots.length) / count)]
    to.set([box.left + (x + 0.5) * unit, box.top + (y + 0.5) * unit, radius(s) * unit], dot * 3)
    delay[dot] = (i / count) * 380
  })
  const wordInk = wash(box.left, box.top, box.right, box.bottom)
  setHold(false)
  await animate(1330, (elapsed) => {
    ctx.clearRect(0, 0, w, h)
    // Stay with the page if the visitor is already scrolling.
    ctx.save()
    ctx.translate(0, startY - window.scrollY)
    dots(elapsed, 930, elapsed < 500 ? markInk : wordInk)
    ctx.restore()
  })
  endIntro()
  // Two frames, so the page's own canvas has drawn the word before this one goes.
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  canvas!.style.visibility = 'hidden'
}

const NAME = 'AIR Lab'

export default function Curtain() {
  const ref = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [intro, setIntro] = useState(introPending)

  useEffect(() => {
    canvas = ref.current
  }, [])

  useEffect(() => {
    const overlay = overlayRef.current
    if (!intro || !overlay || overlay.dataset.started) return
    overlay.dataset.started = 'true'
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
    const skipped = new Promise<void>((resolve) => events.forEach((e) => window.addEventListener(e, () => resolve(), { once: true, passive: true })))
    playIntro(overlay, skipped)
      .catch(() => {})
      .finally(() => {
        endIntro()
        setHold(false)
        setIntro(false)
      })
  }, [intro])

  return (
    <>
      {intro && (
        <div ref={overlayRef} className="intro" aria-hidden="true">
          <img src="/air-lab-mark.png" alt="" />
          <p className="intro-name">
            {[...NAME].map((letter, i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>{letter === ' ' ? '\u00a0' : letter}</span>)}
          </p>
        </div>
      )}
      <canvas ref={ref} className="curtain" aria-hidden="true" />
    </>
  )
}
