// Simple SMTP test script - run with: node test-smtp.js
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

console.log('Testing SMTP connection...')
console.log('Host:', process.env.SMTP_HOST)
console.log('Port:', process.env.SMTP_PORT)
console.log('User:', process.env.SMTP_USER)
console.log('Pass length:', process.env.SMTP_PASS?.length)

try {
  await transporter.verify()
  console.log('✅ SMTP connection verified successfully!')
  
  // Try sending a test email
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.SMTP_USER, // Send to self for testing
    subject: 'Encore SMTP Test',
    text: 'This is a test email from Encore to verify SMTP is working.',
    html: '<p>This is a <strong>test email</strong> from Encore to verify SMTP is working.</p>',
  })
  
  console.log('✅ Test email sent!')
  console.log('Message ID:', info.messageId)
  console.log('Response:', info.response)
} catch (err) {
  console.error('❌ SMTP test failed:')
  console.error('Error:', err.message)
  console.error('Code:', err.code)
  console.error('Command:', err.command)
  console.error('Response:', err.response)
}
