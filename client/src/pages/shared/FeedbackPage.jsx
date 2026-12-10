import { useState, useEffect } from 'react'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import Field, { Input, Select, Textarea } from '@/components/common/Field'
import { Trash2, MessageSquare, Clock, CheckCircle2, Pencil, Check, X } from 'lucide-react'

const statusTone = { open: 'pending', in_progress: 'info', resolved: 'approved' }

export default function FeedbackPage() {
  const [form, setForm] = useState({ category: 'general', subject: '', message: '' })
  const [error, setError] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [myInquiries, setMyInquiries] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  // Edit state for inquiries
  const [editingId, setEditingId] = useState(null)
  const [editSubject, setEditSubject] = useState('')
  const [editMessage, setEditMessage] = useState('')
  const [editLoading, setEditLoading] = useState(false)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage('')
    }, 2000)
  }

  async function loadHistory() {
    try {
      const res = await api.get('/feedback/mine').catch(() => ({ feedback: [] }))
      setMyInquiries(res.feedback || [])
    } catch {
      // ignore
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  async function submit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api.post('/feedback', form)
      setForm({ category: 'general', subject: '', message: '' })
      showToast('Request submitted. Our administration team has received your ticket.')
      await loadHistory()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your request')
    } finally {
      setSubmitting(false)
    }
  }

  function startEditing(inq) {
    setEditingId(inq._id)
    setEditSubject(inq.subject || '')
    setEditMessage(inq.message || '')
  }

  function cancelEditing() {
    setEditingId(null)
    setEditSubject('')
    setEditMessage('')
  }

  async function saveEditing(id) {
    if (!editSubject.trim() || !editMessage.trim()) return
    setEditLoading(true)
    try {
      await api.patch(`/feedback/${id}/message`, { subject: editSubject.trim(), message: editMessage.trim() })
      setMyInquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, subject: editSubject.trim(), message: editMessage.trim() } : item))
      )
      cancelEditing()
      showToast('Support inquiry updated successfully!')
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to update message')
    } finally {
      setEditLoading(false)
    }
  }

  async function deleteInquiry(id) {
    if (!window.confirm('Delete this inquiry from your history?')) return
    try {
      await api.delete(`/feedback/${id}`)
      setMyInquiries((prev) => prev.filter((item) => item._id !== id))
      showToast('Inquiry removed from your history.')
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to delete inquiry')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Feedback & Support</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Reach the Encore team directly and monitor your support requests.</p>
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-400 animate-in fade-in duration-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[250px_1fr]">
            <Field label="Category" htmlFor="category">
              <Select id="category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full bg-[#0E1A26] text-white">
                <option value="general" className="bg-[#0E1A26] text-white py-2">General Inquiry</option>
                <option value="bug" className="bg-[#0E1A26] text-white py-2">Bug Report</option>
                <option value="billing" className="bg-[#0E1A26] text-white py-2">Billing & Refunds</option>
                <option value="feature-request" className="bg-[#0E1A26] text-white py-2">Feature Request</option>
              </Select>
            </Field>
            <Field label="Subject" htmlFor="subject">
              <Input id="subject" required value={form.subject} placeholder="Summary of your inquiry" onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
            </Field>
          </div>
          <Field label="Message" htmlFor="message">
            <Textarea id="message" rows={4} required value={form.message} placeholder="Describe the details so our team can assist you..." onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
          </Field>
          {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
          <Button type="submit" loading={submitting}>
            Submit Request
          </Button>
        </form>
      </Card>

      {/* User Inquiries History */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)] flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#DF9638]" /> My Submitted Inquiries ({myInquiries.length})
        </h3>

        {loadingHistory && <p className="text-sm text-[var(--color-ink-taupe)]">Loading support history...</p>}

        {!loadingHistory && myInquiries.length === 0 && (
          <Card>
            <p className="text-sm text-[var(--color-ink-taupe)] text-center py-4">You have not submitted any inquiries yet.</p>
          </Card>
        )}

        {!loadingHistory && myInquiries.length > 0 && (
          <div className="space-y-3">
            {myInquiries.map((inq) => {
              const isEditing = editingId === inq._id

              return (
                <Card key={inq._id}>
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                    <div className="space-y-1 w-full sm:w-auto flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs uppercase tracking-wider text-[#DF9638] bg-[#DF9638]/10 px-2 py-0.5 rounded font-medium">
                          {inq.category}
                        </span>
                        {!isEditing && <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{inq.subject}</p>}
                      </div>

                      <p className="text-xs text-[var(--color-ink-taupe)] flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Submitted {timeAgo(inq.createdAt)}
                      </p>

                      {isEditing ? (
                        <div className="space-y-3 pt-2">
                          <input
                            type="text"
                            value={editSubject}
                            onChange={(e) => setEditSubject(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#0E1A26] px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]/40 shadow-inner outline-none transition-all"
                            placeholder="Inquiry subject"
                          />
                          <textarea
                            rows={3}
                            value={editMessage}
                            onChange={(e) => setEditMessage(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#0E1A26] p-3 text-xs text-white placeholder:text-white/40 focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]/40 shadow-inner outline-none leading-relaxed transition-all"
                            placeholder="Inquiry details"
                          />
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={editLoading}
                              onClick={() => saveEditing(inq._id)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] px-4 py-2 text-xs font-bold text-[#070D14] shadow-[0_4px_14px_rgba(223,150,56,0.25)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{editLoading ? 'Saving...' : 'Save changes'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white active:scale-[0.98] transition-all cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-[var(--color-ink-charcoal)]/85 whitespace-pre-wrap">{inq.message}</p>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <Badge tone={statusTone[inq.status]}>{inq.status.replace('_', ' ')}</Badge>
                        <button
                          onClick={() => startEditing(inq)}
                          title="Edit inquiry message"
                          className="p-1.5 text-[var(--color-ink-taupe)] opacity-70 hover:opacity-100 hover:text-[#DF9638] transition-all"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteInquiry(inq._id)}
                          title="Delete from history"
                          className="p-1.5 text-[var(--color-ink-taupe)] opacity-70 hover:opacity-100 hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {inq.response && (
                    <div className="mt-4 rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/60 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-[#DF9638] uppercase tracking-wider">Official Response from Encore Support</p>
                      <p className="text-sm text-[var(--color-ink-charcoal)] whitespace-pre-wrap">{inq.response}</p>
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
