import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Building2, CalendarDays, MapPin, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { navigationByRole, roleMeta } from '@/config/navigation'
import { api } from '@/lib/api'

export default function GlobalSearch({ publicHeader = false }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [matches, setMatches] = useState({ events: [], exhibitors: [], venue: null })
  const [searching, setSearching] = useState(false)

  const dashboardRole = useMemo(() => {
    if (!user) return null
    const role = user.role === 'user' ? 'attendee' : user.role
    const base = roleMeta[role]?.base
    return base && (location.pathname === base || location.pathname.startsWith(`${base}/`)) ? role : null
  }, [user, location.pathname])
  const pageMatches = (dashboardRole ? navigationByRole[dashboardRole] || [] : []).filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  ).slice(0, 3)

  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get('q') || '')
  }, [location.pathname, location.search])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) {
      setMatches({ events: [], exhibitors: [], venue: null })
      setSearching(false)
      return undefined
    }

    let active = true
    const timer = window.setTimeout(async () => {
      setSearching(true)
      try {
        const [eventData, exhibitorData, venueData] = await Promise.all([
          api.get('/events'),
          api.get('/exhibitors'),
          api.get('/venue'),
        ])
        if (!active) return
        const needle = term.toLocaleLowerCase()
        setMatches({
          events: (eventData.events || []).filter((event) =>
            [event.title, event.description, event.category, event.venue, event.address]
              .some((value) => value?.toLocaleLowerCase().includes(needle)),
          ).slice(0, 3),
          exhibitors: (exhibitorData.exhibitors || []).filter((exhibitor) =>
            [exhibitor.companyName, exhibitor.description, exhibitor.website, ...(exhibitor.categories || [])]
              .some((value) => value?.toLocaleLowerCase().includes(needle)),
          ).slice(0, 3),
          venue: [venueData.venue?.name, venueData.venue?.location, venueData.venue?.address]
            .some((value) => value?.toLocaleLowerCase().includes(needle)) ? venueData.venue : null,
        })
      } catch {
        if (active) setMatches({ events: [], exhibitors: [], venue: null })
      } finally {
        if (active) setSearching(false)
      }
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  function submit(event) {
    event.preventDefault()
    const value = query.trim()
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`)
  }

  function go(path) {
    setFocused(false)
    navigate(path)
  }

  const hasSuggestions = pageMatches.length || matches.events.length || matches.exhibitors.length || matches.venue

  return (
    <form
      onSubmit={submit}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      role="search"
      className={`relative min-w-0 ${publicHeader ? 'block w-full' : 'hidden md:block md:w-48 lg:w-64 xl:w-80'}`}
    >
      <Search className={`pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 ${publicHeader ? 'text-[var(--color-ink-inverse)]/45' : 'text-white/40'}`} aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search events, venues, exhibitors..."
        aria-label="Search events, venues, exhibitors"
        aria-expanded={Boolean(focused && query.trim().length >= 2)}
        aria-controls="global-search-suggestions"
        className={`h-10 w-full rounded-full border pl-10 pr-4 text-sm transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5DAC8] ${publicHeader
          ? 'border-[var(--color-hairline-inverse)] bg-[var(--color-surface-inverse)] text-[var(--color-ink-inverse)] placeholder:text-[var(--color-ink-inverse)]/45 focus:border-[var(--color-bronze)]/60'
          : 'border-white/[0.08] bg-white/[0.04] text-white placeholder:text-white/40 focus:border-[#E5DAC8]/60 focus:ring-1 focus:ring-[#E5DAC8]/30'}`}
      />
      {focused && query.trim().length >= 2 && (
        <div id="global-search-suggestions" role="listbox" className="absolute left-0 top-[calc(100%+0.5rem)] z-[60] max-h-[min(70vh,28rem)] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1A26] p-2 text-white shadow-2xl">
          {searching && <p className="px-3 py-2 text-sm text-white/55">Searching…</p>}
          {!searching && !hasSuggestions && <p className="px-3 py-2 text-sm text-white/55">No quick matches. Press Enter to search all results.</p>}
          {pageMatches.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Dashboard pages</p>}
          {pageMatches.map((item) => (
            <button key={item.path} type="button" role="option" onClick={() => go(item.path)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07]">
              <span>{item.label}</span><ArrowRight className="h-4 w-4 text-white/40" />
            </button>
          ))}
          {matches.events.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Events</p>}
          {matches.events.map((item) => (
            <button key={item._id} type="button" role="option" onClick={() => go(`/events/${item._id}`)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07]">
              <CalendarDays className="h-4 w-4 shrink-0 text-[#E5DAC8]" /><span className="truncate">{item.title}</span>
            </button>
          ))}
          {matches.venue && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Venue</p>}
          {matches.venue && <button type="button" role="option" onClick={() => go('/venue')} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07]"><MapPin className="h-4 w-4 text-[#E5DAC8]" /><span className="truncate">{matches.venue.name}</span></button>}
          {matches.exhibitors.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Exhibitors</p>}
          {matches.exhibitors.map((item) => (
            <button key={item._id} type="button" role="option" onClick={() => go(`/exhibitors?q=${encodeURIComponent(query.trim())}`)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07]">
              <Building2 className="h-4 w-4 shrink-0 text-[#E5DAC8]" /><span className="truncate">{item.companyName}</span>
            </button>
          ))}
          <button type="submit" className="mt-1 flex w-full items-center justify-between rounded-xl border-t border-white/[0.08] px-3 py-3 text-left text-sm font-semibold text-[#E5DAC8] hover:bg-white/[0.05]">
            See all results for “{query.trim()}”<ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </form>
  )
}
