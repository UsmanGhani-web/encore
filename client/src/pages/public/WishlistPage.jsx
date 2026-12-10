import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Calendar, MapPin, ArrowRight, Trash2, Ticket, Sparkles, Building2 } from 'lucide-react'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { api } from '@/lib/api'
import { formatDateRange, money, resolveImageUrl } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'

export default function WishlistPage() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login?from=/wishlist" replace />
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('encore:wishlist') || '[]')
    } catch {
      return []
    }
  })
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function loadWishlistEvents() {
      try {
        const data = await api.get('/events')
        if (!mounted) return
        const allEvents = Array.isArray(data) ? data : (data.events || [])
        setEvents(allEvents)
      } catch (err) {
        console.error('Failed to load events for wishlist:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadWishlistEvents()
    return () => { mounted = false }
  }, [])

  const removeFromWishlist = (id) => {
    const updated = wishlistIds.filter((item) => item !== id)
    setWishlistIds(updated)
    localStorage.setItem('encore:wishlist', JSON.stringify(updated))
  }

  const wishlistedEvents = events.filter((e) => wishlistIds.includes(e._id))

  return (
    <div className="min-h-screen bg-[#070D14] text-white selection:bg-[#DF9638] selection:text-[#070D14]">
      <PublicHeader />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header Title Section */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-white/[0.08] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#E5DAC8]">
              <Heart className="h-3.5 w-3.5 fill-[#DF9638] text-[#DF9638]" />
              Personal Collection
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Saved Wishlist
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Curate your prospective summits, keynotes, and exhibitions for upcoming seasons.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white/80">
              {wishlistedEvents.length} {wishlistedEvents.length === 1 ? 'Event' : 'Events'} Saved
            </span>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DF9638]/50 bg-[#DF9638]/10 px-4 py-2 text-xs font-semibold text-[#DF9638] hover:bg-[#DF9638]/20 transition-colors"
            >
              Explore Catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-2xl border border-white/[0.08] bg-white/[0.03] animate-pulse p-6" />
            ))}
          </div>
        ) : wishlistedEvents.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-white/[0.08] bg-white/[0.02] p-12 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#DF9638]">
              <Heart className="h-8 w-8 text-white/30" />
            </div>
            <h2 className="mt-5 font-display text-xl font-bold text-white">Your Wishlist is Empty</h2>
            <p className="mt-2 text-xs leading-relaxed text-white/50">
              Bookmark keynotes, industry summits, and executive workshops from our public event directory to track them here.
            </p>
            <Link
              to="/events"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#DF9638] px-5 py-2.5 text-xs font-bold text-[#070D14] shadow-lg hover:bg-[#E5DAC8] transition-colors"
            >
              <Sparkles className="h-4 w-4" /> Discover Events
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {wishlistedEvents.map((evt) => {
                const dateLabel = evt.startDate ? formatDateRange(evt.startDate, evt.endDate) : 'Dates TBA'
                const minPrice = evt.ticketTiers?.length
                  ? Math.min(...evt.ticketTiers.map((t) => t.price || 0))
                  : (evt.ticketPrice ?? 0)

                return (
                  <motion.div
                    key={evt._id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition-all hover:border-[#DF9638]/50 hover:bg-white/[0.04] hover:shadow-2xl"
                  >
                    <div>
                      {/* Image / Header Banner */}
                      <div className="relative aspect-video w-full overflow-hidden bg-white/[0.03]">
                        {(evt.coverImage || evt.bannerImage) ? (
                          <img
                            src={resolveImageUrl(evt.coverImage || evt.bannerImage)}
                            alt={evt.title}
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'
                            }}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DF9638]/10 to-[#0E1A26]">
                            <Building2 className="h-12 w-12 text-[#DF9638]/30" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#070D14] via-transparent to-transparent opacity-80" />

                        {/* Category & Remove Action */}
                        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                          <span className="rounded-md border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8] backdrop-blur-md">
                            {evt.category?.name || evt.category || 'Conference'}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(evt._id)}
                            title="Remove from Wishlist"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white/70 backdrop-blur-md transition-colors hover:bg-rose-500/80 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Info Body */}
                      <div className="p-5">
                        <div className="flex items-center gap-2 text-xs text-[#DF9638]">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{dateLabel}</span>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-bold text-white group-hover:text-[#DF9638] transition-colors line-clamp-1">
                          {evt.title}
                        </h3>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-white/50 line-clamp-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-white/40" />
                          <span>{evt.venue || 'Executive Center'}</span>
                        </p>

                        {evt.description && (
                          <p className="mt-3 text-xs text-white/60 line-clamp-2 leading-relaxed">
                            {evt.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="border-t border-white/[0.06] bg-white/[0.01] p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/40">Admission from</p>
                        <p className="font-mono text-sm font-bold text-white">
                          {minPrice > 0 ? money(minPrice, evt.currency || 'USD') : 'Free Entry'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/events/${evt._id}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DF9638]/40 bg-[#DF9638]/10 px-3.5 py-2 text-xs font-semibold text-[#DF9638] hover:bg-[#DF9638]/20 transition-colors"
                        >
                          <Ticket className="h-3.5 w-3.5" /> Book Pass
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}
