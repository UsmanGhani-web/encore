import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Building2, CalendarDays, MapPin, Search, History, Trash2, HelpCircle } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { navigationByRole, roleMeta } from '@/config/navigation'
import { api } from '@/lib/api'

// Simple Levenshtein distance for fuzzy spelling suggestion
function levenshtein(a, b) {
  const an = a ? a.length : 0
  const bn = b ? b.length : 0
  if (an === 0) return bn
  if (bn === 0) return an
  const matrix = Array.from({ length: bn + 1 }, () => Array(an + 1).fill(0))
  for (let i = 0; i <= an; i++) matrix[0][i] = i
  for (let j = 0; j <= bn; j++) matrix[j][0] = j
  for (let j = 1; j <= bn; j++) {
    for (let i = 1; i <= an; i++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[j][i] = matrix[j - 1][i - 1]
      } else {
        matrix[j][i] = Math.min(
          matrix[j - 1][i] + 1, // deletion
          matrix[j][i - 1] + 1, // insertion
          matrix[j - 1][i - 1] + 1, // substitution
        )
      }
    }
  }
  return matrix[bn][an]
}

export default function GlobalSearch({ publicHeader = false }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [matches, setMatches] = useState({ events: [], exhibitors: [], venue: null })
  const [searching, setSearching] = useState(false)
  const [history, setHistory] = useState([])
  const [spellingSuggestion, setSpellingSuggestion] = useState(null)

  // Load search history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('encore_search_history')
      if (stored) {
        setHistory(JSON.parse(stored).slice(0, 8))
      }
    } catch {
      // ignore
    }
  }, [])

  function saveHistoryItem(term) {
    const clean = term.trim()
    if (!clean || clean.length < 2) return
    setHistory((prev) => {
      const updated = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
      try {
        localStorage.setItem('encore_search_history', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }

  function clearHistory(e) {
    e.preventDefault()
    e.stopPropagation()
    setHistory([])
    try {
      localStorage.removeItem('encore_search_history')
    } catch {
      // ignore
    }
  }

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
      setSpellingSuggestion(null)
      setSearching(false)
      return undefined
    }

    let active = true
    const timer = window.setTimeout(async () => {
      setSearching(true)
      try {
        const [eventData, exhibitorData, venueData] = await Promise.all([
          api.get('/events').catch(() => ({ events: [] })),
          api.get('/exhibitors').catch(() => ({ exhibitors: [] })),
          api.get('/venue').catch(() => ({ venue: null })),
        ])
        if (!active) return

        const needle = term.toLocaleLowerCase()
        const allEvents = eventData.events || []
        const allExhibitors = exhibitorData.exhibitors || []

        const exactEvents = allEvents.filter((event) =>
          [event.title, event.description, event.category, event.venue, event.address]
            .some((value) => value?.toLocaleLowerCase().includes(needle)),
        ).slice(0, 3)

        const exactExhibitors = allExhibitors.filter((exhibitor) =>
          [exhibitor.companyName, exhibitor.description, exhibitor.website, ...(exhibitor.categories || [])]
            .some((value) => value?.toLocaleLowerCase().includes(needle)),
        ).slice(0, 3)

        const venueMatch = [venueData.venue?.name, venueData.venue?.location, venueData.venue?.address]
          .some((value) => value?.toLocaleLowerCase().includes(needle)) ? venueData.venue : null

        setMatches({
          events: exactEvents,
          exhibitors: exactExhibitors,
          venue: venueMatch,
        })

        // If no matches found, attempt nearest fuzzy spelling matching
        if (exactEvents.length === 0 && exactExhibitors.length === 0 && term.length >= 3) {
          let bestDist = Infinity
          let bestCandidate = null

          for (const ev of allEvents) {
            const words = ev.title.split(/\s+/)
            for (const w of words) {
              const d = levenshtein(needle, w.toLowerCase())
              if (d < bestDist && d <= Math.max(3, Math.floor(needle.length / 2))) {
                bestDist = d
                bestCandidate = ev.title
              }
            }
          }

          for (const ex of allExhibitors) {
            const words = (ex.companyName || '').split(/\s+/)
            for (const w of words) {
              const d = levenshtein(needle, w.toLowerCase())
              if (d < bestDist && d <= Math.max(3, Math.floor(needle.length / 2))) {
                bestDist = d
                bestCandidate = ex.companyName
              }
            }
          }

          setSpellingSuggestion(bestCandidate)
        } else {
          setSpellingSuggestion(null)
        }
      } catch {
        if (active) {
          setMatches({ events: [], exhibitors: [], venue: null })
          setSpellingSuggestion(null)
        }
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
    if (event) event.preventDefault()
    const value = query.trim()
    if (value) {
      saveHistoryItem(value)
      setFocused(false)
      navigate(`/search?q=${encodeURIComponent(value)}`)
    }
  }

  function go(path, termToSave) {
    if (termToSave) saveHistoryItem(termToSave)
    setFocused(false)
    navigate(path)
  }

  const hasSuggestions = pageMatches.length || matches.events.length || matches.exhibitors.length || matches.venue || spellingSuggestion
  const showHistory = focused && query.trim().length === 0 && history.length > 0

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
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
      >
        <Search className={`h-4 w-4 ${publicHeader ? 'text-[var(--color-ink-inverse)]/45' : 'text-white/40'}`} aria-hidden="true" />
      </button>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search events, venues, exhibitors..."
        aria-label="Search events, venues, exhibitors"
        aria-expanded={Boolean(focused && (query.trim().length >= 2 || showHistory))}
        aria-controls="global-search-suggestions"
        className={`h-10 w-full rounded-full border pl-10 pr-4 text-sm transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5DAC8] ${
          publicHeader
            ? 'border-[var(--color-hairline-inverse)] bg-[var(--color-surface-inverse)] text-[var(--color-ink-inverse)] placeholder:text-[var(--color-ink-inverse)]/45 focus:border-[var(--color-bronze)]/60'
            : 'border-white/[0.08] bg-white/[0.04] text-white placeholder:text-white/40 focus:border-[#E5DAC8]/60 focus:ring-1 focus:ring-[#E5DAC8]/30'
        }`}
      />

      {/* SEARCH HISTORY DROPDOWN (when query is empty and focused) */}
      {showHistory && (
        <div
          id="global-search-history"
          role="listbox"
          className="absolute left-0 top-[calc(100%+0.5rem)] z-[60] max-h-[min(70vh,28rem)] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1A26] p-2 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.08]">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/50">
              <History className="h-3.5 w-3.5 text-[#DF9638]" />
              Recent Searches
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1 text-[10px] text-white/40 hover:text-rose-400 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>
          <div className="pt-1.5">
            {history.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuery(item)
                  saveHistoryItem(item)
                  setFocused(false)
                  navigate(`/search?q=${encodeURIComponent(item)}`)
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-white/80 hover:bg-white/[0.06] hover:text-white"
              >
                <div className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 text-white/30 shrink-0" />
                  <span className="truncate">{item}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-white/30 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SUGGESTIONS & RESULTS DROPDOWN (when typing >= 2 chars) */}
      {focused && query.trim().length >= 2 && (
        <div
          id="global-search-suggestions"
          role="listbox"
          className="absolute left-0 top-[calc(100%+0.5rem)] z-[60] max-h-[min(70vh,28rem)] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1A26] p-2 text-white shadow-2xl backdrop-blur-xl"
        >
          {searching && <p className="px-3 py-2 text-xs text-white/55">Searching live database…</p>}

          {/* Nearest spelling recommendation */}
          {spellingSuggestion && (
            <div className="mb-2 rounded-xl border border-[#DF9638]/30 bg-[#DF9638]/10 p-2.5">
              <div className="flex items-center gap-1.5 text-xs text-[#DF9638]">
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Did you mean:</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery(spellingSuggestion)
                  saveHistoryItem(spellingSuggestion)
                  navigate(`/search?q=${encodeURIComponent(spellingSuggestion)}`)
                  setFocused(false)
                }}
                className="mt-1 block text-left text-xs font-bold text-white hover:underline truncate w-full"
              >
                “{spellingSuggestion}” →
              </button>
            </div>
          )}

          {!searching && !hasSuggestions && (
            <p className="px-3 py-2 text-xs text-white/55">No quick matches. Press Enter to search all results.</p>
          )}

          {pageMatches.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Dashboard pages</p>
          )}
          {pageMatches.map((item) => (
            <button
              key={item.path}
              type="button"
              role="option"
              onClick={() => go(item.path, item.label)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.07]"
            >
              <span>{item.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-white/40" />
            </button>
          ))}

          {matches.events.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Events</p>
          )}
          {matches.events.map((item) => (
            <button
              key={item._id}
              type="button"
              role="option"
              onClick={() => go(`/events/${item._id}`, item.title)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.07]"
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#E5DAC8]" />
              <span className="truncate">{item.title}</span>
            </button>
          ))}

          {matches.venue && (
            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Venue</p>
          )}
          {matches.venue && (
            <button
              type="button"
              role="option"
              onClick={() => go('/venue', matches.venue.name)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.07]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#E5DAC8]" />
              <span className="truncate">{matches.venue.name}</span>
            </button>
          )}

          {matches.exhibitors.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5DAC8]">Exhibitors</p>
          )}
          {matches.exhibitors.map((item) => (
            <button
              key={item._id}
              type="button"
              role="option"
              onClick={() => go(`/exhibitors?q=${encodeURIComponent(item.companyName)}`, item.companyName)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.07]"
            >
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#E5DAC8]" />
              <span className="truncate">{item.companyName}</span>
            </button>
          ))}

          <button
            type="submit"
            className="mt-1 flex w-full items-center justify-between rounded-xl border-t border-white/[0.08] px-3 py-2.5 text-left text-xs font-semibold text-[#E5DAC8] hover:bg-white/[0.05]"
          >
            <span>See all results for “{query.trim()}”</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </form>
  )
}
