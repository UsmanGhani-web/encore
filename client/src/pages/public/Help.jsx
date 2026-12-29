import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  HelpCircle,
  BookOpen,
  Users,
  Calendar,
  Lock,
  Ticket,
  MessageCircle,
  Shield,
  Zap,
  Search,
  Sparkles,
  Building2,
  CheckCircle2,
  ArrowRight,
  Headphones,
} from 'lucide-react'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import Seo from '@/components/common/Seo'

const ALL_FAQS = [
  // ATTENDEES
  {
    category: 'attendees',
    icon: Ticket,
    q: 'How do I claim and download my digital attendee pass?',
    a: 'Once registered for an event, your digital pass is generated immediately with an encrypted QR code. You can view and download it directly from your Attendee Dashboard or add it to Apple Wallet / Google Wallet via the confirmation email.',
  },
  {
    category: 'attendees',
    icon: Users,
    q: 'Can I bookmark and register for individual keynote sessions?',
    a: 'Yes. Navigate to the event’s "Browse Schedule" section. Click "Add to Schedule" or the bookmark icon on any session. This builds a personalized agenda and generates calendar alerts (.ics export available) 15 minutes before session commencement.',
  },
  {
    category: 'attendees',
    icon: Shield,
    q: 'What is the check-in and security procedure at the venue?',
    a: 'All certified Encore venues utilize fast-track contactless biometric and QR lanes at the main atrium concourse. Present your mobile QR pass at any self-service kiosk to instantly print your RFID attendee badge.',
  },
  {
    category: 'attendees',
    icon: Zap,
    q: 'Can I upgrade my pass from General to Executive or VIP All-Access?',
    a: 'Yes, if VIP tickets remain available. Go to My Registrations in your dashboard, select the event, and click "Upgrade Pass". You will only pay the price differential, and your digital badge will immediately update with VIP privileges.',
  },

  // EXHIBITORS
  {
    category: 'exhibitors',
    icon: Building2,
    q: 'How does an exhibitor apply for a booth at an event?',
    a: 'Exhibitors browse published events under "Discover Events" in the Exhibitor Workspace. Choose your target booth configuration (Island, Standard, Corner), select your preferred booth location on the interactive 2D/3D floor plan, and submit the application with your company profile.',
  },
  {
    category: 'exhibitors',
    icon: CheckCircle2,
    q: 'What happens immediately upon organizer approval of my application?',
    a: 'The moment the event organizer approves your application, your selected booth is locked into the master venue layout and automatically assigned to your company. You will receive an instant push notification and can proceed to upload required electrical, safety, and construction permits.',
  },
  {
    category: 'exhibitors',
    icon: MessageCircle,
    q: 'How does direct messaging work with event organizers?',
    a: 'Approved exhibitors receive a dedicated communication channel with the event production team. Navigate to "Messages" in your exhibitor sidebar to submit technical requests, inquire about loading dock schedules, or request additional team exhibitor passes.',
  },
  {
    category: 'exhibitors',
    icon: Sparkles,
    q: 'Can exhibitors schedule B2B meetings with attendees in advance?',
    a: 'Yes. Exhibitors have access to the B2B Matchmaking portal, allowing your sales representatives to view registered opt-in attendees by industry and send calendar invitations for private meetings in the venue executive deal suites.',
  },

  // ORGANIZERS
  {
    category: 'organizers',
    icon: Calendar,
    q: 'How do I publish an event as an organizer?',
    a: 'Create an organizer account. Following a rapid administrative verification, navigate to "My Events" → "Create Event". Define event dates, target hall allocations, ticket pricing tiers, and capacity limits. You can save drafts or publish directly to the global Encore discovery portal.',
  },
  {
    category: 'organizers',
    icon: BookOpen,
    q: 'How do organizers manage multi-track session schedules and speakers?',
    a: 'Use the "Schedule Management" tool in your organizer workspace. You can drag and drop sessions across halls (Hall A, B, C), assign verified keynote speakers, set seat caps, and publish schedule updates that sync live to attendee mobile apps.',
  },
  {
    category: 'organizers',
    icon: Shield,
    q: 'How are ticket revenues and merchant settlements paid out?',
    a: 'Encore supports automated payouts via connected merchant accounts. Revenues from ticket passes and approved booth reservations settle according to your selected payout schedule (weekly or post-event completion).',
  },
  {
    category: 'organizers',
    icon: Users,
    q: 'Can organizers broadcast real-time announcements to attendees?',
    a: 'Yes. The "Announcements" tool lets you push critical updates (e.g. room relocations, keynote starting in 10 minutes) directly to all registered attendees via push notifications and live dashboard alert banners.',
  },

  // SECURITY & PLATFORM
  {
    category: 'security',
    icon: Lock,
    q: 'How does Encore protect attendee and financial transaction data?',
    a: 'We adhere to SOC-2 Type II standards. All passwords use salted bcrypt hashing, sessions run on HTTP-only Secure SameSite cookies with signed JWT tokens, and all API endpoints are enforced with role-based access control (RBAC).',
  },
  {
    category: 'security',
    icon: Shield,
    q: 'Is there an audit log of administrative actions?',
    a: 'Yes. Every privileged action (organizer approvals, booth reassignment, permission changes, role promotions) is timestamped and immutably recorded in the platform Audit Trail, visible to platform administrators.',
  },
  {
    category: 'security',
    icon: HelpCircle,
    q: 'How do I reset my password if I lose access?',
    a: 'Click "Forgot Password" on the sign-in screen, enter your registered email, and a cryptographically signed one-time reset link will be dispatched to your inbox, valid for 60 minutes.',
  },
  {
    category: 'security',
    icon: Zap,
    q: 'What browser and mobile devices are supported?',
    a: 'Encore is fully responsive and optimized for modern versions of Chrome, Safari, Firefox, Edge, and iOS/Android mobile browsers with hardware-accelerated 3D rendering for venue floor plans.',
  },
]

