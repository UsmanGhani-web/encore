import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Sparkles, CalendarDays, CheckCircle2, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'

function getTimeLeft(target) {
  if (!target) return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true }
  const diff = target.getTime() - Date.now()
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true }
  }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    isExpired: false,
  }
}

const R = 32
const C = 2 * Math.PI * R

function Ring({ value, max, label, color = '#E5DAC8', delay = 0 }) {
  const dash = C * (1 - Math.min(1, value / Math.max(1, max)))
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-col items-center gap-1.5"
    >
      <div className="relative flex h-[68px] w-[68px] items-center justify-center sm:h-[74px] sm:w-[74px]">
        <div className="absolute inset-0 rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-md shadow-inner" />
        <svg className="absolute inset-0 -rotate-90" width="100%" height="100%" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <circle
            cx="40"
            cy="40"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={dash}
            style={{
              transition: 'stroke-dashoffset 0.9s cubic-bezier(0.23,1,0.32,1)',
              filter: `drop-shadow(0 0 6px ${color}80)`,
            }}
          />
        </svg>
        <span className="relative z-10 font-display text-[18px] font-bold tabular-nums leading-none text-white sm:text-[20px]">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[8px] font-bold tracking-[0.2em] uppercase text-white/40">{label}</span>
    </motion.div>
  )
}

