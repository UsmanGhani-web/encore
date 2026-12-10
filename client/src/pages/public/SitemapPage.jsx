import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Map, Calendar, Building2, Info, Mail, HelpCircle, Shield, FileText, LogIn, UserPlus, ExternalLink } from 'lucide-react'
import Seo from '@/components/common/Seo'

const SECTIONS = [
  {
    label: 'Explore Summits',
    icon: Calendar,
    links: [
      { to: '/', label: 'Homepage', desc: 'Platform landing page' },
      { to: '/events', label: 'Browse Events', desc: 'All public summits & exhibitions' },
    ],
  },
  {
    label: 'Exhibitors & Venue',
    icon: Building2,
    links: [
      { to: '/exhibitors', label: 'Exhibitor Showcase', desc: 'Companies & brands exhibiting' },
      { to: '/venue', label: 'Venue Explorer', desc: 'Interactive floor plans & halls' },
    ],
  },
  {
    label: 'Help & Community',
    icon: HelpCircle,
    links: [
      { to: '/help', label: 'Help & FAQ', desc: 'Common questions answered' },
      { to: '/contact', label: 'Contact Us', desc: 'Get in touch with our team' },
      { to: '/about', label: 'About Encore', desc: 'Our mission & story' },
    ],
  },
  {
    label: 'Authentication',
    icon: LogIn,
    links: [
      { to: '/login', label: 'Sign In', desc: 'Log into your Encore account' },
      { to: '/register', label: 'Create Account', desc: 'Join Encore for free' },
    ],
  },
  {
    label: 'Legal & Corporate',
    icon: Shield,
    links: [
      { to: '/privacy', label: 'Privacy Policy', desc: 'How we handle your data' },
      { to: '/terms', label: 'Terms of Service', desc: 'Platform usage terms' },
    ],
  },
]

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.23, 1, 0.32, 1] } },
}

export default function SitemapPage() {
  return (
    <>
      <Seo
        title="Sitemap | Encore"
        description="Complete map of all public pages on the Encore event management platform."
        canonical="https://encore.events/sitemap"
        robots="index, follow"
      />

      <div className="min-h-screen bg-[#070D14] text-[#E5DAC8] px-4 py-16">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="mb-12 text-center"
          >
            <div className="inline-flex items-center gap-2 mb-4 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-4 py-1.5">
              <Map className="h-4 w-4 text-[#DF9638]" />
              <span className="text-xs font-semibold tracking-widest uppercase text-[#DF9638]">Site Map</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white mb-3">
              Everything on <span className="text-[#DF9638]">Encore</span>
            </h1>
            <p className="text-white/50 text-base max-w-md mx-auto">
              A complete directory of all public pages on the platform.
            </p>
          </motion.div>

          {/* Sections grid */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="visible"
            className="grid gap-6 sm:grid-cols-2"
          >
            {SECTIONS.map((section) => {
              const Icon = section.icon
              return (
                <motion.div
                  key={section.label}
                  variants={item}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DF9638]/10 border border-[#DF9638]/20">
                      <Icon className="h-4 w-4 text-[#DF9638]" />
                    </div>
                    <h2 className="font-semibold text-white text-sm tracking-wide uppercase">
                      {section.label}
                    </h2>
                  </div>

                  <ul className="space-y-3">
                    {section.links.map((link) => (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          className="group flex items-start justify-between gap-3 rounded-xl p-3 transition-colors hover:bg-white/[0.05]"
                        >
                          <div>
                            <p className="text-sm font-medium text-white/90 group-hover:text-[#DF9638] transition-colors">
                              {link.label}
                            </p>
                            <p className="text-xs text-white/40 mt-0.5">{link.desc}</p>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-white/20 group-hover:text-[#DF9638]/60 mt-0.5 flex-shrink-0 transition-colors" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Machine-readable sitemap link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-10 text-center"
          >
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-white/30 hover:text-[#DF9638]/70 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              View XML Sitemap for search engines
            </a>
          </motion.div>
        </div>
      </div>
    </>
  )
}
