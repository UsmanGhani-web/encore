import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import MessageThread from '@/components/messages/MessageThread'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import clsx from 'clsx'

export default function ExhibitorOrganizerMessages() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [threads, setThreads] = useState(null)
  const [error, setError] = useState('')
  const [activeEvent, setActiveEvent] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { threads: data } = await api.get('/messages/threads')
      setThreads(data)

      const presetEvent = searchParams.get('event')
      if (presetEvent) setActiveEvent(presetEvent)
      else if (data.length > 0 && !activeEvent) setActiveEvent(data[0].event._id)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load conversations')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Organizer messages</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Conversations with organizers about events you're exhibiting at.</p>
      </div>

      {threads === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {threads && threads.length === 0 && !activeEvent && (
        <EmptyState icon={MessageSquare} title="No conversations yet" description="Once you have an approved application, message the organizer from My Applications." />
      )}

      {threads && activeEvent && (
        <Card padded={false} className={clsx('min-w-0 overflow-hidden', threads.length > 0 ? 'grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]' : 'grid grid-cols-1')}>
          {threads.length > 0 && (
            <div className="max-h-[min(560px,28dvh)] min-h-24 overflow-y-auto border-b border-hairline md:max-h-[560px] md:border-b-0 md:border-r">
              {threads.map((t) => {
                const isActive = activeEvent === t.event._id
                return (
                  <button
                    key={t.event._id}
                    onClick={() => setActiveEvent(t.event._id)}
                    className={clsx(
                      'flex w-full flex-col gap-0.5 border-b border-hairline px-4 py-3 text-left',
                      isActive ? 'bg-[var(--color-surface-sand)]' : 'hover:bg-[var(--color-surface-sand)]/50',
                    )}
                  >
                    <span className="flex items-center justify-between text-sm font-semibold text-[var(--color-ink-charcoal)]">
                      {t.event.title}
                      {t.unread > 0 && <span className="h-2 w-2 rounded-full bg-[var(--color-status-info)]" />}
                    </span>
                    <span className="truncate text-xs text-[var(--color-ink-taupe)]">{t.organizer?.companyName ?? t.organizer?.name}</span>
                    <span className="truncate text-xs text-[var(--color-ink-taupe)]">{t.lastMessage}</span>
                    <span className="text-[10px] text-[var(--color-ink-taupe)]">{timeAgo(t.lastMessageAt)}</span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="h-[min(560px,70dvh)] min-h-64 min-w-0">
            <MessageThread eventId={activeEvent} exhibitorId={user.id} onSent={load} />
          </div>
        </Card>
      )}
    </div>
  )
}
