import { useEffect, useRef } from 'react'
import { clamp01, ease, radius, type Shape } from '../lib/dots'
import { afterIntro, introPending, motionOK, onProgress } from '../lib/motion'


interface Props {
  shape: Shape
  /** Fixed number of dots, so every shape is a rearrangement of the same ones. */
  count: number
  label?: string
  className?: string
  /** Let the dots drift apart as this section scrolls away. */
  scatter?: boolean
  /** Rearrange faster, for shapes that answer the pointer. */
  quick?: boolean
  /** The logo intro lands on this canvas, so start from the finished shape. */
  afterLogo?: boolean
}

/**
 * Draws a shape from dots and rearranges the same dots into the next shape.
 * It only draws while something is moving, so it costs nothing at rest.
 */
export default function DotMorph({ shape, count, label, className = '', scatter, quick, afterLogo }: Props) {
  const TRAVEL = quick ? 520 : 900
  const STAGGER = quick ? 180 : 480
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const showRef = useRef<(shape: Shape) => void>(() => {})
  const { cols, rows } = shape

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const styles = getComputedStyle(canvas)
    const inks = [styles.getPropertyValue('--dot-a'), styles.getPropertyValue('--dot-b')]

    // x, y, size per dot. Dots start scattered over the area and gather into the first shape.
    const now = new Float32Array(count * 3)
    const from = new Float32Array(count * 3)
    const to = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      now[i * 3] = cols - 1 - Math.floor((i / count) * cols)
      now[i * 3 + 1] = (i * 37) % rows
    }

    let cell = 0
    let ink: CanvasGradient | string = inks[0]
    let startedAt = -Infinity
    let shown = false
    let wanted: Shape | null = null
    let ready = false
    let frame = 0
    let spread = 0
    // toX and toY are where the mouse is; x and y glide after it.
    const pointer = { x: 0, y: 0, toX: 0, toY: 0, pull: 0, inside: false }
    let reach = 0

    const draw = (time: number) => {
      frame = 0
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!shown || !canvas.width) return
      const elapsed = time - startedAt
      const moving = elapsed < TRAVEL + STAGGER
      pointer.pull += ((pointer.inside ? 1 : 0) - pointer.pull) * 0.08
      pointer.x += (pointer.toX - pointer.x) * 0.18
      pointer.y += (pointer.toY - pointer.y) * 0.18

      ctx.setTransform(cell, 0, 0, cell, cell / 2, cell / 2)
      ctx.fillStyle = ink
      ctx.globalAlpha = 1 - spread * 0.85
      ctx.beginPath()
      for (let i = 0; i < count; i++) {
        const k = i * 3
        const delay = (1 - to[k] / cols) * STAGGER
        const t = ease(clamp01((elapsed - delay) / TRAVEL))
        const lift = Math.sin(Math.PI * t) * ((i % 7) - 3) * 0.9
        now[k] = from[k] + (to[k] - from[k]) * t
        now[k + 1] = from[k + 1] + (to[k + 1] - from[k + 1]) * t + lift
        now[k + 2] = from[k + 2] + (to[k + 2] - from[k + 2]) * t

        let x = now[k]
        let y = now[k + 1]
        if (spread > 0) {
          x += (x - cols / 2) * spread * 0.7 + (((i * 13) % 17) - 8) * spread * 1.4
          y += (((i * 29) % 23) - 6) * spread * 2
        }
        if (pointer.pull > 0.01) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const near = 1 - (dx * dx + dy * dy) / (reach * reach)
          if (near > 0) {
            // A soft swell: nothing at the centre or the edge, so no hole opens and no dots pile up.
            const push = near * near * 0.6 * pointer.pull
            x += dx * push
            y += dy * push
          }
        }
        const r = now[k + 2]
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.globalAlpha = 1
      if (moving || pointer.inside || pointer.pull > 0.01) request()
    }
    const request = () => {
      frame ||= requestAnimationFrame(draw)
    }

    const go = (target: Shape, instant = false) => {
      shown = true
      // Pair dots in reading order so each one travels a short way.
      const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => now[b * 3] - now[a * 3])
      from.set(now)
      order.forEach((dot, i) => {
        const [x, y, size] = target.dots[Math.floor((i * target.dots.length) / count)]
        to.set([x, y, radius(size)], dot * 3)
      })
      startedAt = instant || !motionOK() ? -Infinity : performance.now()
      request()
    }
    showRef.current = (next) => {
      wanted = next
      if (ready) go(next)
    }

    // Gather the first time it is on screen, once any intro has finished.
    let stopWaiting = () => {}
    const landing = afterLogo && introPending()
    const first = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !landing) return
        first.disconnect()
        stopWaiting = afterIntro(() => {
          ready = true
          if (wanted) go(wanted, landing)
        })
      },
      { threshold: 0.2 },
    )
    first.observe(canvas)

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      cell = canvas.width / cols
      reach = Math.min(cols, rows) * 0.18 + (12 * ratio) / cell
      const wash = ctx.createLinearGradient(0, 0, cols, rows)
      wash.addColorStop(0.1, inks[0])
      wash.addColorStop(0.95, inks[1] || inks[0])
      ink = wash
      request()
    })
    resize.observe(canvas)

    const section = scatter && motionOK() && canvas.closest('section, header')
    const stopScatter = section
      ? onProgress(section, 'leave', (p) => {
          spread = clamp01((p - 0.12) / 0.75)
          request()
        })
      : undefined

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !motionOK()) return
      const box = canvas.getBoundingClientRect()
      pointer.toX = ((e.clientX - box.left) / box.width) * cols
      pointer.toY = ((e.clientY - box.top) / box.height) * rows
      if (pointer.pull < 0.01) {
        pointer.x = pointer.toX
        pointer.y = pointer.toY
      }
      pointer.inside = true
      request()
    }
    const leave = () => {
      pointer.inside = false
      request()
    }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      stopWaiting()
      stopScatter?.()
      first.disconnect()
      resize.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [cols, rows, count, scatter, afterLogo, TRAVEL, STAGGER])

  useEffect(() => showRef.current(shape), [shape])

  return (
    <canvas
      ref={canvasRef}
      className={`dots ${className}`}
      style={{ aspectRatio: `${cols} / ${rows}` }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  )
}
