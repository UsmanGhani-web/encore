import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config/jwt.js'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: { message: 'Authentication required' } })
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await User.findById(payload.sub)
    if (!user || user.accountStatus === 'suspended') {
      return res.status(401).json({ error: { message: 'Account is not active' } })
    }
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: { message: 'Invalid or expired session' } })
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'You do not have access to this resource' } })
    }
    next()
  }
}

// Attaches req.user if a valid token is present, but never blocks the request.
export async function attachUserIfPresent(req, _res, next) {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return next()

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await User.findById(payload.sub)
    if (user && user.accountStatus !== 'suspended') req.user = user
  } catch {
    // ignore invalid token for optional-auth routes
  }
  next()
}
