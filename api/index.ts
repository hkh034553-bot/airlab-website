import mongoose from 'mongoose'
import { createApp } from '../server/src/app.js'
import { connectDB } from '../server/src/db.js'
import { isServerMisconfigured } from '../server/src/config/env.js'
import { isPreview, previewHandler } from '../server/src/preview.js'

const app = createApp()

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: any, res: any) {
  // Before anything else, so a preview deployment can never reach the live database.
  if (isPreview) return previewHandler(req, res)

  if (isServerMisconfigured) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Server misconfigured' }))
    return
  }

  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB()
    } catch (dbErr: any) {
      console.error('⚠️ MongoDB connection warning in serverless handler:', dbErr?.message || dbErr)
      // Allow request to continue (e.g. master admin auth or health check)
    }
  }

  // In Vercel serverless functions, req.body is often pre-parsed as an object or string
  if (req.body && typeof req.body === 'string') {
    try {
      req.body = JSON.parse(req.body)
    } catch {
      // Keep as-is if not valid JSON
    }
  }

  return app(req, res)
}
