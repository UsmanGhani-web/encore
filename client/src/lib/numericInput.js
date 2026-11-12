/**
 * Sanitizes raw text from a numeric input so users can't type leading zeros,
 * stray characters, or multiple decimal points. Returns a string — callers keep
 * it in state and let the API coerce it to a number.
 *
 * Examples: "007" -> "7", "00.5" -> "0.5", "1.2.3" -> "1.23", "abc" -> ""
 */
export function sanitizeNumericInput(value, { allowDecimal = true } = {}) {
  let v = String(value ?? '').replace(/[^\d.]/g, '')

  if (allowDecimal) {
    const dot = v.indexOf('.')
    if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '')
  } else {
    v = v.split('.')[0]
  }

  if (/^0+$/.test(v)) return '0'
  v = v.replace(/^0+(?=[\d.])/, '')
  if (v.startsWith('.')) v = `0${v}`
  return v
}
