import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Home, User, Search, CalendarDays, Settings } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const MENU_ITEMS = [
  { icon: Home, label: 'Home', to: '/' },
  { icon: User, label: 'Profile', to: '/attendee' },
  { icon: Search, label: 'Search', to: '/events', state: { focusSearch: true } },
  { icon: CalendarDays, label: 'Calendar', to: '/attendee/browse-schedule' },
  { icon: Settings, label: 'Settings', to: '/attendee/settings' },
]

const ARC_RADIUS = 100
const START_ANGLE = Math.PI      // 180° (left)
const END_ANGLE = Math.PI / 2    // 90° (top)

export function FloatingMenu() {
  const [open, setOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password', '/auth'].some((path) => location.pathname.startsWith(path))

  useEffect(() => {
    const checkModals = () => {
      const dialog = document.querySelector('[role="dialog"]')
      const hasOverflowHidden = document.body.classList.contains('overflow-hidden') || document.body.style.overflow === 'hidden'
      setIsModalOpen(Boolean(dialog || hasOverflowHidden))
    }

    const observer = new MutationObserver(checkModals)
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    checkModals()

    return () => observer.disconnect()
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => { if (isModalOpen) setOpen(false) }, [isModalOpen])

  const isDashboard = user && ['/attendee', '/organizer', '/exhibitor', '/admin', '/user'].some((path) => location.pathname.startsWith(path))

  if (isAuthPage || isModalOpen) return null

  // Compute equal arc positions (Top-Left semi-circle) so items never overlap
  const arcItems = MENU_ITEMS.map((item, index) => {
    const count = MENU_ITEMS.length
    const angle = count > 1 ? START_ANGLE + (index / (count - 1)) * (END_ANGLE - START_ANGLE) : START_ANGLE
    const x = Math.cos(angle) * ARC_RADIUS
    const y = -Math.sin(angle) * ARC_RADIUS
    return { ...item, x, y }
  })

  return (
    <div
      className={`fixed ${isDashboard ? 'bottom-24' : 'bottom-8'} right-8 z-[9999] pointer-events-auto overflow-visible no-print`}
      role="group"
      aria-label="Floating page actions"
    >
      <div className="relative">
        <AnimatePresence>
          {open && (
            <nav
              id="floating-quick-actions"
              aria-label="Quick actions"
              className="pointer-events-none absolute right-0 top-0"
            >
              {arcItems.map((item) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    animate={{ opacity: 1, x: item.x, y: item.y, scale: 1 }}
                    exit={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="pointer-events-auto absolute flex items-center justify-center"
                    style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                  >
                    {item.to === '/' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          window.location.href = '/'
                        }}
                        aria-label={item.label}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DF9638]/50 bg-[#1E1E24] text-[#DF9638] transition-all duration-200 hover:scale-110 hover:border-[#DF9638] hover:bg-[#DF9638]/20 hover:text-white active:scale-95 shadow-lg cursor-pointer"
                      >
                        <Icon className="h-5 w-5" />
                      </button>
                    ) : item.state ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          navigate(item.to, { state: item.state })
                        }}
                        aria-label={item.label}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DF9638]/50 bg-[#1E1E24] text-[#DF9638] transition-all duration-200 hover:scale-110 hover:border-[#DF9638] hover:bg-[#DF9638]/20 hover:text-white active:scale-95 shadow-lg cursor-pointer"
                      >
                        <Icon className="h-5 w-5" />
                      </button>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        aria-label={item.label}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DF9638]/50 bg-[#1E1E24] text-[#DF9638] transition-all duration-200 hover:scale-110 hover:border-[#DF9638] hover:bg-[#DF9638]/20 hover:text-white active:scale-95 shadow-lg"
                      >
                        <Icon className="h-5 w-5" />
                      </Link>
                    )}
                  </motion.div>
                )
              })}
            </nav>
          )}
        </AnimatePresence>

        {/* Center Teal FAB Button with Bronze Border */}
        <motion.button
          type="button"
          onClick={() => setOpen((value) => !value)}
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.06 }}
          aria-label={open ? 'Close quick actions' : 'Open quick actions'}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls="floating-quick-actions"
          className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#DF9638]/60 bg-[#0F5A6E] text-[#E5DAC8] shadow-[0_8px_32px_rgba(15,90,110,0.6)] transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DF9638]"
        >
          {!open && (
            <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#DF9638]/20 motion-reduce:animate-none" />
          )}
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          >
            {open ? <X className="h-6 w-6 text-[#E5DAC8]" strokeWidth={2.5} /> : <Plus className="h-6 w-6 text-[#E5DAC8]" strokeWidth={2.5} />}
          </motion.span>
        </motion.button>
      </div>
    </div>
  )
}

export default FloatingMenu
