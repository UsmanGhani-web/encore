import { NavLink, Link } from 'react-router-dom'
import clsx from 'clsx'
import { X, Sparkles, ShieldCheck, Globe } from 'lucide-react'
import { roleMeta } from '@/config/navigation'
import { LogoLockup } from '@/components/common/Logo'

function NavItems({ items, onNavigate }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                clsx(
                  'group relative flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9638]',
                  isActive
                    ? 'bg-gradient-to-r from-white/[0.14] to-white/[0.06] text-white border border-white/[0.12] shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                    : 'text-white/60 hover:bg-white/[0.06] hover:text-white',
                )
              }
            >
              <item.icon className="h-[17px] w-[17px] shrink-0 text-white/70 group-hover:text-white transition-colors" strokeWidth={1.8} />
              <span className="truncate">{item.label}</span>
              <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-[#DF9638]">→</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Brand({ role }) {
  return (
    <div className="px-5 pt-4 pb-2 border-b border-white/[0.06]">
      <div className="flex items-center justify-between">
        <Link
          to={roleMeta[role]?.base || '/'}
          aria-label={`Go to ${roleMeta[role]?.label || role} dashboard overview`}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DF9638]"
        >
          <LogoLockup tone="light" className="h-7 w-auto" />
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <p className="font-mono text-[10px] tracking-widest text-white/40 uppercase">
          {roleMeta[role]?.label || role} Panel
        </p>
        <span className="text-[10px] text-[#DF9638]/80 font-mono">v2.4.0</span>
      </div>
    </div>
  )
}

export default function Sidebar({ role, items, mobileOpen, onClose }) {
  return (
    <>
      {/* Desktop floating curved sidebar - sticky & viewport bound */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-3 lg:self-start lg:my-3 lg:ml-3 lg:h-[calc(100dvh-24px)] lg:rounded-[26px] lg:bg-[#070D14]/95 lg:backdrop-blur-xl lg:border lg:border-white/[0.08] lg:shadow-[0_24px_50px_rgba(0,0,0,0.6)] text-white overflow-hidden z-20">
        <Brand role={role} />
        <NavItems items={items} />
        
        {/* Return to Public Website link */}
        <div className="px-3 pt-2 pb-2">
          <Link
            to="/?browse=true"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] py-2.5 text-xs font-semibold text-white/70 transition-[color,background-color,border-color] hover:bg-white/[0.08] hover:text-[#E5DAC8] hover:border-[#E5DAC8]/30 shadow-sm"
          >
            <Globe className="h-4 w-4 text-[#DF9638]" />
            <span>Go to Website</span>
          </Link>
        </div>

        {/* Sleek bottom status widget */}
        <div className="p-3 border-t border-white/[0.06] bg-[#04080D]/60 mt-auto">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-white/80">Encore Security</p>
                <p className="text-[9px] text-white/40">Encrypted Enterprise</p>
              </div>
            </div>
            <Sparkles className="h-3.5 w-3.5 text-[#DF9638]" />
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <div
        className={clsx(
          'fixed inset-0 z-40 lg:hidden',
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className={clsx(
            'absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-200',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
          onClick={onClose}
        />
        <aside
          inert={!mobileOpen}
          className={clsx(
            'absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#070D14] border-r border-white/[0.08] shadow-2xl transition-transform duration-200 ease-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between pr-3 pt-2">
            <Brand role={role} />
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <NavItems items={items} onNavigate={onClose} />
          <div className="p-3 border-t border-white/[0.08] mt-auto">
            <Link
              to="/?browse=true"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2.5 text-xs font-semibold text-white/80 hover:text-white"
            >
              <Globe className="h-4 w-4 text-[#DF9638]" />
              <span>Go to Website</span>
            </Link>
          </div>
        </aside>
      </div>
    </>
  )
}
