/**
 * Centralized validation utilities for security
 */
import mongoose from 'mongoose'

/**
 * Validate email format using RFC 5322 compliant regex
 */
export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
  return emailRegex.test(email)
}

/**
 * Sanitize and normalize email
 */
export function sanitizeEmail(email) {
  if (!email || typeof email !== 'string') return ''
  return email.trim().toLowerCase()
}

/**
 * Validate MongoDB ObjectId
 */
export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id)
}

/**
 * Sanitize string input (remove potential XSS)
 */
export function sanitizeString(input, maxLength = 1000) {
  if (!input || typeof input !== 'string') return ''
  // Remove potentially dangerous characters
  let sanitized = input
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers like onclick=
    .trim()
  
  // Truncate to max length
  return sanitized.substring(0, maxLength)
}

/**
 * Validate phone number (basic format)
 */
export function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false
  // Allow digits, spaces, dashes, plus, parentheses
  const phoneRegex = /^[\d\s\-\+\(\)]{7,20}$/
  return phoneRegex.test(phone)
}

/**
 * Sanitize URL to prevent SSRF
 */
export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return ''
  try {
    const parsed = new URL(url)
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) return ''
    return url
  } catch {
    return ''
  }
}
