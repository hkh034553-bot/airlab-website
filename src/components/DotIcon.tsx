import dots from '../content/dots.json'
import type { AreaKey } from '../content/site'

const paths = Object.fromEntries(
  Object.entries(dots.icons).map(([key, flat]) => {
    let d = ''
    for (let i = 0; i < flat.length; i += 3) {
      const r = +(0.12 + flat[i + 2] * 0.04).toFixed(2)
      d += `M${flat[i] + 0.5 - r} ${flat[i + 1] + 0.5}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
    }
    return [key, d]
  }),
)

export default function DotIcon({ name }: { name: AreaKey }) {
  return (
    <svg viewBox={`0 0 ${dots.iconGrid} ${dots.iconGrid}`} fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
