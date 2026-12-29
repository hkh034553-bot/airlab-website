import { useEffect, useMemo, useState } from 'react'
import { fetchCollection, readCachedCollection } from './contentFetch'

/**
 * Loads one content collection from the API and tidies it for display.
 * `items` is null only while the first load is in progress.
 */
export function useCollection<Raw, T>(slug: string, normalize: (items: Raw[]) => T[]) {
  const [raw, setRaw] = useState<Raw[] | null>(() => {
    const cached = readCachedCollection<Raw>(slug)
    return cached.length ? cached : null
  })
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    fetchCollection<Raw>(slug).then((data) => {
      if (!active) return
      if (data) setRaw(data)
      else setFailed(true)
    })
    return () => {
      active = false
    }
  }, [slug])

  // Normalizers are module-level functions, so their identity is stable.
  const items = useMemo(() => (raw ? normalize(raw) : null), [raw, normalize])
  return { items, failed: failed && !raw }
}
