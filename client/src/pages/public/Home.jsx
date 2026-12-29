import { useEffect, useState, useCallback } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { AnimatedNumber } from "@/components/ui/animated-number"
import MouseReveal from "@/components/MouseReveal"
import { BooksShowcase } from "@/components/ui/books-showcase"
import { mapEventsToBooks } from "@/utils/eventMapper"
import { EventGridSkeleton } from "@/components/common/ContentSkeleton"
import Seo from "@/components/common/Seo"
import PillHeroSection from "@/components/ui/pill-hero"
import { EventCountdownCarousel } from "@/components/ui/premium-countdown"
import { YourNextExperience } from "@/components/ui/your-next-experience"
import LiveProgramme from "@/components/live-programme"
import {
  CalendarDays,
  Ticket,
  ArrowRight,
  MapPin,
  ChevronRight,
  CalendarCheck,
  Users,
  Store,
  Heart,
  Sparkles,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { roleMeta } from "@/config/navigation"
import { api } from "@/lib/api"
import { resolveImageUrl } from "@/lib/format"
import PublicHeader from "@/components/navigation/PublicHeader"
import PublicFooter from "@/components/navigation/PublicFooter"

/* ─── helpers ─── */
function fmtShortDate(start, end) {
  if (!start) return ""
  const s = new Date(start)
  const e = end ? new Date(end) : s
  const mon = (d) => d.toLocaleDateString("en-US", { month: "short" })
  const day = (d) => d.getDate()
  return s.getMonth() === e.getMonth()
    ? `${day(s)}–${day(e)} ${mon(s)}`
    : `${day(s)} ${mon(s)} – ${day(e)} ${mon(e)}`
}

const FALLBACK_EVENT_IMAGE = "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80"

function coverUrl(img) {
  if (!img) return null
  return resolveImageUrl(img)
}

/* ═══════════════════════════════════════════════════════════
   TICKETS CLAIMED PILL — AnimatedNumber floating widget
   ═══════════════════════════════════════════════════════════ */
function TicketsPill() {
  const [count, setCount] = useState(2847)

  /* Simulate a slow live counter ticking up */
  useEffect(() => {
    const id = setInterval(() => {
      setCount((c) => c + Math.floor(Math.random() * 3 + 1))
    }, 3400)
    return () => clearInterval(id)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.55, ease: [0.23, 1, 0.32, 1] }}
      className="flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.07] px-4 py-2.5 backdrop-blur-md shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)]"
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-60 animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      <span className="flex items-baseline gap-1.5 text-white/90">
        <AnimatedNumber
          value={count}
          className="font-display text-[15px] font-bold tabular-nums text-[#E5DAC8]"
        />
        <span className="text-[11px] font-semibold text-white/50">Tickets Claimed This Week</span>
      </span>
      <Ticket className="h-3.5 w-3.5 shrink-0 text-[#E5DAC8]/70" />
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════
   RIGHT SIDEBAR — Quick Stats
   ═══════════════════════════════════════════════════════════ */
function QuickStats({ events, exhibitors }) {
  const stats = [
    { icon: CalendarCheck, value: events.length || 12, label: "Total Events" },
    { icon: Users, value: "1,240", label: "Registered Attendees" },
    { icon: Store, value: exhibitors.length || 320, label: "Exhibitors" },
    { icon: Heart, value: "2,650", label: "Bookings" },
  ]

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-deep-teal)] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-white">Quick Stats</h3>
        <Link
          to="/events"
          className="flex items-center gap-1 text-[10px] font-semibold text-white/40 transition-colors hover:text-[var(--color-bronze-500)]"
        >
          View details <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="mt-4 space-y-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04]">
                <Icon className="h-4 w-4 text-white/40" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[16px] font-bold text-white">{s.value}</p>
                <p className="text-[10px] text-white/40">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   RIGHT SIDEBAR — Explore Venues
   ═══════════════════════════════════════════════════════════ */
function ExploreVenues() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[var(--color-deep-teal)]">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=75")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-deep-teal)] via-[#0d2832]/60 to-transparent" />
      <div className="relative px-4 pb-4 pt-20">
        <h3 className="font-display text-[16px] font-bold italic text-white">Explore Venues</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-white/50">
          Take a 3D tour of our premium venues before you visit.
        </p>
        <Link
          to="/venue"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E5DAC8] px-4 py-1.5 text-[11px] font-bold text-[#070D14] transition-all hover:bg-[#F2E8D8] shadow-md"
        >
          Start 3D Tour <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   RIGHT SIDEBAR — Recommended For You
   ═══════════════════════════════════════════════════════════ */
function RecommendedForYou({ events }) {
  const recommended = events.slice(3, 6)

  /* Fallback data */
  const fallback = [
    { title: "Tech Summit 2026", date: "15 – 17 Apr 2026" },
    { title: "Global Expo", date: "2 – 4 May 2026" },
    { title: "Creative Minds Fest", date: "20 – 22 Jun 2026" },
  ]

  const items = recommended.length > 0 ? recommended : null

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-deep-teal)] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-white">Recommended For You</h3>
        <Link
          to="/events"
          className="flex items-center gap-1 text-[10px] font-semibold text-white/40 hover:text-[var(--color-bronze-500)]"
        >
          View All <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="mt-3 space-y-0">
        {items
          ? items.map((ev) => (
              <Link
                key={ev._id}
                to={`/events/${ev._id}`}
                className="group flex items-center gap-3 rounded-xl px-1 py-2.5 transition-colors hover:bg-white/[0.03]"
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[var(--color-teal-blue)]">
                  {coverUrl(ev.coverImage) ? (
                    <img
                      src={coverUrl(ev.coverImage)}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = FALLBACK_EVENT_IMAGE
                      }}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <CalendarDays className="h-4 w-4 text-white/20" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-white">{ev.title}</p>
                  <p className="text-[10px] text-white/35">{fmtShortDate(ev.startDate, ev.endDate)}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/20 transition-colors group-hover:text-white/40" />
              </Link>
            ))
          : fallback.map((f) => (
              <div key={f.title} className="flex items-center gap-3 rounded-xl px-1 py-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-teal-blue)]">
                  <CalendarDays className="h-4 w-4 text-white/20" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-white">{f.title}</p>
                  <p className="text-[10px] text-white/35">{f.date}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/20" />
              </div>
            ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   EXPANDED CONTEXT: ARCHITECTURAL VENUES SPOTLIGHT
   ═══════════════════════════════════════════════════════════ */
function ArchitecturalVenuesSpotlight() {
  const venues = [
    {
      name: "The Obsidian Grand Dome",
      city: "Dubai, UAE",
      capacity: "14,000 Capacity",
      area: "42,000 m²",
      tag: "Flagship Venue",
      img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
      features: ["360° Panoramic Projections", "Ultra-fast Wi-Fi 7", "6 VIP Sky Lounges"],
    },
    {
      name: "Aura Innovation Pavilion",
      city: "Singapore",
      capacity: "8,500 Capacity",
      area: "26,000 m²",
      tag: "Carbon-Neutral",
      img: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
      features: ["Dynamic Modular Stages", "Acoustic Sound Shells", "Direct Metro Link"],
    },
    {
      name: "The Zenith Pinnacle Arena",
      city: "London, UK",
      capacity: "18,000 Capacity",
      area: "55,000 m²",
      tag: "Premier Arena",
      img: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
      features: ["4K Ribbon LED Displays", "60 Loading Bays", "VIP Concierge Heliport"],
    },
  ]

  return (
    <section className="mt-8 space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <span className="text-[10px] font-bold tracking-[0.16em] text-[#E5DAC8] uppercase">
            World-Class Destinations
          </span>
          <h2 className="font-display text-[18px] font-bold text-white">Signature Venues & 3D Spaces</h2>
        </div>
        <Link
          to="/venue"
          className="flex items-center gap-1 text-[11px] font-semibold text-white/50 transition-colors hover:text-[#E5DAC8]"
        >
          Explore all venues <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {venues.slice(0, 3).map((v) => (
          <div
            key={v.name}
            className="group overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26] transition-all hover:border-white/[0.15] hover:shadow-[0_12px_36px_-10px_rgba(0,0,0,0.6)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={v.img}
                alt={v.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A26] via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-[#E5DAC8] px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-[#070D14] uppercase shadow-md">
                {v.tag}
              </span>
              <div className="absolute bottom-2.5 right-3 text-right">
                <span className="text-[10px] font-semibold text-white/80">{v.capacity}</span>
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-display text-[15px] font-bold text-white">{v.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/50">
                <MapPin className="h-3 w-3 text-[#E5DAC8]" />
                {v.city} · {v.area}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3">
                {v.features.map((f) => (
                  <span
                    key={f}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium text-white/60"
                  >
                    {f}
                  </span>
                ))}
              </div>

              <Link
                to="/venue"
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-[11px] font-semibold text-white/90 transition-all hover:border-[#E5DAC8]/40 hover:bg-[#E5DAC8]/10 hover:text-white"
              >
                <span>Take 3D Virtual Walkthrough</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   EXPANDED CONTEXT: KEYNOTE SPEAKERS & INDUSTRY TITANS
   ═══════════════════════════════════════════════════════════ */
function KeynoteSpeakersSection() {
  const speakers = [
    {
      name: "Dr. Elena Rostova",
      role: "VP AI Research, NovaLabs",
      event: "DevWorld 2026",
      topic: "Autonomous Enterprise Systems",
      img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    },
    {
      name: "Marcus Vance",
      role: "Chief Architect, StudioForm",
      event: "DesignX Expo",
      topic: "Parametric Urban Architecture",
      img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    },
    {
      name: "Sarah Jenkins",
      role: "Head of Global Retail, Aura Group",
      event: "Future of Retail",
      topic: "Hyper-Personalized Commerce",
      img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80",
    },
    {
      name: "David Chen",
      role: "Founder & CEO, QuantumX",
      event: "Tech Summit 2026",
      topic: "Next-Gen Quantum Computing",
      img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    },
  ]

  return (
    <section className="mt-8 space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <span className="text-[10px] font-bold tracking-[0.16em] text-[#E5DAC8] uppercase">
            Global Visionaries
          </span>
          <h2 className="font-display text-[18px] font-bold text-white">Featured Keynote Speakers</h2>
        </div>
        <Link
          to="/events"
          className="flex items-center gap-1 text-[11px] font-semibold text-white/50 transition-colors hover:text-[#E5DAC8]"
        >
          View all sessions <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {speakers.map((s) => (
          <div
            key={s.name}
            className="flex flex-col items-center rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-5 text-center transition-all hover:border-white/[0.14] hover:shadow-lg"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full ring-2 ring-[#E5DAC8]/30">
              <img src={s.img} alt={s.name} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <h3 className="mt-3 text-[14px] font-bold text-white">{s.name}</h3>
            <p className="mt-0.5 text-[11px] text-white/50">{s.role}</p>

            <div className="mt-3 w-full rounded-xl border border-white/[0.04] bg-white/[0.02] p-2.5">
              <span className="block text-[9px] font-bold tracking-wider text-[#E5DAC8] uppercase">
                {s.event}
              </span>
              <p className="mt-1 line-clamp-1 text-[11px] font-medium text-white/70">"{s.topic}"</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   EXPANDED CONTEXT: ECOSYSTEM WORKSPACES
   ═══════════════════════════════════════════════════════════ */
function EcosystemWorkspaces() {
  const workspaces = [
    {
      role: "Organizers",
      title: "Command Your Stage",
      desc: "Publish flagship events, build dynamic floor plans, manage attendee tiers, and curate speaker schedules in one unified control panel.",
      highlights: ["Floor-Plan Designer", "Exhibitor Vetting", "Live Broadcast Feeds"],
      cta: "Create an event",
      to: "/register",
    },
    {
      role: "Exhibitors",
      title: "Maximize Your Brand ROI",
      desc: "Browse prime exhibition booths, submit permits, select booth locations with 3D views, and connect directly with high-intent buyers.",
      highlights: ["Booth Reservation", "B2B Meeting Scheduling", "Document Submission"],
      cta: "Apply for booth",
      to: "/exhibitors",
    },
    {
      role: "Attendees",
      title: "Personalized Event Journey",
      desc: "Reserve passes, curate a personal calendar, discover breakout sessions, and navigate halls seamlessly with interactive floor maps.",
      highlights: ["Personal Agenda", "Digital Badging", "Interactive Floor Plan"],
      cta: "Discover events",
      to: "/events",
    },
    {
      role: "Enterprises & Admins",
      title: "Auditable Platform Control",
      desc: "Comprehensive compliance logs, user verification, system-wide analytics, and multi-tenant security guarantees.",
      highlights: ["Full Audit Trail", "Role-based Access", "Multi-tenant Oversight"],
      cta: "Platform security",
      to: "/about",
    },
  ]

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#0E1A26] to-[#0A141F] p-6 lg:p-8">
      <div className="max-w-2xl">
        <span className="text-[10px] font-bold tracking-[0.16em] text-[#E5DAC8] uppercase">
          Unified Platform Architecture
        </span>
        <h2 className="mt-1 font-display text-[22px] font-bold text-white sm:text-[26px]">
          Four Purpose-Built Workspaces. One Seamless Ecosystem.
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-white/50">
          Encore bridges the gap between organizers, exhibitors, and attendees with dedicated tools tailored to each participant's workflow.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {workspaces.map((w) => (
          <div
            key={w.role}
            className="flex flex-col justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]"
          >
            <div>
              <span className="rounded bg-[#E5DAC8]/15 px-2 py-0.5 text-[9px] font-bold text-[#E5DAC8] uppercase">
                {w.role}
              </span>
              <h3 className="mt-2 text-[14px] font-bold text-white">{w.title}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/50">{w.desc}</p>

              <ul className="mt-3 space-y-1">
                {w.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-1.5 text-[10px] text-white/70">
                    <span className="h-1 w-1 rounded-full bg-[#E5DAC8]" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={w.to}
              className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] font-semibold text-[#E5DAC8] hover:text-white"
            >
              <span>{w.cta}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   EXPANDED CONTEXT: GLOBAL PLATFORM NUMBERS
   ═══════════════════════════════════════════════════════════ */
function GlobalPlatformNumbers() {
  const metrics = [
    { value: "140+", label: "Flagship Exhibitions Hosted", sub: "Across 24 countries worldwide" },
    { value: "1.2M+", label: "Registered Global Attendees", sub: "Verified professional attendees" },
    { value: "$420M+", label: "Facilitated B2B Connections", sub: "In commercial deals and partnerships" },
    { value: "99.4%", label: "Organizer & Attendee CSAT", sub: "Industry-leading reliability SLA" },
  ]

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6 lg:p-8">
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="border-l-2 border-[#E5DAC8] pl-4">
            <p className="font-display text-[26px] font-bold text-white lg:text-[32px]">{m.value}</p>
            <p className="mt-1 text-[12px] font-semibold text-white/80">{m.label}</p>
            <p className="mt-0.5 text-[10px] text-white/40">{m.sub}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   TESTIMONIALS / REVIEWS
   ═══════════════════════════════════════════════════════════ */
function Testimonials() {
  const reviews = [
    {
      quote:
        "Encore transformed how we host our industry summits. The VIP lounge and concierge services elevated the entire experience.",
      author: "Sarah Whitmore",
      role: "Head of Events, NovaLabs",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
      rating: 5,
    },
    {
      quote:
        "The most seamless event discovery platform I have used. The 3D venue explorer is genuinely brilliant.",
      author: "James Okafor",
      role: "Exhibitor, Atlantix Solutions",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
      rating: 5,
    },
    {
      quote:
        "We booked a booth, secured VIP passes for our team, and the attendee experience was flawless. Highly recommended.",
      author: "Mei-Ling Tan",
      role: "Organizer, TechForward Summit",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
      rating: 5,
    },
  ]

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] to-[#070D14] p-6 sm:p-10 lg:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">
            <Sparkles className="h-2.5 w-2.5 inline mr-1" />
            Client Stories
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Trusted by Industry Leaders
          </h2>
          <p className="mt-2 text-sm text-white/50 max-w-xl mx-auto">
            From global tech summits to luxury exhibitions — see how Encore powers unforgettable events.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {reviews.map((review) => (
            <div
              key={review.author}
              className="rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-6 transition-all hover:border-[#E5DAC8]/30 hover:shadow-xl"
            >
              <div className="flex gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Sparkles
                    key={i}
                    className={`h-3.5 w-3.5 ${i <= review.rating ? "text-[#E5DAC8]" : "text-white/20"}`}
                  />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-white/80 italic">"{review.quote}"</p>
              <div className="mt-6 flex items-center gap-3">
                <img
                  src={review.avatar}
                  alt={review.author}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[#E5DAC8]/40"
                />
                <div>
                  <p className="font-semibold text-white text-xs">{review.author}</p>
                  <p className="text-[10px] text-white/40">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-white/40">+{reviews.length} verified reviews from organizers, exhibitors and attendees</p>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   MAIN HOME PAGE COMPONENT
   ═══════════════════════════════════════════════════════════ */
export default function Home() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isBrowsing = searchParams.get("browse") === "true"

  const [events, setEvents] = useState([])
  const [exhibitors, setExhibitors] = useState([])
  const [eventsLoading, setEventsLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      const [eventsRes, exhibitorsRes] = await Promise.allSettled([
        api.get("/events"),
        api.get("/exhibitors"),
      ])
      if (eventsRes.status === "fulfilled") setEvents(eventsRes.value.events ?? [])
      if (exhibitorsRes.status === "fulfilled") setExhibitors(exhibitorsRes.value.exhibitors ?? [])
    } catch {
      // Silently handle — page still works with empty data
    } finally {
      setEventsLoading(false)
    }
  }, [])

  useEffect(() => {
    // Always load data when component mounts or auth state changes
    // This ensures events are available even if user is redirected
    loadData()
  }, [loadData])

  // Only redirect after data is loaded to prevent blank screen
  useEffect(() => {
    if (!authLoading && user && !isBrowsing && events.length > 0) {
      navigate(roleMeta[user.role].base, { replace: true })
    }
  }, [authLoading, user, navigate, isBrowsing, events.length])

  // Show minimal loading state only while redirecting logged-in users.
  // Unauthenticated visitors get the full page instantly — the events
  // section renders EventGridSkeleton while data loads.
  if (user && !isBrowsing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-dark-charcoal)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#E5DAC8]" />
      </div>
    )
  }

  const fallbackEvents = [
    {
      _id: "devworld2026",
      title: "DevWorld 2026 Flagship Summit",
      category: "Tech, Conference, Networking",
      venue: "Expo Centre, Dubai",
      startDate: "2026-11-28T09:00:00Z",
      endDate: "2026-11-30T18:00:00Z",
      description: "The world's leading developer and technology conference.",
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    },
    {
      _id: "designx2026",
      title: "DesignX Innovation Expo",
      category: "Design, Exhibition, Innovation",
      venue: "Convention Center, Singapore",
      startDate: "2026-12-15T09:00:00Z",
      endDate: "2026-12-17T18:00:00Z",
      description: "Explore the future of design, innovation and creative technology.",
      coverImage: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
    },
    {
      _id: "futureofretail2026",
      title: "Future of Retail Global Summit",
      category: "Retail, Summit, Business",
      venue: "The Grand Arena, London",
      startDate: "2027-01-20T09:00:00Z",
      endDate: "2027-01-22T18:00:00Z",
      description: "Insights, trends and networking for the next generation of retail.",
      coverImage: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&q=80",
    },
  ]

  const validDbEvents = (events || [])
    .map((e) => {
      const t = (e?.title || "").trim()
      if (t.toLowerCase() === "abc" || t.toLowerCase() === "test") {
        return { ...e, title: "Encore Global Innovation Summit" }
      }
      return e
    })
    .filter(
      (e) =>
        e?.title &&
        e.title.trim().length > 3 &&
        !["untitled"].includes(e.title.trim().toLowerCase())
    )

  const displayEvents =
    validDbEvents.length >= 3
      ? validDbEvents.slice(0, 3) // Exactly 3 books — prevents the 4th card peeking/overflowing
      : [...validDbEvents, ...fallbackEvents].slice(0, 3)

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-dark-charcoal)]">
      <Seo
        title="Encore — Global Event & Exhibition Platform"
        description="Discover flagship global summits, interactive 3D exhibition halls, digital delegate passes, and seamless conference registrations on Encore."
        keywords="global events, exhibitions, 3D venue explorer, tech summits, conference passes, Encore"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/"
        breadcrumbs={[{ name: 'Home', path: '/' }]}
      />
      <PublicHeader />
      <MouseReveal>
        <main className="flex-1 overflow-y-auto p-3 lg:p-5">
          <div className="mx-auto max-w-[1440px] space-y-6">
            {/* 1. THE WILD PILL HERO SECTION */}
            <PillHeroSection />

            {/* 2. DEDICATED LIVE SPOTLIGHT & COUNTDOWN SECTION */}
            <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0B1522] to-[#070D14] p-6 lg:p-8 shadow-2xl">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#DF9638]">
                    <Sparkles className="h-3 w-3" />
                    <span>Live Programme Dispatch</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Next Summit Starts Soon
                  </h2>
                  <p className="text-xs leading-relaxed text-white/60 sm:text-sm">
                    Real-time countdown to flagship developer congresses, keynote broadcasts, and verified attendee registrations worldwide.
                  </p>
                  <div>
                    <TicketsPill />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-end gap-5 lg:col-span-7">
                  <EventCountdownCarousel
                    events={displayEvents}
                    className="w-full max-w-[460px]"
                  />
                  <LiveProgramme events={displayEvents} />
                </div>
              </div>
            </section>

            {/* 3. UPCOMING EVENTS WITH RIGHT STATS COLUMN */}
            <div className="flex flex-col xl:flex-row gap-6">
              {/* Upcoming Events column */}
              <div className="min-w-0 flex-1 space-y-6">
                {/* Upcoming Events header */}
                <div className="flex items-center justify-between px-1">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5DAC8]">
                      Global Calendar
                    </span>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl">
                      Upcoming Flagship Events
                    </h2>
                  </div>
                  <Link
                    to="/events"
                    className="flex items-center gap-1 text-xs font-semibold text-white/50 transition-colors hover:text-[#E5DAC8]"
                  >
                    <span>View all events</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Events showcase with Skeleton Screen Fallback */}
                {events.length === 0 && eventsLoading ? (
                  <EventGridSkeleton count={3} />
                ) : (
                  <BooksShowcase
                    items={mapEventsToBooks(displayEvents)}
                    className="w-full mt-6 rounded-3xl border border-white/10"
                  />
                )}
              </div>

              {/* Right sidebar for Upcoming Events */}
              <div className="w-full xl:w-[280px] shrink-0 space-y-4">
                <QuickStats events={events} exhibitors={exhibitors} />
                <ExploreVenues />
                <RecommendedForYou events={displayEvents} />
              </div>
            </div>

            {/* 4. FULL-WIDTH ENTERPRISE SECTIONS */}
            <ArchitecturalVenuesSpotlight />
            <KeynoteSpeakersSection />
            <EcosystemWorkspaces />
            <GlobalPlatformNumbers />
            <Testimonials />
            <YourNextExperience />
          </div>
        </main>
      </MouseReveal>
      <PublicFooter />
    </div>
  )
}
