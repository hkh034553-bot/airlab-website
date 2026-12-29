import crypto from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { env } from '../config/env.js'
import { HttpError } from '../middleware/errors.js'
import { consumeRateLimit, getClientIp } from '../middleware/rateLimit.js'
import { applySheet, planSheet } from '../services/sheetSync.js'

export const sheetRouter = Router()

const MIN_SECRET = 32
const digest = (value: string) => crypto.createHash('sha256').update(value).digest()

const rows = z.array(z.array(z.string().max(6000)).max(60)).max(1000).optional()
const Body = z.object({
  tabs: z.object({ people: rows, undergraduate: rows, funded: rows }),
  /** Without this the answer only lists what would change. */
  apply: z.boolean().default(false),
})

/** POST /api/sheet: the "Update website" button in the lab's Google Sheet. */
sheetRouter.post('/', async (req, res) => {
  const expected = env.SHEET_SECRET.trim()
  if (expected.length < MIN_SECRET) throw new HttpError(503, 'Sheet updates are not switched on for this website.')
  // In a header only, so the secret never ends up in an address or a log.
  const given = String(req.headers['x-sheet-secret'] ?? '')
  if (!crypto.timingSafeEqual(digest(given), digest(expected))) {
    const { allowed } = await consumeRateLimit(getClientIp(req), { prefix: 'sheet:15m', max: 20, windowSeconds: 15 * 60 })
    throw new HttpError(allowed ? 401 : 429, 'The secret in the sheet does not match the one on the website.')
  }

  const { tabs, apply } = Body.parse(req.body)
  const plan = await planSheet(tabs)
  if (apply) await applySheet(plan)
  res.set('Cache-Control', 'no-store')
  res.json({
    applied: apply,
    changes: plan.changes.map(({ slug, id, name, fields }) => ({ slug, added: !id, name, fields })),
    notes: plan.notes,
  })
})
