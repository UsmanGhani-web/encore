import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MapPinned, CreditCard, Ticket, RefreshCw, Plus, MessageSquare, CheckCircle2, X } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import EventPicker from '@/components/events/EventPicker'
import FloorMap from '@/components/booths/FloorMap'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import Field, { Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = { available: 'approved', pending: 'pending', assigned: 'info' }

export default function ExhibitorBoothSelection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [events, setEvents] = useState(null)
  const [eventId, setEventId] = useState('')
  const [booths, setBooths] = useState(null)
  const [applications, setApplications] = useState([])
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [switching, setSwitching] = useState(false)

  // Direct Apply Modal
  const [applyModalOpen, setApplyModalOpen] = useState(false)
  const [applyMessage, setApplyMessage] = useState('')
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState('')

  const loadBoothsForEvent = useCallback(async (evId) => {
    if (!evId) return
    setError('')
    try {
      const { booths: data } = await api.get(`/events/${evId}/booths`)
      setBooths(data || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load floor plan')
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/events').catch(() => ({ events: [] })),
      api.get('/applications/mine').catch(() => ({ applications: [] })),
    ]).then(async ([{ events: evData }, { applications: appData }]) => {
      if (!active) return
      const evList = evData || []
      setEvents(evList)
      setApplications(appData || [])
      const initialId = evList?.[0]?._id
      if (initialId) {
        setEventId(initialId)
        try {
          const { booths: bData } = await api.get(`/events/${initialId}/booths`)
          if (active) setBooths(bData || [])
        } catch {
          if (active) setBooths([])
        }
      } else {
        setBooths([])
      }
    })
    return () => {
      active = false
    }
  }, [])

  const handleEventChange = (newId) => {
    setEventId(newId)
    setSelected(null)
    setBooths(null)
    loadBoothsForEvent(newId)
  }

  const selectedEvent = events?.find((e) => String(e._id) === String(eventId))
  const currency = selectedEvent?.currency || 'USD'
  const appForEvent = applications.find(
    (a) => String(a.event?._id ?? a.event) === String(eventId) && a.status !== 'cancelled' && a.status !== 'rejected'
  ) || null

  const isPaid = appForEvent?.paymentStatus === 'paid'
  const isApproved = appForEvent?.status === 'approved'
  const isPending = appForEvent?.status === 'pending'
  const currentBoothId = appForEvent?.requestedBooth?._id ?? appForEvent?.requestedBooth

  // Booth-specific fee set by the organizer; falls back to the event default.
  const boothFee = selected && Number(selected.price) > 0 ? Number(selected.price) : Number(selectedEvent?.boothPrice) || 0
  const isMyBooth = selected && String(selected._id) === String(currentBoothId)
  const canSwitch = isApproved && !isPaid && selected && selected.status === 'available' && !isMyBooth
  const canPay = isApproved && !isPaid && boothFee > 0 && (isMyBooth || selected?.status === 'assigned')

  async function switchBooth() {
    if (!appForEvent || !selected) return
    setSwitching(true)
    try {
      await api.patch(`/applications/${appForEvent._id}/booth`, { boothId: selected._id })
      toast.success(isPending ? `Requested booth updated to ${selected.code}` : `Booth switched to ${selected.code}`)
      const { applications: apps } = await api.get('/applications/mine')
      setApplications(apps || [])
      await loadBoothsForEvent(eventId)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not switch booth')
    } finally {
      setSwitching(false)
    }
  }

  async function handleDirectApply(e) {
    e.preventDefault()
    if (!selected || !eventId) return
    setApplying(true)
    setApplyError('')
    try {
      await api.post(`/events/${eventId}/applications`, {
        requestedBooth: selected._id,
        message: applyMessage,
      })
      toast.success(`Application submitted for Booth ${selected.code}!`)
      setApplyModalOpen(false)
      setApplyMessage('')
      // Refresh applications and booth statuses
      const { applications: apps } = await api.get('/applications/mine')
      setApplications(apps || [])
      await loadBoothsForEvent(eventId)
    } catch (err) {
      setApplyError(err instanceof ApiError ? err.message : 'Failed to submit application')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Booth Selection
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Interactive floor plan. Select any available booth to proceed with your booking, application, or allotment pass.
          </p>
        </div>
        {events && events.length > 0 && (
          <EventPicker events={events} value={eventId} onChange={handleEventChange} />
        )}
      </div>

      {events === null && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={MapPinned} title="No published events right now" />}

      {error && <ErrorState message={error} onRetry={() => loadBoothsForEvent(eventId)} />}
      {eventId && booths === null && !error && <LoadingState />}
      {booths && booths.length === 0 && <EmptyState icon={MapPinned} title="No booths published yet for this event" />}

      {booths && booths.length > 0 && (
        <div className="space-y-6">
          {/* Floor Map */}
          <FloorMap booths={booths} onSelect={setSelected} selectedId={selected?._id} />

          {/* Selected Booth Details & Action Card */}
          {selected && (
            <Card className="p-5 sm:p-6 border border-white/[0.12] bg-[#0E1A26] shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-lg font-bold text-white">
                      Booth {selected.code}
                    </p>
                    {isMyBooth && (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                        ✓ Your Allocated Booth
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/50 mt-0.5">
                    Category: <span className="text-[#E5DAC8] font-medium capitalize">{selected.category}</span> · Dimensions: <span className="text-white/80 font-mono">{selected.size}</span>
                  </p>
                </div>
                <Badge tone={statusTone[selected.status]}>
                  {selected.status[0].toUpperCase() + selected.status.slice(1)}
                </Badge>
              </div>

              {/* Booth Allotment Pass & Pricing */}
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#DF9638]/40 bg-gradient-to-br from-[#0B1522] via-[#0E1E2E] to-[#0A131F] p-5 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[#DF9638]" strokeWidth={1.75} />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#DF9638]">
                      Booth Allotment Pass
                    </span>
                  </div>
                  {isPaid && isMyBooth ? (
                    <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                      PAID & CONFIRMED
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/60">
                      {selected.status.toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4 border-y border-white/[0.08] py-3.5">
                  <div>
                    <p className="text-white/40">Event</p>
                    <p className="font-semibold text-white truncate">{selectedEvent?.title || 'Event'}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Booth Code</p>
                    <p className="font-mono text-base font-bold text-[#E5DAC8]">{selected.code}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Exhibitor</p>
                    <p className="font-semibold text-white truncate">{user?.companyName || user?.name || 'Your Company'}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Booth Fee</p>
                    <p className="font-display text-lg font-bold text-[#DF9638]">
                      {boothFee > 0 ? `${currency} ${Number(boothFee).toLocaleString()}` : 'Complimentary'}
                    </p>
                  </div>
                </div>

                {/* PROCEED & ACTION BUTTONS */}
                <div className="mt-5 space-y-3">
                  {/* Scenario 1: No application yet for this event */}
                  {!appForEvent && selected.status === 'available' && (
                    <div className="space-y-2">
                      <Button
                        className="w-full justify-center shadow-lg text-sm sm:text-base font-bold py-3"
                        variant="primary"
                        onClick={() => setApplyModalOpen(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Proceed: Apply for Booth {selected.code} — {boothFee > 0 ? `${currency} ${Number(boothFee).toLocaleString()}` : 'Free'}
                      </Button>
                      <p className="text-center text-xs text-white/50">
                        Submit your company application for this event with Booth {selected.code} pre-selected.
                      </p>
                    </div>
                  )}

                  {/* Scenario 2: Approved, not paid yet */}
                  {isApproved && !isPaid && (
                    <div className="space-y-3">
                      {isMyBooth ? (
                        <Button
                          className="w-full justify-center shadow-lg font-bold py-3"
                          variant="primary"
                          onClick={() => navigate(`/booth-payment/${eventId}`)}
                        >
                          <CreditCard className="mr-2 h-4 w-4" strokeWidth={1.75} />
                          Proceed to Payment — {currency} {Number(boothFee).toLocaleString()}
                        </Button>
                      ) : selected.status === 'available' ? (
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Button
                            className="flex-1 justify-center"
                            variant="primary"
                            loading={switching}
                            onClick={switchBooth}
                          >
                            <RefreshCw className="mr-2 h-4 w-4" strokeWidth={1.75} />
                            Proceed: Switch to Booth {selected.code}
                          </Button>
                          <Button
                            className="flex-1 justify-center"
                            variant="outline"
                            onClick={() => navigate(`/booth-payment/${eventId}`)}
                          >
                            <CreditCard className="mr-2 h-4 w-4" strokeWidth={1.75} />
                            Pay for Current Booth
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* Scenario 3: Approved and already paid */}
                  {isApproved && isPaid && (
                    <div className="space-y-3">
                      {isMyBooth ? (
                        <div className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
                          <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-sm">
                            <CheckCircle2 className="h-4 w-4" />
                            Booth fee paid — your allotment is confirmed!
                          </div>
                          <p className="text-xs text-white/70">
                            Your booth allocation is secured on the official event floor plan.
                          </p>
                          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                            <Button
                              className="flex-1 justify-center font-bold text-xs py-2.5 shadow-md"
                              variant="primary"
                              onClick={() => navigate('/exhibitor/booths')}
                            >
                              Proceed to My Booths & Pass Details →
                            </Button>
                            <Button
                              className="flex-1 justify-center text-xs py-2.5"
                              variant="outline"
                              onClick={() => navigate('/exhibitor/payments')}
                            >
                              View Official Receipt
                            </Button>
                          </div>
                        </div>
                      ) : selected.status === 'available' ? (
                        <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-center space-y-3">
                          <p className="text-xs text-white/70">
                            You already have an allotment confirmed for this event. To reassign or upgrade to Booth <strong className="text-white">{selected.code}</strong>, message the organizer.
                          </p>
                          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                            <Button
                              className="w-full sm:w-auto"
                              variant="primary"
                              size="sm"
                              onClick={() => navigate(`/exhibitor/messages?event=${eventId}&booth=${selected.code}`)}
                            >
                              <MessageSquare className="mr-2 h-4 w-4" />
                              Proceed: Request Switch to Booth {selected.code}
                            </Button>
                            <Button
                              className="w-full sm:w-auto"
                              variant="outline"
                              size="sm"
                              onClick={() => navigate('/exhibitor/booths')}
                            >
                              Go to My Booths
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* Scenario 4: Application under review (pending) */}
                  {isPending && (
                    <div className="space-y-3">
                      {isMyBooth ? (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-center">
                          <p className="text-xs font-semibold text-amber-400">
                            Application Under Review — Booth {selected.code} requested.
                          </p>
                          <p className="text-[11px] text-white/50 mt-1">
                            Booth payment unlocks automatically once the organizer approves your submission.
                          </p>
                        </div>
                      ) : selected.status === 'available' ? (
                        <div className="space-y-2">
                          <Button
                            className="w-full justify-center"
                            variant="primary"
                            loading={switching}
                            onClick={switchBooth}
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Proceed: Change Requested Booth to {selected.code}
                          </Button>
                          <p className="text-center text-xs text-white/50">
                            Your application is still under review — you can update your booth preference freely.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* Scenario 5: Booth is assigned to another exhibitor */}
                  {selected.status === 'assigned' && !isMyBooth && (
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-center">
                      <p className="text-xs text-white/60">
                        Booth <strong className="text-white">{selected.code}</strong> is currently reserved by another exhibitor. Please select an available (green) booth.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Direct Apply Modal */}
      {applyModalOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#0E1A26] p-6 shadow-2xl text-white">
            <button
              onClick={() => setApplyModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-2 text-white/50 hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DF9638]/20 text-[#DF9638]">
                <Ticket className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Apply for Booth {selected.code}
                </h3>
                <p className="text-xs text-white/50">{selectedEvent?.title}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 mb-5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/50">Booth Category:</span>
                <span className="font-semibold text-white capitalize">{selected.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Dimensions:</span>
                <span className="font-mono font-semibold text-white">{selected.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Booth Fee:</span>
                <span className="font-display text-sm font-bold text-[#DF9638]">
                  {boothFee > 0 ? `${currency} ${Number(boothFee).toLocaleString()}` : 'Free'}
                </span>
              </div>
            </div>

            <form onSubmit={handleDirectApply} className="space-y-4">
              <Field
                label="Note to Event Organizer (Optional)"
                htmlFor="applyMessage"
                hint="Share details about your exhibit or power/fixture requirements"
              >
                <Textarea
                  id="applyMessage"
                  rows={3}
                  placeholder="e.g. We require 220V power and dual monitor stands for interactive product demos..."
                  value={applyMessage}
                  onChange={(e) => setApplyMessage(e.target.value)}
                />
              </Field>

              {applyError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-400">
                  {applyError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setApplyModalOpen(false)}
                  disabled={applying}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={applying}
                >
                  Confirm & Submit Application
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
