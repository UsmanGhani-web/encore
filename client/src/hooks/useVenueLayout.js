import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '@/lib/api'

/**
 * useVenueLayout — fetches a published venue layout + live availability for an event.
 * Returns { layout, sections, seats, counts, loading, error, refresh }
 */
export function useVenueLayout(eventId) {
  const [layout, setLayout] = useState(null)
  const [sections, setSections] = useState([])
  const [seats, setSeats] = useState([])
  const [counts, setCounts] = useState({ totalBooths: 0, totalSeats: 0, availableBooths: 0, availableSeats: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const inFlightRef = useRef(false)
  const seatsRef = useRef([])
  const mutationRevisionRef = useRef(0)
  const currentEventRef = useRef(eventId)
  currentEventRef.current = eventId

  const load = useCallback(async (silent = false) => {
    if (!eventId) return
    if (inFlightRef.current) return
    inFlightRef.current = true
    const revisionAtStart = mutationRevisionRef.current
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await api.get(`/venue/${eventId}/layout`)
      // A poll that started before a local hold/release must not overwrite the
      // newer optimistic state with its stale response.
      if (eventId !== currentEventRef.current || revisionAtStart !== mutationRevisionRef.current) return
      setLayout(data.event || data.layout || { title: 'Venue Layout' })
      setSections(data.sections ?? [])
      seatsRef.current = data.seats ?? []
      setSeats(seatsRef.current)
      setCounts(data.counts ?? { totalBooths: 0, totalSeats: 0, availableBooths: 0, availableSeats: 0 })
      setError('')
    } catch (err) {
      // Never invent client-only seats: bookings must refer to real database IDs.
      if (!silent) {
        setLayout(null)
        setSections([])
        seatsRef.current = []
        setSeats([])
        setCounts({ totalBooths: 0, totalSeats: 0, availableBooths: 0, availableSeats: 0 })
        setError(err instanceof ApiError ? err.message : 'Could not load seat availability')
      }
    } finally {
      inFlightRef.current = false
      if (!silent) setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    setLayout(null)
    setSections([])
    seatsRef.current = []
    mutationRevisionRef.current = 0
    setSeats([])
    setCounts({ totalBooths: 0, totalSeats: 0, availableBooths: 0, availableSeats: 0 })
    setLoading(true)
    load()

    const refreshVisibleLayout = () => {
      if (document.visibilityState === 'visible') load(true)
    }
    const timer = window.setInterval(refreshVisibleLayout, 2500)
    window.addEventListener('focus', refreshVisibleLayout)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshVisibleLayout)
    }
  }, [load])

  const refresh = useCallback(() => load(true), [load])
  const updateSeat = useCallback((seatId, changes) => {
    const current = seatsRef.current.find((seat) => seat._id === seatId)
    if (!current) return
    mutationRevisionRef.current += 1
    const nextStatus = changes.status ?? current.status
    if (current.type === 'seat' && current.status !== nextStatus) {
      const delta = (nextStatus === 'available' ? 1 : 0) - (current.status === 'available' ? 1 : 0)
      setCounts((value) => ({ ...value, availableSeats: Math.max(0, value.availableSeats + delta) }))
    }
    seatsRef.current = seatsRef.current.map((seat) =>
      seat._id === seatId ? { ...seat, ...changes } : seat,
    )
    setSeats(seatsRef.current)
  }, [])

  return { layout, sections, seats, counts, loading, error, refresh, updateSeat }
}
