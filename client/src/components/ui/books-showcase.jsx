import { useState, memo } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowRight, MapPin, Sparkles, Building2, X, Calendar, Users, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export const BooksShowcase = memo(function BooksShowcase({ items = [], className }) {
  const [active, setActive] = useState(0)
  const [selectedBook, setSelectedBook] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(null)
  const shouldReduceMotion = useReducedMotion()

  const defaultBooks = [
    {
      title: 'The Obsidian Grand Dome',
      subtitle: 'Dubai, UAE · 12,000 Seats',
      specs: '85,000 m² · 10 Gbps Fiber · Stage Rigging',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
      spineBg: '#0F5A6E',
      backBg: '#0A1117',
      link: '/venue',
      tag: 'Flagship Arena',
      description: 'A world-class dome venue featuring cutting-edge acoustics and a stunning glass facade. Perfect for large-scale conferences and global summits.',
      capacity: '12,000',
      date: 'March 15-17, 2026',
    },
    {
      title: 'Marina Bay Innovation Theatre',
      subtitle: 'Singapore · 4,500 Seats',
      specs: 'Tiered Seating · Broadcast Acoustics · LED Walls',
      image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80',
      spineBg: '#C88A48',
      backBg: '#0A1117',
      link: '/venue',
      tag: 'Keynote Theatre',
      description: 'An intimate yet powerful theatre designed for executive gatherings and innovation showcases. Features state-of-the-art LED walls and crystal-clear audio.',
      capacity: '4,500',
      date: 'April 20-22, 2026',
    },
    {
      title: 'The Grand Apex Pavilion',
      subtitle: 'London, UK · 8,000 Guests',
      specs: '14,500 m² Flexible Floor · EV Stations · VIP Pavilion',
      image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&q=80',
      spineBg: '#4A4A4A',
      backBg: '#0A1117',
      link: '/venue',
      tag: 'Exhibition Hall',
      description: 'A versatile exhibition space with flexible flooring configurations and dedicated VIP areas. Ideal for trade shows, product launches, and networking events.',
      capacity: '8,000',
      date: 'May 8-10, 2026',
    },
  ]

  const displayItems = items.length > 0 ? items : defaultBooks

  return (
    <div className={cn('relative w-full px-4 sm:px-6 md:px-0 py-6 md:py-8', className)}>
      <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3 md:gap-8">
        {displayItems.map((item, idx) => (
          <motion.div
            key={item.id || item.title || idx}
            onMouseEnter={() => setActive(idx)}
            animate={
              shouldReduceMotion
                ? {
                    opacity: selectedIndex !== null && selectedIndex !== idx ? 0.2 : 1,
                    filter: selectedIndex !== null && selectedIndex !== idx ? 'blur(8px)' : 'blur(0px)',
                    scale: selectedIndex === idx ? 1.1 : 1,
                    zIndex: selectedIndex === idx ? 10 : 1,
                  }
                : {
                    y: [0, -8, 0],
                    opacity: selectedIndex !== null && selectedIndex !== idx ? 0.2 : 1,
                    filter: selectedIndex !== null && selectedIndex !== idx ? 'blur(8px)' : 'blur(0px)',
                    scale: selectedIndex === idx ? 1.1 : 1,
                    zIndex: selectedIndex === idx ? 10 : 1,
                  }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.2 }
                : {
                    duration: 4.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: idx * 0.35,
                  }
            }
            whileHover={shouldReduceMotion ? undefined : { y: -14, scale: 1.02 }}
            onClick={() => { setSelectedBook(item); setSelectedIndex(idx) }}
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#0F1E2C] to-[#070D14] p-5 shadow-2xl transition-all duration-300 hover:border-[#C88A48]/40 hover:shadow-[0_20px_50px_rgba(15,90,110,0.3)] cursor-pointer"
          >
            {/* 3D Book perspective container */}
            <div
              className="relative aspect-[4/3] sm:aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#070D14] shadow-inner"
              style={{ perspective: '1200px' }}
            >
              <div
                className="relative h-full w-full transition-transform duration-500 ease-out group-hover:[transform:rotateY(-12deg)_scale(1.03)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Book Spine shadow line */}
                <div
                  className="absolute left-0 top-0 bottom-0 z-20 w-3 shadow-2xl"
                  style={{
                    background: `linear-gradient(to right, rgba(0,0,0,0.8), ${item.spineBg || '#0F5A6E'}, transparent)`,
                  }}
                />

                {/* Cover Image */}
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'
                  }}
                  className="h-full w-full object-cover brightness-90 transition-all duration-500 group-hover:brightness-100"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#070D14] via-black/30 to-transparent" />

                {/* Top Badge */}
                <div className="absolute top-3.5 left-3.5 z-10">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#E5DAC8] uppercase backdrop-blur-md">
                    <Building2 className="h-3 w-3 text-[#C88A48]" />
                    {item.tag || 'Architectural Venue'}
                  </span>
                </div>

                {/* Book Foot Info */}
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <p className="font-display text-lg font-bold text-white group-hover:text-[#E5DAC8] transition-colors">
                    {item.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
                    <MapPin className="h-3 w-3 text-[#C88A48]" />
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom specs & CTA */}
            <div className="mt-4 flex flex-1 flex-col justify-between">
              <p className="text-xs text-white/50">{item.specs}</p>
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#C88A48]">
                  Certified Venue
                </span>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#E5DAC8] transition-all group-hover:translate-x-1">
                  <span>View Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Side Panel for Event Details */}
      <AnimatePresence>
        {selectedBook && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBook(null)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-lg overflow-hidden border-l border-white/10 bg-[#0A1117] shadow-2xl"
            >
              <div className="relative h-full flex flex-col">
                {/* Close Button */}
                <button
                  onClick={() => { setSelectedBook(null); setSelectedIndex(null) }}
                  className="absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-black/40 p-2 text-white/70 hover:bg-black/60 hover:text-white backdrop-blur-md"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Hero Image */}
                <div className="relative h-64 flex-shrink-0 overflow-hidden">
                  <img
                    src={selectedBook.image}
                    alt={selectedBook.title}
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1117] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#E5DAC8] uppercase backdrop-blur-md">
                      <Building2 className="h-3 w-3 text-[#C88A48]" />
                      {selectedBook.tag || 'Architectural Venue'}
                    </span>
                    <h2 className="mt-3 text-2xl font-bold text-white">{selectedBook.title}</h2>
                  </div>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#E5DAC8]">About</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{selectedBook.description}</p>
                  </div>

                  {/* Specs Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <MapPin className="h-4 w-4 text-[#C88A48]" />
                      <p className="mt-2 text-xs text-white/50">Location</p>
                      <p className="text-sm font-semibold text-white">{selectedBook.subtitle}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <Users className="h-4 w-4 text-[#C88A48]" />
                      <p className="mt-2 text-xs text-white/50">Capacity</p>
                      <p className="text-sm font-semibold text-white">{selectedBook.capacity} Seats</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <Calendar className="h-4 w-4 text-[#C88A48]" />
                      <p className="mt-2 text-xs text-white/50">Date</p>
                      <p className="text-sm font-semibold text-white">{selectedBook.date}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <Sparkles className="h-4 w-4 text-[#C88A48]" />
                      <p className="mt-2 text-xs text-white/50">Features</p>
                      <p className="text-sm font-semibold text-white">{selectedBook.specs}</p>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Link
                    to={selectedBook.link || '/venue'}
                    onClick={() => setSelectedBook(null)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E5DAC8] px-6 py-3 text-sm font-bold text-[#070D14] hover:bg-[#F2E8D8] transition-colors"
                  >
                    <span>Explore Venue</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
})
export default BooksShowcase

