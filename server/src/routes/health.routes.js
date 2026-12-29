import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'
import { attachUserIfPresent } from '../middleware/auth.js'
import { verifySmtp, getEmailOutbox, sendEmail } from '../services/emailService.js'
import Event from '../models/Event.js'
import User from '../models/User.js'
import EventRegistration from '../models/EventRegistration.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import Booth from '../models/Booth.js'
import Payment from '../models/Payment.js'
import Feedback from '../models/Feedback.js'
import Notification from '../models/Notification.js'
import AuditLog from '../models/AuditLog.js'

const router = Router()

// Lightweight ping endpoint for Render health checks - keeps backend awake
// Does not hit database, returns instantly (<1ms)
router.get('/ping', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// Detailed health cache (15s TTL) to prevent DB stampede during frequent polling
let detailedHealthCache = null
let detailedHealthTimestamp = 0
const DETAILED_CACHE_TTL_MS = 15000

let basicHealthCache = null
let basicHealthTimestamp = 0
const BASIC_HEALTH_TTL_MS = 15000

router.get('/', async (req, res) => {
  const now = Date.now()
  if (basicHealthCache && now - basicHealthTimestamp < BASIC_HEALTH_TTL_MS) {
    return res.json(basicHealthCache)
  }

  // Stale-while-revalidate: if cache exists, return it immediately and recompute in background
  if (basicHealthCache) {
    res.json(basicHealthCache)
    computeBasicHealth().catch(() => {})
    return
  }

  const metrics = await computeBasicHealth()
  res.json(metrics)
})

async function computeBasicHealth() {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting']
  const smtpStatus = await verifySmtp()
  
  // Core system metrics
  const metrics = {
    status: 'ok',
    db: dbStates[mongoose.connection.readyState],
    smtp: smtpStatus,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    platform: process.platform,
    nodeVersion: process.version,
  }
  
  // Database health checks
  try {
    const [eventCount, userCount, regCount, boothCount, appCount, paymentCount] = await Promise.all([
      Event.estimatedDocumentCount(),
      User.estimatedDocumentCount(),
      EventRegistration.estimatedDocumentCount(),
      Booth.estimatedDocumentCount(),
      ExhibitorApplication.estimatedDocumentCount(),
      Payment.estimatedDocumentCount(),
    ])
    
    metrics.database = {
      status: 'healthy',
      collections: {
        events: eventCount,
        users: userCount,
        registrations: regCount,
        booths: boothCount,
        applications: appCount,
        payments: paymentCount,
      }
    }
  } catch (err) {
    metrics.database = {
      status: 'error',
      error: err.message,
    }
  }
  
  basicHealthCache = metrics
  basicHealthTimestamp = Date.now()
  return metrics
}

// Detailed health check with system monitoring
router.get('/detailed', async (req, res) => {
  const now = Date.now()
  if (detailedHealthCache && now - detailedHealthTimestamp < DETAILED_CACHE_TTL_MS) {
    return res.json(detailedHealthCache)
  }

  // Stale-while-revalidate: return previous payload in <1ms, recompute in background
  if (detailedHealthCache) {
    res.json(detailedHealthCache)
    computeDetailedHealth().catch(() => {})
    return
  }

  const result = await computeDetailedHealth()
  res.json(result)
})

async function computeDetailedHealth() {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting']
  const smtpStatus = await verifySmtp()

  let dbPingMs = null
  if (mongoose.connection.readyState === 1) {
    try {
      const pingStart = performance.now()
      await mongoose.connection.db.admin().ping()
      dbPingMs = Math.round(performance.now() - pingStart)
    } catch {
      dbPingMs = null
    }
  }
  
  const health = {
    timestamp: new Date().toISOString(),
    system: {
      status: 'operational',
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB',
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB',
      },
      platform: process.platform,
      nodeVersion: process.version,
    },
    database: {
      status: dbStates[mongoose.connection.readyState],
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      pingMs: dbPingMs,
    },
    services: {
      smtp: smtpStatus.ok ? 'operational' : 'unavailable',
      email: smtpStatus.ok ? 'delivered' : 'simulated',
    },
  }
  
  // Database collection stats
  try {
    const stats = await Promise.all([
      Event.estimatedDocumentCount(),
      User.estimatedDocumentCount(),
      EventRegistration.estimatedDocumentCount(),
      Booth.estimatedDocumentCount(),
      ExhibitorApplication.estimatedDocumentCount(),
      Payment.estimatedDocumentCount(),
      Feedback.estimatedDocumentCount(),
      Notification.estimatedDocumentCount(),
      AuditLog.estimatedDocumentCount(),
    ])
    
    health.database.collections = {
      events: stats[0],
      users: stats[1],
      registrations: stats[2],
      booths: stats[3],
      applications: stats[4],
      payments: stats[5],
      feedback: stats[6],
      notifications: stats[7],
      auditLogs: stats[8],
    }
  } catch (err) {
    health.database.error = err.message
  }
  
  // Recent activity
  try {
    const recentPayments = await Payment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('amount status createdAt type')
      .lean()
    
    const recentEvents = await Event.find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status startDate')
      .lean()
    
    health.activity = {
      recentPayments: recentPayments.length,
      recentEvents: recentEvents.length,
    }
  } catch (err) {
    health.activity = { error: err.message }
  }

  detailedHealthCache = health
  detailedHealthTimestamp = Date.now()
  return health
}