const HELP_FAQ_SCHEMA = ALL_FAQS.map((f) => ({
  question: f.q,
  answer: f.a,
}))

const HELP_BREADCRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Help Center', path: '/help' },
]

export default function Help() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [openFaqs, setOpenFaqs] = useState({ 0: true })

  const filteredFaqs = useMemo(() => {
    return ALL_FAQS.filter((f) => {
      const matchCat = activeCategory === 'all' || f.category === activeCategory
      const matchSearch =
        !search ||
        f.q.toLowerCase().includes(search.toLowerCase()) ||
        f.a.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchSearch
    })
  }, [search, activeCategory])

  function toggleFaq(index) {
    setOpenFaqs((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const categoryFilters = [
    { id: 'all', label: 'All Topics' },
    { id: 'attendees', label: 'For Attendees' },
    { id: 'exhibitors', label: 'For Exhibitors' },
    { id: 'organizers', label: 'For Organizers' },
    { id: 'security', label: 'Security & Access' },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <Seo
        title="Help Center & FAQ — Encore Support"
        description="Find instant answers and guides for attendees, exhibitors, and organizers on digital passes, booth approvals, schedules, ticketing payouts, and account security."
        keywords="Encore help center, event platform FAQ, digital attendee pass, exhibitor booth approval, organizer event setup, QR check-in support"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/help"
        breadcrumbs={HELP_BREADCRUMBS}
        faq={HELP_FAQ_SCHEMA}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-8 lg:p-12 text-center">
          <div className="max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
              <Sparkles className="h-3 w-3" />
              Help & Knowledge Center
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              How Can We Help You Today?
            </h1>
            <p className="mt-3 text-sm text-white/60">
              Instant answers, step-by-step guides, and technical walkthroughs for attendees, exhibitors, and organizers.
            </p>

            {/* Live Search Bar */}
            <div className="relative mt-8 max-w-lg mx-auto">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type a question (e.g. badge, booth approval, schedule)..."
                className="h-12 w-full rounded-2xl border border-white/[0.1] bg-white/[0.05] pl-11 pr-4 text-xs sm:text-sm text-white placeholder:text-white/40 focus:border-[#E5DAC8]/60 focus:outline-none focus:ring-1 focus:ring-[#E5DAC8]/30 transition-all shadow-lg"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-white/40 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categoryFilters.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#E5DAC8] text-[#070D14] shadow-md font-bold'
                  : 'border border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white hover:border-white/20'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ Accordions List */}
        <div className="mt-8 max-w-4xl mx-auto space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-10 text-center">
              <HelpCircle className="mx-auto h-10 w-10 text-white/20" />
              <h3 className="mt-3 text-base font-bold text-white">No matching answers found</h3>
              <p className="mt-1 text-xs text-white/50">
                Try searching for different keywords, or contact our 24/7 support concierge.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E5DAC8] px-5 py-2 text-xs font-bold text-[#070D14]"
              >
                <span>Contact Support</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            filteredFaqs.map((faq, index) => {
              const isOpen = openFaqs[index]
              const Icon = faq.icon
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26] transition-all hover:border-white/[0.12]"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-display text-sm font-bold text-white">{faq.q}</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-white/40 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#E5DAC8]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/[0.06] bg-[#0A131F]/50 px-5 pb-5 pt-4">
                      <p className="text-xs sm:text-sm leading-relaxed text-white/65 pl-12">{faq.a}</p>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Still Need Help Box */}
        <div className="mt-16 max-w-4xl mx-auto rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#0E4B5E]/30 via-[#0E1A26] to-[#0A131F] p-8 lg:p-10 text-center">
          <Headphones className="mx-auto h-10 w-10 text-[#E5DAC8]" />
          <h3 className="mt-4 font-display text-xl font-bold text-white">Still Have Questions?</h3>
          <p className="mt-2 text-xs sm:text-sm text-white/60 max-w-lg mx-auto">
            Our global event concierge team is available to help with urgent badging requests, booth inquiries, and organizer support.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] hover:bg-[#F2E8D8] shadow-md"
            >
              <span>Contact Concierge Desk</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/events"
              className="inline-flex h-11 items-center rounded-full border border-white/20 bg-white/[0.04] px-6 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <span>Explore Events</span>
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
