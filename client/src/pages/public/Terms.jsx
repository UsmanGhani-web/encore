import PublicPage from '@/components/layout/PublicPage'
import Seo from '@/components/common/Seo'
import { FileText, Shield, AlertCircle, Building2, Scale, CheckCircle2 } from 'lucide-react'

const sections = [
  {
    icon: Building2,
    title: '1. Account Eligibility & Role Responsibilities',
    body: `By creating an account on Encore, you agree to provide authentic and verifiable credentials:
• Organizer Accounts: Subject to manual administrative review and identity verification before event publication privileges are granted.
• Exhibitor Accounts: Entitled to submit commercial booth applications, request technical permits, and engage in authorized B2B attendee communications.
• Attendee Accounts: Entitled to reserve ticket passes, curate personal agendas, and participate in session Q&A.`,
  },
  {
    icon: FileText,
    title: '2. Content Submission & Intellectual Property',
    body: `You retain ownership of any media, logos, presentation decks, or exhibitor descriptions uploaded to Encore. However, you grant Encore a limited license to display and distribute this content strictly for event marketing and floor plan visualization. Submitted materials must not infringe third-party patents, copyrights, or trade secrets.`,
  },
  {
    icon: Scale,
    title: '3. Booth Reservations & Capacity Enforcement',
    body: `• Booth allocations and session capacities are enforced automatically server-side.
• An exhibitor booth application does not constitute a guaranteed reservation until approved by the event organizer.
• Organizers retain discretion over booth curation to maintain safety compliance and industry alignment within specific halls.`,
  },
  {
    icon: Shield,
    title: '4. Ticketing, Payments & Refund Policies',
    body: `• Ticket fees are established by individual event organizers.
• Encore facilitates secure merchant payment processing.
• Refund requests are governed by the specific terms set forth by each event's organizer, accessible on the respective Event Details page.`,
  },
  {
    icon: AlertCircle,
    title: '5. Platform Availability & Technical SLA',
    body: `We maintain high-availability cloud architecture with target 99.9% uptime. Scheduled maintenance windows are communicated in advance. Encore is not liable for disruptions caused by external transit interruptions, force majeure events, or local network outages.`,
  },
  {
    icon: CheckCircle2,
    title: '6. Governing Law & Dispute Resolution',
    body: `These Terms of Service are governed by international commercial arbitration standards. For inquiries regarding contracts or enterprise licensing agreements, contact legal@encore.dev. Last updated October 2026.`,
  },
]

export default function Terms() {
  return (
    <PublicPage
      title="Terms of Service & Platform Guidelines"
      subtitle="The contractual framework governing participation across Encore events and workspaces."
    >
      <Seo
        title="Terms of Service & Platform Guidelines"
        description="Review the contractual terms governing Encore accounts, organizer approvals, exhibitor booth reservations, ticketing, refund policies, and platform SLA."
        keywords="Encore terms of service, event platform terms, exhibitor booth guidelines, ticketing refund policy, organizer agreement"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/terms"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms' },
        ]}
      />
      <div className="space-y-6">
        {sections.map((s) => {
          const Icon = s.icon
          return (
            <div
              key={s.title}
              className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-6 lg:p-7 transition-all hover:border-white/[0.12]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8]">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">{s.title}</h2>
              </div>
              <div className="mt-4 whitespace-pre-line text-xs sm:text-sm leading-relaxed text-white/65 pl-12">
                {s.body}
              </div>
            </div>
          )
        })}
      </div>
    </PublicPage>
  )
}
