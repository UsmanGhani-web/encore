import { Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import VenueViewer3D from './VenueViewer3D'
import VenueViewerFallback from './VenueViewerFallback'
import VenueSkeleton from './VenueSkeleton'
import { LoadingState, ErrorState } from '@/components/common/AsyncState'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { useAuth } from '@/context/AuthContext'
import { useVenueLayout } from '@/hooks/useVenueLayout'
import { useSeatHold } from '@/hooks/useSeatHold'
import clsx from 'clsx'

/**
 * VenueExplorer wraps the 3D viewer with a 2D fallback, WebGL detection,
 * loading state, and retry path. Lazy-loads the heavy 3D components only when
 * the user opens the venue explorer.
 */
export default function VenueExplorer({ eventId, className, initialView = '2d' }) {
  const { user } = useAuth()
  const [webglSupported, setWebglSupported] = useState(true)
  const [viewMode, setViewMode] = useState(initialView)
  const [error, setError] = useState(null)
  const [selectedSeatState, setSelectedSeat] = useState(null)
  const [selectedSection, setSelectedSection] = useState(null)

  const { layout, sections, seats, loading, error: layoutError, refresh, updateSeat } = useVenueLayout(eventId)
  const { holdSeat, holdSeats, confirmSeat, releaseSeat, holding, heldSeat, remainingSeconds } = useSeatHold(eventId)
  const selectedSeat = selectedSeatState ?? (heldSeat?.type === 'sheet' ? null : heldSeat)

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      const supported = !!gl
      setWebglSupported(supported)
      if (!supported) setViewMode('2d')
    } catch {
      setWebglSupported(false)
      setViewMode('2d')
    }
  }, [])

  useEffect(() => {
    if (layoutError) setError(layoutError)
  }, [layoutError])

  const is3D = viewMode === '3d' && webglSupported !== false && !error
  const isHeld = Boolean(
    selectedSeat && (
      heldSeat?._id === selectedSeat._id ||
      heldSeat?.seats?.some((seat) => seat._id === selectedSeat._id) ||
      (user && selectedSeat.status === 'pending' && String(selectedSeat.holdBy) === String(user._id))
    ),
  )
  const canHold = selectedSeat && selectedSeat.status === 'available' && !holding && !heldSeat
  const ticketPrice = Number(layout?.ticketPrice) || 0
  const holdCountdown = remainingSeconds ?? 600
  const selectedSectionId = String(selectedSection?._id ?? selectedSection?.code ?? '')
  const sectionSeats = selectedSection ? seats.filter((seat) => String(seat.section?._id ?? seat.section ?? '') === selectedSectionId && seat.type === 'seat') : []
  const availableSectionSeats = sectionSeats.filter((seat) => seat.status === 'available')

  useEffect(() => {
    setSelectedSeat(null)
    setSelectedSection(null)
    setError(null)
  }, [eventId])

  useEffect(() => {
    if (!selectedSeat) return
    const latestSeat = seats.find((seat) => seat._id === selectedSeat._id)
    if (!latestSeat) return
    const isOwnHold = heldSeat?._id === latestSeat._id ||
      heldSeat?.seats?.some((seat) => seat._id === latestSeat._id) ||
      (user && latestSeat.status === 'pending' && String(latestSeat.holdBy) === String(user._id))
    if (latestSeat.status !== 'available' && !isOwnHold) {
      setSelectedSeat(null)
      return
    }
    if (latestSeat.status !== selectedSeat.status || latestSeat.holdUntil !== selectedSeat.holdUntil) {
      setSelectedSeat(latestSeat)
    }
  }, [seats, selectedSeat, heldSeat, user])

  const handleSelect = (seat) => {
    if (seat.status !== 'available') return
    setSelectedSection(null)
    setSelectedSeat(seat)
    setError(null)
  }

  const handleSelectSection = (section) => {
    setSelectedSeat(null)
    setSelectedSection(section)
    setError(null)
  }

  const handleHoldSection = async () => {
    if (!selectedSection || heldSeat) return
    const sectionId = String(selectedSection._id ?? selectedSection.code)
    const availableSeats = seats.filter((seat) =>
      String(seat.section?._id ?? seat.section ?? '') === sectionId &&
      seat.type === 'seat' && seat.status === 'available',
    )
    const hold = await holdSeats(availableSeats, selectedSection)
    if (!hold) return
    hold.seats.forEach((seat) => updateSeat(seat._id, { status: 'pending', holdUntil: hold.expiresAt, holdBy: user?._id ?? null }))
    await refresh()
  }

  const handleHold = async () => {
    if (!selectedSeat) return
    const seatBeforeHold = selectedSeat
    const optimisticHoldUntil = new Date(Date.now() + 10 * 60 * 1000).toISOString()
    updateSeat(seatBeforeHold._id, {
      status: 'pending',
      holdUntil: optimisticHoldUntil,
      holdBy: user?._id,
    })
    setSelectedSeat({
      ...seatBeforeHold,
      status: 'pending',
      holdUntil: optimisticHoldUntil,
      holdBy: user?._id,
    })

    const hold = await holdSeat(selectedSeat)
    if (hold) {
      updateSeat(selectedSeat._id, {
        status: 'pending',
        holdUntil: hold.expiresAt,
        holdBy: user?._id,
      })
      setSelectedSeat((current) => current?._id === selectedSeat._id ? {
        ...current,
        status: 'pending',
        holdUntil: hold.expiresAt,
        holdBy: user?._id,
      } : current)
      await refresh()
    } else {
      updateSeat(seatBeforeHold._id, {
        status: seatBeforeHold.status,
        holdUntil: seatBeforeHold.holdUntil ?? null,
        holdBy: seatBeforeHold.holdBy ?? null,
      })
      setSelectedSeat((current) => current?._id === seatBeforeHold._id ? seatBeforeHold : current)
      await refresh()
    }
  }

  const handleConfirmSeat = async () => {
    const bookingIds = heldSeat?.bookingIds ?? heldSeat?.bookingId
    if (!bookingIds) return
    if (await confirmSeat(bookingIds, ticketPrice)) {
      setSelectedSeat(null)
      await refresh()
    }
  }

  const handleRelease = async (seatToRelease = selectedSeat) => {
    if (!seatToRelease) return
    if (await releaseSeat(seatToRelease)) {
      const releasedSeats = seatToRelease.type === 'sheet' ? seatToRelease.seats : [seatToRelease]
      releasedSeats.forEach((seat) => updateSeat(seat._id, { status: 'available', holdUntil: null, holdBy: null }))
      if (selectedSeat?._id === seatToRelease._id || seatToRelease.type === 'sheet') setSelectedSeat(null)
      await refresh()
    }
  }

  const handleClearSelection = async () => {
    if (isHeld && heldSeat?.bookingId) {
      await handleRelease(heldSeat)
      return
    }
    setSelectedSeat(null)
    setSelectedSection(null)
  }

  const handleResetError = () => {
    setError(null)
  }

  return (
    <div className={clsx('space-y-6', className)}>
      <div className="flex flex-col items-start justify-between gap-5 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5DAC8]">Interactive exploration</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {viewMode === '3d' ? '3D venue walkthrough' : '2D interactive seat map'}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/60 sm:text-base">
            {viewMode === '3d'
              ? 'Choose a view, focus a zone, change the lighting, play the 60-second camera tour or record it as a WebM video.'
              : 'Select any seat to view its live status and booking options. Zoom the map or switch to the seat list.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0B1520] p-1" role="group" aria-label="Venue view mode">
          <Button
            variant={viewMode === '2d' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setViewMode('2d')}
            aria-pressed={viewMode === '2d'}
            className={clsx(
              'min-w-14 rounded-full transition-colors',
              viewMode === '2d'
                ? 'bg-[#E5DAC8] text-[#070D14] font-bold shadow-md'
                : 'text-white/70 hover:text-white',
            )}
          >
            2D
          </Button>
          <Button
            variant={viewMode === '3d' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => {
              if (webglSupported !== false) {
                setViewMode('3d')
                setError(null)
              }
            }}
            disabled={webglSupported === false}
            aria-pressed={viewMode === '3d'}
            className={clsx(
              'min-w-14 rounded-full transition-colors',
              viewMode === '3d'
                ? 'bg-[#E5DAC8] text-[#070D14] font-bold shadow-md'
                : 'text-white/70 hover:text-white',
              webglSupported === false && 'opacity-40 cursor-not-allowed',
            )}
          >
            3D
          </Button>
          {webglSupported === false && (
            <span className="text-xs text-[#EF4444]" title="WebGL hardware acceleration not available: using 2D fallback">
              ⚠ 2D mode only
            </span>
          )}
        </div>
      </div>

      {loading && <VenueSkeleton />}

      {!loading && !layout && !error && <VenueSkeleton />}

      {!loading && layout && !error && (
        <>
          <div
            className="h-[min(840px,90dvh)] min-h-[580px] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070D14] shadow-xl sm:h-[min(940px,94dvh)] sm:min-h-[700px]"
          >
            <Suspense fallback={<VenueSkeleton />}>
              {is3D ? (
                <VenueViewer3D
                  sections={sections}
                  seats={seats}
                  selectedId={selectedSeat?._id}
                  selectedSectionId={selectedSection?._id ?? selectedSection?.code}
                  onSelect={handleSelect}
                  onSelectSection={handleSelectSection}
                />
              ) : (
                <VenueViewerFallback
                  sections={sections}
                  seats={seats}
                  selectedId={selectedSeat?._id}
                  selectedSectionId={selectedSection?._id ?? selectedSection?.code}
                  onSelect={handleSelect}
                  onSelectSection={handleSelectSection}
                  onSwitchTo3D={() => {
                    if (webglSupported !== false) setViewMode('3d')
                  }}
                />
              )}
            </Suspense>
          </div>

          {selectedSection && (
            <Card className="max-w-md">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink-taupe)]">Seating sheet</p>
                  <p className="mt-1 text-xl font-semibold text-[var(--color-ink-charcoal)]">{selectedSection.name || selectedSection.code}</p>
                  <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
                    {availableSectionSeats.length} available of {sectionSeats.length} seats · Section {selectedSection.code}
                  </p>
                </div>
                {heldSeat && (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Complete or release your current hold before reserving another selection.</p>
                )}
                {!heldSeat && availableSectionSeats.length > 0 && (
                  <Button type="button" onClick={handleHoldSection} loading={holding} className="w-full" variant="primary">
                    Hold {availableSectionSeats.length} available seats for 10 minutes
                  </Button>
                )}
                {availableSectionSeats.length === 0 && <p className="text-sm text-[var(--color-ink-taupe)]">No available seats in this sheet.</p>}
              </div>
            </Card>
          )}

          {selectedSeat && (
            <Card className="max-w-md">
              <div className="space-y-4">
                <div className="border-b border-black/10 pb-3">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink-taupe)]">Seat reservation</p>
                  <p className="mt-1 text-sm text-[var(--color-ink-charcoal)]">Select an available seat to start a secure 10-minute hold.</p>
                </div>
                {heldSeat?.bookingId && heldSeat._id !== selectedSeat._id && (
                  <div className="rounded-xl border border-amber-500/25 bg-amber-50 px-3 py-3 text-sm text-amber-900">
                    <p>You already hold {heldSeat.code} until {new Date(heldSeat.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Complete or release it before reserving another seat.</p>
                    <div className="mt-3 flex gap-2">
                      <Button type="button" onClick={() => setSelectedSeat(heldSeat)} size="sm" variant="primary">Return to held seat</Button>
                      <Button type="button" onClick={() => handleRelease(heldSeat)} size="sm" variant="outline" loading={holding}>Release hold</Button>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[var(--color-ink-taupe)] uppercase">
                      {selectedSeat.type === 'booth' ? 'Booth' : 'Seat'}
                    </p>
                    <p className="text-xl font-semibold text-[var(--color-ink-charcoal)]">
                      {selectedSeat.code}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                      {selectedSeat.category} · {selectedSeat.status}
                    </p>
                  </div>
                  <span
                    className={clsx(
                      'text-xs font-semibold px-2.5 py-0.5 rounded',
                      selectedSeat.status === 'available'
                        ? 'bg-[var(--color-status-approved-bg)] text-[var(--color-status-approved)]'
                        : selectedSeat.status === 'pending'
                        ? 'bg-[var(--color-status-pending-bg)] text-[var(--color-status-pending)]'
                        : 'bg-[var(--color-status-rejected-bg)] text-[var(--color-status-rejected)]',
                    )}
                  >
                    {selectedSeat.status}
                  </span>
                </div>

                {selectedSeat.priceCategory && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--color-ink-taupe)]">Price category:</span>
                    <span className="text-sm font-medium text-[var(--color-ink-charcoal)]">
                      {selectedSeat.priceCategory}
                    </span>
                  </div>
                )}

                {canHold && (
                  <Button
                    type="button"
                    onClick={handleHold}
                    loading={holding}
                    className="w-full"
                    variant="primary"
                  >
                    Place 10-minute hold
                  </Button>
                )}

                {isHeld && heldSeat?.bookingId && (
                  <div className="space-y-3 rounded-xl border border-[var(--color-status-pending)]/25 bg-[var(--color-status-pending-bg)] px-3 py-3 text-sm text-[var(--color-status-pending)]">
                    <div className="flex items-center justify-between gap-3">
                      <p>Temporary hold · expires at {new Date(heldSeat.expiresAt || selectedSeat.holdUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      <span className="shrink-0 rounded-full bg-amber-400/15 px-2.5 py-1 font-mono text-base font-bold tabular-nums" role="timer" aria-live="off">
                        {holdCountdown == null ? '10:00' : `${Math.floor(holdCountdown / 60).toString().padStart(2, '0')}:${(holdCountdown % 60).toString().padStart(2, '0')}`}
                      </span>
                    </div>
                    {user ? (
                      <Button type="button" onClick={handleConfirmSeat} loading={holding} className="w-full" variant="primary">
                        {ticketPrice > 0 ? `Pay $${ticketPrice.toFixed(2)} & confirm` : 'Confirm seat booking'}
                      </Button>
                    ) : (
                      <Link to="/login" state={{ from: window.location.pathname }} className="block rounded-xl bg-[#E5DAC8] px-4 py-3 text-center text-sm font-semibold text-[#070D14] transition-colors hover:bg-[#F2E8D8]">
                        Sign in or create account to complete
                      </Link>
                    )}
                  </div>
                )}

                {!canHold && selectedSeat.status !== 'available' && (
                  <p className="text-xs text-[var(--color-ink-taupe)]">
                    This {selectedSeat.type} is not available for hold.
                  </p>
                )}

                <button
                  onClick={handleClearSelection}
                  disabled={holding}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-taupe)] hover:text-[var(--color-ink-charcoal)]"
                >
                  {isHeld ? 'Release hold' : 'Clear selection'}
                </button>
              </div>
            </Card>
          )}

          {heldSeat?.type === 'sheet' && (
            <Card className="max-w-lg">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink-taupe)]">Temporary sheet reservation</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--color-ink-charcoal)]">{heldSeat.name}</p>
                    <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">{heldSeat.seats.length} seats held until {new Date(heldSeat.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-400/15 px-3 py-1 font-mono text-lg font-bold tabular-nums text-amber-900" role="timer" aria-live="off">
                    {`${Math.floor(holdCountdown / 60).toString().padStart(2, '0')}:${(holdCountdown % 60).toString().padStart(2, '0')}`}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-ink-taupe)]">{heldSeat.seats.map((seat) => seat.code).join(' · ')}</p>
                {heldSeat.confirmedCount > 0 && (
                  <p className="text-sm text-[var(--color-ink-taupe)]" role="status">
                    {heldSeat.confirmedCount} of {heldSeat.seats.length} seats confirmed. You can retry to complete the remaining seats.
                  </p>
                )}
                <p className="text-xs text-[var(--color-ink-taupe)]">
                  Each seat is confirmed separately. Seats already confirmed stay booked if a later payment needs retrying.
                </p>
                {user ? (
                  <Button type="button" onClick={handleConfirmSeat} loading={holding} className="w-full" variant="primary">
                    {ticketPrice > 0 ? `Pay $${(ticketPrice * Math.max(0, heldSeat.seats.length - (heldSeat.confirmedCount || 0))).toFixed(2)} & confirm remaining seats` : 'Confirm remaining seats'}
                  </Button>
                ) : (
                  <Link to="/login" state={{ from: window.location.pathname }} className="block rounded-xl bg-[#E5DAC8] px-4 py-3 text-center text-sm font-semibold text-[#070D14] transition-colors hover:bg-[#F2E8D8]">
                    Sign in or create account to complete
                  </Link>
                )}
                <Button type="button" onClick={() => handleRelease(heldSeat)} loading={holding} variant="outline" className="w-full">Release sheet hold</Button>
              </div>
            </Card>
          )}

          {error && (
            <Card variant="sunken">
              <ErrorState
                message={error}
                title="Venue explorer unavailable"
                onRetry={handleResetError}
              />
            </Card>
          )}
        </>
      )}
    </div>
  )
}
