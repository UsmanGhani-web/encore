import { HttpError } from '../utils/httpError.js'
import { logger } from '../utils/logger.js'
import { env } from '../config/env.js'
import AuditLog from '../models/AuditLog.js'

export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: 'Not found', requestId: req.id } })
}

// Central error funnel. Every error response uses the same envelope:
//   { error: { message, details?, requestId } }
// Unexpected (non-HttpError) failures are logged with a stack server-side and
// surfaced to the client as a generic 500 so internals never leak.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error('[ERROR HANDLER CAUGHT]:', err)
  const status = err.status ?? err.statusCode ?? 500

  if (status >= 500) {
    const cleanPath = (req.originalUrl || req.url || '').split('?')[0]
    logger.error('unhandled_error', {
      requestId: req.id,
      method: req.method,
      path: cleanPath,
      message: err.message,
      stack: env.isProduction ? undefined : err.stack,
    })

    // Persist 5xx errors in AuditLog so admins see them in /admin/audit-logs
    AuditLog.create({
      actor: req.user?._id ?? null,
      action: 'server.error',
      entityType: 'API',
      metadata: {
        status,
        method: req.method,
        path: cleanPath,
        message: String(err.message || 'Internal server error').slice(0, 500),
        requestId: req.id ?? null,
      },
    }).catch(() => {})
  }

  const isOperational = err instanceof HttpError || (status >= 400 && status < 500)
  const message = isOperational ? err.message : 'Internal server error'

  const body = { error: { message, requestId: req.id } }
  if (err.details) body.error.details = err.details

  res.status(status).json(body)
}

