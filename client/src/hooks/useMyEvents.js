import { useCallback, useEffect, useState, useRef } from 'react'
import { api, ApiError } from '@/lib/api'

export function useMyEvents(options = {}) {
  const { pollInterval = 30000, enablePolling = true } = options
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const intervalRef = useRef(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { events: data } = await api.get('/events?mine=true')
      setEvents(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your events')
    }
  }, [])

  useEffect(() => {
    load()

    if (enablePolling && pollInterval > 0) {
      intervalRef.current = setInterval(() => {
        load()
      }, pollInterval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [load, pollInterval, enablePolling])

  return { events, error, reload: load }
}
