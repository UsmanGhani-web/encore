import { useState } from 'react'
import { useNotifications } from '@/hooks/useNotifications'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Field, { Input, Select, Textarea } from '@/components/common/Field'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'
import { Bell, Trash2, CheckCheck, Megaphone, Pencil, Check, X, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'

function getSenderRoleInfo(n) {
  const role = (
    n.senderRole ||
    (n.type?.startsWith('admin.') ? 'admin' : n.type?.startsWith('organizer.') ? 'organizer' : 'system')
  ).toLowerCase()

  if (role === 'admin') return { label: 'Admin Announcement', tone: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
  if (role === 'organizer') return { label: 'Organizer Notice', tone: 'bg-sky-500/15 text-sky-300 border-sky-500/30' }
  if (role === 'exhibitor') return { label: 'Exhibitor Update', tone: 'bg-purple-500/15 text-purple-300 border-purple-500/30' }
  if (role === 'attendee') return { label: 'Attendee Notification', tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
  return { label: 'System', tone: 'bg-white/10 text-white/70 border-white/10' }
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const {
    notifications,
    unreadCount,
    loading,
    markRead,
    markAllRead,
    updateNotification,
    deleteNotification,
    clearAll,
  } = useNotifications()

  const [filter, setFilter] = useState('all') // 'all' | 'unread' | 'broadcast'
  const [broadcast, setBroadcast] = useState({ title: '', message: '', audience: 'all' })
  const [broadcastLoading, setBroadcastLoading] = useState(false)
  const [broadcastError, setBroadcastError] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  // Inline edit state
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editMessage, setEditMessage] = useState('')
  const [editLoading, setEditLoading] = useState(false)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage('')
    }, 2000)
  }

  async function submitBroadcast(event) {
    event.preventDefault()
    setBroadcastLoading(true)
    setBroadcastError('')
    try {
      const result = await api.post('/notifications/broadcast', broadcast)
      showToast(`Notification sent to ${result.recipientCount} inbox${result.recipientCount === 1 ? '' : 'es'}.`)
      setBroadcast((current) => ({ ...current, title: '', message: '' }))
    } catch (error) {
      setBroadcastError(error instanceof ApiError ? error.message : 'Could not send this notification.')
    } finally {
      setBroadcastLoading(false)
    }
  }

  function startEditing(n) {
    setEditingId(n._id)
    setEditTitle(n.title || '')
    setEditMessage(n.message || '')
  }

  function cancelEditing() {
    setEditingId(null)
    setEditTitle('')
    setEditMessage('')
  }

  async function saveEditing(id) {
    if (!editTitle.trim()) return
    setEditLoading(true)
    try {
      await updateNotification(id, { title: editTitle.trim(), message: editMessage.trim() })
      cancelEditing()
      showToast('Notification updated successfully!')
    } catch {
      showToast('Failed to update notification.')
    } finally {
      setEditLoading(false)
    }
  }

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.readAt
    if (filter === 'broadcast') return n.type === 'admin.broadcast' || n.type?.includes('broadcast')
    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Notifications</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'You are all caught up'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
              Mark all read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => clearAll(true)} className="text-rose-400 hover:text-rose-300">
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Clear all
            </Button>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-400 animate-in fade-in duration-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex border-b border-hairline gap-4 text-sm font-medium">
        <button
          onClick={() => setFilter('all')}
          className={clsx(
            'pb-2 border-b-2 transition-colors',
            filter === 'all'
              ? 'border-[var(--color-brand-primary)] text-[var(--color-ink-charcoal)] font-semibold'
              : 'border-transparent text-[var(--color-ink-taupe)] hover:text-[var(--color-ink-charcoal)]'
          )}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={clsx(
            'pb-2 border-b-2 transition-colors',
            filter === 'unread'
              ? 'border-[var(--color-brand-primary)] text-[var(--color-ink-charcoal)] font-semibold'
              : 'border-transparent text-[var(--color-ink-taupe)] hover:text-[var(--color-ink-charcoal)]'
          )}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('broadcast')}
          className={clsx(
            'pb-2 border-b-2 transition-colors',
            filter === 'broadcast'
              ? 'border-[var(--color-brand-primary)] text-[var(--color-ink-charcoal)] font-semibold'
              : 'border-transparent text-[var(--color-ink-taupe)] hover:text-[var(--color-ink-charcoal)]'
          )}
        >
          Announcements
        </button>
      </div>

      {user?.role === 'admin' && (
        <Card>
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)] flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#DF9638]" /> Send broadcast notification
            </h3>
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
                  <option value="all">Everyone (all platform users)</option>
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
                  placeholder="e.g., Scheduled Maintenance or New Feature"
                  onChange={(event) => setBroadcast((current) => ({ ...current, title: event.target.value }))}
                />
              </Field>
            </div>
            <Field label="Message" htmlFor="broadcast-message">
              <Textarea
                id="broadcast-message"
                rows={3}
                required
                maxLength={4000}
                value={broadcast.message}
                placeholder="Write your announcement details here..."
                onChange={(event) => setBroadcast((current) => ({ ...current, message: event.target.value }))}
              />
            </Field>
            {broadcastError && <p role="alert" className="text-sm font-medium text-[var(--color-status-rejected)]">{broadcastError}</p>}
            <Button type="submit" loading={broadcastLoading}>Send notification</Button>
          </form>
        </Card>
      )}

      <Card padded={false}>
        {loading && <LoadingState />}
        {!loading && filteredNotifications.length === 0 && (
          <EmptyState icon={Bell} title="No notifications found" description="Activity on your applications, bookings and events will show up here." />
        )}
        {!loading && filteredNotifications.length > 0 && (
          <ul className="divide-y divide-hairline">
            {filteredNotifications.map((n) => {
              const roleInfo = getSenderRoleInfo(n)
              const isEditing = editingId === n._id

              return (
                <li
                  key={n._id}
                  className={clsx(
                    'group flex flex-col sm:flex-row items-start justify-between gap-4 px-5 py-4 transition-colors sm:px-6',
                    !n.readAt ? 'bg-[var(--color-surface-sand)]/20 hover:bg-[var(--color-surface-sand)]/30' : 'hover:bg-white/[0.02]',
                  )}
                >
                  <div className="flex gap-3 min-w-0 w-full sm:w-auto flex-1">
                    <span
                      className={clsx(
                        'mt-2 h-2 w-2 shrink-0 rounded-full',
                        n.readAt ? 'bg-transparent' : 'bg-[#DF9638]',
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      {/* Sender Role Mentioned at the Top */}
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={clsx('rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', roleInfo.tone)}>
                          {roleInfo.label}
                        </span>
                        <span className="text-[11px] text-[var(--color-ink-taupe)]/70">{timeAgo(n.createdAt)}</span>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 mt-2">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-[#DF9638] focus:outline-none"
                            placeholder="Notification title"
                          />
                          <textarea
                            rows={3}
                            value={editMessage}
                            onChange={(e) => setEditMessage(e.target.value)}
                            className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs text-white focus:border-[#DF9638] focus:outline-none"
                            placeholder="Notification message"
                          />
                          <div className="flex items-center gap-2 pt-2">
                            <button
                              type="button"
                              disabled={editLoading}
                              onClick={() => saveEditing(n._id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] px-3.5 py-1.5 text-xs font-bold text-[#070D14] shadow-md transition-all hover:brightness-105 active:scale-95 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Save Changes</span>
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 transition-all hover:bg-white/[0.08] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{n.title}</p>
                          {n.message && <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)] break-words">{n.message}</p>}
                        </>
                      )}
                    </div>
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {!n.readAt && (
                        <button
                          onClick={() => markRead(n._id)}
                          className="text-xs font-semibold text-[var(--color-brand-primary)] hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                      {/* Edit Message Button - Admin Only */}
                      {user?.role === 'admin' && (
                        <button
                          onClick={() => startEditing(n)}
                          title="Edit announcement"
                          className="p-1.5 text-[var(--color-ink-taupe)] opacity-70 hover:opacity-100 hover:text-[#DF9638] transition-all"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(n._id)}
                        title="Delete notification"
                        className="p-1.5 text-[var(--color-ink-taupe)] opacity-70 hover:opacity-100 hover:text-rose-400 transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
