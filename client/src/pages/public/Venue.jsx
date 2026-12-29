import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Eye, MapPin, Users, X } from 'lucide-react'
import { api } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import Seo from '@/components/common/Seo'
import { VenueViewerSkeleton } from '@/components/common/ContentSkeleton'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { lazy, Suspense } from 'react'
const VenueExplorer = lazy(() => import('@/components/venue/VenueExplorer'))
import VenueViewer3D from '@/components/venue/VenueViewer3D'

const demoSections = [
  { _id: 'demo-core', code: 'CORE', name: 'Prism Core', type: 'seating', x: 0, y: 1, width: 34, height: 25 },
  { _id: 'demo-exclusive', code: 'EXCLUSIVE', name: 'Prism Exclusive', type: 'seating', x: -22, y: 1, width: 11, height: 20 },
  { _id: 'demo-family', code: 'FAMILY', name: 'Prism Fam', type: 'seating', x: 22, y: 1, width: 11, height: 20 },
]

function VenueInquiry({ onClose }) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      await api.post('/feedback', {
        name: name.trim(),
        email: email.trim(),
        subject: 'Venue Booking Inquiry',
        message: details.trim(),
        category: 'venue',
      })
      setSent(true)
      toast?.success?.('Venue inquiry sent! Our team will follow up shortly.')
    } catch (err) {
      toast?.error?.(err?.message || 'Could not send venue inquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="venue-inquiry-title" className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5DAC8]">Venue team</p><h2 id="venue-inquiry-title" className="mt-2 text-2xl font-semibold text-white">Book the venue</h2></div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-white/60 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        {sent ? (
          <div className="py-8 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" /><h3 className="mt-4 text-lg font-semibold text-white">Request received</h3><p className="mt-2 text-sm text-white/55">The venue team will follow up about your event requirements.</p><button type="button" onClick={onClose} className="mt-6 rounded-full bg-[#E5DAC8] px-6 py-3 text-sm font-bold text-[#070D14]">Done</button></div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-white/80">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-white outline-none focus:border-[#E5DAC8]/60" placeholder="Your name" /></label>
            <label className="block text-sm font-medium text-white/80">Work email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-white outline-none focus:border-[#E5DAC8]/60" placeholder="you@company.com" /></label>
            <label className="block text-sm font-medium text-white/80">Event details<textarea required rows={3} value={details} onChange={(e) => setDetails(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none focus:border-[#E5DAC8]/60" placeholder="Dates, attendance and setup needs" /></label>
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E5DAC8] px-6 py-3 text-sm font-bold text-[#070D14] hover:bg-[#F2E8D8] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? (
                <>
                  <span className="shrink-0 h-3.5 w-3.5 rounded-full border-2 border-[#070D14]/30 border-t-[#070D14] animate-spin" />
                  <span>Sending Inquiry...</span>
                </>
              ) : (
                'Send venue inquiry'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function Venue() {
  const [events, setEvents] = useState(null)
  const [eventId, setEventId] = useState('')
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const demoSeats = useMemo(() => [], [])

  useEffect(() => {
    let active = true
    api.get('/events')
      .then(({ events: published = [] }) => {
        if (!active) return
        setEvents(published)
        setEventId((current) => current || published[0]?._id || '')
      })
      .catch(() => { if (active) setEvents([]) })
    return () => { active = false }
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <Seo
        title="3D Venue Explorer — Encore Grand Arena"
        description="Take an interactive 3D walkthrough of Encore Grand Arena, inspect seating zones including Prism Core, Prism Her, and Prism Exclusive, and book the venue."
        keywords="3D venue tour, Encore Grand Arena, seating map, exhibition hall, book event venue"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/venue"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Venue', path: '/venue' },
        ]}
      />
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-xs text-white/50"><Link to="/" className="hover:text-white">Home</Link><ChevronRight className="h-3 w-3" /><span className="text-[#E5DAC8]">Venue</span></nav>

        <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1A26]">
          <div className="relative min-h-[360px] overflow-hidden sm:min-h-[460px]">
            <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=85" alt="Concert venue and event stage" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070D14]/95 via-[#070D14]/65 to-[#070D14]/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070D14]/80 via-transparent to-transparent" />
            <div className="relative flex min-h-[360px] max-w-3xl flex-col justify-end p-6 sm:min-h-[460px] sm:p-10 lg:p-14">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">Encore · Live venue experience</span>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">Explore the venue from every angle</h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">Move from the drone overview to the stage, side and audience perspectives. Explore the dedicated Prism Her women’s seating area, then switch the venue between day, evening and night.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => document.getElementById('3d-tour')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] hover:bg-[#F2E8D8]"><Eye className="h-4 w-4" />Start 3D tour</button>
                <button type="button" onClick={() => setInquiryOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 text-xs font-semibold text-white hover:bg-white/10">Book this venue<ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 border-t border-white/10 bg-[#0B1520] p-5 sm:grid-cols-3 sm:p-6">
            <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-[#E5DAC8]" /><div><p className="text-xs text-white/45">Venue</p><p className="text-sm font-semibold">Encore Grand Arena</p></div></div>
            <div className="flex items-center gap-3"><Users className="h-5 w-5 text-[#E5DAC8]" /><div><p className="text-xs text-white/45">Seating</p><p className="text-sm font-semibold">Live event seat map</p></div></div>
            <div className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-[#E5DAC8]" /><div><p className="text-xs text-white/45">Experience</p><p className="text-sm font-semibold">Interactive · 360° · cinematic</p></div></div>
          </div>
        </section>

        <section id="3d-tour" className="mt-12 space-y-5">
          <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-end sm:justify-between">
            {events?.length > 1 && <label className="ml-auto flex flex-col gap-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">Event layout<select value={eventId} onChange={(event) => setEventId(event.target.value)} className="min-w-56 rounded-xl border border-white/10 bg-[#0E1A26] px-3 py-2 text-xs font-medium normal-case tracking-normal text-white outline-none focus:border-[#E5DAC8]/60">{events.map((event) => <option key={event._id} value={event._id}>{event.title}</option>)}</select></label>}
          </div>
          {eventId ? (
            <Suspense fallback={<VenueViewerSkeleton />}>
              <VenueExplorer key={eventId} eventId={eventId} initialView="3d" />
            </Suspense>
          ) : events === null ? <VenueViewerSkeleton /> : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5DAC8]/15 bg-[#E5DAC8]/[0.05] px-4 py-3 text-xs text-white/70">
                Preview model · sample seats are for viewing only; bookable seats appear when a published event layout is selected.
              </div>
              <div className="h-[640px] sm:h-[740px] w-full rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
                <VenueViewer3D sections={demoSections} seats={demoSeats} />
              </div>
            </div>
          )}
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Grand Arena', 'Concerts, keynote sessions and large-scale ceremonies'],
            ['Prism Core', 'Central premium seating with a direct stage view'],
            ['Prism Her', 'Dedicated women’s seating with a separate, clearly marked area'],
            ['Prism Exclusive', 'Private premium seating and accessible circulation'],
          ].map(([title, detail]) => <article key={title} className="rounded-2xl border border-white/10 bg-[#0E1A26] p-5"><span className="text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">Venue zone</span><h3 className="mt-2 font-display text-lg font-semibold text-white">{title}</h3><p className="mt-2 text-xs leading-relaxed text-white/55">{detail}</p></article>)}
        </section>

        <section className="mt-16 space-y-6">
          <div><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5DAC8]">Venue spaces</span><h2 className="mt-1 font-display text-2xl font-bold text-white">Halls, stages and event spaces</h2></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Hall A · Grand Arena', 'Main stage, concerts and keynotes', '14,000 guests', '18,500 m² · concert lighting · 4K stage screens'],
              ['Hall B · Expo Pavilion', 'Exhibitions, trade shows and demos', '8,000 guests', '14,500 m² · flexible exhibitor floor'],
              ['Hall C · Innovation Theatre', 'Breakout sessions and workshops', '4,500 guests', 'Tiered seating · broadcast-ready acoustics'],
              ['Hall D · Executive Suites', 'Premium lounges and private meetings', '1,200 guests', 'Private access · meeting rooms · concierge'],
            ].map(([name, role, capacity, specs]) => <article key={name} className="rounded-2xl border border-white/10 bg-[#0E1A26] p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">{role}</p><h3 className="mt-2 font-display text-lg font-semibold text-white">{name}</h3><p className="mt-3 text-sm font-semibold text-white/80">{capacity}</p><p className="mt-1 text-xs text-white/50">{specs}</p></article>)}
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Gross enclosed area', '85,000 m²'],
            ['Maximum daily capacity', '35,000 visitors'],
            ['Connectivity', '10 Gbps fiber · venue Wi-Fi'],
            ['Production', 'Stage rigging · lighting · LED walls'],
            ['Guest access', 'Entry gates · accessible routes'],
            ['Event operations', 'Loading access · back-of-house'],
          ].map(([label, value]) => <div key={label} className="rounded-xl border border-white/[0.08] bg-[#0E1A26] p-4"><p className="text-xs text-white/45">{label}</p><p className="mt-1 text-sm font-semibold text-white">{value}</p></div>)}
        </section>
      </main>
      <PublicFooter />
      {inquiryOpen && <VenueInquiry onClose={() => setInquiryOpen(false)} />}
    </div>
  )
}
