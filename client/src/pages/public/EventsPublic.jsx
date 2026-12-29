import { useEffect, useState, useMemo, useRef } from 'react'
import { Link, useSearchParams, useLocation } from 'react-router-dom'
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
  ChevronLeft,
  Globe,
  SlidersHorizontal,
  Bookmark,
  X,
  Trash2,
  History,
} from 'lucide-react'
import clsx from 'clsx'
import { api, ApiError } from '@/lib/api'
import { formatDateRange, resolveImageUrl } from '@/lib/format'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import Seo from '@/components/common/Seo'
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
    category: 'Business',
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
    category: 'Architecture',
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
  const location = useLocation()
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || searchParams.get('q') || '')
  const searchInputRef = useRef(null)
  const searchContainerRef = useRef(null)
  const [showHistory, setShowHistory] = useState(false)
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      const stored = localStorage.getItem('encore_search_history')
      return stored ? JSON.parse(stored) : ['Tech Summit', 'Dubai Expo', 'Artificial Intelligence', 'Business Forum']
    } catch {
      return ['Tech Summit', 'Dubai Expo', 'Artificial Intelligence', 'Business Forum']
    }
  })
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All')
  const [cityFilter, setCityFilter] = useState('All')
  const [inviteFilter, setInviteFilter] = useState('All') // 'All' | 'invite_only' | 'public'
  const [ticketFilter, setTicketFilter] = useState('All') // 'All' | 'free' | 'paid'
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'upcoming' | 'past'
  const [viewMode, setViewMode] = useState('grid')
  const [visibleCount, setVisibleCount] = useState(12)
  const [bookmarks, setBookmarks] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('encore:wishlist') || '[]')) } catch { return new Set() }
  })

  // Close search history modal on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowHistory(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Sync search query, category, and city from URL parameters
  useEffect(() => {
    const q = searchParams.get('search') ?? searchParams.get('q')
    if (q !== null && q !== undefined) {
      setSearchQuery(q)
    }
    const paramCat = searchParams.get('category')
    if (paramCat) setCategoryFilter(paramCat)
    const paramCity = searchParams.get('city')
    if (paramCity) setCityFilter(paramCity)
  }, [searchParams])

  // Focus search and open history modal if navigated from quick menu
  useEffect(() => {
    if (location.state?.focusSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus()
        setShowHistory(true)
      }, 250)
    }
  }, [location.state])

  function saveToSearchHistory(term) {
    if (!term || !term.trim() || term.trim().length < 2) return
    const clean = term.trim()
    setSearchHistory((prev) => {
      const updated = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
      try { localStorage.setItem('encore_search_history', JSON.stringify(updated)) } catch { /* ignore */ }
      return updated
    })
  }

  function handleSelectHistoryItem(term) {
    setSearchQuery(term)
    saveToSearchHistory(term)
    setShowHistory(false)
    searchParams.set('search', term)
    setSearchParams(searchParams)
  }

  function handleRemoveHistoryItem(termToRemove, e) {
    e?.stopPropagation()
    setSearchHistory((prev) => {
      const updated = prev.filter((item) => item !== termToRemove)
      try { localStorage.setItem('encore_search_history', JSON.stringify(updated)) } catch { /* ignore */ }
      return updated
    })
  }

  function handleClearAllHistory(e) {
    e?.stopPropagation()
    setSearchHistory([])
    try { localStorage.removeItem('encore_search_history') } catch { /* ignore */ }
    toast?.success?.('Search history cleared')
  }

  const toggleBookmark = (eventId, e) => {
    e?.preventDefault()
    e?.stopPropagation()
    const wasBookmarked = bookmarks.has(eventId)
    const next = new Set(bookmarks)
    if (wasBookmarked) {
      next.delete(eventId)
    } else {
      next.add(eventId)
    }
    setBookmarks(next)
    try {
      localStorage.setItem('encore:wishlist', JSON.stringify([...next]))
    } catch {
      /* ignore */
    }
    toast?.success?.(wasBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks')
  }

  // Dynamically derive cities from loaded events (also extract from address)
  function extractCityFromAddress(address) {
    if (!address) return null
    const parts = address.split(',').map((s) => s.trim()).filter(Boolean)
    if (parts.length >= 2) {
      const candidate = parts[parts.length - 2]
      if (candidate && !/^\d/.test(candidate) && candidate.length > 2) return candidate
    }
    return parts[parts.length - 1] || null
  }

  const cities = useMemo(() => {
    const citySet = new Set()
    ;(events || []).forEach((e) => {
      const city = e.city?.trim() || extractCityFromAddress(e.address)
      if (city) citySet.add(city)
    })
    return ['All', ...Array.from(citySet).sort()]
  }, [events])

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

  // Reset visible count whenever filters change
  useEffect(() => { setVisibleCount(12) }, [categoryFilter, cityFilter, searchQuery, activeTab])

  const isPastEvent = (event) => {
    const end = event.endDate ? new Date(event.endDate) : (event.startDate ? new Date(event.startDate) : null)
    if (!end || isNaN(end.getTime())) return false
    return end.getTime() < Date.now()
  }

  const availableCategories = useMemo(() => {
    const list = new Set(['All'])
    categories.forEach((c) => {
      if (c?.name) list.add(c.name)
    })
    ;(events || []).forEach((e) => {
      if (e.category) list.add(e.category)
    })
    return Array.from(list)
  }, [categories, events])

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
        (e.city?.trim() || extractCityFromAddress(e.address) || '').toLowerCase() === cityFilter.toLowerCase() ||
        e.venue?.toLowerCase().includes(cityFilter.toLowerCase())

      const matchInvite =
        inviteFilter === 'All' ||
        (inviteFilter === 'invite_only' ? e.isInviteOnly : !e.isInviteOnly)

      const matchTicket =
        ticketFilter === 'All' ||
        (ticketFilter === 'free' ? (!e.ticketPrice || e.ticketPrice === 0) : (e.ticketPrice > 0))

      return matchSearch && matchCategory && matchCity && matchInvite && matchTicket
    })
  }, [events, activeTab, searchQuery, categoryFilter, cityFilter, inviteFilter, ticketFilter])

  const featuredSpotlight = filteredEvents[0] || DEFAULT_EVENTS[0]

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <Seo
        title="Browse Global Events & Summits 2026"
        description="Discover upcoming conferences, trade shows, technology summits, and design expos across Dubai, Singapore, London, and more on the Encore 2026 event calendar."
        keywords="global events 2026, tech conferences, trade shows, design expos, summit calendar, conference tickets, Encore events"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/events"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
        ]}
      />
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
            {/* Search Input with Interactive History Modal */}
            <div ref={searchContainerRef} className="relative flex-1">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  ref={searchInputRef}
                  value={searchQuery}
                  onFocus={() => setShowHistory(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      saveToSearchHistory(searchQuery)
                      setShowHistory(false)
                      if (searchQuery.trim()) {
                        searchParams.set('search', searchQuery.trim())
                      } else {
                        searchParams.delete('search')
                      }
                      setSearchParams(searchParams)
                    } else if (e.key === 'Escape') {
                      setShowHistory(false)
                    }
                  }}
                  placeholder="Search events by title, keyword, city or venue..."
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-10 text-sm text-white placeholder:text-white/40 focus:border-[#E5DAC8]/60 focus:outline-none focus:ring-1 focus:ring-[#E5DAC8]/30 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      searchParams.delete('search')
                      setSearchParams(searchParams)
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    title="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Search History Modal Dropdown */}
              {showHistory && (
                <div className="absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#0A131F]/98 p-4 shadow-2xl backdrop-blur-2xl">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-[#DF9638]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-white/80">Search History</span>
                    </div>
                    {searchHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllHistory}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[#DF9638] hover:text-[#f3a846] transition-colors cursor-pointer"
                        title="Clear all search history"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>

                  {/* History Items List */}
                  {searchHistory.length === 0 ? (
                    <div className="py-6 text-center text-xs text-white/40">
                      No recent searches yet. Search any summit, exhibitor, or global city.
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1 max-h-52 overflow-y-auto">
                      {searchHistory.map((item) => (
                        <div
                          key={item}
                          onClick={() => handleSelectHistoryItem(item)}
                          className="group flex items-center justify-between rounded-xl px-3 py-2 text-xs text-white/80 transition-all hover:bg-white/[0.06] hover:text-white cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <Clock className="h-3.5 w-3.5 text-white/30 group-hover:text-[#DF9638] transition-colors shrink-0" />
                            <span className="truncate">{item}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveHistoryItem(item, e)}
                            className="rounded-full p-1 text-white/30 hover:bg-white/10 hover:text-white transition-colors ml-2 cursor-pointer"
                            title="Remove from history"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggested Topics / Chips */}
                  <div className="mt-3 border-t border-white/[0.08] pt-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block mb-2">
                      Popular Searches
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Technology', 'Conference', 'Dubai', 'Expo Shows', 'AI & ML', 'Paris'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleSelectHistoryItem(tag)}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-white/70 hover:border-[#DF9638]/50 hover:bg-[#DF9638]/10 hover:text-white transition-all cursor-pointer"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Filters Group: City, Access/Invite, and Pass Tier */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[130px]">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  style={{ colorScheme: 'dark', backgroundColor: '#0E1A26', color: '#E5DAC8' }}
                  className="h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0E1A26] pl-9 pr-8 text-xs font-semibold text-[#E5DAC8] focus:border-[#E5DAC8]/60 focus:outline-none cursor-pointer"
                >
                  {cities.map((c) => (
                    <option key={c} value={c} className="bg-[#0E1A26] text-white">
                      {c === 'All' ? 'All Global Cities' : c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Invite-Only vs Public Access Filter */}
              <div className="relative min-w-[130px]">
                <select
                  value={inviteFilter}
                  onChange={(e) => setInviteFilter(e.target.value)}
                  style={{ colorScheme: 'dark', backgroundColor: '#0E1A26', color: '#E5DAC8' }}
                  className="h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0E1A26] px-3.5 text-xs font-semibold text-[#E5DAC8] focus:border-[#E5DAC8]/60 focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#0E1A26] text-white">All Access Types</option>
                  <option value="public" className="bg-[#0E1A26] text-white">Public Access</option>
                  <option value="invite_only" className="bg-[#0E1A26] text-white">Exclusive Invite-Only</option>
                </select>
              </div>

              {/* Ticket Pass Filter */}
              <div className="relative min-w-[130px]">
                <select
                  value={ticketFilter}
                  onChange={(e) => setTicketFilter(e.target.value)}
                  style={{ colorScheme: 'dark', backgroundColor: '#0E1A26', color: '#E5DAC8' }}
                  className="h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0E1A26] px-3.5 text-xs font-semibold text-[#E5DAC8] focus:border-[#E5DAC8]/60 focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#0E1A26] text-white">All Passes</option>
                  <option value="free" className="bg-[#0E1A26] text-white">Complimentary (Free)</option>
                  <option value="paid" className="bg-[#0E1A26] text-white">Paid & VIP Passes</option>
                </select>
              </div>

              {/* Reset filter if active */}
              {(categoryFilter !== 'All' || cityFilter !== 'All' || inviteFilter !== 'All' || ticketFilter !== 'All' || searchQuery) && (
                <button
                  onClick={() => {
                    setCategoryFilter('All')
                    setCityFilter('All')
                    setInviteFilter('All')
                    setTicketFilter('All')
                    setSearchQuery('')
                    setSearchParams({})
                  }}
                  className="h-11 rounded-xl border border-white/[0.08] px-3.5 text-xs font-semibold text-[#E5DAC8] hover:bg-white/[0.06] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* All Events vs Upcoming vs Past Archive Tabs */}
          <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#DF9638]" />
              <span>All Events ({events?.length || 40})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('upcoming')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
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
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'past'
                  ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Past Events Archive</span>
            </button>
          </div>

          {/* Category Multi-Row Grid */}
          <div className="border-t border-white/[0.06] pt-3">
            <span className="mb-2.5 block text-[11px] font-bold text-white/40 uppercase tracking-wider">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {availableCategories.map((cat) => {
                const active = categoryFilter.toLowerCase() === cat.toLowerCase()
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat)
                      if (cat === 'All') searchParams.delete('category')
                      else searchParams.set('category', cat)
                      setSearchParams(searchParams)
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'bg-[#DF9638] text-[#070D14] border-[#DF9638] shadow-[0_0_12px_rgba(223,150,56,0.4)] font-bold'
                        : 'border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white hover:border-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="mt-6 flex items-center justify-between px-1">
          <p className="text-xs font-medium text-white/50">
            Showing <span className="font-bold text-white">{Math.min(visibleCount, filteredEvents.length)}</span> of <span className="font-bold text-white">{filteredEvents.length}</span> published event{filteredEvents.length === 1 ? '' : 's'}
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
            {filteredEvents.slice(0, visibleCount).map((event) => {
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
                        src={resolveImageUrl(event.coverImage)}
                        alt={event.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1'
                        }}
                        style={{ opacity: '0' }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0E4B5E]/40 to-[#0A131F]">
                        <CalendarDays className="h-10 w-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A26] via-transparent to-transparent" />

                    {/* Top status badges */}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      {isPastEvent(event) || event.status === 'completed' ? (
                        <span className="rounded-md border border-white/10 bg-white/15 px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-white/80 uppercase backdrop-blur-md shadow-sm">
                          Past Event
                        </span>
                      ) : event.status === 'cancelled' ? (
                        <span className="rounded-md bg-rose-500/90 px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase shadow-sm">
                          Cancelled
                        </span>
                      ) : (
                        <span className="rounded-md bg-[#DF9638] px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase shadow-sm">
                          {event.badge || 'Upcoming'}
                        </span>
                      )}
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

                    <h2 className="mt-2 font-display text-base font-bold text-white transition-colors group-hover:text-[#E5DAC8] line-clamp-2 leading-tight">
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
                      <div className="flex items-center gap-1 text-[11px] text-white/50">
                        <Users className="h-3.5 w-3.5 text-[#DF9638]" />
                        <span className="font-medium text-white/80">{event.attendeesCount ?? 0}</span>
                        <span>registered</span>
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

        {/* View More / View Less Events Button */}
        {filteredEvents.length > 12 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev === 12 ? filteredEvents.length : 12)}
              className="group flex items-center gap-2 rounded-full border border-[#DF9638]/50 bg-[#DF9638]/10 px-6 py-3 text-sm font-bold text-[#E5DAC8] transition-all hover:bg-[#DF9638]/20 hover:border-[#DF9638] hover:shadow-[0_0_20px_rgba(223,150,56,0.3)] active:scale-95 cursor-pointer"
            >
              <span>{visibleCount === 12 ? 'View More Events' : 'View Less Events'}</span>
              <span className="rounded-full bg-[#DF9638]/20 px-2.5 py-0.5 text-xs font-black text-[#DF9638]">
                {visibleCount === 12 ? `${filteredEvents.length - 12} more` : 'Show less'}
              </span>
            </button>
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
