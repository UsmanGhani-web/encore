import crypto from 'node:crypto'
import { logger } from '../utils/logger.js'

// Assigns a correlation id to every request and logs a single structured line
// when the response finishes. Never logs bodies or the Authorization header.
export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint()
  req.id = req.get('x-request-id') || crypto.randomUUID()
  res.setHeader('x-request-id', req.id)

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6
    const meta = {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl.split('?')[0], // strip query string (may contain tokens)
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      userId: req.user?._id?.toString(),
    }
    if (res.statusCode >= 500) logger.error('request', meta)
    else if (res.statusCode >= 400) logger.warn('request', meta)
    else logger.info('request', meta)
  })

  next()
}
