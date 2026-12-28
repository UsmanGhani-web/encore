export function formatDate(date, opts = {}) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...opts,
  })
}

export function formatDateRange(start, end) {
  if (!start || !end) return ''
  const s = new Date(start)
  const e = new Date(end)
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()
  if (sameMonth) {
    const month = s.toLocaleDateString('en-US', { month: 'short' })
    return `${month} ${s.getDate()}–${e.getDate()}, ${e.getFullYear()}`
  }
  return `${formatDate(s)} – ${formatDate(e)}`
}

export function formatTime(date) {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function formatDateTime(date) {
  if (!date) return ''
  return `${formatDate(date)} · ${formatTime(date)}`
}

export function timeAgo(date) {
  if (!date) return ''
  const diffMs = Date.now() - new Date(date).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}

export function money(val, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(val || 0)
}

import { BASE_URL } from './api.js'

export function resolveImageUrl(img) {
  if (!img) return ''
  const base = BASE_URL.replace(/\/api\/?$/, '')
  const localhostMatch = img.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/(.+)$/i)
  if (localhostMatch) {
    return `${base}/${localhostMatch[1]}`
  }
  if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('blob:') || img.startsWith('data:')) {
    return img
  }
  const clean = img.replace(/^\/+/, '')
  return `${base}/${clean}`
}
