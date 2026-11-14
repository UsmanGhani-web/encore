import { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  MapPin,
  Search,
  Filter,
  Users,
  Sparkles,
  ArrowRight,
  Clock,
  Ticket,
  ChevronRight,
  Globe,
  SlidersHorizontal,
  Bookmark,
} from 'lucide-react'
import clsx from 'clsx'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { EventCountdownCarousel } from '@/components/ui/premium-countdown'
import { EventGridSkeleton } from '@/components/common/ContentSkeleton'
import Scanner from '@/components/scanner/Scanner'
import { useToast } from '@/components/common/Toaster'

/* ─── Rich Fallback Events for comprehensive context ─── */
const DEFAULT_EVENTS = [
  {
    _id: 'devworld-2026',
    title: 'DevWorld 2026',
    category: 'Conference',
    topic: 'Technology',
    city: 'Dubai',
    venue: 'The Obsidian Grand Dome, Expo Centre',
    hall: 'Hall A & Central Arena',
    startDate: '2026-03-24T09:00:00Z',
    endDate: '2026-03-26T18:00:00Z',
    description:
      "The world's leading developer and technology conference featuring 120+ keynote sessions on artificial intelligence, distributed systems, and quantum engineering.",
    attendeesCount: '4,250',
    speakersCount: 64,
    exhibitorsCount: 180,
    priceTag: 'Free / VIP $499',
    badge: 'Flagship Event',
    coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    tags: ['AI & ML', 'Cloud Architecture', 'DevOps', 'Quantum'],
  },
  {
    _id: 'designx-expo-2026',
    title: 'DesignX Expo',
    category: 'Trade Show',
    topic: 'Design & Creative',
    city: 'Singapore',
    venue: 'Aura Innovation Pavilion',
    hall: 'Hall B & Design Atrium',
    startDate: '2026-04-12T09:00:00Z',
    endDate: '2026-04-14T18:00:00Z',
    description:
      'Explore the future of generative design, spatial computing, architectural technology, and creative brand identity in Southeast Asia’s largest design showcase.',
    attendeesCount: '3,100',
    speakersCount: 42,
    exhibitorsCount: 140,
    priceTag: 'From $120',
    badge: 'Popular',
    coverImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80',
    tags: ['Spatial UI', 'Industrial Design', 'Creative Tech', 'CGI'],
  },
  {
    _id: 'future-of-retail-2026',
    title: 'Future of Retail & E-Commerce',
    category: 'Seminar',
    topic: 'Retail & Commerce',
    city: 'London',
    venue: 'The Zenith Pinnacle Arena',
    hall: 'Auditorium C',
    startDate: '2026-05-05T09:00:00Z',
    endDate: '2026-05-06T18:00:00Z',
    description:
      'Executive insights, high-conversion omnichannel strategies, supply chain automation, and luxury retail experiences for the next decade of commerce.',
    attendeesCount: '1,850',
    speakersCount: 28,
    exhibitorsCount: 95,
    priceTag: 'Free Pass Available',
    badge: 'Executive',
    coverImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&q=80',
    tags: ['Omnichannel', 'Logistics', 'Luxury Brand', 'Fintech'],
  },
  {
    _id: 'global-ai-robotics-summit',
    title: 'Global AI & Robotics Summit 2026',
    category: 'Conference',
    topic: 'Technology',
    city: 'Dubai',
    venue: 'The Obsidian Grand Dome',
    hall: 'Dome Hall 3',
    startDate: '2026-06-18T09:00:00Z',
    endDate: '2026-06-20T17:30:00Z',
    description:
      'Showcasing embodied intelligence, humanoid robotics in manufacturing, autonomous logistics, and foundational multimodal models.',
    attendeesCount: '2,900',
    speakersCount: 38,
    exhibitorsCount: 110,
    priceTag: 'From $199',
    badge: 'Selling Fast',
    coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    tags: ['Humanoids', 'Robotics', 'Deep Learning', 'Autonomous'],
  },
  {
    _id: 'sustainable-architecture-forum',
    title: 'Sustainable Architecture & City Planning',
    category: 'Exhibition',
    topic: 'Sustainability',
    city: 'Singapore',
    venue: 'Aura Innovation Pavilion',
    hall: 'Pavilion North',
    startDate: '2026-07-08T10:00:00Z',
    endDate: '2026-07-10T18:00:00Z',
    description:
      'Zero-carbon construction, parametric facade design, sustainable timber, and smart city infrastructure exhibits from world-renowned architectural studios.',
    attendeesCount: '2,200',
    speakersCount: 34,
    exhibitorsCount: 85,
    priceTag: 'Free Registration',
    badge: 'Net Zero',
    coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    tags: ['Net Zero', 'Smart Cities', 'Urban Ecology', 'Materials'],
  },
  {
    _id: 'global-fintech-expo',
    title: 'Global FinTech & Digital Assets Expo',
    category: 'Trade Show',
    topic: 'Business',
    city: 'London',
    venue: 'The Zenith Pinnacle Arena',
    hall: 'Central Exhibition Hall',
    startDate: '2026-08-22T09:00:00Z',
    endDate: '2026-08-24T18:00:00Z',
    description:
      'Institutional digital asset custody, real-time cross-border settlements, sovereign payment rails, and AI-driven fraud detection engines.',
    attendeesCount: '3,800',
    speakersCount: 52,
    exhibitorsCount: 160,
    priceTag: 'Passes $249',
    badge: 'High Value',
    coverImage: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&q=80',
    tags: ['FinTech', 'Payments', 'Security', 'Banking'],
  },
]

