import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, X, Clock, Users, LoaderCircle } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import Button from '@/components/common/Button'

const statusTone = {
  pending: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  approved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  declined: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
}

export default function WaitlistManager({ event, onClose }) {
  const toast = useToast()
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState('')
  const [busyEmail, setBusyEmail] = useState('')

  async function load() {
    try {
      const data = await api.get(`/events/${event._id}/waitlist`)
      setEntries(data?.entries || [])
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load waitlist')
      setEntries([])
    }
  }

  useEffect(() => { load() }, [event._id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function act(email, action) {
    setBusyEmail(email)
    try {
      await api.patch(`/events/${event._id}/waitlist/${encodeURIComponent(email)}/${action}`)
      toast?.success?.(action === 'approve' ? `${email} approved — invitation sent.` : `${email} declined.`)
      await load()
    } catch (err) {
      toast?.error?.(err instanceof ApiError ? err.message : 'Action failed')
    } finally {
      setBusyEmail('')
    }
  }

  const pending = (entries || []).filter((e) => e.status === 'pending')

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto p-4 pt-[12vh]">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E5DAC8]" />
              <h3 className="font-display text-lg font-bold text-white">Waitlist Requests</h3>
            </div>
            <p className="mt-1 text-xs text-white/50">
              {event.title} · {pending.length} pending approval{pending.length === 1 ? '' : 's'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 max-h-[50vh] space-y-2.5 overflow-y-auto pr-1">
          {entries === null && (
            <div className="flex items-center justify-center py-10 text-white/40">
              <LoaderCircle className="h-5 w-5 animate-spin" />
            </div>
          )}
          {error && <p className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">{error}</p>}
          {entries && entries.length === 0 && (
            <p className="py-8 text-center text-sm text-white/40">No waitlist requests yet.</p>
          )}
          {(entries || []).map((entry) => (
            <div
              key={entry.email}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {entry.name || entry.email}
                </p>
                <p className="truncate text-xs text-white/45">{entry.email}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-white/35">
                  <Clock className="h-3 w-3" /> #{entry.position ?? entry.waitlistNumber}
                  {entry.boosted && <span className="text-[#E5DAC8]">· boosted</span>}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusTone[entry.status] || statusTone.pending}`}>
                  {entry.status}
                </span>
                {entry.status === 'pending' && (
                  <>
                    <button
                      onClick={() => act(entry.email, 'approve')}
                      disabled={busyEmail === entry.email}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
                      title="Approve — sends invitation"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => act(entry.email, 'decline')}
                      disabled={busyEmail === entry.email}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/15 text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-40 cursor-pointer"
                      title="Decline request"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
      </motion.div>
    </div>
  )
}
