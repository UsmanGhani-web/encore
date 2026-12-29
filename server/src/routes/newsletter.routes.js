import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import NewsletterSubscriber from '../models/NewsletterSubscriber.js'
import { validateBody } from '../middleware/validate.js'
import { newsletterSubscribeSchema } from '../validators/newsletterValidators.js'
import { subscribeToNewsletter } from '../controllers/newsletter.controller.js'
import { verifyUnsubscribeSignature } from '../services/emailService.js'

const router = Router()

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function renderUnsubscribePage({ ok, email, title, heading, message }) {
  const safeEmail = email ? escapeHtml(email) : ''
  const detailLine = safeEmail
    ? `<p style="font-size:13px;color:#94A3B8;margin:14px 0 0;">Address: <strong style="color:#E5DAC8;">${safeEmail}</strong></p>`
    : ''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
  body { background: #070D14; color: #E5DAC8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .wrapper { width: 100%; max-width: 520px; padding: 32px 20px; box-sizing: border-box; }
  .accent-bar { height: 2px; background: linear-gradient(90deg, rgba(223,150,56,0.1) 0%, #DF9638 50%, rgba(223,150,56,0.1) 100%); margin-bottom: 28px; }
  .brand { text-align: center; margin-bottom: 24px; }
  .brand-logo { color: #E5DAC8; font-family: Georgia, 'Times New Roman', serif; font-size: 24px; font-weight: 400; letter-spacing: 0.34em; text-transform: uppercase; }
  .brand-rule { width: 32px; height: 1px; background: #DF9638; margin: 12px auto 10px; }
  .brand-sub { color: #94A3B8; font-size: 10px; letter-spacing: 0.24em; text-transform: uppercase; }
  .card { background: #0E1A26; border: 1px solid #1E3040; border-radius: 14px; padding: 32px 28px; text-align: center; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; border: 1px solid ${ok ? 'rgba(223,150,56,0.4)' : 'rgba(248,113,113,0.4)'}; color: ${ok ? '#DF9638' : '#F87171'}; background: ${ok ? 'rgba(223,150,56,0.1)' : 'rgba(248,113,113,0.1)'}; margin-bottom: 14px; }
  h1 { margin: 0 0 12px; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 400; color: #E5DAC8; letter-spacing: 0.02em; }
  p { margin: 0; font-size: 14px; line-height: 1.65; color: #94A3B8; }
  .footer { margin-top: 24px; text-align: center; font-size: 11px; color: #64748B; letter-spacing: 0.04em; }
</style>
</head>
<body>
  <div class="wrapper">
    <div class="accent-bar"></div>
    <div class="brand">
      <div class="brand-logo">ENCORE</div>
      <div class="brand-rule"></div>
      <div class="brand-sub">Luxury Events &amp; Spatial Venues</div>
    </div>
    <div class="card">
      <span class="badge">${ok ? 'Preferences Updated' : 'Verification Failed'}</span>
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(message)}</p>
      ${detailLine}
    </div>
    <div class="footer">&copy; ${new Date().getFullYear()} ENCORE Inc.</div>
  </div>
</body>
</html>`
}

const subscribeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 })
router.post('/', subscribeLimiter, validateBody(newsletterSubscribeSchema), subscribeToNewsletter)

// RFC 8058 one-click unsubscribe endpoint (invoked by Gmail / mail clients via POST)
router.post('/unsubscribe', async (req, res) => {
  const email = String(req.query.email || req.body?.email || '').trim().toLowerCase()
  const sig = String(req.query.sig || req.body?.sig || '').trim()

  if (!verifyUnsubscribeSignature(email, sig)) {
    return res.status(403).json({ ok: false, error: 'Invalid or missing unsubscribe signature' })
  }

  await NewsletterSubscriber.updateOne(
    { email },
    { $set: { status: 'unsubscribed', unsubscribedAt: new Date() } },
  ).catch(() => {})
  console.log(`[newsletter] One-click unsubscribe processed for ${email}`)
  return res.status(200).json({ ok: true, unsubscribed: true })
})

// Browser confirmation page for unsubscribe links
router.get('/unsubscribe', async (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase()
  const sig = String(req.query.sig || '').trim()

  if (!verifyUnsubscribeSignature(email, sig)) {
    return res.status(400).type('html').send(
      renderUnsubscribePage({
        ok: false,
        email: '',
        title: 'Encore Luxury Events — Invalid Link',
        heading: 'Unable to Verify Link',
        message: 'This unsubscribe link is invalid or incomplete. Please use the unsubscribe option inside your original email.',
      }),
    )
  }

  await NewsletterSubscriber.updateOne(
    { email },
    { $set: { status: 'unsubscribed', unsubscribedAt: new Date() } },
  ).catch(() => {})
  console.log(`[newsletter] Unsubscribe confirmed via link for ${email}`)
  return res.status(200).type('html').send(
    renderUnsubscribePage({
      ok: true,
      email,
      title: 'Encore Luxury Events — Unsubscribed',
      heading: 'You Have Been Unsubscribed',
      message: 'You will no longer receive promotional dispatches or newsletters from Encore. Essential account and booking confirmations will still be delivered when required.',
    }),
  )
})

export default router
