import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Sparkles, CalendarDays, MapPin, QrCode } from 'lucide-react'
import clsx from 'clsx'
import { formatDateRange } from '@/lib/format'

export default function HolographicPass3D({
  event,
  passDesign = {},
  themeObj = {},
  delegateName = 'Alex Rivera',
  badgeText = 'OFFICIAL ACCESS PASS',
  accentColor = '#DF9638',
}) {
  const cardRef = useRef(null)

  // Framer Motion spring physics for 3D card tilt
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const rx = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 260, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 260, damping: 20 })

  // Specular glare position (0% - 100%)
  const glareX = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])
  const glareY = useTransform(my, [-0.5, 0.5], ['0%', '100%'])
  const glareOpacity = useSpring(useTransform(mx, (val) => (val === 0 ? 0 : 0.6)), {
    stiffness: 200,
    damping: 20,
  })

  function handleMouseMove(e) {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mx.set(x)
    my.set(y)
  }

  function handleMouseLeave() {
    mx.set(0)
    my.set(0)
  }

  return (
    <div style={{ perspective: 1200 }} className="flex justify-center py-4">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: rx,
          rotateY: ry,
          transformStyle: 'preserve-3d',
          boxShadow: `0 24px 50px -12px ${themeObj.glow || 'rgba(223, 150, 56, 0.35)'}`,
        }}
        className={clsx(
          'relative h-60 w-full max-w-[360px] cursor-pointer select-none overflow-hidden rounded-3xl p-6 transition-all duration-100 shadow-2xl border',
          themeObj.bg || 'bg-gradient-to-br from-[#0B1522] via-[#0E2030] to-[#070D14]',
          themeObj.border || 'border-[#DF9638]/40',
        )}
      >
        {/* Holographic Multi-Angle Specular Glare */}
        <motion.div
          style={{
            background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.4) 0%, rgba(223,150,56,0.15) 30%, transparent 65%)`,
            opacity: glareOpacity,
          }}
          className="pointer-events-none absolute inset-0 z-20"
        />

        {/* Ambient Holographic Rainbow Sheen */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-cyan-500/10 via-rose-500/10 to-amber-400/10 mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/50 via-transparent to-white/10" />

        {/* Card Header */}
        <div className="relative z-20 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" style={{ color: accentColor }} />
              <span className="font-display text-[10px] font-black uppercase tracking-[0.22em] text-[#E5DAC8]">
                ENCORE CREDENTIAL
              </span>
            </div>
            <p className="mt-0.5 text-[9px] font-semibold tracking-wider text-white/50 uppercase">
              Official Access Pass
            </p>
          </div>
          <div
            className="rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-[#070D14] shadow-md"
            style={{ backgroundColor: accentColor }}
          >
            {badgeText}
          </div>
        </div>

        {/* Event Info */}
        <div className="relative z-20 mt-4">
          <h4 className="font-display text-base font-bold text-white truncate">
            {event?.title || 'Encore Luxury Summit'}
          </h4>
          <p className="mt-1 text-[11px] text-white/70 flex items-center gap-1.5">
            <CalendarDays className="h-3 w-3 text-white/40" />
            <span>{event?.startDate ? formatDateRange(event.startDate, event.endDate) : 'Upcoming 2027'}</span>
          </p>
          <p className="mt-0.5 text-[10px] text-white/50 flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-white/40" />
            <span className="truncate">{event?.venue || 'The Obsidian Grand Convention Center'}</span>
          </p>
        </div>

        {/* Delegate Footnote & QR Hologram */}
        <div className="relative z-20 mt-4 flex items-end justify-between border-t border-white/[0.08] pt-3">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/40">
              DELEGATE PASS
            </p>
            <p className="font-display text-xs font-bold text-white">{delegateName}</p>
            <p className="text-[9px] font-mono text-[#DF9638]">
              ENC-{event?._id?.slice(-4)?.toUpperCase() || 'VIP'}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-md shadow-inner">
            <QrCode className="h-5 w-5 text-white" />
          </div>
        </div>
      </motion.div>
    </div>
  )
}

