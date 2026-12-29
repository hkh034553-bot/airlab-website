/**
 * Runs the whole site on this computer: MongoDB, the API and the website.
 *
 *   npm run dev              → http://localhost:5190
 *   npm run dev -- --fresh   → copy the public content from the live site again
 *
 * The database is private to this computer (.data/), so applications and admin edits
 * made here never reach the live site. The first run fills it with a copy of the live
 * site's public content and creates an admin account (.data/admin-login.txt).
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

const LIVE_SITE = 'https://airlab-website-peach.vercel.app'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const DATA = path.join(ROOT, '.data')
const DB_PATH = path.join(DATA, 'db')
const LOGIN_FILE = path.join(DATA, 'admin-login.txt')
const SECRET_FILE = path.join(DATA, 'jwt-secret.txt')
const SHEET_SECRET_FILE = path.join(DATA, 'sheet-secret.txt')
const API_PORT = 5195

// Say so before starting anything, rather than failing halfway through.
for (const port of [5190, API_PORT, 27190]) {
  const busy = await new Promise<boolean>((resolve) => {
    const probe = net.connect({ port, host: 'localhost' })
    probe.once('connect', () => (probe.destroy(), resolve(true))).once('error', () => resolve(false))
  })
  if (busy) {
    console.error(`Port ${port} is in use. The site may already be running in another window: http://localhost:5190`)
    process.exit(1)
  }
}

fs.mkdirSync(DB_PATH, { recursive: true })
for (const file of [SECRET_FILE, SHEET_SECRET_FILE]) if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(48).toString('hex'))

if (!fs.existsSync(path.join(DATA, 'mongodb'))) console.log('Downloading MongoDB (first run only)...')
const mongod = await MongoMemoryServer.create({
  binary: { downloadDir: path.join(DATA, 'mongodb') },
  instance: { port: 27190, dbPath: DB_PATH, storageEngine: 'wiredTiger', dbName: 'airlab' },
})

// Set before the server modules load. The mail settings are cleared so no email can be sent from here.
Object.assign(process.env, {
  NODE_ENV: 'development',
  PORT: String(API_PORT),
  MONGO_URI: 'mongodb://127.0.0.1:27190/airlab',
  JWT_SECRET: fs.readFileSync(SECRET_FILE, 'utf8').trim(),
  SHEET_SECRET: fs.readFileSync(SHEET_SECRET_FILE, 'utf8').trim(),
  CORS_ORIGINS: 'http://localhost:5190',
  SMTP_USER: '',
  SMTP_PASS: '',
  ADMIN_NOTIFICATION_EMAIL: '',
  API_TARGET: `http://localhost:${API_PORT}`,
})

const { connectDB, disconnectDB } = await import('../db.js')
const { createApp } = await import('../app.js')
const { collections } = await import('../content/registry.js')
const { contentModels } = await import('../models/content.js')
const { MediaBlobModel } = await import('../models/MediaBlob.js')
const { SiteSettingModel } = await import('../models/SiteSetting.js')
const { AdminModel } = await import('../models/Admin.js')
const { default: bcrypt } = await import('bcryptjs')

const live = async (url: string) => {
  const res = await fetch(LIVE_SITE + url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${url} returned ${res.status}`)
  return res
}

/** Copies one collection and the uploaded pictures it uses. */
async function copyCollection(slug: string, fresh: boolean) {
  const model = contentModels.get(slug)!
  if (!fresh && (await model.exists({}))) return
  const text = await (await live(`/api/content/${slug}`)).text()
  const items = JSON.parse(text) as Record<string, unknown>[]

  const pictures = new Set([...text.matchAll(/\/api\/media\/blob\/([a-f\d]{24})/g)].map((m) => m[1]))
  await Promise.all(
    [...pictures].map(async (id) => {
      if (await MediaBlobModel.exists({ _id: id })) return
      const res = await live(`/api/media/blob/${id}`)
      const data = Buffer.from(await res.arrayBuffer())
      await MediaBlobModel.create({ _id: id, mimeType: res.headers.get('content-type')!.split(';')[0], data, size: data.length, sourceSlug: slug })
    }),
  )

  if (fresh) await model.deleteMany({})
  // The API leaves out the public flag and may omit the position, so keep the order it returned.
  await model.insertMany(items.map((item, order) => ({ order, ...item, published: true })))
  console.log(`  ${slug}: ${items.length} items, ${pictures.size} pictures`)
}

async function fillDatabase(fresh: boolean) {
  const results = await Promise.allSettled([
    ...collections.map((c) => copyCollection(c.slug, fresh)),
    (async () => {
      if (!fresh && (await SiteSettingModel.exists({ key: 'vacancy' }))) return
      const value = await (await live('/api/settings/vacancy')).json()
      await SiteSettingModel.updateOne({ key: 'vacancy' }, { $set: { value } }, { upsert: true })
    })(),
  ])
  for (const r of results) if (r.status === 'rejected') console.warn('  Could not copy from the live site:', r.reason?.message ?? r.reason)
}

async function createAdmin() {
  if (await AdminModel.exists({})) return
  const email = 'admin@airlab.test'
  const password = crypto.randomBytes(9).toString('base64url')
  await AdminModel.create({ name: 'Local admin', email, passwordHash: await bcrypt.hash(password, 12) })
  fs.writeFileSync(LOGIN_FILE, `Admin panel on this computer only: http://localhost:5190/#/admin\n\nEmail:    ${email}\nPassword: ${password}\n`)
}

await connectDB()
await fillDatabase(process.argv.includes('--fresh'))
await createAdmin()

const api = createApp().listen(API_PORT, '127.0.0.1')

const { createServer } = await import('vite')
const web = await createServer({ root: ROOT })
await web.listen()
console.log(`\nWebsite:     http://localhost:5190\nAdmin panel: http://localhost:5190/#/admin  (login in ${LOGIN_FILE})\n`)

let stopping = false
const stop = async () => {
  if (stopping) return
  stopping = true
  setTimeout(() => process.exit(1), 8_000).unref()
  await web.close()
  api.close()
  await disconnectDB()
  await mongod.stop({ doCleanup: false })
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
