import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Building2, CalendarDays, MapPin, Search } from 'lucide-react'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import Seo from '@/components/common/Seo'
import { api } from '@/lib/api'

export default function SearchResults() {
  const [params] = useSearchParams()
  const query = (params.get('q') || '').trim()
  const [results, setResults] = useState({ events: [], exhibitors: [], venue: null })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!query) {
      setResults({ events: [], exhibitors: [], venue: null })
      setError('')
      return undefined
    }
    let active = true
    setLoading(true)
    setError('')
    Promise.all([
      api.get('/events'),
      api.get('/exhibitors'),
      api.get('/venue'),
    ])
      .then(([eventData, exhibitorData, venueData]) => {
        if (!active) return
        const needle = query.toLocaleLowerCase()
        const events = (eventData.events || []).filter((event) =>
          [event.title, event.description, event.category, event.venue, event.address, event.city]
            .some((value) => value?.toLocaleLowerCase().includes(needle)),
        )
        const exhibitors = (exhibitorData.exhibitors || []).filter((exhibitor) =>
          [exhibitor.companyName, exhibitor.description, exhibitor.website, ...(exhibitor.categories || [])]
            .some((value) => value?.toLocaleLowerCase().includes(needle)),
        )
        const venue = venueData.venue
        const venueMatches = venue && [venue.name, venue.location, venue.address]
          .some((value) => value?.toLocaleLowerCase().includes(needle))
        setResults({ events, exhibitors, venue: venueMatches ? venue : null })
      })
      .catch(() => {
        if (active) setError('Search is temporarily unavailable. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [query])

  return (
    <div className="min-h-screen bg-[var(--color-surface-inverse)] text-[var(--color-ink-inverse)]">
      <Seo
        title={query ? `Search Results for "${query}"` : 'Search Events, Venues & Exhibitors'}
        description={
          query
            ? `Explore matching events, venues, and exhibitors for "${query}" on Encore.`
            : 'Search upcoming conferences, exhibition venues, and participating exhibitors across the Encore platform.'
        }
        keywords="Encore search, find events, search exhibitors, find conference venues"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/search"
        robots="noindex, follow"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Search', path: '/search' },
        ]}
      />
      <PublicHeader />
      <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-bronze-400)]">Encore search</p>
        <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
          {query ? <>Results for <span className="text-[var(--color-bronze-400)]">“{query}”</span></> : 'Search events, venues, and exhibitors'}
        </h1>
        {loading && <p className="mt-8 text-sm text-white/60">Searching…</p>}
        {error && <p role="alert" className="mt-8 text-sm text-rose-300">{error}</p>}
        {!query && <p className="mt-4 text-white/60">Use the search field above to find events, venues, and exhibitors.</p>}
        {!loading && !error && query && results.events.length === 0 && results.exhibitors.length === 0 && !results.venue && (
          <div className="mt-10 rounded-3xl border border-white/[0.08] bg-white/[0.035] px-6 py-12 text-center">
            <Search className="mx-auto h-7 w-7 text-white/40" aria-hidden="true" />
            <p className="mt-4 font-semibold">No matches found</p>
            <p className="mt-2 text-sm text-white/55">Try another event, venue, city, or exhibitor name.</p>
          </div>
        )}

        {results.venue && (
          <section className="mt-10" aria-labelledby="venue-results">
            <h2 id="venue-results" className="mb-4 text-xl font-semibold">Venues</h2>
            <Link to="/venue" className="group flex max-w-2xl items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-5 transition-colors hover:border-[var(--color-bronze)]/50">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-[var(--color-bronze-400)]"><MapPin className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{results.venue.name}</span><span className="mt-1 block text-sm text-white/55">{[results.venue.location, results.venue.address].filter(Boolean).join(' · ')}</span></span>
              <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-1" />
            </Link>
          </section>
        )}

        {results.events.length > 0 && (
          <section className="mt-10" aria-labelledby="event-results">
            <h2 id="event-results" className="mb-4 text-xl font-semibold">Events and venues <span className="text-sm text-white/45">({results.events.length})</span></h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {results.events.map((event) => (
                <Link key={event._id} to={`/events/${event._id}`} className="group rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-5 transition-colors hover:border-[var(--color-bronze)]/50">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-white/35 transition-transform group-hover:translate-x-1" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-white/60">{event.description || event.category}</p>
                  <div className="mt-5 space-y-2 text-sm text-white/55">
                    <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[var(--color-bronze-400)]" />{[event.venue, event.address].filter(Boolean).join(' · ') || 'Venue to be announced'}</p>
                    <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--color-bronze-400)]" />{event.startDate ? new Date(event.startDate).toLocaleDateString() : 'Date to be announced'}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {results.exhibitors.length > 0 && (
          <section className="mt-10" aria-labelledby="exhibitor-results">
            <h2 id="exhibitor-results" className="mb-4 text-xl font-semibold">Exhibitors <span className="text-sm text-white/45">({results.exhibitors.length})</span></h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {results.exhibitors.map((exhibitor) => (
                <Link key={exhibitor._id} to={`/exhibitors?q=${encodeURIComponent(query)}`} className="group rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-5 transition-colors hover:border-[var(--color-bronze)]/50">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-[var(--color-bronze-400)]"><Building2 className="h-5 w-5" /></span>
                    <div><h3 className="font-semibold">{exhibitor.companyName}</h3><p className="text-sm text-white/50">{exhibitor.categories?.join(' · ') || 'Exhibitor'}</p></div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm text-white/60">{exhibitor.description || 'Explore this exhibitor and their event presence.'}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-bronze-400)]">View exhibitors <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}
