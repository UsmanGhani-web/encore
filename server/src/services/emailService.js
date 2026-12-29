import crypto from 'node:crypto'
import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter = null

/**
 * Create an HMAC-SHA256 signature for RFC 8058 unsubscribe verification.
 */
export function signUnsubscribeEmail(email) {
  const normalized = String(email || '').trim().toLowerCase()
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`unsubscribe:${normalized}`)
    .digest('hex')
}

/**
 * Build a signed one-click unsubscribe URL for a recipient email.
 */
export function buildUnsubscribeUrl(email) {
  const normalized = String(email || '').trim().toLowerCase()
  const sig = signUnsubscribeEmail(normalized)
  const base = (env.apiUrl || 'http://localhost:4000').replace(/\/+$/, '')
  return `${base}/api/newsletter/unsubscribe?email=${encodeURIComponent(normalized)}&sig=${sig}`
}

/**
 * Verify an HMAC-SHA256 unsubscribe signature using constant-time comparison.
 */
export function verifyUnsubscribeSignature(email, sig) {
  if (!email || !sig) return false
  const expected = signUnsubscribeEmail(email)
  const sigBuf = Buffer.from(String(sig), 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length) return false
  return crypto.timingSafeEqual(sigBuf, expBuf)
}

const resendApiKey = (process.env.RESEND_API_KEY || '').trim()
const gmailRefreshToken = (process.env.GMAIL_REFRESH_TOKEN || '').trim()
const gmailClientId = (process.env.GMAIL_CLIENT_ID || env.google?.clientId || '').trim()
const gmailClientSecret = (process.env.GMAIL_CLIENT_SECRET || env.google?.clientSecret || '').trim()
const gmailApiEnabled = Boolean(gmailRefreshToken && gmailClientId && gmailClientSecret)

let gmailAccessTokenCache = { token: null, expiresAt: 0 }

async function getGmailAccessToken() {
  const now = Date.now()
  if (gmailAccessTokenCache.token && gmailAccessTokenCache.expiresAt > now + 60_000) {
    return gmailAccessTokenCache.token
  }
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: gmailClientId,
      client_secret: gmailClientSecret,
      refresh_token: gmailRefreshToken,
      grant_type: 'refresh_token',
    }),
  })
  const data = await tokenRes.json().catch(() => ({}))
  if (!tokenRes.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || `OAuth token HTTP ${tokenRes.status}`)
  }
  gmailAccessTokenCache = {
    token: data.access_token,
    expiresAt: now + (Number(data.expires_in) || 3600) * 1000,
  }
  return data.access_token
}

function buildMimeMessage({ from, to, subject, text, html, replyTo, headers: extraHeaders = {} }) {
  const recipients = Array.isArray(to) ? to.join(', ') : to
  const encodedSubject = `=?UTF-8?B?${Buffer.from(String(subject || ''), 'utf8').toString('base64')}?=`
  const headers = [
    `From: ${from}`,
    `To: ${recipients}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
  ]
  if (replyTo) headers.push(`Reply-To: ${replyTo}`)
  for (const [key, value] of Object.entries(extraHeaders || {})) {
    if (value != null && value !== '') headers.push(`${key}: ${value}`)
  }

  if (html && text) {
    const boundary = `encore_${Date.now().toString(36)}`
    headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`)
    return [
      ...headers,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64'),
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(html, 'utf8').toString('base64'),
      `--${boundary}--`,
    ].join('\r\n')
  }

  const isHtml = Boolean(html)
  headers.push(`Content-Type: ${isHtml ? 'text/html' : 'text/plain'}; charset="UTF-8"`)
  headers.push('Content-Transfer-Encoding: base64')
  return [...headers, '', Buffer.from(html || text || '', 'utf8').toString('base64')].join('\r\n')
}

if (env.smtp.host) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 6000,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  })
}

let smtpCache = null
let smtpCacheTime = 0
const SMTP_CACHE_TTL_MS = 300000 // 5 minutes

