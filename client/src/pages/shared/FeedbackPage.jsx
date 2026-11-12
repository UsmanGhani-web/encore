import { useState } from 'react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Field, { Input, Select, Textarea } from '@/components/common/Field'

export default function FeedbackPage() {
  const [form, setForm] = useState({ category: 'general', subject: '', message: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess(false)
    try {
      await api.post('/feedback', form)
      setForm({ category: 'general', subject: '', message: '' })
      setSuccess(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your request')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Feedback & support</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Reach the Encore team directly.</p>
      </div>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr]">
            <Field label="Category" htmlFor="category">
              <Select id="category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                <option value="general">General</option>
                <option value="bug">Bug report</option>
                <option value="billing">Billing</option>
                <option value="feature-request">Feature request</option>
              </Select>
            </Field>
            <Field label="Subject" htmlFor="subject">
              <Input id="subject" required value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
            </Field>
          </div>
          <Field label="Message" htmlFor="message">
            <Textarea id="message" rows={4} required value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
          </Field>
          {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
          {success && <p role="status" className="text-sm font-medium text-[var(--color-status-approved)]">Request submitted. The admin team can view your message.</p>}
          <Button type="submit" loading={submitting}>
            Submit request
          </Button>
        </form>
      </Card>
    </div>
  )
}
