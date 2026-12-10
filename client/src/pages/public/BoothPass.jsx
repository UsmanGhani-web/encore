import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import QRCode from 'qrcode'
import { Ticket, Store, CalendarDays, MapPin, ShieldCheck, ArrowLeft } from 'lucide-react'

export default function BoothPassPage() {
  const { eventId, boothId } = useParams()
  const [booth, setBooth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qr, setQr] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { booths = [] } = await api.get(`/events/${eventId}/booths`)
        const found = booths.find((b) => String(b._id) === String(boothId))
        if (cancelled) return
        if (!found) {
          setError('Booth allotment pass not found or no longer valid.')
        } else {
          setBooth(found)
          const verifyUrl = `${window.location.origin}/booth-pass/${eventId}/${boothId}`
          QRCode.toDataURL(verifyUrl, { width: 240, margin: 1 })
            .then((url) => !cancelled && setQr(url))
            .catch(() => {})
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load booth pass')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [eventId, boothId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070D14]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C88A48] border-t-transparent" />
      </div>
    )
  }

  if (error || !booth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#070D14] px-6 text-center">
        <ShieldCheck className="h-12 w-12 text-rose-400" />
        <h1 className="font-display text-xl font-bold text-white">Invalid Booth Pass</h1>
        <p className="max-w-sm text-sm text-white/60">{error || 'This booth allotment pass could not be verified.'}</p>
        <Link to="/events" className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#E5DAC8] px-5 py-2 text-sm font-bold text-[#070D14]">
          <ArrowLeft className="h-4 w-4" /> Browse Events
        </Link>
      </div>
    )
  }

  const exhibitorName = booth.assignedExhibitor?.companyName || booth.assignedExhibitor?.name || 'Unassigned'
  const isValid = booth.status === 'assigned' && booth.assignedExhibitor

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070D14] px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#C88A48]/30 bg-gradient-to-br from-[#0E1A26] to-[#0A1117] shadow-2xl">
        <div className="border-b border-[#C88A48]/20 bg-gradient-to-r from-[#C88A48]/15 to-transparent px-6 py-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C88A48]">Encore · Verified Booth Allotment</p>
          <h1 className="mt-1 font-display text-2xl font-black text-white">Booth {booth.code}</h1>
        </div>

        <div className="space-y-5 px-6 py-6">
          <div className="flex items-center gap-5">
            <div className="shrink-0 rounded-2xl border border-white/10 bg-white p-2.5">
              {qr ? <img src={qr} alt="Booth pass QR" className="h-28 w-28" /> : <div className="h-28 w-28 animate-pulse bg-white/20" />}
            </div>
            <div className="min-w-0 space-y-2 text-sm">
              <p className="flex items-center gap-1.5 font-bold text-white"><Store className="h-3.5 w-3.5 text-[#C88A48]" /><span className="truncate">{exhibitorName}</span></p>
              <p className="flex items-center gap-1.5 text-white/60"><Ticket className="h-3.5 w-3.5" />{booth.category || 'Standard'} · {booth.size || '3x3'}</p>
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm">
            <p className="flex items-center gap-2 font-bold text-white"><CalendarDays className="h-4 w-4 text-[#C88A48]" />{booth.event?.title || 'Event'}</p>
            {booth.event?.venue && <p className="flex items-center gap-2 text-white/60"><MapPin className="h-4 w-4" />{booth.event.venue}</p>}
            {(booth.event?.startDate || booth.event?.startTime) && (
              <p className="text-xs text-white/50">
                {new Date(booth.event.startDate || booth.event.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            )}
          </div>

          <div className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold ${
            isValid ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}>
            <ShieldCheck className="h-4 w-4" />
            {isValid ? 'Allotment Verified — Booth Confirmed' : `Booth Status: ${booth.status}`}
          </div>
        </div>

        <div className="border-t border-white/[0.08] px-6 py-4 text-center">
          <p className="text-[10px] uppercase tracking-wider text-white/30">Scan to verify this allotment · encore.events</p>
        </div>
      </div>
    </div>
  )
}