/** Verify current SMTP configuration with stale-while-revalidate background refresh. */
export async function verifySmtp(force = false) {
  if (gmailApiEnabled) {
    try {
      await getGmailAccessToken()
      return { ok: true, provider: 'gmail_api' }
    } catch (err) {
      return { ok: false, provider: 'gmail_api', error: err.message }
    }
  }
  if (resendApiKey) return { ok: true, provider: 'resend' }
  if (!transporter) return { ok: false, reason: 'SMTP host is not configured' }
  const now = Date.now()
  if (!force && smtpCache && now - smtpCacheTime < SMTP_CACHE_TTL_MS) {
    return smtpCache
  }
  // Stale-while-revalidate: return known state immediately, refresh asynchronously in background
  if (smtpCache && !force) {
    transporter.verify()
      .then(() => { smtpCache = { ok: true }; smtpCacheTime = Date.now() })
      .catch((err) => { smtpCache = { ok: false, error: err.message }; smtpCacheTime = Date.now() })
    return smtpCache
  }
  try {
    await Promise.race([
      transporter.verify(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SMTP verify timeout')), 2000)),
    ])
    smtpCache = { ok: true }
    smtpCacheTime = now
    return smtpCache
  } catch (err) {
    smtpCache = { ok: false, error: err.message }
    smtpCacheTime = now
    return smtpCache
  }
}

const emailOutbox = []

export function getEmailOutbox() {
  return emailOutbox.slice(-100).reverse()
}

export function clearEmailOutbox() {
  emailOutbox.length = 0
}

/**
 * Best-effort email send. Never throws — a failed or unconfigured email
 * must not break the request that triggered it.
 */
export async function sendEmail({ to, subject, text, html, replyTo, unsubscribe = true }) {
  const isSingleEmail = typeof to === 'string' && !to.includes(',') && to.includes('@')
  const mailtoAddr = env.smtp.user || 'adminencore.dev@gmail.com'
  const unsubscribeUrl = unsubscribe && isSingleEmail ? buildUnsubscribeUrl(to) : null
  const extraHeaders = unsubscribeUrl
    ? {
        'List-Unsubscribe': `<mailto:${mailtoAddr}?subject=unsubscribe>, <${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      }
    : {}
  const hasExtraHeaders = Object.keys(extraHeaders).length > 0

  const emailRecord = {
    id: `em_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    to,
    subject,
    text,
    html,
    replyTo,
    sentAt: new Date(),
    status: 'pending',
  }

  if (gmailApiEnabled) {
    try {
      const accessToken = await getGmailAccessToken()
      const from = process.env.GMAIL_FROM || env.smtp.from || 'Encore <noreply@gmail.com>'
      const raw = Buffer.from(
        buildMimeMessage({ from, to, subject, text, html, replyTo, headers: extraHeaders }),
        'utf8',
      ).toString('base64url')
      const gmailRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
      })
      const gmailData = await gmailRes.json().catch(() => ({}))
      if (!gmailRes.ok) {
        throw new Error(gmailData?.error?.message || `Gmail API HTTP ${gmailRes.status}`)
      }
      console.log(`[email:gmail_api] Sent to ${to}: ${gmailData.id || 'ok'}`)
      emailRecord.status = 'delivered'
      emailRecord.messageId = gmailData.id
      emailOutbox.push(emailRecord)
      return { sent: true, provider: 'gmail_api', messageId: gmailData.id }
    } catch (err) {
      console.error(`[email:gmail_api] Failed for ${to}:`, err.message)
      if (!resendApiKey && !transporter) {
        emailRecord.status = 'fallback_simulated'
        emailRecord.error = err.message
        emailOutbox.push(emailRecord)
        return { sent: true, fallback: true, messageId: emailRecord.id, error: err.message }
      }
    }
  }

  if (resendApiKey) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || env.smtp.from || 'Encore <onboarding@resend.dev>',
          to: Array.isArray(to) ? to : [to],
          subject,
          html: html || undefined,
          text: text || undefined,
          reply_to: replyTo || undefined,
          ...(hasExtraHeaders ? { headers: extraHeaders } : {}),
        }),
      })
      const resendData = await resendRes.json().catch(() => ({}))
      if (!resendRes.ok) {
        throw new Error(resendData?.message || `Resend HTTP ${resendRes.status}`)
      }
      console.log(`[email:resend] Sent to ${to}: ${resendData.id || 'ok'}`)
      emailRecord.status = 'delivered'
      emailRecord.messageId = resendData.id
      emailOutbox.push(emailRecord)
      return { sent: true, provider: 'resend', messageId: resendData.id }
    } catch (err) {
      console.error(`[email:resend] Failed for ${to}:`, err.message)
      if (!transporter) {
        emailRecord.status = 'fallback_simulated'
        emailRecord.error = err.message
        emailOutbox.push(emailRecord)
        return { sent: true, fallback: true, messageId: emailRecord.id, error: err.message }
      }
    }
  }

  if (!transporter) {
    console.log(`[email:dev] to=${to} subject="${subject}"\n${text || html}`)
    emailRecord.status = 'simulated'
    emailOutbox.push(emailRecord)
    return { sent: true, simulated: true, messageId: emailRecord.id }
  }
  try {
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html,
      replyTo,
      ...(hasExtraHeaders ? { headers: extraHeaders } : {}),
    })
    console.log(`[email] Sent to ${to}: ${info.messageId || 'ok'}`)
    emailRecord.status = 'delivered'
    emailRecord.messageId = info.messageId
    emailOutbox.push(emailRecord)
    return { sent: true, messageId: info.messageId }
  } catch (err) {
    console.error(`[email] SMTP FAILED for ${to}:`, {
      error: err.message,
      code: err.code,
      command: err.command,
      responseCode: err.responseCode,
      response: err.response,
    })
    console.warn('[email] Falling back to outbox simulation.')
    console.log(`[email:simulated] to=${to} subject="${subject}"\n${text || html}`)
    emailRecord.status = 'fallback_simulated'
    emailRecord.error = err.message
    emailRecord.errorCode = err.code
    emailOutbox.push(emailRecord)
    return { sent: true, fallback: true, messageId: emailRecord.id, error: err.message }
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

export function b2bMeetingRequestEmail({ name, email, companyName, purpose }) {
  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeCompany = escapeHtml(companyName)
  const safePurpose = escapeHtml(purpose)
  const subject = `B2B Meeting Request — ${companyName}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">B2B Meeting</span>
          <h2>New meeting request for ${safeCompany}</h2>
          <p><strong>${safeName}</strong> would like to meet with your team.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Attendee</span><span class="meta-value">${safeName}</span></div>
          <div class="meta-row"><span class="meta-label">Email</span><span class="meta-value">${safeEmail}</span></div>
          <div class="meta-row"><span class="meta-label">Purpose</span><span class="meta-value">${safePurpose}</span></div>
          <p>Reply to this email to coordinate a time. Send the attendee a calendar invitation after confirming the slot.</p>
        </div>
      `,
    }),
    text: `New B2B meeting request for ${companyName}\nAttendee: ${name}\nEmail: ${email}\nPurpose: ${purpose}\nReply to coordinate a time and send a calendar invitation after confirming the slot.`,
  }
}

export function b2bMeetingAcknowledgementEmail({ name, companyName, purpose }) {
  const safeName = escapeHtml(name)
  const safeCompany = escapeHtml(companyName)
  const safePurpose = escapeHtml(purpose)
  const subject = `Meeting request received — ${companyName}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-bronze">Request Received</span>
          <h2>Your meeting request was sent</h2>
          <p>Hello <strong>${safeName}</strong>, your request to meet with <strong>${safeCompany}</strong> has been delivered.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Company</span><span class="meta-value">${safeCompany}</span></div>
          <div class="meta-row"><span class="meta-label">Purpose</span><span class="meta-value">${safePurpose}</span></div>
          <p>The exhibitor will contact you to confirm a time. A calendar invitation can be sent after the time is agreed.</p>
        </div>
      `,
    }),
    text: `Hello ${name}, your meeting request to ${companyName} (${purpose}) has been delivered. The exhibitor will contact you to confirm a time and send a calendar invitation.`,
  }
}

/* ─── Shared styling constants ───────────────────────────────────────────── */
const BRONZE = '#DF9638'
const BRONZE_LIGHT = '#E5DAC8'
const DEEP_TEAL = '#0F5A6E'
const TEAL_ACCENT = '#38BDF8'
const DARK = '#070D14'
const BG_CARD = '#0E1A26'
const BG_BODY = '#070D14'
const BORDER_COLOR = '#1E3040'

const CATEGORY_FALLBACK_COVERS = {
  Technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
  Business: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&q=80',
  Healthcare: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80',
  Education: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80',
  Design: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&q=80',
  Finance: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200&q=80',
  Architecture: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80',
  Sustainability: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1200&q=80',
  Fashion: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&q=80',
  Music: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&q=80',
  default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
}

/** Resolve a media URL safe for email clients (avoiding unreachable localhost links). */
function resolveEmailCoverImage(event) {
  if (!event) return CATEGORY_FALLBACK_COVERS.default
  const img = event.coverImage
  // If it's a valid remote HTTPS image (and not localhost), use it directly
  if (img && typeof img === 'string' && img.startsWith('https://') && !img.includes('localhost') && !img.includes('127.0.0.1')) {
    return img
  }
  // If it's an uploaded asset and we have a production public domain (not localhost)
  if (img && typeof img === 'string' && env.apiUrl && !env.apiUrl.includes('localhost') && !env.apiUrl.includes('127.0.0.1')) {
    return `${env.apiUrl.replace(/\/+$/, '')}/${img.replace(/^\\?\/?/, '')}`
  }
  // In dev / local or when image is relative, email clients cannot access localhost
  // Return high-resolution, publicly reachable imagery matched to event category
  const cat = event.category || 'Technology'
  return CATEGORY_FALLBACK_COVERS[cat] || CATEGORY_FALLBACK_COVERS.default
}

/** Resolve a media URL (uploaded asset or https). */
function assetUrl(img) {
  if (!img) return null
  if (img.startsWith('http')) return img
  // Uploaded assets are served by the API server (port 4000), not the client dev server
  const base = env.apiUrl || env.clientUrl.replace('/api', '')
  return `${base}/${img.replace(/^\\?\/?/, '')}`
}

