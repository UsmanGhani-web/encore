import PublicPage from '@/components/layout/PublicPage'
import Seo from '@/components/common/Seo'
import { Shield, Lock, Eye, FileText, Database, CheckCircle2 } from 'lucide-react'

const sections = [
  {
    icon: Database,
    title: '1. Information We Collect & Process',
    body: `We collect essential information to provide our event orchestration services:
• Account Credentials: Your full legal name, verified business email, organization name, role (Admin, Organizer, Exhibitor, or Attendee), and hashed security credentials.
• Transaction & Reservation Data: Ticketing tier selections, booth assignments, session registrations, and encrypted payment processor tokens (raw card numbers are never stored on Encore servers).
• Operational & Interaction Data: Messages sent via the exhibitor-organizer communication portal, session feedback, and audit activity logs.`,
  },
  {
    icon: Eye,
    title: '2. Purpose of Data Utilization',
    body: `We process data solely to execute platform workflows:
• Generating digital encrypted QR attendee badges and managing physical access control at venue gates.
• Synchronizing exhibitor booth applications with interactive real-time floor plans and enforcing capacity rules.
• Delivering real-time push notifications regarding schedule alterations, speaker announcements, and emergency venue advisories.
• Fulfilling SOC-2 Type II audit compliance obligations for commercial exhibition transactions.`,
  },
  {
    icon: Lock,
    title: '3. Data Sharing & Disclosure Boundaries',
    body: `Encore maintains strict data segregation principles:
• Event Organizers receive attendee lists only for delegates registered for their specific events.
• Exhibitors receive contact information solely when an attendee explicitly requests a B2B meeting or scans their badge at an exhibition booth kiosk.
• We do not sell, rent, or monetize personal user data to third-party data brokers or advertising networks.`,
  },
  {
    icon: Shield,
    title: '4. Security Architecture & Encryption',
    body: `All platform infrastructure is engineered according to enterprise security standards:
• Data in transit is secured via TLS 1.3 encryption.
• Sensitive database attributes are encrypted at rest with AES-256.
• Password hashing employs multi-round salted bcrypt.
• Sessions use HTTP-only, Secure, SameSite cookies with cryptographically signed JSON Web Tokens (JWT).`,
  },
  {
    icon: FileText,
    title: '5. GDPR & CCPA Rights',
    body: `Regardless of your jurisdiction, you retain full rights over your data:
• Right to Access: You may request a complete export of all data associated with your profile.
• Right to Rectification: You can update profile details at any time in your Account Settings.
• Right to Erasure: You may request deletion of your account and personal identifiers by contacting privacy@encore.dev.`,
  },
  {
    icon: CheckCircle2,
    title: '6. Data Retention & Policy Updates',
    body: `Account and transaction records are preserved for the active duration of your account and statutory commercial compliance periods. This privacy policy was last updated in October 2026. Material amendments will be notified via email or dashboard alert.`,
  },
]

export default function Privacy() {
  return (
    <PublicPage
      title="Privacy Policy & Data Protection"
      subtitle="Comprehensive disclosures regarding how Encore secures, processes, and protects your information."
    >
      <Seo
        title="Privacy Policy & Data Protection"
        description="Read Encore's privacy policy covering data collection, encrypted QR badges, sharing boundaries, TLS 1.3 and AES-256 security, and your GDPR and CCPA rights."
        keywords="Encore privacy policy, event data protection, GDPR event platform, CCPA rights, encrypted attendee data, SOC-2 security"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/privacy"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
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