export default function EventsPublic() {
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All')
  const [cityFilter, setCityFilter] = useState('All')
  const [activeTab, setActiveTab] = useState('upcoming') // 'upcoming' | 'past'
  const [viewMode, setViewMode] = useState('grid')
  const [bookmarks, setBookmarks] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('encore:wishlist') || '[]')) } catch { return new Set() }
  })

  const toggleBookmark = (eventId, e) => {
    e?.preventDefault()
    e?.stopPropagation()
    setBookmarks((prev) => {
      const next = new Set(prev)
      const wasBookmarked = next.has(eventId)
      if (wasBookmarked) next.delete(eventId)
      else next.add(eventId)
      try { localStorage.setItem('encore:wishlist', JSON.stringify([...next])) } catch { /* ignore */ }
      toast?.success?.(wasBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks')
      return next
    })
  }

  const cities = ['All', 'Dubai', 'Singapore', 'London']

  async function load() {
    setLoading(true)
    setError('')
    // Load the same managed category list used by the organizer event form.
    try {
      const { categories: categoryData } = await api.get('/categories')
      setCategories(Array.isArray(categoryData) ? categoryData : [])
    } catch {
      setCategories([])
    }
    try {
      const { events: data } = await api.get('/events')
      if (data && data.length > 0) {
        setEvents(data)
      } else {
        setEvents(DEFAULT_EVENTS)
      }
    } catch {
      // Fallback to rich showcase data
      setEvents(DEFAULT_EVENTS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  // Sync category filter with search param
  useEffect(() => {
    const paramCat = searchParams.get('category')
    if (paramCat) setCategoryFilter(paramCat)
  }, [searchParams])

  const isPastEvent = (event) => {
    const end = event.endDate ? new Date(event.endDate) : (event.startDate ? new Date(event.startDate) : null)
    if (!end || isNaN(end.getTime())) return false
    return end.getTime() + 24 * 60 * 60 * 1000 < Date.now()
  }

  const filteredEvents = useMemo(() => {
    if (!events) return []
    return events.filter((e) => {
      const isPast = isPastEvent(e)
      if (activeTab === 'upcoming' && isPast) return false
      if (activeTab === 'past' && !isPast) return false

      const matchSearch =
        !searchQuery ||
        e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.venue?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchCategory =
        categoryFilter === 'All' ||
        e.category?.toLowerCase() === categoryFilter.toLowerCase()

      const matchCity =
        cityFilter === 'All' ||
        e.city?.toLowerCase() === cityFilter.toLowerCase() ||
        e.venue?.toLowerCase().includes(cityFilter.toLowerCase())

      return matchSearch && matchCategory && matchCity
    })
  }, [events, activeTab, searchQuery, categoryFilter, cityFilter])

  const featuredSpotlight = filteredEvents[0] || DEFAULT_EVENTS[0]

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <PublicHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Hero Header */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-6 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-[#0E4B5E]/20 blur-3xl"
          />
          <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
                <Sparkles className="h-3 w-3" />
                Global Event Calendar 2026
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Where Industry Leaders & Visionaries Connect
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
                Discover flagship developer conventions, luxury design expos, global retail forums, and high-impact technology summits organized across Encore's verified world destinations.
              </p>
            </div>
            
            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <EventCountdownCarousel events={(events && events.length > 0) ? events : DEFAULT_EVENTS} />
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/[0.06] pt-6 sm:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-bold text-white">12+</p>
              <p className="text-xs text-white/40">Flagship Summits</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#E5DAC8]">340+</p>
              <p className="text-xs text-white/40">Global Keynote Speakers</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">45,000+</p>
              <p className="text-xs text-white/40">Registered Attendees</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#10B981]">100%</p>
              <p className="text-xs text-white/40">Audited & Verified</p>
            </div>
          </div>
        </div>

        {/* Search & Comprehensive Filters Bar */}
        <div className="mt-8 space-y-4 rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-4 lg:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events by title, keyword, city or venue..."
                className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-[#E5DAC8]/60 focus:outline-none focus:ring-1 focus:ring-[#E5DAC8]/30 transition-all"
              />
            </div>

            {/* City Filter */}
            <div className="flex items-center gap-2">
              <div className="relative min-w-[140px]">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  style={{ colorScheme: 'dark', backgroundColor: '#0E1A26', color: '#E5DAC8' }}
                  className="h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0E1A26] pl-9 pr-8 text-xs font-semibold text-[#E5DAC8] focus:border-[#E5DAC8]/60 focus:outline-none"
                >
                  {cities.map((c) => (
                    <option key={c} value={c} className="bg-[#0E1A26] text-white">
                      {c === 'All' ? 'All Global Cities' : c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reset filter if active */}
              {(categoryFilter !== 'All' || cityFilter !== 'All' || searchQuery) && (
                <button
                  onClick={() => {
                    setCategoryFilter('All')
                    setCityFilter('All')
                    setSearchQuery('')
                    setSearchParams({})
                  }}
                  className="h-11 rounded-xl border border-white/[0.08] px-3.5 text-xs font-semibold text-[#E5DAC8] hover:bg-white/[0.06]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Upcoming vs Past Archive Tabs */}
          <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={() => setActiveTab('upcoming')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                activeTab === 'upcoming'
                  ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Upcoming Summits</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('past')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                activeTab === 'past'
                  ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Past Events Archive</span>
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
            <span className="mr-2 text-[11px] font-bold text-white/40 uppercase">Filter:</span>
              {['All', ...categories.map((category) => category.name).filter(Boolean)].map((cat) => {
              const active = categoryFilter.toLowerCase() === cat.toLowerCase()
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setCategoryFilter(cat)
                    if (cat === 'All') searchParams.delete('category')
                    else searchParams.set('category', cat)
                    setSearchParams(searchParams)
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm'
                      : 'border border-white/[0.08] bg-white/[0.03] text-white/60 hover:border-white/[0.15] hover:text-white'
                  }`}
                >
                  {cat === 'All' ? 'All Events' : cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Results Counter */}
        <div className="mt-6 flex items-center justify-between px-1">
          <p className="text-xs font-medium text-white/50">
            Showing <span className="font-bold text-white">{filteredEvents.length}</span> published event{filteredEvents.length === 1 ? '' : 's'}
          </p>
        </div>

        {/* Events Grid */}
        {loading && (!events || events.length === 0) ? (
          <div className="mt-6">
            <EventGridSkeleton count={6} />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-12 text-center">
            <CalendarDays className="mx-auto h-12 w-12 text-white/20" />
            <h3 className="mt-4 text-base font-bold text-white">No matching events found</h3>
            <p className="mt-1 text-xs text-white/50">
              Try adjusting your search terms, changing the city filter, or selecting "All Events".
            </p>
            <button
              onClick={() => {
                setCategoryFilter('All')
                setCityFilter('All')
                setSearchQuery('')
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E5DAC8] px-4 py-2 text-xs font-bold text-[#070D14]"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const dateStr = formatDateRange(event.startDate, event.endDate)
              const tags = event.tags || (event.category ? [event.category] : ['General'])

              return (
                <Link
                  key={event._id}
                  to={`/events/${event._id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26] transition-all duration-300 hover:border-white/[0.18] hover:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)]"
                >
                  {/* Card Image */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0A131F]">
                    {event.coverImage ? (
                      <img
                        src={event.coverImage}
                        alt={event.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0E4B5E]/40 to-[#0A131F]">
                        <CalendarDays className="h-10 w-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A26] via-transparent to-transparent" />

                    {/* Top status badges */}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-md bg-[#DF9638] px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase shadow-sm">
                        {event.badge || 'Upcoming'}
                      </span>
                      {event.category && (
                        <span className="rounded-md border border-white/20 bg-black/40 px-2 py-0.5 text-[9px] font-semibold text-white/90 backdrop-blur-md">
                          {event.category}
                        </span>
                      )}
                    </div>

                    {/* Bookmark button */}
                    <button
                      onClick={(e) => toggleBookmark(event._id, e)}
                      className={clsx(
                        'absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition',
                        bookmarks.has(event._id)
                          ? 'border-[#DF9638]/60 bg-[#DF9638]/20 text-[#DF9638]'
                          : 'border-white/20 bg-black/40 text-white/80 hover:bg-black/60 hover:text-white'
                      )}
                      aria-label={bookmarks.has(event._id) ? 'Remove bookmark' : 'Bookmark event'}
                    >
                      <Bookmark className={clsx('h-4 w-4', bookmarks.has(event._id) && 'fill-[#DF9638]')} strokeWidth={1.75} />
                    </button>

                    {/* City & Venue Overlay */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white/80">
                      <span className="flex items-center gap-1 truncate font-medium">
                        <MapPin className="h-3 w-3 text-[#E5DAC8]" />
                        {event.venue || 'Premium Venue'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#E5DAC8]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>{dateStr}</span>
                    </div>

                    <h2 className="mt-2 font-display text-lg font-bold text-white transition-colors group-hover:text-[#E5DAC8]">
                      {event.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/50">
                      {event.description || 'Join global industry participants for exclusive presentations and networking.'}
                    </p>

                    {/* Tags */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium text-white/50"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <div className="flex items-center gap-1 text-[11px] text-white/40">
                        <Users className="h-3.5 w-3.5 text-[#E5DAC8]" />
                        <span>{event.attendeesCount || '1,200+'} registered</span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5DAC8] transition-transform group-hover:translate-x-1">
                        View details <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Event Scanner */}
        <div className="mt-12">
          <Scanner />
        </div>

        {/* Hero CTA Banner */}
        <div className="mt-16 rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#0E4B5E]/30 via-[#0E1A26] to-[#0A131F] p-8 lg:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">
                For Event Organizers
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Host & Monetize Your Event on Encore
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Publish ticketing tiers, automate exhibitor booth selections, manage live broadcast schedules, and access enterprise compliance auditing tools in one luxury dashboard.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] transition-all hover:bg-[#F2E8D8] shadow-lg"
            >
              <span>Apply as Organizer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
