import { useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  MapPin, CalendarDays, Users, Share2, Heart, ArrowRight,
  Ticket, Building2, Clock, Sparkles, CheckCircle2, X, Copy,
  Mic, Info, ChevronDown, ChevronUp, Search, MessageCircle, Bookmark, Crown,
  UserCircle, QrCode,
} from 'lucide-react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import clsx from 'clsx'
import { api } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/components/common/Toaster'
import Button from '@/components/common/Button'
import { Skeleton, SkeletonCard } from '@/components/common/AsyncState'
import DeliTicketWaitlist from '@/components/DeliTicketWaitlist'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import Seo from '@/components/common/Seo'
import { ShareSheet } from '@/components/ui/share-sheet'
import HolographicPass3D from '@/components/pass/HolographicPass3D'
import { resolveImageUrl } from '@/lib/format'

const PASS_THEME_STYLES = {
  luxury: {
    bg: 'bg-gradient-to-br from-[#0B1522] via-[#0E2030] to-[#070D14]',
    border: 'border-[#DF9638]/40',
    accent: '#DF9638',
    glow: 'rgba(223, 150, 56, 0.35)',
    textColor: 'text-[#E5DAC8]',
  },
  emerald: {
    bg: 'bg-gradient-to-br from-[#062419] via-[#0B3A28] to-[#04160F]',
    border: 'border-emerald-400/40',
    accent: '#10B981',
    glow: 'rgba(16, 185, 129, 0.35)',
    textColor: 'text-emerald-200',
  },
  sapphire: {
    bg: 'bg-gradient-to-br from-[#081B38] via-[#0F3260] to-[#050F22]',
    border: 'border-cyan-400/40',
    accent: '#06B6D4',
    glow: 'rgba(6, 182, 212, 0.35)',
    textColor: 'text-cyan-200',
  },
  ruby: {
    bg: 'bg-gradient-to-br from-[#2D0B16] via-[#4A1224] to-[#18050B]',
    border: 'border-rose-400/40',
    accent: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.35)',
    textColor: 'text-rose-200',
  },
}

