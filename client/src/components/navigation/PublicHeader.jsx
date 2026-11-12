import { useState, useCallback, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Menu, X, Compass, MapPin, CalendarDays, Award, ChevronDown,
  HelpCircle, Mail, Ticket, Home, Users, User, Building2, LayoutDashboard,
  Search, Bookmark, Bell, Sparkles
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'
import { LogoLockup } from '@/components/common/Logo'
import Button from '@/components/common/Button'
import GlobalSearch from '@/components/navigation/GlobalSearch'
import { useCart } from '@/context/CartContext'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import clsx from 'clsx'

const ctaBase =
  'inline-flex select-none items-center justify-center font-semibold transition-all duration-[120ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5DAC8]'

function ExpandableSearch({ onSearchToggle }) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState('')
  const navigate = useNavigate()
  const searchRef = useRef(null)

  function handleSearch(e) {
    e.preventDefault()
    if (val.trim()) {
      navigate(`/events?search=${encodeURIComponent(val.trim())}`)
      setOpen(false)
      setVal('')
    }
  }

  const toggleOpen = () => {
    const next = !open
    setOpen(next)
    onSearchToggle?.(next)
  }

  return (
    <div ref={searchRef} onMouseLeave={() => { if (!val) { setOpen(false); onSearchToggle?.(false) } }} className="relative flex items-center">
      <AnimatePresence initial={false}>
        {open ? (
          <motion.form onSubmit={handleSearch} initial={{ width: 36, opacity: 0 }} animate={{ width: 200, opacity: 1 }} exit={{ width: 36, opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="flex items-center overflow-hidden rounded-full border border-white/20 bg-[#0E1A26]/95 shadow-xl backdrop-blur-xl">
            <input type="text" autoFocus value={val} onChange={(e) => setVal(e.target.value)} placeholder="Search events, venues..." className="h-8.5 w-full bg-transparent pl-3.5 pr-2 text-xs text-white placeholder:text-white/40 outline-none" />
            <button type="submit" className="flex h-8.5 w-8.5 shrink-0 items-center justify-center text-[#E5DAC8] hover:text-white"><Search className="h-3.5 w-3.5" /></button>
          </motion.form>
        ) : (
          <button type="button" onClick={toggleOpen} aria-label="Open search bar" className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white hover:border-[#E5DAC8]/40">
            <Search className="h-3.5 w-3.5" />
          </button>
        )}
      </AnimatePresence>
    </div>
  )
}

function CredentialActions({ stacked = false, onNavigate }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (user) {
    const basePath = roleMeta[user.role]?.base || '/'

    return (
      <Link to={basePath} onClick={onNavigate} className="inline-flex">
        <Button variant="brand" size={stacked ? 'md' : 'sm'} className={clsx(stacked ? 'w-full' : 'h-8.5 rounded-full px-4 text-xs font-bold', 'bg-[#E5DAC8] text-[#070D14]', 'hover:shadow-[0_0_20px_rgba(229,218,200,0.3)]', ctaBase)}>
          <Users className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
          <span className="hidden xs:inline">{user?.name?.split(' ')[0] || 'Member'}</span>
          <ChevronDown className="h-3 w-3 hidden xs:block" />
        </Button>
      </Link>
    )
  }

  if (stacked) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <Link to="/login" onClick={onNavigate} className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] py-2.5 text-xs font-semibold text-white/75 hover:bg-white/10">
          <User className="h-3.5 w-3.5" strokeWidth={1.75} />
          Sign in
        </Link>
        <Link to="/register" onClick={onNavigate} className="flex items-center justify-center gap-2 rounded-xl bg-[#E5DAC8] py-2.5 text-xs font-bold text-[#070D14] hover:bg-[#F2E8D8]">
          Join
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <Link to="/login" onClick={onNavigate} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:bg-white/[0.08] hover:text-white">
        <User className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
      <Link to="/register" onClick={onNavigate} className="flex items-center gap-1.5 rounded-full bg-[#E5DAC8] px-3 py-1.5 text-xs font-bold text-[#070D14] transition-all hover:bg-[#F2E8D8] hover:shadow-[0_0_15px_rgba(229,218,200,0.3)]">
        <User className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden sm:inline">Join</span>
      </Link>
    </div>
  )
}

export default function PublicHeader() {
  const { user } = useAuth()
  const { count } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [openMenu, setOpenMenu] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const navRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const closeMenus = useCallback(() => { setMobileOpen(false); setOpenMenu(null) }, [])

  const leftMenus = [
    { label: 'Events', icon: CalendarDays, to: '/events' },
    { label: 'Venues', icon: Building2, to: '/venue' },
    { label: 'Exhibitors', icon: Compass, to: '/exhibitors' },
  ]

  const rightMenus = [
    { label: 'Companies', groups: [
      { title: 'Venues', links: [
        { to: '/venue', icon: Building2, label: 'All Venues' },
      ]},
      { title: 'Business', links: [
        { to: '/about', icon: Home, label: 'Our Story' },
        { to: '/help', icon: HelpCircle, label: 'Help & FAQ' },
        { to: '/contact', icon: Mail, label: 'Contact' },
      ]},
    ]},
  ]

  return (
    <header className="sticky top-0 z-50 px-3 py-2 sm:px-6 pointer-events-none">
      <MotionConfig transition={{ duration: 0.22, ease: 'easeOut' }}>
        <div className={clsx('pointer-events-auto relative mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border px-4 transition-all duration-300', scrolled ? 'h-13 border-white/[0.14] bg-[#070D14]/92 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.85)] backdrop-blur-2xl' : 'h-15 border-white/[0.09] bg-[#070D14]/80 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)] backdrop-blur-xl')}>
        <div className="flex items-center gap-2 sm:gap-3">
          <button type="button" onClick={() => setMobileOpen(!mobileOpen)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:bg-white/10 md:hidden" aria-label="Toggle navigation">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav className="flex items-center gap-0.5 sm:gap-2 overflow-hidden">
            {leftMenus.map((item) => (
              <NavLink key={item.label} to={item.to} onClick={closeMenus} className={({ isActive }) => clsx('flex shrink-0 items-center gap-1.5 px-1.5 py-1 rounded-full transition-colors hidden sm:inline-flex lg:px-3 lg:py-1.5 hover:bg-white/[0.07] hover:text-white', isActive && 'bg-white/[0.1] text-white font-semibold')}>
                <item.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                <span className="hidden lg:inline">{item.label}</span>
              </NavLink>
            ))}
          </nav>

        </div>

        {/* Centered logo - shifts when search opens */}
        <motion.div
          animate={{ x: searchOpen ? -60 : 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <Link to={user ? "/?browse=true" : "/"} onClick={closeMenus} aria-label="Encore Home" className="pointer-events-auto block">
            <LogoLockup tone="light" className="h-6 w-auto shrink-0 sm:h-7 md:h-8" />
          </Link>
        </motion.div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <nav className="hidden items-center md:flex">
            {rightMenus.map((item) => {
              const isOpen = openMenu === item.label
              return (
                <div key={item.label} className="relative">
                  <button type="button" onClick={() => setOpenMenu(isOpen ? null : item.label)} aria-expanded={isOpen} className={clsx('flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white', isOpen && 'bg-white/[0.08] text-white')}>
                    <span>{item.label}</span>
                    <ChevronDown className={clsx('h-3 w-3 transition-transform duration-200', isOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }} className="absolute right-0 top-full z-50 mt-1.5 min-w-[200px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0E1A26]/95 p-2 shadow-2xl backdrop-blur-xl">
                        {item.groups.map((group) => (
                          <div key={group.title} className="py-1">
                            <p className="px-3 pb-1 text-[9px] font-bold tracking-[0.18em] uppercase text-[#DF9638]">{group.title}</p>
                            {group.links.map((link) => (
                              <Link key={link.to + link.label} to={link.to} onClick={closeMenus} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white">
                                {link.icon && <link.icon className="h-3.5 w-3.5 shrink-0 text-white/40" strokeWidth={1.75} />}
                                <span>{link.label}</span>
                              </Link>
                            ))}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </nav>

          <Link to="/cart" onClick={closeMenus} className={clsx('flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1.5 text-xs font-semibold transition hover:border-[#E5DAC8]/40 hover:bg-white/[0.08]', 'hidden sm:inline-flex sm:px-3 sm:py-1.5')}>
            <Ticket className="h-3.5 w-3.5 text-[#E5DAC8]" />
            <span className="hidden sm:inline">Tickets</span>
            {count > 0 && <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DF9638] px-1 text-[9px] font-bold text-[#070D14]"><AnimatedNumber value={count} /></span>}
          </Link>

          <div className="hidden shrink-0 sm:block"><ExpandableSearch onSearchToggle={setSearchOpen} /></div>

          <div className="hidden shrink-0 md:flex md:items-center md:gap-2">
            <CredentialActions onNavigate={closeMenus} />
          </div>

          <div className="flex flex-col items-center gap-1 sm:hidden">
            <CredentialActions stacked onNavigate={closeMenus} />
          </div>
        </div>
      </div>
      </MotionConfig>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className="pointer-events-auto border-t border-white/[0.08] bg-[#070D14] px-5 py-6 md:hidden">
            <div className="mb-4"><GlobalSearch publicHeader /></div>
            <div className="space-y-4">
              <div><p className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638] mb-2">Explore</p><div className="grid grid-cols-2 gap-2">
                <Link to="/events" onClick={closeMenus} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2.5 text-xs text-white"><CalendarDays className="h-4 w-4 text-[#E5DAC8]" /><span>Events</span></Link>
                <Link to="/venue" onClick={closeMenus} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2.5 text-xs text-white"><Building2 className="h-4 w-4 text-[#E5DAC8]" /><span>3D Venues</span></Link>
                <Link to="/exhibitors" onClick={closeMenus} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2.5 text-xs text-white"><Compass className="h-4 w-4 text-[#E5DAC8]" /><span>Exhibitors</span></Link>
                <Link to="/cart" onClick={closeMenus} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2.5 text-xs text-white"><Ticket className="h-4 w-4 text-[#E5DAC8]" /><span>Tickets ({count})</span></Link>
              </div></div>
              <div><p className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638] mb-2">Company</p><div className="space-y-1">
                <Link to="/about" onClick={closeMenus} className="block rounded-lg px-2 py-1.5 text-xs text-white/70 hover:text-white">Our Story</Link>
                <Link to="/help" onClick={closeMenus} className="block rounded-lg px-2 py-1.5 text-xs text-white/70 hover:text-white">Help & FAQ</Link>
                <Link to="/contact" onClick={closeMenus} className="block rounded-lg px-2 py-1.5 text-xs text-white/70 hover:text-white">Contact Us</Link>
              </div></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