/** Shared, luxury Encore responsive email shell. Table-safe across Outlook, Gmail, Apple Mail. */
function shell({ subject, body, footer = '', unsubscribeUrl = '' }) {
  const unsubscribeLine = unsubscribeUrl
    ? `<p style="color:#475569;margin-top:8px;">Prefer fewer updates? <a href="${unsubscribeUrl}" style="color:#94A3B8;text-decoration:underline;">Unsubscribe</a></p>`
    : ''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${subject}</title>
<style>
  body { background: ${BG_BODY}; color: ${BRONZE_LIGHT}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
  table { border-collapse: collapse; }
  .wrapper { width: 100%; max-width: 600px; margin: 0 auto; padding: 24px 16px; }
  .accent-bar { height: 2px; background: linear-gradient(90deg, rgba(223,150,56,0.1) 0%, ${BRONZE} 50%, rgba(223,150,56,0.1) 100%); }
  .brand-header { padding: 28px 0 20px; text-align: center; }
  .brand-logo { color: ${BRONZE_LIGHT}; font-family: Georgia, 'Times New Roman', serif; font-size: 24px; font-weight: 400; letter-spacing: 0.34em; text-transform: uppercase; }
  .brand-rule { width: 32px; height: 1px; background: ${BRONZE}; margin: 12px auto 10px; }
  .brand-sub { color: #94A3B8; font-size: 10px; font-weight: 500; letter-spacing: 0.24em; text-transform: uppercase; }
  .card { background: ${BG_CARD}; border: 1px solid ${BORDER_COLOR}; border-radius: 14px; padding: 30px 22px; margin: 0 0 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.45); }
  .card h2 { margin: 10px 0 16px; font-family: Georgia, 'Times New Roman', serif; font-size: 21px; line-height: 1.3; font-weight: 400; color: ${BRONZE_LIGHT}; letter-spacing: 0.01em; }
  .card p { margin: 10px 0; font-size: 14px; line-height: 1.65; color: #94A3B8; }
  .card strong { color: ${BRONZE_LIGHT}; font-weight: 600; }
  .card a:not(.btn), .footer-bar a { color: ${BRONZE}; text-decoration: none; }
  .card a:not(.btn):hover, .footer-bar a:hover { text-decoration: underline; }
  .hero { border-radius: 12px; overflow: hidden; margin: 0 0 18px; max-height: 220px; border: 1px solid ${BORDER_COLOR}; }
  .hero img { width: 100%; height: auto; max-height: 220px; object-fit: cover; display: block; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 6px; }
  .badge-bronze { background: rgba(223, 150, 56, 0.12); border: 1px solid rgba(223, 150, 56, 0.38); color: ${BRONZE}; }
  .badge-teal { background: rgba(15, 90, 110, 0.2); border: 1px solid rgba(15, 90, 110, 0.45); color: #38BDF8; }
  .btn { display: inline-block; padding: 13px 26px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 18px; text-align: center; }
  .btn-bronze { background: linear-gradient(135deg, ${BRONZE} 0%, #C88A48 100%); color: #070D14 !important; }
  .btn-teal { background: linear-gradient(135deg, ${DEEP_TEAL} 0%, #093744 100%); color: ${BRONZE_LIGHT} !important; border: 1px solid rgba(56, 189, 248, 0.3); }
  .divider { border: none; border-top: 1px solid ${BORDER_COLOR}; margin: 20px 0; }
  .meta-row { display: table; width: 100%; font-size: 13px; line-height: 1.5; padding: 10px 0; border-bottom: 1px solid #162432; }
  .meta-row:last-child { border-bottom: none; }
  .meta-label, .meta-value { display: table-cell; vertical-align: top; padding: 0; }
  .meta-label { width: 35%; padding-right: 12px; color: #64748B; font-weight: 500; }
  .meta-value { color: ${BRONZE_LIGHT}; font-weight: 500; overflow-wrap: anywhere; }
  .alert { background: rgba(15, 90, 110, 0.12); border: 1px solid rgba(15, 90, 110, 0.35); border-radius: 10px; padding: 14px 18px; font-size: 13px; line-height: 1.6; color: #CBD5E1; margin: 14px 0; }
  .footer-bar { margin-top: 26px; padding: 20px 8px 0; border-top: 1px solid #162432; font-size: 11px; color: #64748B; line-height: 1.7; text-align: center; overflow-wrap: anywhere; }
  .footer-bar p { margin: 4px 0; }
  @media only screen and (max-width: 480px) { .wrapper { padding: 20px 12px; } .card { padding: 24px 16px; } .card h2 { font-size: 18px; } .meta-label { width: 40%; } .btn { padding: 12px 20px; font-size: 11px; } }
</style>
</head>
<body>
<table role="presentation" width="100%" bgcolor="${BG_BODY}" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" class="wrapper" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;margin:0 auto;padding:24px 16px;">
    <tr><td class="accent-bar" style="height:2px;background:linear-gradient(90deg, rgba(223,150,56,0.1) 0%, ${BRONZE} 50%, rgba(223,150,56,0.1) 100%);"></td></tr>
    <tr>
      <td class="brand-header" style="padding:28px 0 20px;text-align:center;">
        <div class="brand-logo" style="color:${BRONZE_LIGHT};font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:400;letter-spacing:0.34em;text-transform:uppercase;">ENCORE</div>
        <div class="brand-rule" style="width:32px;height:1px;background:${BRONZE};margin:12px auto 10px;"></div>
        <div class="brand-sub" style="color:#94A3B8;font-size:10px;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;">Premier Event Architecture &amp; Spatial Venues</div>
      </td>
    </tr>
    <tr><td>${body}${footer}</td></tr>
    <tr><td class="footer-bar" style="margin-top:26px;padding:20px 8px 0;border-top:1px solid #162432;font-size:11px;color:#64748B;line-height:1.7;text-align:center;overflow-wrap:anywhere;">
      <p>&copy; ${new Date().getFullYear()} ENCORE Inc. &middot; <a href="${env.clientUrl}" style="color:${BRONZE};text-decoration:none;">${env.clientUrl}</a></p>
      <p style="color:#475569;">You received this transactional dispatch because of your verified account activity or booking.</p>
      ${unsubscribeLine}
    </td></tr>
  </table>
</td></tr></table>
</body>
</html>`
}

/* ─── Welcome email ─────────────────────────────────────────────────────── */

export function abandonedCartReminderEmail({ name, items, cartUrl, clientUrl }) {
  const safeName = escapeHtml(name || 'Attendee')
  const subject = `Your passes are waiting in your cart — Complete checkout`
  const linesHtml = (items || [])
    .map(
      (item) => `
      <div class="meta-row" style="display:block;padding:12px;margin-bottom:8px;border:1px solid ${BORDER_COLOR};border-radius:8px;background:#0A131C;">
        <strong style="color:#FFFFFF;font-size:14px;display:block;margin-bottom:4px;">${escapeHtml(item.eventTitle || 'Encore Summit Pass')}</strong>
        <span style="color:#CBD5E1;font-size:12px;">Tier: ${escapeHtml(item.tierName || 'Delegate Pass')} &middot; Qty: ${item.quantity || 1} &middot; $${(item.unitPrice || 0) * (item.quantity || 1)}</span>
      </div>
    `,
    )
    .join('')

  const body = `
    <div class="card">
      <span class="badge badge-bronze">Cart Reminder</span>
      <h2>Did you forget your event passes, ${safeName}?</h2>
      <p>You added tickets to your cart but haven't finished checking out. Your selected ticket allocation is currently held, but passes for popular summits sell out quickly.</p>
      <hr class="divider">
      <div style="margin: 16px 0;">${linesHtml}</div>
      <a class="btn btn-bronze" href="${cartUrl || `${clientUrl || env.clientUrl}/cart`}">Complete My Checkout &rarr;</a>
      <p style="font-size:12px;color:#64748B;margin-top:14px;">If you didn't intend to register for this event, you can safely ignore this email.</p>
    </div>
  `
  return {
    subject,
    html: shell({ subject, body }),
    text: `Hi ${name}, you left passes in your cart. Complete checkout at: ${cartUrl || `${clientUrl || env.clientUrl}/cart`}`,
  }
}

export function welcomeEmail({ name, email, role, clientUrl }) {
  const roleLabel = { organizer: 'Event Organizer', exhibitor: 'Exhibitor', admin: 'Admin', attendee: 'Attendee' }[role] ?? 'Member'
  const dashPath = { organizer: '/organizer', exhibitor: '/exhibitor', admin: '/admin', attendee: '/attendee' }[role] ?? '/events'
  const subject = `Welcome to Encore, ${name.split(' ')[0]}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="hero"><img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80" alt="Encore Events"></div>
        <div class="card">
          <span class="badge badge-bronze">${roleLabel}</span>
          <h2>Welcome to Encore, ${name.split(' ')[0]}</h2>
          <p>Your account has been created successfully. You are now registered as a <strong>${roleLabel}</strong> on the Encore luxury events platform.</p>
          <p>Explore world-class events, manage exhibitions, and connect with thousands of industry leaders.</p>
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}${dashPath}">Go to Dashboard →</a>
        </div>
        <div class="card">
          <h2 style="font-size:14px;color:#94A3B8;">Quick start</h2>
          <p>• Browse upcoming events at <a href="${clientUrl ?? env.clientUrl}/events" style="color:${BRONZE}">encore/events</a></p>
          <p>• Complete your profile to unlock all platform features</p>
          <p>• Contact support at <a href="mailto:support@encore.dev" style="color:${BRONZE}">support@encore.dev</a></p>
        </div>
      `,
    }),
    text: `Welcome to Encore, ${name}!\n\nYour account has been created as a ${roleLabel}.\n\nGo to your dashboard: ${clientUrl ?? env.clientUrl}${dashPath}`,
  }
}

/* ─── Password reset email ──────────────────────────────────────────────── */

export function passwordResetEmail({ name, token, clientUrl, resetUrl }) {
  const resetLink = resetUrl || (token ? `${clientUrl ?? env.clientUrl}/reset-password?token=${token}` : `${clientUrl ?? env.clientUrl}/reset-password`)
  const subject = 'Reset your Encore password'
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Password Reset</span>
          <h2>Reset your password</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We received a request to reset your Encore account password. Click the button below to set a new password.</p>
          <a class="btn btn-teal" href="${resetLink}">Reset Password →</a>
          <hr class="divider">
          <p style="font-size:12px;color:#64748B;">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
          <p style="font-size:11px;color:#475569;word-break:break-all;">Direct link: ${resetLink}</p>
        </div>
      `,
    }),
    text: `Hello ${name},\n\nReset your Encore password: ${resetLink}\n\nThis link expires in 1 hour.`,
  }
}

/* ─── Booking / registration confirmation email ──────────────────────────── */

export function bookingConfirmationEmail({ name, event, ticketType, price, dateRange, venue, clientUrl, registrationId }) {
  const subject = `Booking Confirmed — ${event.title}`
  const cover = resolveEmailCoverImage(event)
  const badgeUrl = registrationId 
    ? `${clientUrl ?? env.clientUrl}/badge/${registrationId}` 
    : `${clientUrl ?? env.clientUrl}/badge/${event._id}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        ${cover ? `<div class="hero"><img src="${cover}" alt="${event.title}"></div>` : ''}
        <div class="card">
          <span class="badge badge-bronze">Booking Confirmed</span>
          <h2>${event.title}</h2>
          <p>Hello <strong>${name}</strong>, your registration is confirmed!</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${event.title}</span></div>
          <div class="meta-row"><span class="meta-label">Date</span><span class="meta-value">${dateRange}</span></div>
          <div class="meta-row"><span class="meta-label">Venue</span><span class="meta-value">${venue || event.venue || 'TBA'}</span></div>
          <div class="meta-row"><span class="meta-label">Ticket type</span><span class="meta-value">${ticketType}</span></div>
          ${price > 0 ? `<div class="meta-row"><span class="meta-label">Amount paid</span><span class="meta-value" style="color:${BRONZE}">$${Number(price).toFixed(2)}</span></div>` : '<div class="meta-row"><span class="meta-label">Amount</span><span class="meta-value" style="color:#86EFAC;">Complimentary</span></div>'}
          <div style="margin-top: 24px;">
            <a class="btn btn-bronze" href="${badgeUrl}" style="background-color:${BRONZE}; color:#070D14; font-weight:bold; padding: 12px 28px; border-radius: 9999px; text-decoration: none; display: inline-block;">View Badge</a>
          </div>
        </div>
        <div class="alert">Your official digital admission badge and QR code are ready. Select "View Badge" above to print, download PDF, or customize your attendee badge.</div>
      `,
    }),
    text: `Booking Confirmed — ${event.title}\nHello ${name},\nEvent: ${event.title}\nDate: ${dateRange}\nVenue: ${venue || event.venue || 'TBA'}\nTicket: ${ticketType}${price > 0 ? `\nPaid: $${Number(price).toFixed(2)}` : ''}\n\nView Your Badge: ${badgeUrl}`,
  }
}

/* ─── Venue booking inquiry confirmation email ───────────────────────────── */

export function venueInquiryEmail({ name, email, hall, eventName, message }) {
  const subject = `Venue Inquiry Received — ${hall}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Venue Inquiry</span>
          <h2>We received your inquiry</h2>
          <p>Hello <strong>${name}</strong>, our venue concierge team has received your booking inquiry.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Name</span><span class="meta-value">${name}</span></div>
          <div class="meta-row"><span class="meta-label">Email</span><span class="meta-value">${email}</span></div>
          <div class="meta-row"><span class="meta-label">Hall requested</span><span class="meta-value">${hall}</span></div>
          ${eventName ? `<div class="meta-row"><span class="meta-label">Event name</span><span class="meta-value">${eventName}</span></div>` : ''}
          <hr class="divider">
          <p>Our venue management team will contact you within <strong>4 business hours</strong> with available dates and bespoke floor plans.</p>
        </div>
        <div class="alert">For urgent inquiries, call us at +971 4 312 8900 (Dubai HQ)</div>
      `,
    }),
    text: `Venue Inquiry Received\nHello ${name},\nWe received your inquiry for ${hall}.\nOur team will contact you within 4 business hours.`,
  }
}

/* ─── Contact form acknowledgement email ────────────────────────────────── */

export function contactFormEmail({ name, email, department, subject: userSubject, message }) {
  const subject = `Contact Request Received — ${department}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Message Received</span>
          <h2>Thanks for reaching out, ${name.split(' ')[0]}!</h2>
          <p>We've received your message and will get back to you shortly.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Department</span><span class="meta-value">${department}</span></div>
          <div class="meta-row"><span class="meta-label">Subject</span><span class="meta-value">${userSubject || 'General inquiry'}</span></div>
          <div class="meta-row"><span class="meta-label">From</span><span class="meta-value">${email}</span></div>
          <a class="btn btn-bronze" href="${env.clientUrl}/help">Visit Help Center →</a>
        </div>
      `,
    }),
    text: `Contact Request Received\nHello ${name},\nWe received your message regarding "${userSubject || 'General inquiry'}". Our ${department} team will respond within 2-4 hours.`,
  }
}

