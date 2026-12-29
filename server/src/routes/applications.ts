import { Router } from 'express'
import multer from 'multer'
import mongoose from 'mongoose'
import { z } from 'zod'
import { ApplicationModel, APPLICATION_STATUSES } from '../models/Application.js'
import { MediaBlobModel } from '../models/MediaBlob.js'
import { PositionModel } from '../models/Position.js'
import { HttpError } from '../middleware/errors.js'
import { requireAdmin } from '../middleware/auth.js'
import { consumeRateLimit, createRateLimiter, getClientIp, type RateLimitRule } from '../middleware/rateLimit.js'
import { sendApplicationNotification } from '../services/email.js'
import { getVacancySettings } from '../services/siteSettings.js'
import { env } from '../config/env.js'
import { connectDB } from '../db.js'
import { extractBlobIdsFromDoc, deleteMediaBlobsByIds } from '../services/mediaStorage.js'
import { isAllowedMediaMime, mediaBlobBuffer } from './media.js'

export const applicationsRouter = Router()

const MAX_CV_BYTES = 4 * 1024 * 1024 // 4 MB (below Vercel's ~4.5 MB request body limit)

// Memory storage keeps file buffers accessible for serverless / cloud deployment
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CV_BYTES },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true)
    } else {
      cb(new HttpError(400, 'Only PDF resumes/CVs are accepted'))
    }
  },
})

const optionalHttpsUrl = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  z
    .string()
    .trim()
    .max(500)
    .url('Must be a valid URL')
    .refine((u) => u.startsWith('https://'), 'Must be an absolute https:// URL')
    .optional(),
)

const optionalObjectId = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid positionId')
    .optional(),
)

const ApplicationBodySchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(120),
    email: z.string().trim().email('Invalid email address').max(254),
    phone: z.string().trim().min(1, 'Phone is required').max(30),
    university: z.string().trim().min(1, 'University is required').max(200),
    degreeYear: z.string().trim().min(1, 'Degree / Year is required').max(50),
    rollNo: z.string().trim().max(100).optional(),
    department: z.string().trim().max(100).optional(),
    program: z.string().trim().max(100).optional(),
    track: z.string().trim().max(100).optional(),
    statement: z.string().trim().max(3000).optional(),
    coverNote: z.string().trim().max(3000).optional(),
    github: optionalHttpsUrl,
    linkedin: optionalHttpsUrl,
    resumeUrl: optionalHttpsUrl,
    positionId: optionalObjectId,
    positionTitle: z.string().trim().max(150).optional(),
    designation: z.string().trim().max(150).optional(),
    turnstileToken: z.string().trim().max(2048).optional(),
    /** Honeypot: hidden in the form, so only bots fill it in. */
    website: z.string().trim().optional(),
  })
  .strip()

// Abuse ceiling per IP. Kept high because a whole campus can share one public address.
const applicationLimiter = createRateLimiter([
  {
    prefix: 'app:1h',
    max: 30,
    windowSeconds: 60 * 60,
    message: 'Too many applications from this network in the last hour. Please try again later.',
  },
  {
    prefix: 'app:24h',
    max: 200,
    windowSeconds: 24 * 60 * 60,
    message: 'Daily application limit reached for this network. Please try again tomorrow.',
  },
])

// The strict limit is per applicant, and only valid submissions count towards it.
const APPLICANT_LIMIT: RateLimitRule = {
  prefix: 'app-email:1h',
  max: 3,
  windowSeconds: 60 * 60,
  message:
    'You have submitted the maximum number of applications allowed per hour (3). Please wait a while before applying again.',
}

const RECEIVED_MESSAGE = 'Application successfully received by the AIR Lab committee!'

async function verifyTurnstileToken(token: string | undefined, remoteIp: string): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret) return true
  if (!token) return false

  try {
    const form = new URLSearchParams()
    form.set('secret', secret)
    form.set('response', token)
    if (remoteIp && remoteIp !== 'unknown') {
      form.set('remoteip', remoteIp)
    }
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    })
    if (!resp.ok) return false
    const result = (await resp.json()) as { success?: boolean }
    return result?.success === true
  } catch {
    return false
  }
}

