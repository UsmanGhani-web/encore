import path from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import compression from 'compression'
import { env } from './config/env.js'
import { requestLogger } from './middleware/requestLogger.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'

import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import eventRoutes from './routes/event.routes.js'
import applicationsRoutes from './routes/applications.routes.js'
import registrationsRoutes from './routes/registrations.routes.js'
import attendeeRoutes from './routes/attendee.routes.js'
import exhibitorRoutes from './routes/exhibitor.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import feedbackRoutes from './routes/feedback.routes.js'
import newsletterRoutes from './routes/newsletter.routes.js'
import inquiryRoutes from './routes/inquiry.routes.js'
import adminRoutes from './routes/admin.routes.js'
import categoryRoutes from './routes/category.routes.js'
import messageRoutes from './routes/message.routes.js'
import uploadRoutes from './routes/upload.routes.js'
import venueRoutes from './routes/venue.routes.js'
import paymentRoutes from './routes/payment.routes.js'
import bookingRoutes from './routes/booking.routes.js'
import { startEventReminderJob } from './jobs/eventReminders.js'
import { getEmailOutbox } from './services/emailService.js'
import { getPublicSettings, getLiveSettings } from './controllers/settings.controller.js'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from './config/jwt.js'

const app = express()

// We sit behind a reverse proxy in production; trust the first hop so
// express-rate-limit sees the real client IP and secure cookies work.
app.set('trust proxy', 1)

// Restrictive CSP. The API returns JSON + static uploads (no scripts), so we
// block everything by default and allow only the assets we serve. Uploaded
// images are loaded cross-origin from the client, hence the img/style/data
// allowances and the crossOriginResourcePolicy below.
const contentSecurityPolicy = {
  directives: {
    defaultSrc: ["'none'"],
    frameAncestors: ["'none'"],
    baseUri: ["'none'"],
    formAction: ["'none'"],
    imgSrc: ["'self'", 'data:', 'blob:'],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'none'"],
    connectSrc: ["'self'"],
  },
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy }))

// Force HTTPS in production (redirect HTTP to HTTPS)
// Skip healthcheck endpoint to allow Railway healthchecks to work
if (env.nodeEnv === 'production') {
  app.use((req, res, next) => {
    if (req.protocol === 'http' && req.headers['x-forwarded-proto'] !== 'https' && !req.path.startsWith('/api/health')) {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`)
    }
    next()
  })
}

// Allow only trusted browser origins (comma-separated CLIENT_ORIGIN). Requests
// with no Origin header (curl, server-to-server) are permitted; unknown origins
// are simply not granted CORS headers.
const allowedOrigins = new Set(env.corsOrigins)
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowedOrigins.has(origin)) return cb(null, true)
    return cb(null, false)
  },
  credentials: true,
}))

app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: false, limit: '10mb' }))
app.use(cookieParser())
app.use(requestLogger)

app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'uploads'), {
    dotfiles: 'deny',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)

// Serve event cover images from /images folder
app.use(
  '/images',
  express.static(path.join(process.cwd(), '..', 'images'), {
    dotfiles: 'deny',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)

// Serve public folder for additional static assets
app.use(
  '/public',
  express.static(path.join(process.cwd(), 'public'), {
    dotfiles: 'deny',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)

// SPA fires many parallel calls (per-event stats, polling hooks, notifications).
// 300/15min was exhausted instantly -> constant 429s. Auth routes keep their
// own stricter limiters; the general API gets generous headroom.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.nodeEnv === 'production' ? 3000 : 20000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests — please slow down and retry.' },
})
app.use('/api', apiLimiter)

app.get('/api/settings/public', getPublicSettings)
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)

// Maintenance mode enforcement:
// When active, only admins and authentication/health/settings endpoints are permitted.
// Regular users and attendees receive HTTP 503 with the configured maintenance message.
app.use(async (req, res, next) => {
  if (
    !req.path.startsWith('/api') ||
    req.path.startsWith('/api/health') ||
    req.path.startsWith('/api/settings/public') ||
    req.path.startsWith('/api/auth') ||
    req.path.startsWith('/api/admin')
  ) {
    return next()
  }

  try {
    const settings = await getLiveSettings()
    if (settings?.maintenanceMode) {
      const authHeader = req.headers.authorization
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.slice(7)
        try {
          const payload = jwt.verify(token, JWT_SECRET)
          if (payload?.role === 'admin') {
            return next()
          }
        } catch {
          // invalid token
        }
      }

      return res.status(503).json({
        error: 'Platform Maintenance',
        maintenance: true,
        message:
          settings.maintenanceMessage ||
          'Encore is currently undergoing scheduled platform upgrades. We will be back online shortly.',
      })
    }
  } catch {
    // Proceed if settings check fails
  }

  next()
})

app.use('/api/events', eventRoutes)
app.use('/api/applications', applicationsRoutes)
app.use('/api/registrations', registrationsRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/attendee', attendeeRoutes)
app.use('/api/exhibitors', exhibitorRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/feedback', feedbackRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/inquiries', inquiryRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/uploads', uploadRoutes)
app.use('/api/venue', venueRoutes)
// Alias so the legacy frontend path GET /api/venues resolves too
app.use('/api/venues', venueRoutes)
app.get('/api/outbox', (req, res) => res.json({ outbox: getEmailOutbox() }))

app.use(notFoundHandler)
app.use(errorHandler)

// Start background cron job for event reminders (3 days before each event).
startEventReminderJob()

export default app
