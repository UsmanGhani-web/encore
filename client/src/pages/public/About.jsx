import { Link } from 'react-router-dom'
import {
  Sparkles,
  ShieldCheck,
  Globe2,
  Users,
  Building2,
  CalendarDays,
  Award,
  Layers,
  ArrowRight,
  TrendingUp,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import Seo from '@/components/common/Seo'

export default function About() {
  const pillars = [
    {
      title: 'Architectural Grandeur',
      desc: 'We treat event venues not merely as spaces, but as immersive architectural stages where lighting, acoustics, and human flow harmonize.',
      icon: Building2,
    },
    {
      title: 'Zero-Friction Operations',
      desc: 'Eliminating disconnected spreadsheets and fragmented emails with real-time automated booth assignments, ticketing, and scheduling.',
      icon: Layers,
    },
    {
      title: 'Full Audit Integrity',
      desc: 'Every administrative decision, exhibitor approval, seat registration, and financial transaction is cryptographically logged for complete transparency.',
      icon: ShieldCheck,
    },
    {
      title: 'Commercial Growth & ROI',
      desc: 'Built to maximize business value for exhibitors and organizers through intelligent B2B matching and high-conversion event experiences.',
      icon: TrendingUp,
    },
  ]

  const timeline = [
    {
      year: '2022',
      title: 'The Founding Vision',
      desc: 'Conceived by a team of senior event producers and software architects frustrated by outdated event ticketing and spreadsheet chaos.',
    },
    {
      year: '2023',
      title: 'First Flagship Summit',
      desc: 'Debuted at Dubai Expo Centre, managing 8,000 attendees and 60 international tech exhibitors with zero downtime.',
    },
    {
      year: '2024',
      title: 'Multi-Venue Global Expansion',
      desc: 'Expanded certified partner operations to Singapore and London, introducing 3D floor plan simulation and automated booth allocation.',
    },
    {
      year: '2025',
      title: 'Enterprise Compliance & Analytics',
      desc: 'Rolled out SOC-2 Type II audit logging, real-time merchant settlement rails, and multi-tenant organizer oversight.',
    },
    {
      year: '2026',
      title: 'The Modern Era — Encore 2026',
      desc: 'Powering over 140 annual global conferences, trade expos, and architectural gatherings with over 1.2M verified attendees.',
    },
  ]

  const leadership = [
    {
      name: 'Alexander Sterling',
      role: 'Chief Executive Officer & Co-Founder',
      bio: 'Former Executive Producer for world economic and aerospace summits with 18 years of global large-scale exhibition governance.',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    },
    {
      name: 'Dr. Elena Rostova',
      role: 'Chief Technology Officer',
      bio: 'PhD in Distributed Systems from ETH Zürich, previously principal architect for mission-critical real-time transaction engines.',
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
    },
    {
      name: 'Marcus Vance',
      role: 'Head of Venue Architecture & Spatial Design',
      bio: 'Award-winning architectural designer leading sustainable spatial acoustics, dynamic dome lighting, and modular exhibition halls.',
      img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80',
    },
    {
      name: 'Sofia Al-Mansoor',
      role: 'Director of Global Partnerships & Security',
      bio: 'Oversees enterprise VIP concierge operations, multi-jurisdiction compliance certifications, and exhibitor buyer networks.',
      img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <Seo
        title="About Encore — Our Story, Leadership & Mission"
        description="Learn how Encore elevates global summits and exhibitions with unified event operations, 3D venue floor plans, SOC-2 compliance, and experienced leadership."
        keywords="about Encore, event platform story, exhibition management mission, global summit leadership, ISO 20121 sustainable events, SOC-2 event software"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ]}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-8 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-[#0E4B5E]/20 blur-3xl"
          />

          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
              <Sparkles className="h-3 w-3" />
              The Encore Story
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Elevating How Humanity Gathers
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
              Encore was founded on a singular conviction: world-changing ideas and monumental industry connections deserve a digital platform as exquisite and flawless as the architectural venues that host them.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.06] pt-8 sm:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold text-white">140+</p>
              <p className="text-xs text-white/50 mt-1">Exhibitions Hosted</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#E5DAC8]">24</p>
              <p className="text-xs text-white/50 mt-1">Global Cities</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-white">1.2M+</p>
              <p className="text-xs text-white/50 mt-1">Registered Delegates</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#10B981]">$420M+</p>
              <p className="text-xs text-white/50 mt-1">B2B Deal Flow</p>
            </div>
          </div>
        </div>

        {/* Our Purpose & Core Problem Solved */}
        <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-white/[0.06] bg-[#0E1A26] p-8 lg:col-span-6 lg:p-10">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">The Legacy Problem</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">The Fragmentation of Event Operations</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              For decades, international exhibitions and conferences were orchestrated across disconnected spreadsheets, buried email attachments, standalone ticketing apps, and printed paperwork.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              This chaos led to conflicting booth double-bookings, delayed attendee registrations, uncoordinated session agendas, and zero visibility for organizers.
            </p>
          </div>

          <div className="rounded-3xl border border-white/[0.06] bg-gradient-to-br from-[#0E1A26] to-[#0A2433] p-8 lg:col-span-6 lg:p-10">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#10B981] uppercase">The Encore Solution</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">One Real-Time Source of Truth</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Encore binds every participant into one synchronized operational fabric: organizers create events and approve booths, exhibitors select locations with interactive 3D floor maps, attendees curate personalized schedules, and platform admins maintain compliance oversight.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Auto-Booth Assignment', 'Role-Scoped Security', 'Live Schedule Streaming', 'Cryptographic Audit Trail'].map((t) => (
                <span key={t} className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-semibold text-[#E5DAC8]">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Core Principles / Pillars */}
        <section className="mt-16 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">Guiding Philosophy</span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">Our Four Core Pillars</h2>
            <p className="mt-2 text-xs sm:text-sm text-white/50">Every line of code and spatial layout is crafted according to four foundational values.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => {
              const Icon = p.icon
              return (
                <div key={p.title} className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6 transition-all hover:border-white/[0.15]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-[#E5DAC8]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{p.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/60">{p.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Interactive Milestones Timeline */}
        <section className="mt-20 rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-8 lg:p-12">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">The Journey</span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">Milestones in Global Event Orchestration</h2>
          </div>

          <div className="mt-10 space-y-8 border-l border-white/[0.1] pl-6 ml-3 sm:ml-6">
            {timeline.map((item) => (
              <div key={item.year} className="relative">
                <span className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E5DAC8] ring-4 ring-[#070D14]" />
                <span className="font-display text-sm font-bold text-[#E5DAC8]">{item.year}</span>
                <h3 className="mt-1 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-white/60 max-w-3xl">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Executive Leadership */}
        <section className="mt-20 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">Executive Board</span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">Led by Seasoned Industry Pioneers</h2>
            <p className="mt-2 text-xs sm:text-sm text-white/50">Combining world-class software engineering with decades of global summit management.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leadership.map((l) => (
              <div key={l.name} className="flex flex-col items-center rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6 text-center transition-all hover:border-white/[0.15]">
                <div className="relative h-24 w-24 overflow-hidden rounded-full ring-2 ring-[#E5DAC8]/40">
                  <img src={l.img} alt={l.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">{l.name}</h3>
                <p className="text-xs font-semibold text-[#E5DAC8]">{l.role}</p>
                <p className="mt-3 text-xs leading-relaxed text-white/55">{l.bio}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Global Accreditations & Standards */}
        <section className="mt-16 rounded-3xl border border-white/[0.08] bg-[#0A131F] p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#10B981] uppercase">Compliance & Trust</span>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">Certified International Standards</h3>
              <p className="mt-1 text-xs text-white/50">Encore operates under strict international event sustainability and digital security frameworks.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {['ISO 20121 Sustainable Events', 'SOC-2 Type II Certified', 'GDPR Compliant', 'Net-Zero Operations'].map((badge) => (
                <div key={badge} className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-2.5 text-xs font-semibold text-white/90">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-16 rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#0E4B5E]/30 via-[#0E1A26] to-[#0A131F] p-8 lg:p-12 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Ready to Shape the Future of Events?</h2>
          <p className="mt-2 text-sm text-white/60 max-w-xl mx-auto">
            Whether you are organizing a premier summit, exhibiting your latest innovations, or attending keynote sessions, welcome to Encore.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/events"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] hover:bg-[#F2E8D8] shadow-lg"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex h-11 items-center rounded-full border border-white/20 bg-white/[0.04] px-6 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <span>Create an Account</span>
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