export function PremiumCountdown({ targetDate, endDate, eventTitle, isLive = false, className }) {
  // If event is currently live, count down to its conclusion; otherwise count down to start
  const activeTargetDate = isLive && endDate ? endDate : targetDate
  const target = useMemo(() => (activeTargetDate ? new Date(activeTargetDate) : null), [activeTargetDate])
  const [time, setTime] = useState(() => getTimeLeft(target))

  useEffect(() => {
    if (!target) return
    const id = setInterval(() => {
      const remaining = getTimeLeft(target)
      setTime(remaining)
      if (remaining.isExpired) {
        clearInterval(id)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [target])

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border p-4 shadow-2xl backdrop-blur-xl transition-colors duration-500',
        isLive
          ? 'border-emerald-500/40 bg-gradient-to-br from-[#062419]/95 via-[#0B3A28]/95 to-[#070D14]/95 shadow-[0_0_40px_rgba(16,185,129,0.25)]'
          : 'border-white/[0.09] bg-gradient-to-br from-[#0D1C2A]/95 via-[#0A1420]/95 to-[#070D14]/95',
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full blur-2xl opacity-30"
        style={{
          background: isLive
            ? 'radial-gradient(#10B981, transparent 70%)'
            : 'radial-gradient(#0E4B5E, transparent 70%)',
        }}
      />

      {eventTitle ? (
        <div className="mb-3 text-center">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 text-[9px] font-black tracking-[0.2em] text-emerald-300 uppercase animate-pulse">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Live Broadcast In Progress
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.2em] text-[#DF9638] uppercase">
              <Sparkles className="h-2.5 w-2.5" />
              Live Countdown
            </span>
          )}
          <p className="mt-1 line-clamp-1 font-display text-[13px] font-bold text-white">
            {eventTitle}
          </p>
        </div>
      ) : null}

      {time.isExpired ? (
        <div className="py-4 text-center">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.04] text-[#DF9638] mb-2 border border-white/[0.08]">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="text-xs font-semibold text-white/90">Event Concluded</p>
          <p className="text-[10px] text-white/50 mt-0.5">Stay tuned for upcoming flagship summit announcements.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2 text-center">
            <Ring
              value={time.days}
              max={90}
              label="Days"
              color={isLive ? '#34D399' : '#E5DAC8'}
              delay={0.05}
            />
            <Ring
              value={time.hours}
              max={24}
              label="Hours"
              color={isLive ? '#6EE7B7' : '#0EA5C8'}
              delay={0.1}
            />
            <Ring
              value={time.minutes}
              max={60}
              label="Minutes"
              color={isLive ? '#A7F3D0' : '#E5DAC8'}
              delay={0.15}
            />
            <Ring
              value={time.seconds}
              max={60}
              label="Seconds"
              color={isLive ? '#10B981' : '#DF9638'}
              delay={0.2}
            />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 text-center text-[10px] font-medium text-white/50"
          >
            {isLive ? '🔴 Currently broadcasting live · Passes & virtual stream active' : '⚡ Time is ticking… Passes selling fast!'}
          </motion.p>
        </>
      )}
    </div>
  )
}

/**
 * EventCountdownCarousel — dynamically surfaces live events first,
 * followed by soonest upcoming events.
 */
export function EventCountdownCarousel({ events = [], className }) {
  const fallbackList = useMemo(
    () => [
      {
        _id: 'devworld-2026',
        title: 'DevWorld 2026 Flagship Summit',
        category: 'Conference',
        startDate: '2026-11-28T09:00:00Z',
        endDate: '2026-11-30T18:00:00Z',
      },
      {
        _id: 'designx-2026',
        title: 'DesignX Innovation Expo',
        category: 'Exhibition',
        startDate: '2026-12-15T09:00:00Z',
        endDate: '2026-12-17T18:00:00Z',
      },
      {
        _id: 'retail-summit-2026',
        title: 'Future of Retail Global Summit',
        category: 'Summit',
        startDate: '2027-01-20T09:00:00Z',
        endDate: '2027-01-22T18:00:00Z',
      },
    ],
    [],
  )

  // Surface currently live events first, then upcoming events (not ended yet)
  const validEvents = useMemo(() => {
    const now = Date.now()
    const cleaned = (events || [])
      .map((e) => {
        const t = (e?.title || '').trim()
        if (t.toLowerCase() === 'abc' || t.toLowerCase() === 'test') {
          return { ...e, title: 'Encore Global Innovation Summit' }
        }
        return e
      })
      .filter((e) => {
        if (!e?.title || e.title.trim().length < 3) return false
        if (['untitled'].includes(e.title.trim().toLowerCase())) return false
        const endTs = new Date(e.endDate || e.startDate).getTime()
        // Include events that haven't ended yet (or ended less than 1 hour ago)
        return !isNaN(endTs) && endTs + 3600000 >= now
      })

    // Sort: live events first, then upcoming by start date
    cleaned.sort((a, b) => {
      const startA = new Date(a.startDate).getTime()
      const endA = new Date(a.endDate || a.startDate).getTime()
      const isLiveA = startA <= now && now <= endA

      const startB = new Date(b.startDate).getTime()
      const endB = new Date(b.endDate || b.startDate).getTime()
      const isLiveB = startB <= now && now <= endB

      if (isLiveA && !isLiveB) return -1
      if (!isLiveA && isLiveB) return 1
      return startA - startB
    })

    return cleaned.length > 0 ? cleaned : fallbackList
  }, [events, fallbackList])

  const [index, setIndex] = useState(0)

  // Auto-rotate every 7 seconds
  useEffect(() => {
    if (validEvents.length <= 1) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % validEvents.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [validEvents.length])

  const current = validEvents[index] || validEvents[0]
  const now = Date.now()
  const startTs = current ? new Date(current.startDate).getTime() : 0
  const endTs = current ? new Date(current.endDate || current.startDate).getTime() : 0
  const isCurrentLive = startTs <= now && now <= endTs

  return (
    <div className={cn('relative w-full max-w-[340px]', className)}>
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">
          {isCurrentLive ? (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              Live Summit Active ({index + 1}/{validEvents.length})
            </span>
          ) : (
            <>
              <CalendarDays className="h-3 w-3" />
              Featured Summits ({index + 1}/{validEvents.length})
            </>
          )}
        </span>
        {validEvents.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + validEvents.length) % validEvents.length)}
              aria-label="Previous event countdown"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % validEvents.length)}
              aria-label="Next event countdown"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current._id || index}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.35 }}
        >
          <PremiumCountdown
            targetDate={current.startDate}
            endDate={current.endDate}
            eventTitle={current.title}
            isLive={isCurrentLive}
            className="w-full"
          />
        </motion.div>
      </AnimatePresence>

      {/* Carousel dots */}
      {validEvents.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {validEvents.map((ev, i) => {
            const evStart = new Date(ev.startDate).getTime()
            const evEnd = new Date(ev.endDate || ev.startDate).getTime()
            const isEvLive = evStart <= now && now <= evEnd
            return (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  i === index
                    ? isEvLive
                      ? 'w-5 bg-emerald-400'
                      : 'w-5 bg-[#E5DAC8]'
                    : isEvLive
                      ? 'w-1.5 bg-emerald-500/60'
                      : 'w-1.5 bg-white/20 hover:bg-white/40',
                )}
                aria-label={`Go to slide ${i + 1}`}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default PremiumCountdown
