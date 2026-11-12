import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import MessageThread from '@/components/messages/MessageThread'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import clsx from 'clsx'

export default function OrganizerCommunication() {
  const [searchParams] = useSearchParams()
  const [threads, setThreads] = useState(null)
  const [error, setError] = useState('')
  const [active, setActive] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { threads: data } = await api.get('/messages/threads')
      setThreads(data)

      const presetEvent = searchParams.get('event')
      const presetExhibitor = searchParams.get('exhibitor')
      if (presetEvent && presetExhibitor) {
        setActive({ eventId: presetEvent, exhibitorId: presetExhibitor })
      } else if (data.length > 0 && !active) {
        setActive({ eventId: data[0].event._id, exhibitorId: data[0].exhibitor._id })
      }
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
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Communication</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Message exhibitors directly about their event.</p>
      </div>

      {threads === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {threads && threads.length === 0 && !active && (
        <EmptyState icon={MessageSquare} title="No conversations yet" description="Message an exhibitor from Exhibitor Management to start one." />
      )}

      {threads && active && (
        <Card padded={false} className={clsx('min-w-0 overflow-hidden', threads.length > 0 ? 'grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]' : 'grid grid-cols-1')}>
          {threads.length > 0 && (
          <div className="max-h-[min(560px,28dvh)] min-h-24 overflow-y-auto border-b border-hairline md:max-h-[560px] md:border-b-0 md:border-r">
            {threads.map((t) => {
              const isActive = active?.eventId === t.event._id && active?.exhibitorId === t.exhibitor._id
              return (
                <button
                  key={`${t.event._id}:${t.exhibitor._id}`}
                  onClick={() => setActive({ eventId: t.event._id, exhibitorId: t.exhibitor._id })}
                  className={clsx(
                    'flex w-full flex-col gap-0.5 border-b border-hairline px-4 py-3 text-left',
                    isActive ? 'bg-[var(--color-surface-sand)]' : 'hover:bg-[var(--color-surface-sand)]/50',
                  )}
                >
                  <span className="flex items-center justify-between text-sm font-semibold text-[var(--color-ink-charcoal)]">
                    {t.exhibitor.companyName ?? t.exhibitor.name}
                    {t.unread > 0 && <span className="h-2 w-2 rounded-full bg-[var(--color-status-info)]" />}
                  </span>
                  <span className="truncate text-xs text-[var(--color-ink-taupe)]">{t.event.title}</span>
                  <span className="truncate text-xs text-[var(--color-ink-taupe)]">{t.lastMessage}</span>
                  <span className="text-[10px] text-[var(--color-ink-taupe)]">{timeAgo(t.lastMessageAt)}</span>
                </button>
              )
            })}
          </div>
          )}

          <div className="h-[min(560px,70dvh)] min-h-64 min-w-0">
            <MessageThread eventId={active.eventId} exhibitorId={active.exhibitorId} onSent={load} />
          </div>
        </Card>
      )}
    </div>
  )
}
