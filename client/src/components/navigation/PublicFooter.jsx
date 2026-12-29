import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LogoFull } from '@/components/common/Logo'
import { Check, Mail } from 'lucide-react'
import { api } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'

const YEAR = new Date().getFullYear()

// Custom Telegram Paper Plane Icon
const TelegramPlaneIcon = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .37z" />
  </svg>
)

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
)

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231z" />
  </svg>
)

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const YoutubeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
)

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Browse events', to: '/events' },
      { label: 'Venue 3D Tours', to: '/venue' },
      { label: 'Exhibitor Directory', to: '/exhibitors' },
      { label: 'About Encore', to: '/about' },
    ],
  },
  {
    title: 'Workspaces',
    links: [
      { label: 'Organizer Portal', to: '/organizer' },
      { label: 'Exhibitor Hub', to: '/exhibitor' },
      { label: 'Attendee Portal', to: '/attendee' },
      { label: 'Events Calendar', to: '/events' },
    ],
  },
  {
    title: 'Company & Support',
    links: [
      { label: 'Help & FAQ', to: '/help' },
      { label: 'Contact Team', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
]

/**
 * Luxury Newsletter — Compact Column with Telegram Paper Plane 360° Orbital Animation
 */
function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [orbiting, setOrbiting] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !isValidEmail(email)) {
      setError('Please provide a valid email.')
      toast?.error?.('Please enter a valid email address.')
      return
    }

    setError('')
    setOrbiting(true)

    try {
      const res = await api.post('/newsletter', { email })
      setOrbiting(false)
      if (res?.alreadySubscribed) {
        const msg = res?.message || 'This email is already registered in the newsletter.'
        setError(msg)
        toast?.info?.(msg, { title: 'Already Subscribed' })
        return
      }
      setSubscribed(true)
      setEmail('')
      toast?.success?.(res?.message || 'Subscribed! Welcome to Encore Dispatch.')
      setTimeout(() => {
        setSubscribed(false)
      }, 4500)
    } catch (err) {
      setOrbiting(false)
      const msg = err?.message || 'Could not subscribe right now. Please try again.'
      setError(msg)
      if (err?.status === 409) {
        toast?.info?.(msg, { title: 'Already Subscribed' })
      } else {
        toast?.error?.(msg, { title: 'Subscription Failed' })
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex h-1.5 w-1.5 rounded-full bg-[#DF9638]" />
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#E5DAC8] uppercase">
          Encore Dispatch
        </p>
      </div>

      <p className="text-xs leading-relaxed text-white/55">
        Curated keynote drops, VIP passes, and exhibition floor updates.
      </p>

      {subscribed ? (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300"
        >
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>You're subscribed! Check your inbox soon.</span>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="relative flex items-center">
            <Mail className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-white/35" />
            <input
              id="footer-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              placeholder="Your email address..."
              className="h-9 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-9 pr-11 text-xs text-white placeholder:text-white/30 transition-all focus:border-[#E5DAC8]/60 focus:bg-white/[0.07] focus:outline-none"
            />

            {/* Telegram-style Circular Orbit Paper Plane Button */}
            <div className="absolute right-1">
              <button
                type="submit"
                disabled={orbiting}
                aria-label="Subscribe"
                className="group relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#E5DAC8] text-[#070D14] shadow-sm transition hover:bg-[#F2E8D8] active:scale-95 disabled:cursor-wait"
              >
                {orbiting ? (
                  <motion.div
                    key="orbiting-plane"
                    initial={{ rotate: 0, x: 0, y: 0, scale: 1 }}
                    animate={{
                      rotate: [0, 90, 180, 270, 360],
                      x: [0, 16, 0, -16, 0],
                      y: [0, -14, 0, 14, 0],
                      scale: [1, 1.25, 0.85, 1.2, 1],
                    }}
                    transition={{
                      duration: 1.05,
                      ease: 'easeInOut',
                    }}
                    className="flex items-center justify-center"
                  >
                    <TelegramPlaneIcon className="h-3.5 w-3.5 text-[#070D14]" />
                  </motion.div>
                ) : (
                  <TelegramPlaneIcon className="h-3.5 w-3.5 text-[#070D14] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                )}
              </button>
            </div>
          </div>

          {error && <p className="text-[10px] text-rose-400">{error}</p>}
          <p className="text-[10px] text-white/35">Zero spam. Unsubscribe anytime.</p>
        </form>
      )}
    </div>
  )
}

export default function PublicFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#070D14] text-white">
      {/* Decorative luxury hairline accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E5DAC8]/40 to-transparent"
      />
      
      {/* Subtle ambient glow in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 h-64 w-[600px] rounded-full bg-[#0E4B5E]/15 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-10 pb-8 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block">
              <div style={{ height: 'clamp(28px, 4.5vw, 40px)' }} className="flex items-center">
                <LogoFull tone="light" className="h-full w-auto" />
              </div>
            </Link>
            <p className="mt-3.5 max-w-sm text-xs leading-relaxed text-white/55">
              The premier platform for global summits, exhibitions, and immersive conventions. 
              Architected for organizers, exhibitors, and attendees.
            </p>

            {/* Social media icons — modern, high-contrast buttons */}
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { icon: TwitterIcon, label: 'X (Twitter)', href: 'https://twitter.com' },
                { icon: FacebookIcon, label: 'Facebook', href: 'https://facebook.com' },
                { icon: InstagramIcon, label: 'Instagram', href: 'https://instagram.com' },
                { icon: YoutubeIcon, label: 'YouTube', href: 'https://youtube.com' },
              ].map((s) => {
                const Icon = s.icon
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/60 transition-all hover:border-[#E5DAC8]/40 hover:bg-[#E5DAC8]/10 hover:text-white hover:scale-105 active:scale-95"
                  >
                    <Icon />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Links columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#E5DAC8] uppercase">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-xs text-white/60 transition-colors hover:text-[#E5DAC8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter column */}
          <div className="md:col-span-2 lg:col-span-1">
            <NewsletterSignup />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/40">
            © {YEAR} Encore Events Global Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-white/40">
            <Link to="/privacy" className="hover:text-white/80">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white/80">Terms of Service</Link>
            <Link to="/help" className="hover:text-white/80">Security & SLA</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
