import { useEffect, useState } from 'react'

/** Whether applications are open, and the text of the banner above the header. Managed in the admin panel. */
export interface VacancySettings {
  status: 'Open' | 'Closed'
  badge: string
  title: string
  description: string
  ribbonLabel: string
  ribbonText: string
  closedMessage: string
}

export const DEFAULT_VACANCY_SETTINGS: VacancySettings = {
  status: 'Open',
  badge: 'AIR LAB APPLICATIONS',
  title: 'Application Form',
  description: '',
  ribbonLabel: 'AIR Lab NED:',
  ribbonText: 'Advancing Sovereign AI, Foundational Models, Cyber Defense, and Edge Systems for Pakistan — Department of CSIT, NED University',
  closedMessage:
    'Applications are currently closed. Please check back soon or follow our updates for the next intake.',
}

function normalizeVacancyCopy(data: Partial<VacancySettings> | null | undefined): VacancySettings {
  if (!data || typeof data !== 'object') return DEFAULT_VACANCY_SETTINGS

  return {
    status: data.status === 'Closed' ? 'Closed' : 'Open',
    badge: data.badge?.trim() || DEFAULT_VACANCY_SETTINGS.badge,
    title: data.title?.trim() || DEFAULT_VACANCY_SETTINGS.title,
    description: typeof data.description === 'string' ? data.description.trim() : DEFAULT_VACANCY_SETTINGS.description,
    ribbonLabel: data.ribbonLabel?.trim() || DEFAULT_VACANCY_SETTINGS.ribbonLabel,
    ribbonText: data.ribbonText?.trim() || DEFAULT_VACANCY_SETTINGS.ribbonText,
    closedMessage: data.closedMessage?.trim() || DEFAULT_VACANCY_SETTINGS.closedMessage,
  }
}

// Shared cache with ability to invalidate when updated via Admin Panel
let cache: VacancySettings | null = null
let inflight: Promise<VacancySettings> | null = null
const listeners = new Set<(settings: VacancySettings) => void>()

export function invalidateVacancyCache(nextSettings?: VacancySettings) {
  cache = nextSettings ? normalizeVacancyCopy(nextSettings) : null
  inflight = null
  announce()
}

/** The banner stays on the page, so it has to hear about a later answer or a change made in the admin panel. */
function announce() {
  if (cache) for (const listener of listeners) listener(cache)
}

export const vacancyLoaded = () => cache !== null

async function loadVacancySettings(): Promise<VacancySettings> {
  if (cache) return cache
  // no-cache: ask the server each time, so closing applications takes effect at once.
  inflight ??= fetch('/api/settings/vacancy', { cache: 'no-cache' })
    .then((r) => {
      if (!r.ok) throw new Error(`Vacancy settings returned ${r.status}`)
      return r.json()
    })
    .then((data) => {
      cache = normalizeVacancyCopy(data)
      announce()
      return cache
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

/** `settings` is null until they load. A failure is never treated as "Open". */
export function useVacancySettings() {
  const [settings, setSettings] = useState<VacancySettings | null>(cache)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    loadVacancySettings().then(
      (s) => active && setSettings(s),
      () => active && setFailed(true),
    )
    listeners.add(setSettings)
    return () => {
      active = false
      listeners.delete(setSettings)
    }
  }, [])

  return { settings, failed }
}