export default function EventDetailPublic() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const toast = useToast()
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isMaintenance, setIsMaintenance] = useState(false)
  const [maintenanceNotice, setMaintenanceNotice] = useState('')
  const [bookmarked, setBookmarked] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedFaq, setExpandedFaq] = useState(null)
  const [sessions, setSessions] = useState(null)
  const [sessionsLoading, setSessionsLoading] = useState(false)

  // Build dynamic pass tiers from backend passDesign
  const passPlans = useMemo(() => {
    if (!event) return []
    const plans = []
    if (event.ticketPrice != null && event.ticketPrice >= 0) {
      plans.push({
        _id: 'general',
        name: 'General Pass',
        price: event.ticketPrice,
        priceNum: Number(event.ticketPrice) || 0,
        perks: event.passDesign?.perks?.length ? event.passDesign.perks : [
          'Full event access',
          'Session keynotes',
          'Networking lounges',
        ],
        available: true,
        badge: event.ticketPrice === 0 ? 'Free' : undefined,
      })
    }
    if (event.passDesign?.delegatePrice && event.passDesign.delegatePrice > 0) {
      plans.push({
        _id: 'executive',
        name: 'Executive Delegate',
        price: event.passDesign.delegatePrice,
        priceNum: Number(event.passDesign.delegatePrice) || 0,
        perks: event.passDesign?.perks?.length ? event.passDesign.perks : [
          'All General Pass benefits',
          'Priority seating',
          'Exhibitor meet-and-greet',
        ],
        available: true,
        badge: 'Most Popular',
      })
    }
    if (event.passDesign?.vipPrice && event.passDesign.vipPrice > 0) {
      plans.push({
        _id: 'vip',
        name: 'VIP All-Access',
        price: event.passDesign.vipPrice,
        priceNum: Number(event.passDesign.vipPrice) || 0,
        perks: event.passDesign?.perks?.length ? event.passDesign.perks : [
          'All Delegate benefits',
          'VIP lounge access',
          'Speaker dinner',
          'Swag bag',
        ],
        available: true,
        badge: 'VIP',
      })
    }
    return plans
  }, [event])

  // Canonical id for bookmarks — route param may be a slug, event._id is authoritative
  const bookmarkId = event?._id || id

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('encore:wishlist') || '[]')
      setBookmarked(saved.includes(bookmarkId))
    } catch { /* ignore */ }
  }, [bookmarkId])

  const toggleBookmark = () => {
    const prev = bookmarked
    const next = !prev
    try {
      const saved = JSON.parse(localStorage.getItem('encore:wishlist') || '[]')
      const updated = next ? [...new Set([...saved, bookmarkId])] : saved.filter((x) => x !== bookmarkId)
      localStorage.setItem('encore:wishlist', JSON.stringify(updated))
      setBookmarked(next)
      toast?.success?.(next ? 'Added to bookmarks' : 'Removed from bookmarks')
    } catch { /* ignore */ }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  // ShareSheet handles all sharing functionality
  const shareSheetRef = useRef(null)

  const isInviteApproved = useMemo(() => {
    if (!event?.isInviteOnly) return true
    if (!user?.email) return false
    const userEmail = user.email.toLowerCase().trim()
    return Boolean(
      event.invitedEmails?.some((inv) => {
        const invEmail = (typeof inv === 'string' ? inv : inv?.email || '').toLowerCase().trim()
        const status = typeof inv === 'string' ? 'accepted' : inv?.status
        return invEmail === userEmail && (status === 'accepted' || status === 'approved' || !status)
      })
    )
  }, [event, user])

  const handleSelectTier = (tier) => {
    if (event?.isInviteOnly && !isInviteApproved) {
      toast?.error?.('This event is strictly invite-only. Admission requires an approved invitation from the organizer. Join the priority waitlist above to request approval.')
      const waitlistEl = document.getElementById('waitlist')
      if (waitlistEl) waitlistEl.scrollIntoView({ behavior: 'smooth' })
      return
    }
    // Prevent pass purchase for past events
    if (event?.status === 'completed' || event?.status === 'cancelled' || (event?.endDate && new Date(event.endDate) < new Date())) {
      toast?.error?.('This event has already ended. Passes are no longer available for purchase.')
      return
    }
    if (!user) {
      // Save pending cart intent so login can auto-add it
      try {
        localStorage.setItem('encore:pending_cart', JSON.stringify({
          eventId: event._id,
          tierId: tier._id,
          tierName: tier.name,
          tierPrice: tier.priceNum ?? tier.price,
        }))
      } catch { /* ignore */ }
      navigate('/login', { state: { from: `/events/${event._id}` } })
      return
    }
    if (user.role !== 'attendee') {
      toast?.error?.('Pass and ticket purchases are reserved for Attendees. Exhibitors and Organizers manage booths and summit spaces.')
      return
    }
    const accepted = addToCart({
      event,
      tier: { _id: tier._id, name: tier.name, priceNum: tier.priceNum ?? tier.price },
      quantity: 1,
    })
    if (accepted) {
      toast?.success?.(`${tier.name} added to your cart.`)
      navigate('/cart')
    } else {
      toast?.error?.('Your cart uses another currency. Complete or clear it before adding this pass.')
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await api.get(`/events/${id}`)
        if (!cancelled) setEvent(data?.event || data)
      } catch (err) {
        if (!cancelled) {
          if (err?.status === 503 || err?.data?.maintenance) {
            setIsMaintenance(true)
            setMaintenanceNotice(err?.message || err?.data?.message || '')
          }
          setError(err?.status === 404 ? 'Event not found' : (err?.message || 'Failed to load event'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id])

  // Fetch sessions when schedule/speakers tab is opened or event loads
  useEffect(() => {
    if (!event?._id) return
    if (sessions !== null) return // already fetched
    setSessionsLoading(true)
    api.get(`/events/${event._id}/sessions`)
      .then((data) => setSessions(data?.sessions ?? []))
      .catch(() => setSessions([]))
      .finally(() => setSessionsLoading(false))
  }, [event?._id, sessions])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#070D14]">
        <PublicHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <SkeletonCard className="h-[500px] sm:h-[600px] rounded-3xl" />
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-48 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    )
  }

  if (isMaintenance) {
    return (
      <div className="flex min-h-screen flex-col bg-[#070D14]">
        <PublicHeader />
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-16">
          <div className="w-full rounded-3xl border border-[#DF9638]/30 bg-gradient-to-b from-[#0E1A26] to-[#0A131F] p-8 md:p-12 text-center shadow-2xl">
            <span className="rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#DF9638]">
              Platform Operations
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">Platform Maintenance in Progress</h1>
            <div className="mx-auto mt-4 max-w-xl rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-sm text-[#c4c7c5] leading-relaxed">
              <p className="font-semibold text-white mb-1">Notice from Platform Operations:</p>
              <p>{maintenanceNotice || 'Encore is currently undergoing scheduled platform upgrades. We will be back online shortly.'}</p>
            </div>
            <p className="mt-4 text-xs text-white/50">
              All registered tickets, seat reservations, and passes are stored securely and remain unaffected.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button variant="primary" onClick={() => window.location.reload()}>
                Check Status
              </Button>
              <Link to="/login">
                <Button variant="outline">Admin Sign In</Button>
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col bg-[#070D14]">
        <Seo
          title="Event Not Found"
          description="The requested Encore event could not be found or is no longer available."
          canonical={`https://encore.muhammadusmanghanie1.workers.dev/events/${id || ''}`}
          robots="noindex, follow"
        />
        <PublicHeader />
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-16">
          <div className="w-full rounded-3xl border border-white/[0.08] bg-white/[0.02] p-12 text-center">
            <CalendarDays className="mx-auto h-12 w-12 text-white/30" strokeWidth={1.5} />
            <h1 className="mt-4 font-display text-2xl font-bold text-white">Event Not Found</h1>
            <p className="mt-2 text-sm text-white/60">{error || 'This event does not exist or has been removed.'}</p>
            <Link to="/events" className="mt-6 inline-block">
              <Button variant="primary">Browse All Events</Button>
            </Link>
          </div>
        </main>
        <PublicFooter />
      </div>
    )
  }

  const now = Date.now()
  const startTs = new Date(event.startDate).getTime()
  const endTs = new Date(event.endDate || event.startDate).getTime()
  const isLive = startTs <= now && now <= endTs
  const isPast = endTs < now

  const tabs = [
    { id: 'overview', label: 'Overview & Highlights' },
    { id: 'schedule', label: `Full Schedule (${sessions?.length ?? 0} Sessions)` },
    { id: 'speakers', label: 'Keynote Speakers' },
    { id: 'tickets', label: 'Ticket Tiers & Passes' },
    { id: 'venue', label: 'Venue & Seating' },
    { id: 'faq', label: 'Event FAQ' },
  ]

  const highlights = event.highlights || [
    'Full access to all keynote sessions and exhibition stages',
    'Interactive B2B matchmaking and networking sessions',
    'Complimentary curated catering and executive refreshments',
    'Interactive mobile floor map and digital attendee badge',
  ]

  const audience = event.audience || [
    'Principal Engineers & CTOs',
    'Cloud & Systems Architects',
    'AI Researchers',
    'Founders & Product Leaders',
  ]

  const faqs = [
    { q: 'How do I access my attendee badge on event day?', a: 'Your digital badge will be available in the Encore app 24 hours before the event. You can also pick up a physical badge at the venue entrance.' },
    { q: 'Are catering and refreshments included in the pass?', a: 'Yes, all passes include complimentary catering and refreshments throughout the event. VIP pass holders also have access to the VIP lounge.' },
    { q: 'Can I transfer or cancel my registration?', a: 'Registrations can be transferred up to 7 days before the event. Contact support@encore.com for assistance.' },
    { q: 'Is parking available at the venue?', a: 'Yes, free parking is available for all attendees. VIP pass holders have reserved parking spots closer to the entrance.' },
  ]

  const eventCanonical = `https://encore.muhammadusmanghanie1.workers.dev/events/${event._id}`
  const eventDescription = (
    event.description
      ? event.description.replace(/\s+/g, ' ').trim().slice(0, 160)
      : `Explore ${event.title}${event.venue ? ` at ${event.venue}` : ''}${event.city ? `, ${event.city}` : ''}. View schedule, keynote speakers, and reserve official delegate passes on Encore.`
  )
  const eventImage = resolveImageUrl(event.coverImage) || 'https://encore.muhammadusmanghanie1.workers.dev/og-banner.png'
  const eventKeywords = [event.title, event.category, event.city, event.venue, 'event passes', 'conference', 'Encore']
    .filter(Boolean)
    .join(', ')
  const eventSchema = {
    '@type': 'Event',
    name: event.title,
    description: eventDescription,
    url: eventCanonical,
    image: [eventImage],
    startDate: event.startDate || undefined,
    endDate: event.endDate || event.startDate || undefined,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus:
      event.status === 'cancelled'
        ? 'https://schema.org/EventCancelled'
        : 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: event.venue || event.city || 'Encore Certified Venue',
      address: [event.address, event.city].filter(Boolean).join(', ') || undefined,
    },
    ...(event.ticketPrice != null && {
      offers: {
        '@type': 'Offer',
        url: eventCanonical,
        price: Number(event.ticketPrice) || 0,
        priceCurrency: 'USD',
        availability: isPast
          ? 'https://schema.org/SoldOut'
          : 'https://schema.org/InStock',
      },
    }),
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white">
      <Seo
        title={`${event.title} — Event Details & Passes`}
        description={eventDescription}
        keywords={eventKeywords}
        canonical={eventCanonical}
        image={eventImage}
        type="article"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          { name: event.title, path: `/events/${event._id}` },
        ]}
        schema={eventSchema}
      />
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Hero with parallax */}
          <div ref={heroRef} className="relative h-[500px] sm:h-[600px] rounded-3xl overflow-hidden border border-white/[0.08] shadow-2xl">
            <motion.div
              className="absolute inset-0"
              style={{
                y: heroY,
                scale: 1.15,
              }}
            >
              <img
                src={resolveImageUrl(event.coverImage) || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1600&h=900&fit=crop'}
                alt={event.title}
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1600&h=900&fit=crop'
                }}
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#070D14] via-[#070D14]/40 to-transparent" />

            {/* Status + actions */}
            <div className="absolute left-4 top-4 flex items-center gap-2 sm:left-6 sm:top-6">
              {isLive && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-black tracking-wide text-white uppercase shadow-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                  Live Now
                </span>
              )}
              {isPast && (
                <span className="rounded-full bg-black/50 px-3 py-1 text-[11px] font-bold tracking-wide text-white/70 uppercase backdrop-blur">
                  Ended
                </span>
              )}
              <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-semibold text-white/90 uppercase backdrop-blur">
                {event.category || 'Event'}
              </span>
            </div>
            <div className="absolute right-4 top-4 flex gap-2 sm:right-6 sm:top-6">
              <button
                onClick={toggleBookmark}
                aria-label={bookmarked ? 'Remove from bookmarks' : 'Add to bookmarks'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur transition hover:bg-black/60 hover:text-white"
              >
                <Bookmark className={clsx('h-4.5 w-4.5', bookmarked && 'fill-[#DF9638] text-[#DF9638]')} strokeWidth={1.75} />
              </button>
              <div className="relative">
                <ShareSheet
                  url={window.location.href}
                  title={event?.title || 'Encore Event'}
                  theme="dark"
                  onShare={(data) => console.log('Shared via:', data.channel)}
                />
              </div>
            </div>
          </div>

          {/* Title block over hero */}
          <div className="relative z-10 -mt-16 px-5 pb-6 sm:-mt-20 sm:px-8">
            <h1 className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-tight text-white drop-shadow-lg sm:text-3xl line-clamp-3">
              {event.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                {formatDateRange(event.startDate, event.endDate)}
              </span>
              {event.venue && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                  {event.venue}{event.city ? `, ${event.city}` : ''}
                </span>
              )}
              {event.capacity && (
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                  {event.registrationCount?.toLocaleString() || 0} Registered
                  <span className="text-white/20">/</span>
                  {event.capacity.toLocaleString()} Capacity
                </span>
              )}
            </div>
          </div>

          {/* Tabs with sliding underline */}
          <div className="flex items-center gap-1 border-b border-white/[0.08] relative overflow-x-auto scrollbar-none">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'relative px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap',
                  activeTab === tab.id ? 'text-[#E5DAC8]' : 'text-white/50 hover:text-white'
                )}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="event-detail-tab-underline"
                    className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-[#DF9638]"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Content grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8 xl:col-span-9">
              {event.isInviteOnly && (
                <div id="waitlist" className="scroll-mt-28">
                  <DeliTicketWaitlist
                    eventId={event._id}
                    eventName={event.title}
                    onJoinSuccess={(data) => {
                      if (!data?.reactivated) {
                        toast?.success?.('You are on the priority waitlist. We will email you when your number is called.')
                      }
                    }}
                  />
                </div>
              )}
              {activeTab === 'overview' && (
                <>
                  {/* About */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                  >
                    <h2 className="font-display text-xl font-bold text-white">About the Event</h2>
                    <p className="mt-4 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-white/70 line-clamp-4">
                      {event.description || 'Join us for an unforgettable experience filled with innovation, networking, and world-class content.'}
                    </p>
                  </motion.div>

                  {/* Highlights */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                  >
                    <h2 className="font-display text-xl font-bold text-white">Event Highlights & Experience</h2>
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {highlights.map((h, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#DF9638]" strokeWidth={2} />
                          <span className="text-sm text-white/70">{h}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Who Should Attend */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                  >
                    <h2 className="font-display text-xl font-bold text-white">Who Should Attend</h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {audience.map((a, idx) => (
                        <span key={idx} className="rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/80">
                          {a}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}

              {activeTab === 'schedule' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-white">Full Event Schedule</h2>
                    <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/60">
                      {sessions?.length ?? 0} Published Sessions
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white/50">All times displayed in local venue time.</p>
                  {sessionsLoading ? (
                    <div className="mt-8 space-y-3">
                      {[1,2,3].map((i) => <div key={i} className="h-20 rounded-xl bg-white/[0.03] animate-pulse" />)}
                    </div>
                  ) : !sessions?.length ? (
                    <div className="mt-8 text-center py-12">
                      <CalendarDays className="mx-auto h-12 w-12 text-white/20" strokeWidth={1.5} />
                      <p className="mt-4 text-sm text-white/50">Schedule coming soon. Check back for updates.</p>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-3">
                      {sessions.filter(s => s.status !== 'cancelled').map((session) => (
                        <div key={session._id} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display text-sm font-bold text-white">{session.title}</h3>
                              {session.speaker && (
                                <p className="mt-0.5 text-xs text-[#E5DAC8]/80">{session.speaker}</p>
                              )}
                              {session.description && (
                                <p className="mt-1 text-xs text-white/50 line-clamp-2">{session.description}</p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-white/40 sm:text-right shrink-0">
                              {session.room && (
                                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">{session.room}</span>
                              )}
                              {session.startTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                                  {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  {session.endTime && ` – ${new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                                </span>
                              )}
                              {session.capacity && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                                  {session.capacity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'speakers' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                >
                  <h2 className="font-display text-2xl font-bold text-white">Featured Keynote Speakers</h2>
                  {sessionsLoading ? (
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[1,2,3,4].map((i) => <div key={i} className="h-24 rounded-xl bg-white/[0.03] animate-pulse" />)}
                    </div>
                  ) : (
                    (() => {
                      // Extract unique speakers from real sessions
                      const realSpeakers = sessions
                        ?.filter(s => s.speaker && s.status !== 'cancelled')
                        .reduce((acc, s) => {
                          if (!acc.find(sp => sp.name === s.speaker)) {
                            acc.push({ name: s.speaker, topic: s.title, sessionCount: 1, speakerImage: s.speakerImage })
                          } else {
                            const sp = acc.find(x => x.name === s.speaker)
                            if (sp) sp.sessionCount++
                          }
                          return acc
                        }, []) ?? []

                      if (realSpeakers.length === 0) {
                        return (
                          <div className="mt-8 text-center py-12">
                            <Mic className="mx-auto h-12 w-12 text-white/20" strokeWidth={1.5} />
                            <p className="mt-4 text-sm text-white/50">Speaker lineup coming soon.</p>
                          </div>
                        )
                      }

                      return (
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                          {realSpeakers.map((sp, idx) => (
                            <div key={idx} className="flex gap-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                              {sp.speakerImage ? (
                                <img src={sp.speakerImage} alt={sp.name} className="h-16 w-16 shrink-0 rounded-full object-cover" loading="lazy" />
                              ) : (
                                <div className="h-16 w-16 shrink-0 rounded-full bg-gradient-to-br from-[#0F5A6E]/40 to-[#0E1A26] flex items-center justify-center border border-white/10">
                                  <UserCircle className="h-9 w-9 text-[#E5DAC8]/40" strokeWidth={1.25} />
                                </div>
                              )}
                              <div className="min-w-0">
                                <h3 className="font-display text-sm font-bold text-white">{sp.name}</h3>
                                <p className="mt-0.5 text-xs text-white/50">{sp.sessionCount} session{sp.sessionCount > 1 ? 's' : ''}</p>
                                {sp.topic && (
                                  <>
                                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#DF9638]">Keynote Topic</p>
                                    <p className="mt-0.5 text-xs text-white/70 line-clamp-2">{sp.topic}</p>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    })()
                  )}
                </motion.div>
              )}

              {activeTab === 'tickets' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-7 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">Ticket Tiers & Access Passes</h2>
                      <p className="text-xs text-white/50 mt-1">Official credentials and admission tiers for {event.title}</p>
                    </div>
                    {event?.passDesign?.badgeTitle && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3 py-1 text-xs font-semibold text-[#DF9638]">
                        <Ticket className="h-3.5 w-3.5 text-[#DF9638]" />
                        {event.passDesign.badgeTitle}
                      </span>
                    )}
                  </div>

                  {/* Dynamic Holographic Pass Experience */}
                  {(() => {
                    const passDesign = event?.passDesign || {}
                    const themeKey = passDesign.theme || 'luxury'
                    const themeObj = PASS_THEME_STYLES[themeKey] || PASS_THEME_STYLES.luxury
                    const accentColor = passDesign.customAccent || themeObj.accent
                    const badgeText = passDesign.badgeTitle || 'OFFICIAL ACCESS PASS'
                    const delegateName = user?.role === 'attendee' ? user.name : (passDesign.sampleDelegateName || 'Alex Rivera')

                    return (
                      <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-5 backdrop-blur-md">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" style={{ color: accentColor }} />
                            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                              Official Holographic Pass Template
                            </h3>
                          </div>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-white/60">
                            Live Customization
                          </span>
                        </div>

                        <HolographicPass3D
                          event={event}
                          passDesign={passDesign}
                          themeObj={themeObj}
                          delegateName={delegateName}
                          badgeText={badgeText}
                          accentColor={accentColor}
                        />
                      </div>
                    )
                  })()}

                  {/* Minimal & Clean Ticket Tiers Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {passPlans.map((tier) => {
                      const isPopular = tier.badge === 'Most Popular'
                      const isVip = tier.badge === 'VIP'
                      return (
                        <div
                          key={tier._id}
                          className={clsx(
                            'group relative flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200',
                            isPopular
                              ? 'border-[#DF9638]/50 bg-gradient-to-b from-[#DF9638]/[0.08] via-white/[0.02] to-transparent shadow-[0_8px_30px_rgba(223,150,56,0.12)]'
                              : isVip
                              ? 'border-emerald-400/40 bg-gradient-to-b from-emerald-500/[0.05] via-white/[0.02] to-transparent'
                              : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.15]'
                          )}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <h3 className="font-display text-sm font-bold text-white tracking-wide">{tier.name}</h3>
                              {tier.badge && (
                                <span className={clsx(
                                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider',
                                  isPopular
                                    ? 'bg-[#DF9638] text-[#070D14]'
                                    : isVip
                                    ? 'bg-emerald-400 text-[#070D14]'
                                    : 'bg-white/10 text-white/80'
                                )}>
                                  {isPopular ? <Sparkles className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                                  {tier.badge}
                                </span>
                              )}
                            </div>

                            <div className="mb-4 flex items-baseline gap-1">
                              <span className="font-display text-2xl font-extrabold text-[#E5DAC8]">${tier.price}</span>
                              <span className="text-[11px] text-white/40">/ attendee</span>
                            </div>

                            <ul className="space-y-2 mb-5 text-[11px] text-white/70">
                              {tier.perks.map((perk, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" strokeWidth={2} />
                                  <span className="leading-tight">{perk}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectTier(tier)}
                            disabled={!tier.available}
                            className={clsx(
                              'w-full py-2 rounded-lg font-semibold text-xs transition-all duration-150 cursor-pointer',
                              event.isInviteOnly && !isInviteApproved
                                ? 'border border-[#DF9638]/40 bg-[#DF9638]/10 text-[#E5DAC8] hover:bg-[#DF9638]/20'
                                : tier.available
                                ? isPopular
                                  ? 'bg-[#DF9638] hover:bg-[#E5DAC8] text-[#070D14] shadow-sm active:scale-[0.98]'
                                  : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                                : 'bg-white/[0.04] border border-white/[0.08] text-white/30 cursor-not-allowed'
                            )}
                          >
                            {event.isInviteOnly && !isInviteApproved
                              ? '🔒 Invite Approval Required'
                              : tier.available
                              ? `Select · $${tier.price}`
                              : 'Sold Out'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'venue' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                >
                  <h2 className="font-display text-xl font-bold text-white">Venue & Seating</h2>
                  <div className="mt-6 flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0F5A6E]/20 text-[#0F5A6E]">
                      <Building2 className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">{event.venue || 'Venue TBD'}</h3>
                      <p className="mt-1 text-sm text-white/60">Experience the high-tech architectural spaces equipped for this event.</p>
                      <Link to="#" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#DF9638] hover:underline">
                        Inspect Venue & Floor Plan <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'faq' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
                >
                  <h2 className="font-display text-xl font-bold text-white">Event FAQ</h2>
                  <div className="mt-6 space-y-3">
                    {faqs.map((faq, idx) => (
                      <div key={idx} className="rounded-xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="flex w-full items-center justify-between px-5 py-4 text-left"
                        >
                          <span className="font-semibold text-white">{faq.q}</span>
                          {expandedFaq === idx ? <ChevronUp className="h-4 w-4 text-white/50" /> : <ChevronDown className="h-4 w-4 text-white/50" />}
                        </button>
                        <AnimatePresence>
                          {expandedFaq === idx && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="px-5 pb-4 text-sm text-white/70"
                            >
                              {faq.a}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar with constrained width */}
            <div className="space-y-4 lg:col-span-4 xl:col-span-3 lg:max-w-[280px] xl:max-w-[290px] w-full lg:ml-auto">
              <div className="sticky top-24 space-y-4">
                {/* Quick Details */}
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white/50">Quick Details</h3>
                  <dl className="mt-3.5 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-white/50">Format</dt>
                      <dd className="text-right font-medium text-white/90">In-Person & Live</dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-white/50">Language</dt>
                      <dd className="text-right font-medium text-white/90">English (AI Subtitles)</dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-white/50">Dress Code</dt>
                      <dd className="text-right font-medium text-white/90">Business Casual</dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-white/50">Organizer</dt>
                      <dd className="text-right font-medium text-white/90 truncate max-w-[130px]">{event.organizerName || 'Encore Luxury'}</dd>
                    </div>
                  </dl>
                  <button
                    onClick={() => setActiveTab('tickets')}
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#DF9638] text-[#070D14] font-semibold text-xs transition-all hover:bg-[#E5DAC8]"
                  >
                    View Ticket Passes
                  </button>
                </div>

                {/* CTA card */}
                {event.isInviteOnly ? (
                  !isInviteApproved ? (
                    <div className="rounded-2xl border border-[#DF9638]/40 bg-gradient-to-b from-[#DF9638]/15 via-[#0E1A26] to-[#0A1117] p-5 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">
                        <Sparkles className="h-3 w-3 text-[#DF9638]" />
                        <span>Invite-Only Access</span>
                      </div>
                      <h4 className="mt-2.5 font-display text-base font-bold text-white">Priority Waitlist Open</h4>
                      <p className="mt-1 text-xs leading-relaxed text-white/60">
                        Admission is strictly regulated by queue numbers. Pull your ticket above.
                      </p>
                      {!user && (
                        <p className="mt-2 text-[11px] leading-relaxed text-[#E5DAC8]/80">
                          Already invited?{' '}
                          <Link to="/login" className="font-bold text-[#E5DAC8] underline underline-offset-2 hover:text-white">
                            Log in with your invited email
                          </Link>{' '}
                          to unlock registration.
                        </p>
                      )}
                      <a
                        href="#waitlist"
                        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] text-xs font-bold text-[#070D14] shadow-md transition hover:brightness-110 active:scale-98"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Pull Priority Ticket ↑</span>
                      </a>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-emerald-500/15 via-[#0E1A26] to-[#0A1117] p-5 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        <Sparkles className="h-3 w-3 text-emerald-400" />
                        <span>Invitation Approved</span>
                      </div>
                      <h4 className="mt-2.5 font-display text-base font-bold text-white">Access Granted</h4>
                      <p className="mt-1 text-xs leading-relaxed text-white/60">
                        Your invitation has been confirmed. You may now select your passes and register.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tickets')}
                        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] text-xs font-bold text-[#070D14] shadow-md transition hover:brightness-110 active:scale-98 cursor-pointer"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Select Your Pass →</span>
                      </button>
                    </div>
                  )
                ) : isPast ? (
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 text-center">
                    <Clock className="mx-auto h-7 w-7 text-white/30" strokeWidth={1.5} />
                    <p className="mt-2 text-xs font-semibold text-white">This event has ended</p>
                    <Link to="/events" className="mt-3 block">
                      <Button variant="outline" size="sm" className="w-full">Browse Events</Button>
                    </Link>
                  </div>
                ) : user ? (
                  <div className="space-y-2.5">
                    {user.role === 'attendee' ? (
                      <>
                        <Link to="/cart" className="block">
                          <Button variant="primary" size="sm" className="w-full">
                            Get Tickets <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        </Link>
                        <Link to="/attendee" className="block">
                          <Button variant="outline" size="sm" className="w-full">My Registrations</Button>
                        </Link>
                      </>
                    ) : user.role === 'exhibitor' ? (
                      <>
                        <Link to="/exhibitor/booths" className="block">
                          <Button variant="primary" size="sm" className="w-full">
                            Explore Booths <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        </Link>
                        <Link to="/exhibitor/applications" className="block">
                          <Button variant="outline" size="sm" className="w-full">My Applications</Button>
                        </Link>
                      </>
                    ) : (
                      <Link to="/organizer/events" className="block">
                        <Button variant="primary" size="sm" className="w-full">
                          Manage Event <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <Link to="/login" state={{ from: `/events/${event._id}` }} className="block">
                      <Button variant="primary" size="sm" className="w-full">Sign In to Get Tickets</Button>
                    </Link>
                    <Link to="/register" className="block">
                      <Button variant="outline" size="sm" className="w-full">Create Free Account</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ShareSheet component replaces custom modal */}

      <PublicFooter />
    </div>
  )
}
