import { Router } from 'express'
import mongoose from 'mongoose'
import { verifySmtp, getEmailOutbox, sendEmail } from '../services/emailService.js'

const router = Router()

router.get('/', async (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting']
  const smtpStatus = await verifySmtp()
  res.json({
    status: 'ok',
    db: dbStates[mongoose.connection.readyState],
    smtp: smtpStatus,
    timestamp: new Date().toISOString(),
  })
})

// HTML email viewer - view all emails in browser
router.get('/emails/view', (req, res) => {
  const emails = getEmailOutbox()
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Encore Email Outbox</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px; }
    .header { margin-bottom: 30px; }
    .header h1 { color: #f59e0b; margin: 0; }
    .stats { color: #94a3b8; margin-top: 10px; }
    .email { background: #1e293b; border-radius: 8px; padding: 20px; margin-bottom: 15px; border-left: 4px solid #f59e0b; }
    .email.delivered { border-left-color: #22c55e; }
    .email.fallback_simulated { border-left-color: #f59e0b; }
    .email.simulated { border-left-color: #3b82f6; }
    .email-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .email-to { font-weight: bold; color: #f8fafc; }
    .email-status { font-size: 12px; padding: 4px 8px; border-radius: 4px; background: #334155; }
    .email-subject { font-size: 18px; margin-bottom: 10px; }
    .email-time { color: #64748b; font-size: 12px; }
    .email-preview { color: #94a3b8; margin-top: 10px; }
    .email-error { color: #ef4444; font-size: 12px; margin-top: 5px; }
    .btn { display: inline-block; padding: 8px 16px; background: #f59e0b; color: #0f172a; text-decoration: none; border-radius: 4px; font-weight: bold; }
    .btn:hover { background: #d97706; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📧 Encore Email Outbox</h1>
    <div class="stats">Total emails: ${emails.length} | SMTP Status: ${emails.some(e => e.status === 'delivered') ? '✅ Working' : '⚠️ Check SMTP'}</div>
  </div>
  ${emails.length === 0 ? '<p>No emails sent yet. Try logging in or making a test payment.</p>' : ''}
  ${emails.map(e => `
    <div class="email ${e.status}">
      <div class="email-header">
        <span class="email-to">To: ${e.to}</span>
        <span class="email-status">${e.status}</span>
      </div>
      <div class="email-subject">${e.subject}</div>
      <div class="email-time">${new Date(e.sentAt).toLocaleString()}</div>
      ${e.error ? `<div class="email-error">Error: ${e.error}</div>` : ''}
      <div class="email-preview">${e.preview || 'No preview available'}</div>
    </div>
  `).join('')}
</body>
</html>`
  res.send(html)
})

// Email outbox preview - JSON format
router.get('/emails', (req, res) => {
  const emails = getEmailOutbox()
  res.json({
    count: emails.length,
    emails: emails.map(e => ({
      id: e.id,
      to: e.to,
      subject: e.subject,
      status: e.status,
      sentAt: e.sentAt,
      error: e.error,
      preview: e.text?.slice(0, 100) || e.html?.replace(/<[^>]*>/g, '').slice(0, 100),
    })),
  })
})

// View specific email content
router.get('/emails/:id', (req, res) => {
  const emails = getEmailOutbox()
  const email = emails.find(e => e.id === req.params.id)
  if (!email) return res.status(404).json({ error: 'Email not found' })
  res.json(email)
})

// Send test email
router.post('/test-email', async (req, res) => {
  const { to } = req.body
  if (!to) return res.status(400).json({ error: 'Email address required' })
  
  try {
    const result = await sendEmail({
      to,
      subject: 'Encore Test Email',
      text: 'This is a test email from Encore to verify SMTP is working.',
      html: '<p>This is a <strong>test email</strong> from Encore to verify SMTP is working.</p>',
    })
    res.json({ success: true, result })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
