import { Bookmark } from 'lucide-react'
import { useAttendeeSchedule } from '@/hooks/useAttendeeSchedule'
import { formatDateTime } from '@/lib/format'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeSaved() {
  const { bookmarkedSessions, error, reload } = useAttendeeSchedule()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Saved sessions</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Sessions you've bookmarked to consider later.</p>
      </div>

      {bookmarkedSessions === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {bookmarkedSessions && bookmarkedSessions.length === 0 && (
        <EmptyState icon={Bookmark} title="No saved sessions yet" description="Bookmark sessions while browsing a schedule to save them here." />
      )}

      {bookmarkedSessions && bookmarkedSessions.length > 0 && (
        <div className="space-y-3">
          {bookmarkedSessions
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
            .map((s) => (
              <Card key={s._id}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">{formatDateTime(s.startTime)}</p>
                <h3 className="mt-1 font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{s.title}</h3>
                <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                  {s.event?.title} {s.speaker && `· ${s.speaker}`} {s.room && `· ${s.room}`}
                </p>
              </Card>
            ))}
        </div>
      )}
    </div>
  )
}