/* ─── Newsletter subscription email ─────────────────────────────────────── */

export function newsletterWelcomeEmail({ email }) {
  const subject = 'Welcome to the Encore Newsletter'
  const safeEmail = email.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
  return {
    subject,
    html: shell({
      subject,
      unsubscribeUrl: buildUnsubscribeUrl(email),
      body: `
        <div class="card">
          <span class="badge badge-bronze">Newsletter</span>
          <h2>You are on the list</h2>
          <p>Welcome to the Encore insider newsletter — <strong>${safeEmail}</strong>.</p>
          <p>You'll receive curated updates on:</p>
          <p>• Upcoming premier events and exhibitions</p>
          <p>• Exclusive early-access ticket offers</p>
          <p>• Exhibitor spotlights and industry insights</p>
          <p>• Platform updates and new features</p>
          <a class="btn btn-bronze" href="${env.clientUrl}/events">Explore Events →</a>
        </div>
      `,
    }),
    text: `Welcome to the Encore Newsletter!\nYou've subscribed as ${email}. Expect curated event updates, early access tickets, and exhibitor spotlights.`,
  }
}

/* ─── Event reminder email (sent 3 days before event) ───────────────────── */

export function eventReminderEmail({ name, event, dateRange, venue, reminderText }) {
  const subject = `Reminder: ${event.title} is in 3 days`
  const cover = resolveEmailCoverImage(event)
  return {
    subject,
    html: shell({
      subject,
      body: `
        ${cover ? `<div class="hero"><img src="${cover}" alt="${event.title}"></div>` : ''}
        <div class="card">
          <span class="badge badge-teal">Event in 3 Days</span>
          <h2>Upcoming — ${event.title}</h2>
          <p>Hello <strong>${name}</strong>, your registered event starts in just <strong>3 days</strong>.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${event.title}</span></div>
          <div class="meta-row"><span class="meta-label">Date</span><span class="meta-value">${dateRange}</span></div>
          <div class="meta-row"><span class="meta-label">Venue</span><span class="meta-value">${venue || event.venue || 'TBA'}</span></div>
          <p style="margin-top:14px;">${reminderText ?? 'We look forward to seeing you there!'}</p>
          <a class="btn btn-bronze" href="${env.clientUrl}/events/${event._id}">View Event Details →</a>
        </div>
        <div class="alert">Download your digital badge and QR code ahead of time from your Encore attendee dashboard.</div>
      `,
    }),
    text: `Reminder: ${event.title} in 3 days\nHello ${name},\nEvent: ${event.title}\nDate: ${dateRange}\nVenue: ${venue || event.venue || 'TBA'}\n${reminderText ?? ''}`,
  }
}

