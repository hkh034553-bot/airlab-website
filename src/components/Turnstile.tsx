import { useEffect, useRef } from 'react'

export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim()
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}
const api = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile

/** Cloudflare's bot check. Rendered only when VITE_TURNSTILE_SITE_KEY is set. Remount (via key) to reset. */
export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let id: string | undefined
    let active = true
    const mount = () => {
      if (!active || !ref.current) return
      id = api()?.render(ref.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        callback: onToken,
        'expired-callback': () => onToken(''),
        'error-callback': () => onToken(''),
      })
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
    if (api()) mount()
    else {
      if (!script) {
        script = document.createElement('script')
        script.src = SCRIPT
        script.async = true
        document.head.append(script)
      }
      script.addEventListener('load', mount)
    }
    return () => {
      active = false
      script?.removeEventListener('load', mount)
      if (id) api()?.remove(id)
    }
  }, [onToken])

  return <div ref={ref} />
}
