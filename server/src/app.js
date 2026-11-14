import path from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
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

// Allow only trusted browser origins (comma-separated CLIENT_ORIGIN). Requests
// with no Origin header (curl, server-to-server) are permitted; unknown origins
// are simply not granted CORS headers.
const allowedOrigins = new Set(env.corsOrigins)
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.has(origin)) return cb(null, true)
      return cb(null, false)
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false, limit: '1mb' }))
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

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 })
app.use('/api', apiLimiter)

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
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