/* ─── 1-Day Event reminder email (sent 24 hours prior to event) ──────────── */

export function eventReminderEmail1Day({ name, event, dateRange, venue, reminderText, clientUrl }) {
  const subject = `Tomorrow: ${event.title} — Admission Details`
  const cover = resolveEmailCoverImage(event)
  const appUrl = clientUrl ?? env.clientUrl
  return {
    subject,
    html: shell({
      subject,
      body: `
        ${cover ? `<div class="hero"><img src="${cover}" alt="${event.title}"></div>` : ''}
        <div class="card">
          <span class="badge badge-bronze">Starts Tomorrow</span>
          <h2>${event.title} begins in 24 hours</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>Your premier event takes place <strong>tomorrow</strong>! We've prepared everything for your arrival.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${event.title}</span></div>
          <div class="meta-row"><span class="meta-label">Date &amp; Schedule</span><span class="meta-value">${dateRange}</span></div>
          <div class="meta-row"><span class="meta-label">Venue / Hall</span><span class="meta-value">${venue || event.venue || 'Designated Main Hall'}</span></div>
          <p style="margin-top:16px;">${reminderText || 'Please have your digital badge QR code downloaded or displayed on your phone for rapid express lane admission.'}</p>
          <div style="margin-top:20px;text-align:center;">
            <a class="btn btn-bronze" href="${appUrl}/attendee/registrations">Access My Digital Badge</a>
          </div>
        </div>
        <div class="alert"><strong>Express Check-in:</strong> Save your badge to Apple/Google Wallet or take a screenshot of your admission QR code before arriving at the venue.</div>
      `,
    }),
    text: `Tomorrow: ${event.title}\nHello ${name},\nYour event starts tomorrow!\nDate: ${dateRange}\nVenue: ${venue || event.venue || 'Designated Main Hall'}\nAccess your badge: ${appUrl}/attendee/registrations`,
  }
}

/* ─── Payment confirmation email ─────────────────────────────────────────── */