// HTML email viewer - view all emails in browser
router.get('/emails/view', (req, res) => {
  const emails = getEmailOutbox()
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Encore Email Outbox</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px; }
    .header { margin-bottom: 30px; }
    .header h1 { color: #f59e0b; margin: 0; }
    .stats { color: #94a3b8; margin-top: 10px; }
    .email { background: #1e293b; border-radius: 8px; padding: 20px; margin-bottom: 15px; border-left: 4px solid #f59e0b; }
    .email.delivered { border-left-color: #22c55e; }
    .email.fallback_simulated { border-left-color: #f59e0b; }
    .email.simulated { border-left-color: #3b82f6; }
    .email-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .email-to { font-weight: bold; color: #f8fafc; }
    .email-status { font-size: 12px; padding: 4px 8px; border-radius: 4px; background: #334155; }
    .email-subject { font-size: 18px; margin-bottom: 10px; }
    .email-time { color: #64748b; font-size: 12px; }
    .email-preview { color: #94a3b8; margin-top: 10px; }
    .email-error { color: #ef4444; font-size: 12px; margin-top: 5px; }
    .btn { display: inline-block; padding: 8px 16px; background: #f59e0b; color: #0f172a; text-decoration: none; border-radius: 4px; font-weight: bold; }
    .btn:hover { background: #d97706; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📧 Encore Email Outbox</h1>
    <div class="stats">Total emails: ${emails.length} | SMTP Status: ${emails.some(e => e.status === 'delivered') ? '✅ Working' : '⚠️ Check SMTP'}</div>
  </div>
  ${emails.length === 0 ? '<p>No emails sent yet. Try logging in or making a test payment.</p>' : ''}
  ${emails.map(e => `
    <div class="email ${e.status}">
      <div class="email-header">
        <span class="email-to">To: ${e.to}</span>
        <span class="email-status">${e.status}</span>
      </div>
      <div class="email-subject">${e.subject}</div>
      <div class="email-time">${new Date(e.sentAt).toLocaleString()}</div>
      ${e.error ? `<div class="email-error">Error: ${e.error}</div>` : ''}
      <div class="email-preview">${e.preview || 'No preview available'}</div>
    </div>
  `).join('')}
</body>
</html>`
  res.send(html)
})

// Email outbox preview - JSON format
router.get('/emails', (req, res) => {
  const emails = getEmailOutbox()
  res.json({
    count: emails.length,
    emails: emails.map(e => ({
      id: e.id,
      to: e.to,
      subject: e.subject,
      status: e.status,
      sentAt: e.sentAt,
      error: e.error,
      preview: e.text?.slice(0, 100) || e.html?.replace(/<[^>]*>/g, '').slice(0, 100),
    })),
  })
})

// View specific email content
router.get('/emails/:id', (req, res) => {
  const emails = getEmailOutbox()
  const email = emails.find(e => e.id === req.params.id)
  if (!email) return res.status(404).json({ error: 'Email not found' })
  res.json(email)
})

// Send test email
router.post('/test-email', async (req, res) => {
  const { to } = req.body
  if (!to) return res.status(400).json({ error: 'Email address required' })
  
  try {
    const timestamp = new Date().toUTCString()
    const html = `
      <div style="font-family:sans-serif;max-width:580px;margin:auto;background:#0A1117;color:#E5DAC8;padding:32px;border-radius:16px;border:1px solid rgba(223,150,56,0.3);">
        <div style="border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:16px;margin-bottom:20px;">
          <span style="font-size:11px;font-weight:bold;letter-spacing:0.15em;color:#DF9638;text-transform:uppercase;">ENCORE PLATFORM TELEMETRY</span>
        </div>
        <h2 style="color:#FFFFFF;margin:0 0 12px;font-size:20px;">System Diagnostic Test Email</h2>
        <p style="color:#C4C7C5;font-size:13px;line-height:1.6;">This email confirms that the Encore enterprise SMTP relay and outbound messaging pipeline are operational and delivering messages with sub-second dispatch latency.</p>
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;margin:20px 0;">
          <div style="margin-bottom:8px;font-size:12px;"><span style="color:#9CA3AF;">Dispatch Timestamp:</span> <strong style="color:#FFFFFF;font-family:monospace;">${timestamp}</strong></div>
          <div style="margin-bottom:8px;font-size:12px;"><span style="color:#9CA3AF;">Recipient Target:</span> <span style="color:#E5DAC8;">${to}</span></div>
          <div style="font-size:12px;"><span style="color:#9CA3AF;">Delivery Status:</span> <strong style="color:#4ADE80;">Operational (200 OK)</strong></div>
        </div>
        <p style="color:#6B7280;font-size:11px;margin-top:24px;">Encore Luxury Events & Conventions · System Administration Console</p>
      </div>
    `
    const text = `Encore System Diagnostic Test Email\nTimestamp: ${timestamp}\nTarget: ${to}\nStatus: Operational (200 OK)`

    const result = await sendEmail({
      to,
      subject: 'Encore Platform — SMTP Diagnostic Verification',
      text,
      html,
    })
    res.json({ success: true, result })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Rate-limited client error reporting -> persists frontend page crashes to AuditLog
const clientErrorLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
})

router.post('/client-error', clientErrorLimiter, attachUserIfPresent, async (req, res) => {
  const { name, message, url, componentStack } = req.body ?? {}
  if (!message || typeof message !== 'string') return res.status(204).end()

  // Skip noisy browser-extension errors
  if (/chrome-extension:\/\/|moz-extension:\/\/|Script error\.?/i.test(`${message} ${url ?? ''}`)) {
    return res.status(204).end()
  }

  try {
    await AuditLog.create({
      actor: req.user?._id ?? null,
      action: 'client.error',
      entityType: 'Page',
      metadata: {
        name: String(name || 'Error').slice(0, 120),
        message: message.slice(0, 500),
        url: String(url || '').slice(0, 300),
        componentStack: componentStack ? String(componentStack).slice(0, 1000) : undefined,
      },
    })
  } catch {
    // never fail client error telemetry
  }

  res.status(204).end()
})

export default router
