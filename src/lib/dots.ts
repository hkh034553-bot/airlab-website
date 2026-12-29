import dots from '../content/dots.json'
import type { NeedKey } from '../content/site'

/** A picture made of dots: x, y and size (1–9) for each. */
export interface Shape {
  cols: number
  rows: number
  dots: number[][]
}
export type GlyphKey = keyof typeof dots.glyphs

// Right to left, the direction Urdu is read. Dots also travel in this order.
const unpack = (flat: number[]) =>
  Array.from({ length: flat.length / 3 }, (_, i) => flat.slice(i * 3, i * 3 + 3)).sort((a, b) => b[0] - a[0])

const cache = new Map<string, Shape>()
const shape = (key: string, cols: number, rows: number, flat: () => number[]) => {
  let made = cache.get(key)
  if (!made) cache.set(key, (made = { cols, rows, dots: unpack(flat()) }))
  return made
}

export const wordShape = (key: NeedKey) => shape(`word-${key}`, dots.grid.cols, dots.grid.rows, () => dots.words[key])
export const glyphShape = (key: GlyphKey) => shape(`glyph-${key}`, dots.glyphGrid, dots.glyphGrid, () => dots.glyphs[key])
export const wordmarkShape = () => shape('wordmark', dots.wordmarkGrid.cols, dots.wordmarkGrid.rows, () => dots.wordmark)

const largest = (group: Record<string, number[]>) => Math.max(...Object.values(group).map((d) => d.length / 3))
export const WORD_DOTS = largest(dots.words)
export const GLYPH_DOTS = largest(dots.glyphs)
export const WORDMARK_DOTS = dots.wordmark.length / 3

/** Dot radius, in grid cells, for a stored size. */
export const radius = (size: number) => 0.14 + size * 0.038

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