export function paymentConfirmationEmail({ name, event, amount, currency, transactionId, ticketType, clientUrl }) {
  const subject = `Payment Confirmed — ${event?.title ?? 'Encore'}`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-bronze">Payment Confirmed</span>
          <h2>Your payment is confirmed</h2>
          <p>Hello <strong>${name}</strong>, we've received your payment for <strong>${event?.title ?? 'your event'}</strong>.</p>
          <hr class="divider">
          ${transactionId ? `<div class="meta-row"><span class="meta-label">Transaction ID</span><span class="meta-value" style="font-family:monospace;font-size:11px;">${transactionId}</span></div>` : ''}
          <div class="meta-row"><span class="meta-label">Amount</span><span class="meta-value" style="color:${BRONZE};">${currency ?? 'USD'} ${Number(amount ?? 0).toFixed(2)}</span></div>
          ${ticketType ? `<div class="meta-row"><span class="meta-label">Pass type</span><span class="meta-value">${ticketType}</span></div>` : ''}
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/attendee/registrations">View My Tickets →</a>
        </div>
        <div class="alert">Keep this email as your official payment receipt. Contact support@encore.dev for any billing questions.</div>
      `,
    }),
    text: `Payment Confirmed — ${event?.title ?? 'Encore'}\nHello ${name},\nAmount: ${currency ?? 'USD'} ${Number(amount ?? 0).toFixed(2)}\nTransaction: ${transactionId ?? 'N/A'}`,
  }
}


/* ┈┈┈ Login security alert email ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈ */

export function loginAlertEmail({ name, email, time, clientUrl, method = 'Email & Password' }) {
  const subject = 'New Sign-In to Your Encore Account'
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Security Alert</span>
          <h2>New Sign-In Detected</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>,</p>
          <p>We detected a new sign-in to your Encore account (<strong>${escapeHtml(email)}</strong>) at ${time || new Date().toUTCString()}.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Account</span><span class="meta-value">${escapeHtml(email)}</span></div>
          <div class="meta-row"><span class="meta-label">Method</span><span class="meta-value">${escapeHtml(method)}</span></div>
          <div class="meta-row"><span class="meta-label">Timestamp</span><span class="meta-value">${time || new Date().toUTCString()}</span></div>
          <p style="margin-top:14px;font-size:12px;color:#9CA3AF;">If this was you, no action is needed. If you did not sign in, please secure your account immediately by resetting your password.</p>
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/forgot-password">Secure My Account →</a>
        </div>
      `,
    }),
    text: `New sign-in detected on your Encore account (${email}) via ${method} at ${time || new Date().toUTCString()}.\nIf this wasn't you, reset your password immediately at ${clientUrl ?? env.clientUrl}/forgot-password`,
  }
}

/* ─── Ticket cancellation / refund email ──────────────────────────────────── */

export function ticketCancellationEmail({ name, event, refundAmount, currency, fullRefund, hoursSincePaid, clientUrl }) {
  const subject = `Ticket Cancelled — ${event?.title ?? 'Encore Event'}`
  const refundSection = refundAmount != null
    ? fullRefund
      ? `<div class="meta-row"><span class="meta-label">Refund</span><span class="meta-value" style="color:#86EFAC;">Full refund — ${currency} ${Number(refundAmount).toFixed(2)}</span></div>
         <div class="alert">You cancelled within 24 hours of purchase — a full refund of ${currency} ${Number(refundAmount).toFixed(2)} will be processed within 24 hours.</div>`
      : `<div class="meta-row"><span class="meta-label">Refund</span><span class="meta-value" style="color:${BRONZE};">${currency} ${Number(refundAmount).toFixed(2)} (70%)</span></div>
         <div class="alert">Your cancellation was processed ${Math.round(hoursSincePaid || 0)} hours after purchase. Per our policy, a 30% cancellation fee applies — you will receive a 70% refund of ${currency} ${Number(refundAmount).toFixed(2)} within 24 hours.</div>`
    : `<div class="alert">Your registration has been cancelled. No payment was charged or processed for this ticket.</div>`

  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Ticket Cancelled</span>
          <h2>Your ticket has been cancelled</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>, your registration for <strong>${escapeHtml(event?.title ?? 'this event')}</strong> has been cancelled.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${escapeHtml(event?.title ?? 'N/A')}</span></div>
          <div class="meta-row"><span class="meta-label">Cancelled on</span><span class="meta-value">${new Date().toLocaleString()}</span></div>
          ${refundSection}
          <a class="btn btn-teal" href="${clientUrl ?? env.clientUrl}/attendee/payments">View Payment History →</a>
        </div>
      `,
    }),
    text: `Ticket Cancelled — ${event?.title ?? 'Encore Event'}\nHello ${name},\nYour registration has been cancelled.\n${refundAmount != null ? `Refund: ${currency} ${Number(refundAmount).toFixed(2)}` : 'No refund applicable.'}`,
  }
}

/* ─── Event date changed email (delay / rescheduled / earlier) ─────────────── */

export function eventDateChangedEmail({ name, event, oldDate, newDate, changeType, reason, clientUrl }) {
  const isDelay = changeType === 'delayed' || (newDate && oldDate && new Date(newDate) > new Date(oldDate))
  const isEarlier = changeType === 'earlier' || (newDate && oldDate && new Date(newDate) < new Date(oldDate))
  const changeLabel = isDelay ? 'Event Delayed' : isEarlier ? 'Event Moved Earlier' : 'Event Rescheduled'
  const badgeClass = isDelay ? 'badge-teal' : 'badge-bronze'
  const subject = `Important: ${event?.title ?? 'Your Event'} — Date Changed`

  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge ${badgeClass}">${changeLabel}</span>
          <h2>Important update for ${escapeHtml(event?.title ?? 'your event')}</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>, please note that the schedule for your registered event has been updated by the organizer.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${escapeHtml(event?.title ?? 'N/A')}</span></div>
          ${oldDate ? `<div class="meta-row"><span class="meta-label">Previous date</span><span class="meta-value" style="text-decoration:line-through;color:#64748B;">${new Date(oldDate).toLocaleString()}</span></div>` : ''}
          ${newDate ? `<div class="meta-row"><span class="meta-label">New date</span><span class="meta-value" style="color:${BRONZE};font-weight:700;">${new Date(newDate).toLocaleString()}</span></div>` : ''}
          ${reason ? `<div class="meta-row"><span class="meta-label">Reason</span><span class="meta-value">${escapeHtml(reason)}</span></div>` : ''}
          <div class="alert">
            ${isDelay ? 'Your pass remains valid for the new date. If this date no longer works for you, you can cancel your registration from your attendee dashboard within 24 hours of this notice for a 100% full refund.' : ''}
            ${isEarlier ? 'Your event has been moved earlier. Please adjust your calendar. If you cannot make the earlier time, you can cancel within 24 hours of this notice for a 100% full refund.' : ''}
            ${!isDelay && !isEarlier ? 'Your ticket remains valid. Please update your calendar.' : ''}
          </div>
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/attendee/registrations">View My Tickets →</a>
        </div>
      `,
    }),
    text: `Important: ${event?.title ?? 'Your Event'} — Date Changed\nHello ${name},\n${changeLabel}\nPrevious date: ${oldDate ? new Date(oldDate).toLocaleString() : 'N/A'}\nNew date: ${newDate ? new Date(newDate).toLocaleString() : 'N/A'}\n${reason ? `Reason: ${reason}` : ''}\n\nView tickets: ${clientUrl ?? env.clientUrl}/attendee/registrations`,
  }
}

/* ─── Event cancellation email (sent to all registrants) ─────────────────── */

