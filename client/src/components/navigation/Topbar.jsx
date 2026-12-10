import { useState, useRef, useEffect } from 'react'
import { Menu, Bell, ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/hooks/useNotifications'
import { roleMeta } from '@/config/navigation'
import Avatar from '@/components/common/Avatar'
import GlobalSearch from '@/components/navigation/GlobalSearch'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

export default function Topbar({ onMenuClick, menuButtonRef, title, role }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const profilePath = roleMeta[role]?.settingsPath || `/${role}/settings`
  const notificationsPath = `${roleMeta[role]?.base}/notifications`

  return (
    <header className="sticky top-0 z-30 flex h-[var(--height-header-mobile)] min-w-0 items-center gap-2 border-b border-hairline bg-[var(--color-surface-base)]/90 px-3 backdrop-blur-md sm:gap-3 sm:px-6 lg:h-[var(--height-header-desktop)] lg:px-9">
      <button
        ref={menuButtonRef}
        onClick={onMenuClick}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-ink-charcoal)] transition-colors hover:bg-[var(--color-surface-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      <h1 className="min-w-0 flex-1 truncate font-display text-lg font-semibold tracking-tight text-[var(--color-ink-charcoal)] sm:text-xl">
        {title}
      </h1>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
        <GlobalSearch />

        <Link
          to={notificationsPath}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/70 transition-[color,background-color,border-color] hover:bg-white/[0.08] hover:text-white shadow-sm"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-status-rejected)] px-1 text-micro font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] py-1.5 pr-3 pl-1.5 transition-[background-color,border-color] hover:bg-white/[0.08] hover:border-[#DF9638]/30 shadow-sm cursor-pointer"
          >
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-bold leading-tight text-white">
                {user?.name}
              </span>
              <span className="block text-micro font-medium leading-tight text-white/50">
                {roleMeta[role].label}
              </span>
            </span>
            <ChevronDown className={clsx('hidden h-3.5 w-3.5 text-white/40 sm:block transition-transform duration-200', menuOpen && 'rotate-180')} />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                role="menu"
                className="absolute top-13 right-0 w-56 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0E1A26]/95 py-1.5 shadow-2xl backdrop-blur-xl z-50 text-white"
              >
                <div className="border-b border-white/[0.08] px-4 py-3 bg-[#0A131E]">
                  <p className="truncate text-xs font-bold text-white">{user?.name}</p>
                  <p className="truncate text-micro text-white/50">{user?.email}</p>
                </div>
                <Link
                  to={profilePath}
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <User className="h-4 w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                  Profile & Settings
                </Link>
                <Link
                  to={roleMeta[role].settingsPath}
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <Settings className="h-4 w-4 text-[#E5DAC8]" strokeWidth={1.75} />
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

