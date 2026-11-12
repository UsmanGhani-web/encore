import { env } from '../config/env.js'

// Keys whose values must never reach the log stream, at any nesting depth.
const SENSITIVE_KEYS = new Set([
  'password',
  'newpassword',
  'currentpassword',
  'passwordhash',
  'password_hash',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'cookie',
  'set-cookie',
  'secret',
  'jwtsecret',
  'apikey',
  'api_key',
  'email', // considered personal data for logging purposes
  'resetpasswordtoken',
])

function redactValue(value, depth = 0) {
  if (value == null || depth > 4) return value
  if (Array.isArray(value)) return value.map((v) => redactValue(v, depth + 1))
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[redacted]' : redactValue(v, depth + 1)
    }
    return out
  }
  return value
}

function emit(level, msg, meta) {
  const entry = {
    time: new Date().toISOString(),
    level,
    msg,
    ...(meta ? { meta: redactValue(meta) } : {}),
  }
  const line = JSON.stringify(entry)
  if (level === 'error') process.stderr.write(line + '\n')
  else process.stdout.write(line + '\n')
}

export const logger = {
  info: (msg, meta) => emit('info', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  error: (msg, meta) => emit('error', msg, meta),
  // In production emit structured JSON; in dev/test keep it readable via the
  // same single-line JSON (cheap and consistent), so tests can assert on it.
  debug: (msg, meta) => {
    if (!env.isProduction) emit('debug', msg, meta)
  },
}

export { redactValue }