export function eventCancellationEmail({ name, event, refundAmount, currency, clientUrl }) {
  const subject = `Important: ${event?.title ?? 'Your Event'} Has Been Cancelled`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Event Cancelled</span>
          <h2>${escapeHtml(event?.title ?? 'Your Event')} has been cancelled</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>, we regret to inform you that the following event has been cancelled by the organizer.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${escapeHtml(event?.title ?? 'N/A')}</span></div>
          <div class="meta-row"><span class="meta-label">Status</span><span class="meta-value" style="color:#F87171;">Cancelled</span></div>
          ${refundAmount != null ? `<div class="meta-row"><span class="meta-label">Full refund</span><span class="meta-value" style="color:#86EFAC;">${currency ?? 'USD'} ${Number(refundAmount).toFixed(2)}</span></div>` : ''}
          <div class="alert">
            ${refundAmount != null 
              ? `A full 100% refund of ${currency ?? 'USD'} ${Number(refundAmount).toFixed(2)} has been processed. You will receive it within 24 hours.` 
              : 'No charge was made for this event. Your registration has been voided.'}
          </div>
          <p>We apologize for any inconvenience. Please explore other events on the Encore platform.</p>
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/events">Explore More Events →</a>
        </div>
      `,
    }),
    text: `${event?.title ?? 'Your Event'} Has Been Cancelled\nHello ${name},\nThis event has been cancelled by the organizer.\n${refundAmount != null ? `Full refund of ${currency ?? 'USD'} ${Number(refundAmount).toFixed(2)} processed.` : 'No charge was made.'}\n\nExplore events: ${clientUrl ?? env.clientUrl}/events`,
  }
}

/* ─── Booth booking confirmation email ──────────────────────────────────── */

export function boothBookingEmail({ name, companyName, boothCode, event, boothPrice, currency, clientUrl }) {
  const subject = `Booth Confirmed — ${boothCode} at ${event.title}`
  const cover = resolveEmailCoverImage(event)
  const dateRange = event.startDate && event.endDate
    ? `${new Date(event.startDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} – ${new Date(event.endDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`
    : ''
  return {
    subject,
    html: shell({
      subject,
      body: `
        ${cover ? `<div class="hero"><img src="${cover}" alt="${escapeHtml(event.title)}"></div>` : ''}
        <div class="card">
          <span class="badge badge-bronze">Booth Confirmed</span>
          <h2>${escapeHtml(event.title)}</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>, your exhibition booth has been confirmed!</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Company</span><span class="meta-value">${escapeHtml(companyName || name)}</span></div>
          <div class="meta-row"><span class="meta-label">Booth</span><span class="meta-value" style="color:${BRONZE};">${escapeHtml(boothCode)}</span></div>
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${escapeHtml(event.title)}</span></div>
          ${dateRange ? `<div class="meta-row"><span class="meta-label">Dates</span><span class="meta-value">${dateRange}</span></div>` : ''}
          <div class="meta-row"><span class="meta-label">Venue</span><span class="meta-value">${escapeHtml(event.venue || 'TBA')}</span></div>
          ${boothPrice > 0 ? `<div class="meta-row"><span class="meta-label">Booth fee</span><span class="meta-value" style="color:${BRONZE};">${currency ?? 'USD'} ${Number(boothPrice).toFixed(2)}</span></div>` : ''}
          <div class="alert">Please arrive at the exhibitor services desk at least 2 hours before doors open for booth setup and badge collection.</div>
          <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/exhibitor/booths">Manage My Booths →</a>
        </div>
      `,
    }),
    text: `Booth Confirmed — ${boothCode} at ${event.title}\nHello ${name},\nCompany: ${companyName || name}\nBooth: ${boothCode}\nEvent: ${event.title}\n${dateRange ? `Dates: ${dateRange}\n` : ''}Venue: ${event.venue || 'TBA'}\n${boothPrice > 0 ? `Booth fee: ${currency ?? 'USD'} ${Number(boothPrice).toFixed(2)}\n` : ''}\nManage booths: ${clientUrl ?? env.clientUrl}/exhibitor/booths`,
  }
}

/* ─── Booth cancellation email ──────────────────────────────────────────── */

export function boothCancellationEmail({ name, attendeeEmail, eventTitle, eventDate, venue, organizerName, refundAmount, refundCurrency, fullRefund, clientUrl }) {
  const subject = `Booth Cancelled — ${eventTitle}`
  const currency = refundCurrency || 'USD'
  const refundSection = refundAmount != null
    ? fullRefund
      ? `<div class="meta-row"><span class="meta-label">Refund</span><span class="meta-value" style="color:#86EFAC;">Full refund — ${currency} ${Number(refundAmount).toFixed(2)}</span></div>
         <div class="alert">You cancelled within 24 hours of payment — a full refund of ${currency} ${Number(refundAmount).toFixed(2)} will be processed within 24 hours.</div>`
      : `<div class="meta-row"><span class="meta-label">Refund</span><span class="meta-value" style="color:${BRONZE};">${currency} ${Number(refundAmount).toFixed(2)} (70%)</span></div>
         <div class="alert">Cancellation after 24 hours — a 30% cancellation fee applies. You will receive a 70% refund of ${currency} ${Number(refundAmount).toFixed(2)} within 24 hours.</div>`
    : `<div class="alert">The booth has been released back to the event floor plan and is now available for other exhibitors.</div>`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Booth Cancelled</span>
          <h2>Your booth booking has been cancelled</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>, your exhibition booth booking for the following event has been cancelled.</p>
          <hr class="divider">
          <div class="meta-row"><span class="meta-label">Event</span><span class="meta-value">${escapeHtml(eventTitle)}</span></div>
          ${eventDate ? `<div class="meta-row"><span class="meta-label">Date</span><span class="meta-value">${escapeHtml(eventDate)}</span></div>` : ''}
          ${venue ? `<div class="meta-row"><span class="meta-label">Venue</span><span class="meta-value">${escapeHtml(venue)}</span></div>` : ''}
          <div class="meta-row"><span class="meta-label">Cancelled by</span><span class="meta-value">${escapeHtml(name)}</span></div>
          ${refundSection}
          <a class="btn btn-teal" href="${clientUrl ?? env.clientUrl}/exhibitor/discover">Browse Other Events →</a>
        </div>
      `,
    }),
    text: `Booth Cancelled — ${eventTitle}\nHello ${name},\nYour booth booking for ${eventTitle} has been cancelled.\n${eventDate ? `Date: ${eventDate}\n` : ''}${venue ? `Venue: ${venue}\n` : ''}${refundAmount != null ? `Refund: ${currency} ${Number(refundAmount).toFixed(2)}${fullRefund ? ' (full)' : ' (70% — 30% fee applied)'}\n` : ''}\nThe booth is now available again.\n\nBrowse events: ${clientUrl ?? env.clientUrl}/exhibitor/discover`,
  }
}

/* ─── Account suspension appeal emails ──────────────────────────────────── */

