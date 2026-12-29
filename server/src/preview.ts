/**
 * What a preview deployment on Vercel answers with instead of the real API.
 *
 * Previews can share the live site's database settings, so they never open a database at all:
 * public content is read from the live site, and everything else is refused.
 */
const LIVE_SITE = 'https://airlab-website-peach.vercel.app'
const READABLE = /^(?!.*\.\.)\/api\/(content|media|settings\/vacancy|positions)(\/[\w.-]+)*\/?(\?|$)/

// SITE_PREVIEW marks a public copy for review that runs as a project of its own.
export const isPreview = process.env.VERCEL_ENV === 'preview' || process.env.SITE_PREVIEW === '1'

export async function previewHandler(req: any, res: any): Promise<void> {
  const url = String(req.url ?? '')
  const refuse = (status: number, error: string) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify({ error }))
  }
  if (req.method !== 'GET' || !READABLE.test(url)) {
    refuse(403, 'This is a preview of the new site, so nothing was sent or changed.')
    return
  }
  try {
    const upstream = await fetch(LIVE_SITE + url, { signal: AbortSignal.timeout(15_000) })
    const body = Buffer.from(await upstream.arrayBuffer())
    res.statusCode = upstream.status
    res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/octet-stream')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cache-Control', upstream.ok ? 'public, max-age=0, s-maxage=60' : 'no-store')
    res.end(body)
  } catch {
    refuse(503, 'The live content could not be reached.')
  }
}
