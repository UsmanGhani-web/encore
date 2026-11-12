import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function EventPassCard({ eventName = 'Encore Summit 2026', attendeeName = 'Your Name', validThru = '2026', className }) {
  const shouldReduce = useReducedMotion()
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 180, damping: 28 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 180, damping: 28 })

  function onMove(e) {
    if (shouldReduce || !ref.current) return
    const { left, top, width, height } = ref.current.getBoundingClientRect()
    mx.set((e.clientX - left) / width - 0.5)
    my.set((e.clientY - top) / height - 0.5)
  }
  function onLeave() { mx.set(0); my.set(0) }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={shouldReduce ? {} : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'relative h-44 w-72 cursor-pointer select-none overflow-hidden rounded-[20px]',
        'bg-gradient-to-br from-[#0E4B5E] via-[#091522] to-[#0E3245]',
        'border border-white/[0.12] shadow-[0_0_40px_rgba(14,75,94,0.45),0_24px_56px_rgba(0,0,0,0.7)]',
        className
      )}
    >
      {/* Overlay shimmer */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-white/[0.05]" />
      {/* Noise */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '120px' }} />
      
      <div className="relative z-10 flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[8px] font-bold tracking-[0.28em] uppercase text-[#E5DAC8]/55">Encore</p>
            <p className="text-[7px] font-medium tracking-[0.18em] uppercase text-white/25">Event Pass</p>
          </div>
          <div className="h-[22px] w-8 rounded-[4px] bg-gradient-to-br from-[#DF9638] to-[#C08040] shadow-sm" />
        </div>
        <p className="font-mono text-[12px] tracking-[0.28em] text-white/60">•••• •••• •••• 2026</p>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[6px] font-bold tracking-[0.22em] uppercase text-white/25">Cardholder</p>
            <p className="text-[12px] font-bold tracking-wide text-white">{attendeeName}</p>
            <p className="mt-0.5 max-w-[140px] truncate text-[9px] text-[#E5DAC8]/60">{eventName}</p>
          </div>
          <div className="text-right">
            <p className="text-[6px] font-bold tracking-[0.2em] uppercase text-white/25">Valid</p>
            <p className="text-[11px] font-bold text-white">{validThru}</p>
            <p className="text-[10px] font-black tracking-[0.14em] text-[#DF9638]">ENC</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default EventPassCard