export function appealReceivedEmail({ name, email, clientUrl }) {
  const subject = `Account Review Request Received — Encore Compliance`
  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge badge-teal">Inquiry Logged</span>
          <h2>Your Account Appeal Has Been Received</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>,</p>
          <p>We have received your request to review your suspended Encore account (${escapeHtml(email)}). Our trust and compliance team reviews every inquiry thoroughly.</p>
          <div class="alert">Decisions are delivered within 24 hours of submission. If our review concludes earlier, an instant notification with our formal reasoning will be sent to your inbox.</div>
        </div>
      `,
    }),
    text: `Account Review Request Received\nHello ${name},\nWe have received your appeal for ${email}. A compliance decision will be delivered within 24 hours.`,
  }
}

export function appealResolvedEmail({ name, email, decision, reasoning, clientUrl }) {
  const isReinstated = decision === 'reinstate'
  const subject = isReinstated
    ? `Account Reinstated — Welcome Back to Encore`
    : `Account Review Decision — Suspension Confirmed`

  return {
    subject,
    html: shell({
      subject,
      body: `
        <div class="card">
          <span class="badge ${isReinstated ? 'badge-bronze' : 'badge-coral'}">
            ${isReinstated ? 'Account Reinstated' : 'Suspension Maintained'}
          </span>
          <h2>${isReinstated ? 'Your Account Has Been Restored' : 'Account Review Outcome'}</h2>
          <p>Hello <strong>${escapeHtml(name)}</strong>,</p>
          <p>Our compliance team has completed the formal inquiry into your account (<strong>${escapeHtml(email)}</strong>).</p>
          <hr class="divider">
          <div class="meta-row">
            <span class="meta-label">Status</span>
            <span class="meta-value" style="color: ${isReinstated ? BRONZE : '#F87171'}; font-weight: bold;">
              ${isReinstated ? 'ACTIVE / REINSTATED' : 'PERMANENTLY BANNED'}
            </span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Official Reasoning</span>
            <span class="meta-value">${escapeHtml(reasoning || 'Compliance standards evaluation completed.')}</span>
          </div>
          ${
            isReinstated
              ? `<div class="alert" style="border-color: rgba(223, 150, 56, 0.4);">All platform privileges, booth allocations, and event listings have been fully restored.</div>
                 <a class="btn btn-bronze" href="${clientUrl ?? env.clientUrl}/login">Sign In to Encore →</a>`
              : `<div class="alert" style="border-color: rgba(239, 68, 68, 0.4);">This decision is final based on platform safety guidelines and terms of service.</div>`
          }
        </div>
      `,
    }),
    text: `${subject}\nHello ${name},\nStatus: ${isReinstated ? 'ACTIVE / REINSTATED' : 'PERMANENTLY BANNED'}\nReasoning: ${reasoning}\n${isReinstated ? `Login at: ${clientUrl ?? env.clientUrl}/login` : ''}`,
  }
}



/** Generic in-app notification delivered as a branded email. */
export function notificationEmail({ title, message, clientUrl }) {
  const subject = title || 'Encore Notification'
  const safeTitle = escapeHtml(title || 'Notification')
  const safeMessage = escapeHtml(message || '').replace(/\n/g, '<br>')
  const body = `
    <div class="card">
      <span class="badge badge-bronze">Notification</span>
      <h2>${safeTitle}</h2>
      <p>${safeMessage || 'You have a new update on Encore.'}</p>
      ${clientUrl ? `<a class="btn btn-bronze" href="${clientUrl}">Open Encore &rarr;</a>` : ''}
    </div>
  `
  return { subject, html: shell({ subject, body }), text: `${title}\n\n${message || ''}` }
}

/** Waitlist position confirmation email. */
export function waitlistReservedEmail({ ticketNumber, position, eventTitle }) {
  const subject = `Priority Waitlist Reserved: #${ticketNumber} for ${eventTitle}`
  const safeEvent = escapeHtml(eventTitle || 'the event')
  const body = `
    <div class="card" style="text-align:center;">
      <span class="badge badge-bronze">Priority Allocation Queue</span>
      <h2>Position #${position} Secured</h2>
      <p>Your priority waitlist ticket for <strong>${safeEvent}</strong> has been allocated.</p>
      <hr class="divider">
      <div class="meta-row" style="display:block;text-align:center;">
        <span class="meta-label">Ticket Number</span>
        <span class="meta-value" style="font-family:monospace;font-size:28px;letter-spacing:4px;color:#DF9638;">No. ${escapeHtml(String(ticketNumber))}</span>
        <span class="meta-label" style="display:block;margin-top:6px;">Position #${position} in line</span>
      </div>
      <p style="font-size:12px;color:#64748B;margin-top:14px;">We will email you the moment your number is approved. Keep this confirmation for your records.</p>
    </div>
  `
  return {
    subject,
    html: shell({ subject, body }),
    text: `Your priority waitlist ticket for ${eventTitle} is No. ${ticketNumber}. You are #${position} in line.`,
  }
}

/** Waitlist approval / invitation email. */
export function waitlistApprovedEmail({ eventTitle, eventId, clientUrl, email }) {
  const subject = `Your Invitation to ${eventTitle} is Approved!`
  const safeEvent = escapeHtml(eventTitle || 'the event')
  const link = `${clientUrl || env.clientUrl}/events/${eventId}`
  const body = `
    <div class="card" style="text-align:center;">
      <span class="badge" style="background:rgba(16,185,129,0.15);color:#34D399;border:1px solid rgba(16,185,129,0.4);">Invitation Confirmed</span>
      <h2>You Are Invited!</h2>
      <p>Your priority waitlist application for <strong>${safeEvent}</strong> has been officially approved by the event organizers.</p>
      <hr class="divider">
      <a class="btn btn-bronze" href="${link}">Select Pass &amp; Claim Ticket &rarr;</a>
      <p style="font-size:11px;color:#64748B;margin-top:14px;">This invitation is tied to your verified account address (${escapeHtml(email || '')}).</p>
    </div>
  `
  return {
    subject,
    html: shell({ subject, body }),
    text: `Your invitation to ${eventTitle} has been approved! Claim your ticket at: ${link}`,
  }
}

/** Scheduled Platform Maintenance Notice Email */
export function maintenanceNoticeEmail({ name = 'Valued Member', siteName = 'Encore', message, supportEmail, clientUrl }) {
  const subject = `[${siteName}] Platform Maintenance Notice`
  const safeName = escapeHtml(name || 'Valued Member')
  const safeMessage = escapeHtml(message || 'Encore is undergoing scheduled platform enhancements and infrastructure upgrades.')
  const safeSupport = escapeHtml(supportEmail || 'support@encore.com')
  const body = `
    <div class="card" style="text-align:center;">
      <span class="badge" style="background:rgba(223,150,56,0.15);color:#DF9638;border:1px solid rgba(223,150,56,0.4);">Platform Notice</span>
      <h2>Scheduled System Maintenance</h2>
      <p>Hello <strong>${safeName}</strong>,</p>
      <p>Please be advised that the ${escapeHtml(siteName)} platform is currently undergoing scheduled maintenance.</p>
      <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:16px;margin:18px 0;text-align:left;font-size:13px;line-height:1.6;color:#E2E8F0;">
        ${safeMessage}
      </div>
      <p style="font-size:12px;color:#94A3B8;line-height:1.6;">
        All existing event tickets, attendee badges, and booking records remain fully secure in the database. General registration and workspace actions will resume immediately upon completion.
      </p>
      <hr class="divider">
      <p style="font-size:11px;color:#64748B;">For critical inquiries, contact our executive support team at <a href="mailto:${safeSupport}" style="color:#DF9638;text-decoration:none;">${safeSupport}</a>.</p>
    </div>
  `
  return {
    subject,
    html: shell({ subject, body }),
    text: `[${siteName}] Platform Maintenance Notice\n\nHello ${name},\n\n${message || 'Platform upgrades in progress.'}\n\nAll existing records remain secure. Contact: ${supportEmail || 'support@encore.com'}`,
  }
}