// Public endpoint for submitting applications
applicationsRouter.post('/', applicationLimiter, upload.single('cv'), async (req, res, next) => {
  try {
    if (req.file) {
      const magic = req.file.buffer.subarray(0, 5).toString('ascii')
      if (magic !== '%PDF-') {
        throw new HttpError(400, 'Uploaded file is not a valid PDF document')
      }
    }

    const parsedBody = ApplicationBodySchema.parse(req.body ?? {})

    if (parsedBody.website) {
      // Look like a success so the bot does not retry, but store and send nothing.
      console.warn('🤖 Application discarded: honeypot field was filled in')
      res.status(201).json({
        success: true,
        message: RECEIVED_MESSAGE,
        id: String(new mongoose.Types.ObjectId()),
      })
      return
    }

    if (env.TURNSTILE_SECRET_KEY?.trim()) {
      const turnstileOk = await verifyTurnstileToken(parsedBody.turnstileToken, getClientIp(req))
      if (!turnstileOk) {
        throw new HttpError(
          400,
          'CAPTCHA verification failed. Please complete the challenge and try again.',
        )
      }
    }

    if (mongoose.connection.readyState !== 1) {
      try {
        await connectDB()
      } catch (connErr) {
        console.warn('⚠️ MongoDB reconnect attempt failed during application submission:', connErr)
      }
    }

    const {
      positionId,
      name,
      email,
      phone,
      university,
      degreeYear,
      coverNote,
      github,
      linkedin,
      resumeUrl,
      rollNo,
      department,
      program,
      track,
      statement,
    } = parsedBody
    const positionTitleFromBody = parsedBody.positionTitle || parsedBody.designation

    // Throws 503 when the DB is unavailable, so a closed intake is never treated as open.
    const vacancy = await getVacancySettings()
    if (vacancy.status === 'Closed') {
      throw new HttpError(403, vacancy.closedMessage)
    }

    const { allowed } = await consumeRateLimit(email.toLowerCase(), APPLICANT_LIMIT)
    if (!allowed) throw new HttpError(429, APPLICANT_LIMIT.message!)

    // Verify position or select default
    let assignedPosition: any = positionId
    try {
      if (!assignedPosition && mongoose.connection.readyState === 1) {
        const defaultPos = await PositionModel.findOne({ isOpen: true }).maxTimeMS(2000)
        if (defaultPos) assignedPosition = defaultPos._id
      }
    } catch {
      // Ignore position lookup error
    }

    // Never store client input in cv.key: only server-generated data URI or literal 'none'
    const cvData = {
      key: req.file ? `data:application/pdf;base64,${req.file.buffer.toString('base64')}` : 'none',
      originalName: req.file ? req.file.originalname : undefined,
      size: req.file ? req.file.size : 0,
    }

    let applicationId = 'temp-' + Date.now()
    let savedToDb = false
    try {
      if (mongoose.connection.readyState === 1) {
        const application = await ApplicationModel.create({
          position: assignedPosition,
          positionTitle: positionTitleFromBody || 'Research Intern',
          designation: positionTitleFromBody || 'Research Intern',
          name,
          email,
          phone,
          university,
          degreeYear,
          rollNo,
          department,
          program,
          track,
          statement,
          coverNote,
          github,
          linkedin,
          resumeUrl,
          cv: cvData,
          status: 'New',
        })
        applicationId = String(application._id)
        savedToDb = true
      }
    } catch (dbErr) {
      console.warn(
        '⚠️ Could not save to DB (Atlas IP whitelist / connection timeout), proceeding with email delivery:',
        dbErr,
      )
    }

    console.log(`📩 Application received from ${name} (${email})`)

    let positionTitle: string | undefined = positionTitleFromBody
    try {
      if (!positionTitle && assignedPosition && mongoose.connection.readyState === 1) {
        const posDoc = await PositionModel.findById(assignedPosition).lean()
        if (posDoc) positionTitle = posDoc.title
      }
    } catch {
      // ignore
    }

    // Dispatch notification email to admin and confirmation to applicant
    let adminNotified = false
    try {
      const emailResult = await sendApplicationNotification({
        applicantName: name,
        applicantEmail: email,
        applicantPhone: phone,
        university,
        degreeYear,
        positionTitle: positionTitle || 'Research Intern',
        savedToDb,
        coverNote,
        github,
        linkedin,
        cvFile: req.file
          ? {
              originalName: req.file.originalname,
              buffer: req.file.buffer,
              contentType: req.file.mimetype,
            }
          : undefined,
      })
      adminNotified = emailResult.sent
      if (savedToDb && adminNotified && mongoose.Types.ObjectId.isValid(applicationId)) {
        await ApplicationModel.findByIdAndUpdate(applicationId, { $set: { emailSent: true } }).catch(
          () => {},
        )
      }
    } catch (emailErr) {
      console.error('⚠️ Failed to dispatch application notification email:', emailErr)
    }

    if (!savedToDb && !adminNotified) {
      throw new HttpError(503, 'We could not save your application. Please try again shortly.')
    }

    res.status(201).json({
      success: true,
      message: RECEIVED_MESSAGE,
      id: applicationId,
    })
  } catch (err) {
    next(err)
  }
})

