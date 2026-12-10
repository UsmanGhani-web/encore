import { useEffect, useState, useCallback } from 'react'
import { MapPinned, LayoutGrid, Map } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import EventPicker from '@/components/events/EventPicker'
import { lazy, Suspense } from 'react'
const VenueExplorer = lazy(() => import('@/components/venue/VenueExplorer'))
import FloorMap from '@/components/booths/FloorMap'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import clsx from 'clsx'

const statusTone = { available: 'approved', pending: 'pending', assigned: 'info' }

export function AttendeeBoothFloorPlan() {
  const [events, setEvents] = useState(null)
  const [eventId, setEventId] = useState('')
  const [booths, setBooths] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('map')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    api.get('/events').then(({ events: data }) => {
      setEvents(data)
      if (data.length > 0) setEventId(data[0]._id)
    })
  }, [])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setBooths(null)
    try {
      const { booths: data } = await api.get(`/events/${eventId}/booths`)
      setBooths(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the floor plan')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Venue & floor plan</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Find your way around the exhibitor floor.</p>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
          {booths && booths.length > 0 && (
            <div className="flex rounded-xl border border-hairline p-1">
              <button
                onClick={() => setView('map')}
                className={clsx('flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors', view === 'map' ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm' : 'text-white/60 hover:text-white')}
              >
                <Map className="h-3.5 w-3.5" /> Map
              </button>
              <button
                onClick={() => setView('list')}
                className={clsx('flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors', view === 'list' ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm' : 'text-white/60 hover:text-white')}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> List
              </button>
            </div>
          )}
        </div>
      </div>

      {events === null && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={MapPinned} title="No published events right now" />}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && booths === null && !error && <LoadingState />}
      {booths && booths.length === 0 && <EmptyState icon={MapPinned} title="No booths published yet for this event" />}

      {booths && booths.length > 0 && view === 'map' && (
        <div className="space-y-4">
          <FloorMap booths={booths} onSelect={setSelected} selectedId={selected?._id} />
          {selected && (
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">Booth {selected.code}</p>
                  <p className="text-xs text-[var(--color-ink-taupe)]">
                    {selected.category} · {selected.size}
                    {selected.assignedExhibitor && ` · ${selected.assignedExhibitor.companyName ?? selected.assignedExhibitor.name}`}
                  </p>
                </div>
                <Badge tone={statusTone[selected.status]}>{selected.status[0].toUpperCase() + selected.status.slice(1)}</Badge>
              </div>
            </Card>
          )}
        </div>
      )}

      {booths && booths.length > 0 && view === 'list' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {booths.map((booth) => (
            <Card key={booth._id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">{booth.code}</p>
                  <p className="text-xs text-[var(--color-ink-taupe)]">
                    {booth.category} · {booth.size}
                  </p>
                  {booth.assignedExhibitor && (
                    <p className="mt-1 text-xs text-[var(--color-ink-taupe)]">{booth.assignedExhibitor.companyName ?? booth.assignedExhibitor.name}</p>
                  )}
                </div>
                <Badge tone={statusTone[booth.status]}>{booth.status[0].toUpperCase() + booth.status.slice(1)}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default function AttendeeVenueFloorPlan() {
  const [events, setEvents] = useState(null)
  const [eventId, setEventId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/events')
      .then(({ events: data }) => {
        setEvents(data)
        if (data.length > 0) setEventId(data[0]._id)
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Could not load events')
        setEvents([])
      })
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Seats & venue</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Choose an available seat and see bookings update automatically.</p>
        </div>
        {events?.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </div>
      {events === null && <LoadingState />}
      {error && <ErrorState message={error} />}
      {events && events.length === 0 && !error && <EmptyState icon={MapPinned} title="No published events right now" />}
      {eventId && (
        <Suspense fallback={<div className="h-96 flex items-center justify-center text-white/50">Loading venue floor plan…</div>}>
          <VenueExplorer eventId={eventId} />
        </Suspense>
      )}
    </div>
  )
}
