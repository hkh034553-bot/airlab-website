import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

const LIVE_SITE = 'https://airlab-website-peach.vercel.app'
const READABLE = /^\/api\/(content|media|positions|settings)(\/|\?|$)/

/**
 * Local preview without a database: public content is read from the live site.
 * Only GETs of public content are forwarded, so nothing done in a preview
 * (applications, admin edits) can ever reach the live database.
 */
function readOnlyLiveContent(): Plugin {
  // One copy per address for the life of the preview, so the live site is asked only once.
  const cache = new Map<string, Promise<{ status: number; type: string; body: Buffer }>>()
  const load = async (url: string) => {
    const upstream = await fetch(LIVE_SITE + url, { signal: AbortSignal.timeout(20000) })
    return { status: upstream.status, type: upstream.headers.get('content-type') ?? '', body: Buffer.from(await upstream.arrayBuffer()) }
  }
  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    const url = req.originalUrl ?? req.url ?? ''
    if (!url.startsWith('/api')) return next()
    if (req.method !== 'GET' || !READABLE.test(url)) {
      res.statusCode = 403
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'This is a local preview, so nothing was sent.' }))
      return
    }
    try {
      const pending = cache.get(url) ?? load(url)
      cache.set(url, pending)
      const { status, type, body } = await pending
      if (status >= 400) cache.delete(url)
      res.statusCode = status
      res.setHeader('Content-Type', type)
      res.end(body)
    } catch {
      cache.delete(url)
      res.statusCode = 503
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'Live content is unreachable' }))
    }
  }
  return {
    name: 'read-only-live-content',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

// Set API_TARGET=... to use an Express server instead (npm run dev does this).
const apiTarget = process.env.API_TARGET

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  plugins: [tailwindcss(), react(), ...(apiTarget ? [] : [readOnlyLiveContent()])],
  server: { port: 5190, strictPort: true, proxy: apiTarget ? { '/api': apiTarget } : undefined },
  preview: { port: 5191, strictPort: true, proxy: apiTarget ? { '/api': apiTarget } : undefined },
})
