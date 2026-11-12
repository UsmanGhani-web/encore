import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/lib/api'

export function useAttendeeSchedule() {
  const [registeredSessions, setRegisteredSessions] = useState(null)
  const [bookmarkedSessions, setBookmarkedSessions] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const data = await api.get('/attendee/schedule')
      setRegisteredSessions(data.registeredSessions)
      setBookmarkedSessions(data.bookmarkedSessions)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your schedule')
    }
  }, [])

  useEffect(() => {
    load()
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') load()
    }
    const timer = window.setInterval(refreshWhenVisible, 30000)
    window.addEventListener('focus', load)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', load)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [load])

  return { registeredSessions, bookmarkedSessions, error, reload: load }
}