// Protected Admin endpoints
applicationsRouter.get('/admin', requireAdmin, async (_req, res, next) => {
  try {
    // cv.key can hold a whole base64 PDF; the panel downloads it from /admin/:id/cv instead.
    const applications = await ApplicationModel.find()
      .select('-cv.key')
      .populate('position', 'title track')
      .sort({ createdAt: -1 })
      .maxTimeMS(10000)
      .lean()
    res.json(applications)
  } catch (err) {
    next(err)
  }
})

// Streams an application CV, whether stored inline or in media_blobs
applicationsRouter.get('/admin/:id/cv', requireAdmin, async (req, res, next) => {
  try {
    const id = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new HttpError(400, 'Invalid application ID')
    }
    const app: any = await ApplicationModel.findById(id).select('cv').lean()
    if (!app?.cv?.key || app.cv.key === 'none') {
      throw new HttpError(404, 'CV not found')
    }

    let mime: string
    let content: Buffer
    const [blobId] = extractBlobIdsFromDoc(app.cv.key)
    if (blobId) {
      const blob = await MediaBlobModel.findById(blobId).maxTimeMS(10000).lean()
      if (!blob?.data || !isAllowedMediaMime(blob.mimeType)) {
        throw new HttpError(404, 'CV not found')
      }
      mime = blob.mimeType
      content = mediaBlobBuffer(blob.data)
    } else {
      const match = /^data:(application\/pdf);base64,(.*)$/s.exec(app.cv.key)
      if (!match) {
        throw new HttpError(404, 'CV not found')
      }
      mime = match[1]
      content = Buffer.from(match[2], 'base64')
    }

    res.attachment(app.cv.originalName || 'resume.pdf')
    res.set({ 'Content-Type': mime, 'X-Content-Type-Options': 'nosniff' })
    res.send(content)
  } catch (err) {
    next(err)
  }
})

applicationsRouter.patch('/admin/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const id = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new HttpError(400, 'Invalid application ID')
    }
    const { status, adminNotes } = req.body
    if (status && !APPLICATION_STATUSES.includes(status)) {
      throw new HttpError(400, 'Invalid application status')
    }
    const update: Record<string, unknown> = {}
    if (typeof status === 'string') update.status = status
    if (typeof adminNotes === 'string') update.adminNotes = adminNotes.trim()

    const app = await ApplicationModel.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true },
    ).select('-cv.key')
    if (!app) throw new HttpError(404, 'Application not found')
    res.json(app)
  } catch (err) {
    next(err)
  }
})

applicationsRouter.delete('/admin/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new HttpError(400, 'Invalid application ID')
    }
    const deleted = await ApplicationModel.findByIdAndDelete(id).lean()
    if (!deleted) throw new HttpError(404, 'Application not found')
    const blobIds = extractBlobIdsFromDoc(deleted)
    if (blobIds.size > 0) {
      await deleteMediaBlobsByIds(blobIds)
    }
    res.json({ success: true, message: 'Application deleted' })
  } catch (err) {
    next(err)
  }
})
