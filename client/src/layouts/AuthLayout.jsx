import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, CalendarDays, Building2, ShieldCheck, Ticket } from 'lucide-react'
import PublicHeader from '@/components/navigation/PublicHeader'

const YEAR = new Date().getFullYear()

const slides = [
  {
    tag: 'Flagship Event Platform',
    title: 'Ready for your premier encore?',
    description: 'Powering global tech congresses, cyber summits, and luxury exhibitions worldwide with zero latency.',
    stats: { label: 'Active Summits', val: '140+' },
    icon: CalendarDays,
  },
  {
    tag: 'Spatial Venues',
    title: '3D Floorplans & Real-Time Seating',
    description: 'Explore multi-hall venues with interactive 3D spatial walkthroughs and real-time booth reservation.',
    stats: { label: '3D Tours Taken', val: '28,000+' },
    icon: Building2,
  },
  {
    tag: 'Executive Badging',
    title: 'Live QR Badges & Seamless Entry',
    description: 'Frictionless attendee badges with real-time QR generation, photo upload, and instant social sharing.',
    stats: { label: 'Verified Passes', val: '1.2M+' },
    icon: ShieldCheck,
  },
]

/**
 * AuthLayout: public navbar and luxury animated showcase auth shell.
 */
export default function AuthLayout({ title, subtitle, children, footer }) {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [])

  const slide = slides[currentSlide]

  return (
    <div className="flex min-h-dvh flex-col bg-[#070D14]">
      <PublicHeader />

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Side: Animated Luxury Showcase */}
        <aside className="relative hidden w-[46%] max-w-xl flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-8 xl:p-10 2xl:p-12 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(600px 400px at 20% 10%, rgba(229,218,200,0.18), transparent 60%), radial-gradient(500px 400px at 90% 90%, rgba(14,75,94,0.30), transparent 55%)',
            }}
          />

          <div className="relative flex items-center justify-between">
            <div className="h-1 w-16 rounded-full bg-[#E5DAC8]" aria-hidden="true" />
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E5DAC8]">
              Encore Enterprise
            </span>
          </div>

          <div className="relative py-8 xl:py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="space-y-6"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#DF9638]">
                  <slide.icon className="h-3.5 w-3.5" />
                  <span>{slide.tag}</span>
                </div>

                <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                  {slide.title}
                </h2>

                <p className="text-sm leading-relaxed text-white/65">
                  {slide.description}
                </p>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                        {slide.stats.label}
                      </p>
                      <p className="mt-0.5 font-display text-2xl font-black text-[#E5DAC8]">
                        {slide.stats.val}
                      </p>
                    </div>
                    <Sparkles className="h-6 w-6 text-[#DF9638]/60" />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slide Indicators */}
            <div className="mt-8 flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentSlide(i)}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                    i === currentSlide ? 'w-8 bg-[#E5DAC8]' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-white/40">
            <p>© {YEAR} Encore Platform</p>
            <span className="font-mono text-[10px]">Encrypted TLS 1.3</span>
          </div>
        </aside>

        {/* Right Side: Form Content */}
        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-6">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-white/50">{subtitle}</p>}
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-7 text-center text-sm text-white/50">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  )
}
