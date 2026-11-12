import { useEffect, useState, useCallback } from 'react'
import { Megaphone } from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Field, { Input, Textarea } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'

export default function OrganizerAnnouncements() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [announcements, setAnnouncements] = useState(null)
  const [form, setForm] = useState({ title: '', message: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setAnnouncements(null)
    try {
      const { announcements: data } = await api.get(`/events/${eventId}/announcements`)
      setAnnouncements(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load announcements')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  async function send(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await api.post(`/events/${eventId}/announcements`, form)
      setForm({ title: '', message: '' })
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send announcement')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Announcements</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Send an update to every attendee registered for this event.</p>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={Megaphone} title="No events yet" />}

      {eventId && (
        <Card>
          <form onSubmit={send} className="space-y-4">
            <Field label="Title" htmlFor="title">
              <Input id="title" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Message" htmlFor="message">
              <Textarea id="message" rows={3} required value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
            </Field>
            {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
            <Button type="submit" loading={sending}>
              Send to all registered attendees
            </Button>
          </form>
        </Card>
      )}

      {announcements && announcements.length > 0 && (
        <div className="space-y-3">
          {announcements.map((a) => (
            <Card key={a._id}>
              <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{a.title}</p>
              <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">{a.message}</p>
              <p className="mt-2 text-xs text-[var(--color-ink-taupe)]">{timeAgo(a.createdAt)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
