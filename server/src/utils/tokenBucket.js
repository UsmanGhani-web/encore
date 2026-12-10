/**
 * Token Bucket Rate Limiter
 * Provides per-IP and per-email rate limiting with configurable burst and refill rates
 */

class TokenBucket {
  constructor(capacity, refillRate) {
    this.capacity = capacity
    this.refillRate = refillRate // tokens per second
    this.tokens = capacity
    this.lastRefill = Date.now()
  }

  consume(tokens = 1) {
    const now = Date.now()
    const elapsed = (now - this.lastRefill) / 1000 // seconds
    
    // Refill tokens based on elapsed time
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillRate)
    this.lastRefill = now

    if (this.tokens >= tokens) {
      this.tokens -= tokens
      return { allowed: true, remaining: this.tokens }
    }

    return { allowed: false, remaining: this.tokens, retryAfter: Math.ceil((tokens - this.tokens) / this.refillRate) }
  }
}

class TokenBucketLimiter {
  constructor(options = {}) {
    this.capacity = options.capacity || 5
    this.refillRate = options.refillRate || 0.1 // 1 token every 10 seconds
    this.windowMs = options.windowMs || 15 * 60 * 1000 // 15 minutes
    this.buckets = new Map() // key -> TokenBucket
    this.cleanupInterval = options.cleanupInterval || 60000 // cleanup every minute
    this.cleanupTimer = null
  }

  // Generate key for bucket (can be IP, email, or combination)
  _getKey(req, keyExtractor) {
    return keyExtractor(req)
  }

  consume(req, keyExtractor, tokens = 1) {
    const key = this._getKey(req, keyExtractor)
    let bucket = this.buckets.get(key)

    if (!bucket) {
      bucket = new TokenBucket(this.capacity, this.refillRate)
      this.buckets.set(key, bucket)
      
      // Start cleanup timer if not running
      if (!this.cleanupTimer) {
        this.cleanupTimer = setInterval(() => this._cleanup(), this.cleanupInterval)
      }
    }

    return bucket.consume(tokens)
  }

  _cleanup() {
    const now = Date.now()
    const staleThreshold = this.windowMs

    for (const [key, bucket] of this.buckets.entries()) {
      if (now - bucket.lastRefill > staleThreshold) {
        this.buckets.delete(key)
      }
    }

    // Stop timer if no buckets
    if (this.buckets.size === 0) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
  }

  reset() {
    this.buckets.clear()
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
  }
}

// Create specific limiters for different use cases

// Login attempt limiter: 3 attempts per 15 minutes (token bucket: capacity=3, refill very slow)
export const loginLimiter = new TokenBucketLimiter({
  capacity: 3,
  refillRate: 0.00333, // 1 token every 5 minutes (refill 1 attempt every 5 min)
  windowMs: 15 * 60 * 1000,
})

// OTP request limiter: 3 requests per 15 minutes (same as login - account-level lockout)
export const otpLimiter = new TokenBucketLimiter({
  capacity: 3,
  refillRate: 0.00333, // 1 token every 5 minutes (same as login)
  windowMs: 15 * 60 * 1000,
})

// Register limiter: 3 attempts per hour per IP
export const registerLimiter = new TokenBucketLimiter({
  capacity: 3,
  refillRate: 0.000833, // 1 token every 20 minutes
  windowMs: 60 * 60 * 1000,
})

// Password reset limiter: 3 attempts per hour per email
export const passwordResetLimiter = new TokenBucketLimiter({
  capacity: 3,
  refillRate: 0.000833, // 1 token every 20 minutes
  windowMs: 60 * 60 * 1000,
})

// Express middleware wrapper for token bucket
export function createTokenBucketMiddleware(limiter, keyExtractor, options = {}) {
  const { tokens = 1, onLimitReached } = options

  return (req, res, next) => {
    // Skip rate limiting in test mode
    if (process.env.NODE_ENV === 'test') {
      return next()
    }

    const result = limiter.consume(req, keyExtractor, tokens)

    if (!result.allowed) {
      const retryAfter = Math.ceil(result.retryAfter)
      res.setHeader('Retry-After', retryAfter.toString())
      res.setHeader('X-RateLimit-Limit', limiter.capacity.toString())
      res.setHeader('X-RateLimit-Remaining', result.remaining.toString())
      res.setHeader('X-RateLimit-Reset', new Date(Date.now() + retryAfter * 1000).toISOString())

      if (onLimitReached) {
        onLimitReached(req, res)
      }

      return res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded. Please try again in ${retryAfter} seconds.`,
        retryAfter,
      })
    }

    res.setHeader('X-RateLimit-Limit', limiter.capacity.toString())
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString())
    next()
  }
}

// Key extractors
export const extractIP = (req) => {
  return req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 'unknown'
}

export const extractEmail = (req) => {
  return req.body?.email?.toLowerCase().trim() || 'unknown'
}

export const extractIPAndEmail = (req) => {
  const ip = extractIP(req)
  const email = extractEmail(req)
  return `${ip}:${email}`
}
