import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Ticket, Share2, Copy, Check, Scissors, RotateCcw, Sparkles, Zap, Printer, ShieldCheck, Lock } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import ShareModal from '@/components/ShareModal'

export default function DeliTicketWaitlist({
  eventId,
  eventName = 'Exclusive VIP Summit',
  nowServing: initialNowServing = 1284,
  initialWaitlistNumber = 1285,
  inLineCount: initialInLine = 312,
  onJoinSuccess,
}) {
  const { user } = useAuth()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | dispensing | dispensed | torn
  const [isButtonPressed, setIsButtonPressed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [bwMode, setBwMode] = useState(false)
  const [waitlistNumber, setWaitlistNumber] = useState(initialWaitlistNumber)
  const [currentPosition, setCurrentPosition] = useState(initialInLine)
  const [nowServing, setNowServing] = useState(initialNowServing)
  const [boosted, setBoosted] = useState(false)
  const [shareFeedback, setShareFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [tornAt, setTornAt] = useState(null)

  // Fetch real-time count if eventId exists
  useEffect(() => {
    if (!eventId) return
    let active = true

    async function fetchCounts() {
      try {
        const data = await api.get(`/events/${eventId}/waitlist-count`)
        if (!active) return
        if (data.nowServing !== undefined) setNowServing(data.nowServing)
        if (data.totalInLine !== undefined && state === 'idle') setCurrentPosition(data.totalInLine + 1)
        if (data.waitlistNumber !== undefined && state === 'idle') setWaitlistNumber(data.waitlistNumber)
      } catch (err) {
        // Fallback silently
      }
    }

    fetchCounts()
    const timer = setInterval(fetchCounts, 15000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [eventId, state])

  const handleJoin = async (e) => {
    e?.preventDefault()
    if (!email || !email.includes('@') || isSubmitting) return

    // Restrict to attendee accounts only
    if (user && user.role && user.role !== 'attendee') {
      toast.warning(
        'Waitlist access is restricted to attendee accounts only. Please use an attendee account to join.',
        { title: 'Attendee Account Required' },
      )
      return
    }

    setIsButtonPressed(true)
    setTimeout(() => setIsButtonPressed(false), 250)
    setIsSubmitting(true)

    let resolvedTicketNumber = waitlistNumber
    let wasReactivated = false

    try {
      if (eventId) {
        const res = await api.post(`/events/${eventId}/waitlist`, { email: email.trim().toLowerCase() })
        if (res.alreadyJoined) {
          toast.info(`You are already on the waitlist with ticket #${res.waitlistNumber}.`, {
            title: 'Already on Waitlist',
          })
          setIsSubmitting(false)
          return
        }
        if (res.reactivated) {
          toast.success(`Your waitlist request has been reactivated with ticket #${res.waitlistNumber}.`, {
            title: 'Waitlist Request Reactivated',
          })
        }
        resolvedTicketNumber = res.waitlistNumber ?? waitlistNumber
        wasReactivated = Boolean(res.reactivated)
        if (res.waitlistNumber) setWaitlistNumber(res.waitlistNumber)
        if (res.position) setCurrentPosition(res.position)
        if (res.nowServing) setNowServing(res.nowServing)
      }
    } catch (err) {
      if (err?.status === 409 || err?.message?.toLowerCase().includes('already registered')) {
        toast.error('You are already registered for this event. Registered attendees cannot join the waitlist.', {
          title: 'Already Registered',
        })
        setIsSubmitting(false)
        return
      }
      if (eventId) {
        toast.error(err?.message || 'Unable to join the waitlist right now. Please try again.', {
          title: 'Waitlist Error',
        })
        setIsSubmitting(false)
        return
      }
    } finally {
      setIsSubmitting(false)
    }

    setState('dispensing')
    setTimeout(() => {
      setState('dispensed')
      onJoinSuccess?.({ email, waitlistNumber: resolvedTicketNumber, reactivated: wasReactivated })
    }, 700)
  }

  const handleTear = () => {
    setTornAt(new Date())
    setState('torn')
  }

  const handleReset = async () => {
    setState('idle')
    setEmail('')
    setBoosted(false)
    setShareFeedback('')
    setTornAt(null)
    // Refetch real counts from backend to get the updated waitlist number
    if (eventId) {
      try {
        const data = await api.get(`/events/${eventId}/waitlist-count`)
        if (data.waitlistNumber !== undefined) setWaitlistNumber(data.waitlistNumber)
        if (data.totalInLine !== undefined) setCurrentPosition(data.totalInLine + 1)
        if (data.nowServing !== undefined) setNowServing(data.nowServing)
      } catch (err) {
        // Fallback to local increment if fetch fails
        setWaitlistNumber((prev) => prev + 1)
      }
    } else {
      setWaitlistNumber((prev) => prev + 1)
    }
  }

  const handleCopy = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?waitlist_ref=${waitlistNumber}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleShareToMoveUp = async () => {
    setShareModalOpen(true)
    const nextPos = Math.max(1, currentPosition - 1)

    // Call boost endpoint if eventId is set
    if (eventId && email) {
      try {
        await api.post(`/events/${eventId}/waitlist/boost`, { email: email.trim().toLowerCase() })
      } catch {
        // Continue
      }
    }

    setBoosted(true)
    setCurrentPosition(nextPos)
    setShareFeedback(`🚀 Priority Boosted! You moved up to #${nextPos} in line!`)
    setTimeout(() => setShareFeedback(''), 4500)
  }

  const handlePrint = () => {
    window.print()
  }

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}${typeof window !== 'undefined' ? window.location.pathname : ''}?waitlist_ref=${waitlistNumber}`
  const shareTitle = `${eventName} — Priority Waitlist No. ${waitlistNumber}`
  const shareText = `I just reserved Ticket #${waitlistNumber} for ${eventName}! Pull a number on the priority queue:`

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0A1117] p-5 shadow-2xl backdrop-blur-2xl sm:p-8">
      {/* Top Banner / Heading */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#E5DAC8]">
            <Sparkles className="h-3 w-3 text-[#DF9638]" />
            <span>Invite-Only Access · Priority Waitlist</span>
          </div>
          <h3 className="mt-2.5 break-words font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            {eventName}
          </h3>
          <p className="mt-1 text-xs text-white/55">
            Admission is strictly by invitation or waitlist allocation. Pull a number below.
          </p>
        </div>

        {/* B&W Mode Switch */}
        <button
          type="button"
          onClick={() => setBwMode(!bwMode)}
          className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
            bwMode
              ? 'border-white bg-white text-black shadow-md'
              : 'border-white/15 bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white'
          }`}
        >
          <span>B&W Ticket Mode</span>
          <span className={`h-2 w-2 rounded-full ${bwMode ? 'bg-black' : 'bg-[#0F5A6E]'}`} />
        </button>
      </div>

      {/* Main Interactive Stage */}
      <div className="mt-8 flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-between">
        {/* Left Column: 3D "Take a Number" Machine & Digital LED Display */}
        <div className="flex w-full max-w-[280px] shrink-0 flex-col items-center justify-center p-2 sm:p-4">
          {/* Digital LED Display */}
          <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#070D14] px-7 py-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9),0_0_25px_rgba(15,90,110,0.25)]">
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/40">
              {state === 'idle' ? 'NOW SERVING' : 'YOUR TICKET'}
            </span>
            <div className="mt-0.5 font-mono text-3xl font-black tracking-widest text-[#14A89C] drop-shadow-[0_0_12px_rgba(20,168,156,0.85)]">
              {state === 'idle' ? nowServing : waitlistNumber}
            </div>
          </div>

          {/* 3D Dispenser Machine Housing */}
          <div className="relative mt-5 flex w-full max-w-[260px] flex-col items-center">
            {/* Machine Top Curve */}
            <div className="relative z-20 flex h-36 w-full max-w-[240px] flex-col items-center justify-between rounded-t-[3.5rem] rounded-b-2xl border border-white/15 bg-gradient-to-b from-[#2E353B] via-[#1E2328] to-[#12161A] p-4 shadow-[0_15px_35px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.15)]">
              {/* Metallic Accent Trim */}
              <div className="h-1 w-20 rounded-full bg-gradient-to-r from-transparent via-[#DF9638] to-transparent opacity-80" />

              {/* Physical Push Button */}
              <motion.button
                type="button"
                animate={{ y: isButtonPressed ? 7 : 0, scale: isButtonPressed ? 0.96 : 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                onClick={() => state === 'idle' && handleJoin()}
                disabled={state !== 'idle' && state !== 'torn'}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#DF9638]/40 bg-gradient-to-b from-[#1C2227] to-[#0A0D10] px-6 py-3 shadow-[0_4px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.15)] transition-colors hover:border-[#DF9638] disabled:opacity-40"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E5DAC8]">
                  TAKE A
                </span>
                <span className="font-display text-lg font-black tracking-wider text-white">
                  NUMBER
                </span>
                <span className="text-[11px] text-[#DF9638]">▼</span>
              </motion.button>

              {/* Dispenser Mouth Slot */}
              <div className="relative h-3 w-44 rounded-full border border-black bg-black/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]" />
            </div>

            {/* Jagged / Perforated Cutter Blade Teeth */}
            <div className="relative z-20 -mt-0.5 flex h-2 w-44 overflow-hidden">
              <svg width="100%" height="8" viewBox="0 0 176 8" fill="none">
                <path
                  d="M0 0 L4 6 L8 0 L12 6 L16 0 L20 6 L24 0 L28 6 L32 0 L36 6 L40 0 L44 6 L48 0 L52 6 L56 0 L60 6 L64 0 L68 6 L72 0 L76 6 L80 0 L84 6 L88 0 L92 6 L96 0 L100 6 L104 0 L108 6 L112 0 L116 6 L120 0 L124 6 L128 0 L132 6 L136 0 L140 6 L144 0 L148 6 L152 0 L156 6 L160 0 L164 6 L168 0 L172 6 V8 H0 Z"
                  fill="#1E2328"
                />
              </svg>
            </div>

            {/* Paper Ticket Output with Mechanical Spring Physics */}
            <AnimatePresence>
              {(state === 'dispensed' || state === 'dispensing') && (
                <motion.div
                  key="deli-ticket"
                  initial={{ y: -80, opacity: 0.3 }}
                  animate={{ y: 0, rotate: 0, opacity: 1 }}
                  exit={{ y: 220, opacity: 0, rotate: 8 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 20,
                    mass: 0.8,
                  }}
                  className={`relative z-10 w-48 sm:w-52 rounded-b-xl border border-dashed border-black/20 p-4 shadow-2xl transition-colors ${
                    bwMode
                      ? 'bg-white text-black'
                      : 'bg-[#FDFBF6] text-[#1E1E24] shadow-[0_15px_30px_rgba(0,0,0,0.5)]'
                  }`}
                >
                  {/* Perforated Top Edge SVG */}
                  <div className="absolute -top-2 left-0 right-0 h-2 overflow-hidden">
                    <svg width="100%" height="8" viewBox="0 0 208 8" fill="none">
                      <path
                        d="M0 8 L4 2 L8 8 L12 2 L16 8 L20 2 L24 8 L28 2 L32 8 L36 2 L40 8 L44 2 L48 8 L52 2 L56 8 L60 2 L64 8 L68 2 L72 8 L76 2 L80 8 L84 2 L88 8 L92 2 L96 8 L100 2 L104 8 L108 2 L112 8 L116 2 L120 8 L124 2 L128 8 L132 2 L136 8 L140 2 L144 8 L148 2 L152 8 L156 2 L160 8 L164 2 L168 8 L172 2 L176 8 L180 2 L184 8 L188 2 L192 8 L196 2 L200 8 L204 2 L208 8 V0 H0 Z"
                        fill={bwMode ? '#ffffff' : '#FDFBF6'}
                      />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between border-b border-black/10 pb-2 text-[8px] font-black tracking-widest uppercase opacity-65">
                    <span>ENCORE</span>
                    <span>EARLY ACCESS</span>
                  </div>

                  <div className="py-3 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black/50">
                      No.
                    </span>
                    <div className="font-mono text-3xl font-black tracking-tight text-black">
                      {waitlistNumber.toLocaleString()}
                    </div>
                    <p className="mt-1 text-[9px] font-medium tracking-tight text-black/60">
                      KEEP THIS TICKET
                    </p>
                  </div>

                  {/* Faux Barcode */}
                  <div className="flex h-5 items-end justify-center gap-[2px] opacity-75">
                    {[3, 1, 2, 4, 1, 3, 2, 1, 4, 3, 1, 2, 3, 4, 1, 2, 1, 3].map((h, idx) => (
                      <span key={idx} className="w-[2px] bg-black" style={{ height: `${h * 4}px` }} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action buttons under machine */}
          {state === 'dispensed' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={handleTear}
                className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10 active:scale-95 cursor-pointer shadow-md"
              >
                <Scissors className="h-3.5 w-3.5 text-[#DF9638]" />
                <span>Tear Ticket</span>
              </button>
            </motion.div>
          )}

          {state === 'torn' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10 active:scale-95 cursor-pointer shadow-md"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#DF9638]" />
                <span>Pull Another Number</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* Right Column: Waitlist Join Form OR "Your Ticket" Status Card OR Torn Printed Receipt */}
        <div className="w-full min-w-0 max-w-lg flex-1">
          {state === 'idle' ? (
            <form
              onSubmit={handleJoin}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7 shadow-xl backdrop-blur-md"
            >
              {user && user.role && user.role !== 'attendee' && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2">
                  <Lock className="h-4 w-4 text-rose-400" />
                  <span className="text-xs font-semibold text-rose-300">Waitlist access is restricted to attendee accounts only</span>
                </div>
              )}
              <h4 className="font-display text-xl sm:text-2xl font-bold text-white break-words">Get early access</h4>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-white/60 break-words">
                Join the waitlist and pull a number. We’ll notify you as soon as admissions open for your spot in line.
              </p>

              <div className="mt-5 space-y-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]/40"
                />

                <button
                  type="submit"
                  disabled={!email || isSubmitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] font-display text-sm font-bold text-[#070D14] shadow-lg transition hover:brightness-110 active:scale-98 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Ticket className="h-4 w-4" />
                  <span>{isSubmitting ? 'Reserving...' : 'Pull Ticket & Join Waitlist'}</span>
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2 text-[11px] text-white/45">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                <span>Estimated ticket processing: Instant automated reservation</span>
              </div>
            </form>
          ) : state === 'dispensed' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-[#DF9638]/40 bg-gradient-to-br from-[#0E4B5E]/30 via-[#0A1117] to-[#0A1117] p-5 sm:p-7 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 px-3 py-1 text-[10px] font-bold text-[#10B981]">
                  <Check className="h-3.5 w-3.5" />
                  <span>Position Secured</span>
                </div>
                {boosted && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 animate-pulse">
                    <Zap className="h-3 w-3" />
                    <span>Boosted +1</span>
                  </span>
                )}
              </div>

              <h4 className="mt-3 font-display text-2xl font-black text-white">
                You're #{currentPosition} in line!
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-white/70">
                Ticket <strong>No. {waitlistNumber.toLocaleString()}</strong> has been reserved for{' '}
                <span className="text-[#E5DAC8] font-semibold">{email || 'your email'}</span>. We’ll notify you when your number is called.
              </p>

              {/* Share Feedback Toast */}
              {shareFeedback && (
                <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
                  {shareFeedback}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10 active:scale-95 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Link Copied' : 'Copy Waitlist Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareToMoveUp}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#DF9638] to-[#C88A48] px-4 py-2 text-xs font-bold text-[#070D14] shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share to Move Up</span>
                </button>

                <button
                  type="button"
                  onClick={handleTear}
                  className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10 active:scale-95 cursor-pointer"
                >
                  <Scissors className="h-3.5 w-3.5 text-[#DF9638]" />
                  <span>Tear & View Receipt</span>
                </button>
              </div>

              <p className="mt-3 text-[11px] text-white/40">
                💡 Each verified invite link share advances your spot in the priority allocation queue.
              </p>
            </motion.div>
          ) : (
            // ── Torn Physical Receipt Card (matches receipt payment printer UX) ──
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mx-auto w-full max-w-md rounded-2xl border border-white/15 bg-[#FDFBF6] text-[#1E1E24] p-6 shadow-2xl"
            >
              {/* Jagged tear top edge */}
              <div className="absolute -top-3 left-0 right-0 h-3 overflow-hidden">
                <svg width="100%" height="12" viewBox="0 0 240 12" preserveAspectRatio="none" fill="none">
                  <path
                    d="M0 12 L10 2 L20 12 L30 2 L40 12 L50 2 L60 12 L70 2 L80 12 L90 2 L100 12 L110 2 L120 12 L130 2 L140 12 L150 2 L160 12 L170 2 L180 12 L190 2 L200 12 L210 2 L220 12 L230 2 L240 12 V0 H0 Z"
                    fill="#FDFBF6"
                  />
                </svg>
              </div>

              <div className="border-b border-black/10 pb-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-black tracking-widest text-black/80 uppercase">
                  <span>❖ ENCORE PRIORITY RECEIPT</span>
                </div>
                <h4 className="mt-1 font-display text-base font-bold text-black">{eventName}</h4>
                <p className="text-[10px] font-medium text-black/50">
                  {tornAt ? tornAt.toLocaleString() : new Date().toLocaleString()}
                </p>
              </div>

              <div className="py-4 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-black/50">
                  WAITLIST TICKET NO.
                </span>
                <div className="font-mono text-3xl font-black text-black">
                  #{waitlistNumber.toLocaleString()}
                </div>
                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  <span>Queue Position: #{currentPosition}</span>
                </div>
                <p className="mt-2 text-[11px] text-black/70">
                  Reserved for: <strong className="font-semibold text-black">{email || 'Verified Guest'}</strong>
                </p>
              </div>

              {/* Barcode section */}
              <div className="border-t border-dashed border-black/20 pt-3 text-center">
                <div className="flex h-6 items-end justify-center gap-[2px] opacity-80">
                  {[3, 1, 2, 4, 1, 3, 2, 1, 4, 3, 1, 2, 3, 4, 1, 2, 1, 3, 2, 4, 1, 3].map((h, idx) => (
                    <span key={idx} className="w-[2px] bg-black" style={{ height: `${h * 5}px` }} />
                  ))}
                </div>
                <p className="mt-1 font-mono text-[9px] text-black/40">ENC-WAIT-{waitlistNumber}-{Date.now().toString(36).toUpperCase()}</p>
              </div>

              {/* Action buttons on torn receipt */}
              <div className="mt-5 flex items-center justify-center gap-3 border-t border-black/10 pt-4 no-print">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 rounded-full bg-[#1E2328] px-4 py-2 text-xs font-bold text-white shadow hover:bg-black transition active:scale-95 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#DF9638]" />
                  <span>Print Receipt</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 rounded-full border border-black/20 bg-black/5 px-4 py-2 text-xs font-bold text-black transition hover:bg-black/10 active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-black/60" />
                  <span>Reset / Pull Another</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Share Modal Dialog */}
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        url={shareUrl}
        title={shareTitle}
        text={shareText}
      />
    </div>
  )
}
