import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Building2,
  CheckCircle2,
  HelpCircle,
  Headphones,
  Globe,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import { api } from '@/lib/api'
import Seo from '@/components/common/Seo'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'

export default function Contact() {
  const { user } = useAuth()
  const toast = useToast()
  const [formSent, setFormSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [department, setDepartment] = useState('organizer')
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      await api.post('/feedback', { ...formData, category: department })
      setFormSent(true)
      toast?.success?.('Your inquiry has been delivered! Our team will respond shortly.')
    } catch (err) {
      toast?.error?.(err?.message || 'Could not send your inquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const departments = [
    {
      id: 'organizer',
      title: 'Organizer Venue Leasing',
      email: 'organizers@encore.dev',
      phone: '+1 (800) 420-3620',
      desc: 'Inquire about event licensing, multi-hall buyouts, ticketing fee structures, and customized platform white-labeling.',
      sla: 'Guaranteed response within 2 hours',
    },
    {
      id: 'exhibitor',
      title: 'Exhibitor Booth Operations',
      email: 'exhibitors@encore.dev',
      phone: '+1 (800) 420-3621',
      desc: 'Assistance with booth permit applications, heavy equipment roll-in logistics, electrical drops, and B2B meeting suite setups.',
      sla: 'Dedicated exhibitor concierge desk',
    },
    {
      id: 'attendee',
      title: 'VIP Attendee Concierge',
      email: 'vip@encore.dev',
      phone: '+1 (800) 420-3622',
      desc: 'Digital badge retrieval, executive ticket pass upgrades, accessibility accommodations, and partner hotel bookings.',
      sla: 'Active 24/7 during event days',
    },
    {
      id: 'press',
      title: 'Media & Global Press',
      email: 'press@encore.dev',
      phone: '+1 (800) 420-3623',
      desc: 'Accreditation passes for journalists, press broadcast lounge credentials, executive interview scheduling, and media kits.',
      sla: 'Direct press officer response',
    },
  ]

  const offices = [
    {
      city: 'Dubai Flagship Hub',
      address: 'Level 42, DIFC Innovation Tower, Dubai, UAE',
      phone: '+971 4 312 8900',
      hours: 'Sun – Thu: 8:00 AM – 7:00 PM GST',
      tz: 'UTC+4',
    },
    {
      city: 'London Operations',
      address: '25 Bank Street, Canary Wharf, London E14 5JP, UK',
      phone: '+44 20 7946 0920',
      hours: 'Mon – Fri: 8:30 AM – 6:30 PM GMT',
      tz: 'UTC+0',
    },
    {
      city: 'Singapore APAC',
      address: 'Marina Bay Financial Centre, Tower 2, Singapore',
      phone: '+65 6789 2100',
      hours: 'Mon – Fri: 9:00 AM – 6:30 PM SGT',
      tz: 'UTC+8',
    },
    {
      city: 'New York Executive',
      address: '575 Fifth Avenue, 28th Floor, New York, NY 10017',
      phone: '+1 212 555 0198',
      hours: 'Mon – Fri: 8:30 AM – 6:30 PM EST',
      tz: 'UTC-5',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <Seo
        title="Contact & Executive Concierge — Encore"
        description="Reach Encore's dedicated teams for organizer venue leasing, exhibitor booth operations, VIP attendee concierge, and global press inquiries."
        keywords="contact Encore, event venue leasing, exhibitor support, VIP concierge, press desk"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/contact"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-8 lg:p-12">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
              <Sparkles className="h-3 w-3" />
              Executive Concierge & Inquiries
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              We Are Here to Assist Your Event Journey
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
              Connect directly with our dedicated teams across venue leasing, exhibitor booth operations, VIP delegate concierges, and global press desks.
            </p>
          </div>
        </div>

        {/* Specialized Department Cards */}
        <section className="mt-12 space-y-4">
          <div className="px-1">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">Department Routing</span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Select Your Dedicated Contact Channel</h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((dep) => (
              <div
                key={dep.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6 transition-all hover:border-white/[0.15]"
              >
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-[#E5DAC8] uppercase block">
                    {dep.sla}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-white">{dep.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/50">{dep.desc}</p>
                </div>

                <div className="mt-6 border-t border-white/[0.06] pt-4 space-y-1.5 text-xs">
                  <a href={`mailto:${dep.email}`} className="font-semibold text-white/90 hover:text-[#E5DAC8] block flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#E5DAC8]" />
                    <span>{dep.email}</span>
                  </a>
                  <a href={`tel:${dep.phone}`} className="text-white/50 hover:text-white block flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-white/40" />
                    <span>{dep.phone}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Form & Support Dispatch */}
        <section className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Message Form */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-8 lg:col-span-7">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Send Us an Encrypted Dispatch</h2>
            <p className="mt-1 text-xs text-white/50">Our coordinators route your message directly to the on-duty department manager.</p>

            {formSent ? (
              <div className="mt-8 rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#10B981]" />
                <h3 className="mt-4 font-display text-xl font-bold text-white">Dispatch Transmitted</h3>
                <p className="mt-2 text-xs text-white/70 max-w-sm mx-auto">
                  Thank you, {formData.name || 'valued partner'}. Your inquiry has been routed to the {department.toUpperCase()} operations queue. You will receive an email confirmation with ticket tracking.
                </p>
                <button
                  onClick={() => setFormSent(false)}
                  className="mt-6 rounded-full bg-[#E5DAC8] px-6 py-2.5 text-xs font-bold text-[#070D14]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-white/70 block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Marcus Vance"
                      className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#E5DAC8]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-white/70 block mb-1">Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="marcus@company.com"
                      className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#E5DAC8]/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-white/70 block mb-1">Routing Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      style={{ colorScheme: 'dark', backgroundColor: '#0A131F', color: '#E5DAC8' }}
                      className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A131F] px-3.5 text-xs text-[#E5DAC8] focus:border-[#E5DAC8]/60 focus:outline-none"
                    >
                      <option value="organizer">Organizer Venue Leasing & Dates</option>
                      <option value="exhibitor">Exhibitor Booth Logistics</option>
                      <option value="attendee">VIP Attendee & Badging Concierge</option>
                      <option value="press">Global Press & Media Credentials</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-white/70 block mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="e.g. Multi-hall booking for Q3 2026"
                      className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#E5DAC8]/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-white/70 block mb-1">Detailed Message</label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Provide details about your expected attendance numbers, target dates, or specific booth requirements..."
                    className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#E5DAC8]/60 focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5DAC8] px-7 text-xs font-bold text-[#070D14] hover:bg-[#F2E8D8] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-md"
                  >
                    {submitting ? (
                      <>
                        <span className="shrink-0 h-3.5 w-3.5 rounded-full border-2 border-[#070D14]/30 border-t-[#070D14] animate-spin" />
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Quick FAQ / Knowledge Base Box */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-8">
              <HelpCircle className="h-10 w-10 text-[#E5DAC8]" />
              <h3 className="mt-4 font-display text-lg font-bold text-white">Need an Instant Answer?</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/60">
                Most common questions regarding digital pass issuance, exhibitor booth electrical specifications, and organizer payouts are answered in our Knowledge Base.
              </p>
              <Link
                to="/help"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08]"
              >
                <span>Browse Help & FAQ Center</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] to-[#0A2433] p-8">
              <Headphones className="h-10 w-10 text-[#10B981]" />
              <h3 className="mt-4 font-display text-lg font-bold text-white">Active Event Hotline</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/60">
                For attendees and exhibitors currently on-site at any certified Encore arena, call our expedited operations desk:
              </p>
              <p className="mt-3 font-display text-lg font-bold text-[#E5DAC8]">+1 (800) ENCORE-LIVE</p>
              <p className="text-[11px] text-white/40">Available 24 hours on all published event dates.</p>
            </div>
          </div>
        </section>

        {/* Global Office Locations */}
        <section className="mt-16 space-y-6">
          <div className="px-1">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#E5DAC8] uppercase">Global Presence</span>
            <h2 className="font-display text-2xl font-bold text-white">Our International Operating Centers</h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {offices.map((off) => (
              <div key={off.city} className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6">
                <span className="rounded bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 text-[9px] font-bold text-[#E5DAC8]">
                  {off.tz}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-white">{off.city}</h3>
                <p className="mt-2 text-xs text-white/50 leading-relaxed">{off.address}</p>

                <div className="mt-4 border-t border-white/[0.06] pt-3 text-xs space-y-1">
                  <p className="text-white/80 font-medium">{off.phone}</p>
                  <p className="text-white/40 text-[11px]">{off.hours}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
