import { useState } from 'react'
import { useNotifications } from '@/hooks/useNotifications'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Field, { Input, Select, Textarea } from '@/components/common/Field'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'
import { Bell } from 'lucide-react'
import clsx from 'clsx'

export default function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications()
  const [broadcast, setBroadcast] = useState({ title: '', message: '', audience: 'all' })
  const [broadcastLoading, setBroadcastLoading] = useState(false)
  const [broadcastError, setBroadcastError] = useState('')
  const [broadcastSuccess, setBroadcastSuccess] = useState('')

  async function submitBroadcast(event) {
    event.preventDefault()
    setBroadcastLoading(true)
    setBroadcastError('')
    setBroadcastSuccess('')
    try {
      const result = await api.post('/notifications/broadcast', broadcast)
      setBroadcastSuccess(`Notification sent to ${result.recipientCount} inbox${result.recipientCount === 1 ? '' : 'es'}.`)
      setBroadcast((current) => ({ ...current, title: '', message: '' }))
    } catch (error) {
      setBroadcastError(error instanceof ApiError ? error.message : 'Could not send this notification.')
    } finally {
      setBroadcastLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Notifications</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
            {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all as read
          </Button>
        )}
      </div>

      {user?.role === 'admin' && (
        <Card>
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">Send a notification</h3>
            <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Send an in-app message to attendees, users, organizers, and exhibitors.</p>
          </div>
          <form onSubmit={submitBroadcast} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[240px_1fr]">
              <Field label="Recipients" htmlFor="broadcast-audience">
                <Select
                  id="broadcast-audience"
                  value={broadcast.audience}
                  onChange={(event) => setBroadcast((current) => ({ ...current, audience: event.target.value }))}
                >
                  <option value="all">Everyone (all roles except admin)</option>
                  <option value="attendees">Attendees & users</option>
                  <option value="organizers">Organizers</option>
                  <option value="exhibitors">Exhibitors</option>
                </Select>
              </Field>
              <Field label="Title" htmlFor="broadcast-title">
                <Input
                  id="broadcast-title"
                  required
                  maxLength={140}
                  value={broadcast.title}
                  onChange={(event) => setBroadcast((current) => ({ ...current, title: event.target.value }))}
                />
              </Field>
            </div>
            <Field label="Message" htmlFor="broadcast-message">
              <Textarea
                id="broadcast-message"
                rows={4}
                required
                maxLength={4000}
                value={broadcast.message}
                onChange={(event) => setBroadcast((current) => ({ ...current, message: event.target.value }))}
              />
            </Field>
            {broadcastError && <p role="alert" className="text-sm font-medium text-[var(--color-status-rejected)]">{broadcastError}</p>}
            {broadcastSuccess && <p role="status" className="text-sm font-medium text-[var(--color-status-approved)]">{broadcastSuccess}</p>}
            <Button type="submit" loading={broadcastLoading}>Send notification</Button>
          </form>
        </Card>
      )}

      <Card padded={false}>
        {loading && <LoadingState />}
        {!loading && notifications.length === 0 && (
          <EmptyState icon={Bell} title="No notifications yet" description="Activity on your applications, bookings and events will show up here." />
        )}
        {!loading && notifications.length > 0 && (
          <ul>
            {notifications.map((n) => (
              <li
                key={n._id}
                className={clsx(
                  'flex items-start justify-between gap-4 border-t border-hairline px-5 py-4 first:border-t-0 sm:px-6',
                  !n.readAt && 'bg-[var(--color-surface-sand)]/30',
                )}
              >
                <div className="flex gap-3">
                  <span
                    className={clsx(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      n.readAt ? 'bg-transparent' : 'bg-[var(--color-status-info)]',
                    )}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{n.title}</p>
                    {n.message && <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">{n.message}</p>}
                    <p className="mt-1 text-xs text-[var(--color-ink-taupe)]">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
                {!n.readAt && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="shrink-0 text-xs font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2"
                  >
                    Mark read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
