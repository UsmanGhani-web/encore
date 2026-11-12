/**
 * Input sanitization and validation utilities
 */

export function sanitizeInput(input) {
  if (typeof input !== 'string') return input
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .trim()
}

export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePhone(phone) {
  const phoneRegex = /^\+?[\d\s-]{10,}$/
  return phoneRegex.test(phone)
}

export function validateRequired(value) {
  if (typeof value === 'string') return value.trim().length > 0
  return value !== null && value !== undefined
}

export function validatePastDate(date) {
  if (!date) return true
  const inputDate = new Date(date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return inputDate >= today
}

export function shakeAnimation() {
  return {
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.4 }
  }
}
