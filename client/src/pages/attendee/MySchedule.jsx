import { CalendarClock } from 'lucide-react'
import { useAttendeeSchedule } from '@/hooks/useAttendeeSchedule'
import { formatDateTime } from '@/lib/format'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeSchedule() {
  const { registeredSessions, error, reload } = useAttendeeSchedule()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">My schedule</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Sessions you've registered for, across all events.</p>
      </div>

      {registeredSessions === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {registeredSessions && registeredSessions.length === 0 && (
        <EmptyState icon={CalendarClock} title="No sessions registered yet" description="Browse a schedule and register for sessions to build your agenda." />
      )}

      {registeredSessions && registeredSessions.length > 0 && (
        <div className="space-y-3">
          {registeredSessions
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
