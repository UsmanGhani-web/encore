import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, getToken } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

export function useNotifications({ poll = true } = {}) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!user || !getToken()) {
      setLoading(false)
      return
    }
    try {
      const data = await api.get('/notifications')
      setNotifications(Array.isArray(data?.notifications) ? data.notifications : [])
      setUnreadCount(typeof data?.unreadCount === 'number' ? data.unreadCount : 0)
      setError('')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // Unauthenticated - clear cleanly
        setNotifications([])
        setUnreadCount(0)
        return
      }
      setError(err instanceof ApiError ? err.message : 'Could not load notifications')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!user || !getToken()) {
      setLoading(false)
      return
    }
    load()
    // Other hook instances (e.g. the Topbar badge vs the notifications page)
    // keep separate state — refetch whenever any instance mutates read state.
    const onUpdated = () => load()
    window.addEventListener('encore:notifications-updated', onUpdated)
    if (!poll) return () => window.removeEventListener('encore:notifications-updated', onUpdated)
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') load()
    }
    const id = setInterval(refreshWhenVisible, 30000)
    window.addEventListener('focus', load)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', load)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
      window.removeEventListener('encore:notifications-updated', onUpdated)
    }
  }, [load, poll, user])

  const markRead = useCallback(async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n._id === id || n.id === id ? { ...n, read: true } : n))
    )
    setUnreadCount((c) => Math.max(0, c - 1))
    try {
      await api.patch(`/notifications/${id}/read`)
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('encore:notifications-updated'))
    await load()
  }, [load])

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, readAt: new Date().toISOString() })))
    setUnreadCount(0)
    try {
      await api.patch('/notifications/read-all')
    } catch {
      // ignore — optimistic update already applied
    }
    // Sync every other hook instance (topbar badge etc.) with server truth.
    window.dispatchEvent(new Event('encore:notifications-updated'))
  }, [load])

  const updateNotification = useCallback(async (id, { title, message }) => {
    setNotifications((prev) =>
      prev.map((n) => (n._id === id || n.id === id ? { ...n, title: title ?? n.title, message: message ?? n.message } : n))
    )
    try {
      const res = await api.patch(`/notifications/${id}`, { title, message })
      if (res?.notification) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id || n.id === id ? res.notification : n))
        )
      }
    } catch {
      await load()
    }
    window.dispatchEvent(new Event('encore:notifications-updated'))
  }, [load])

  const deleteNotification = useCallback(async (id) => {
    setNotifications((prev) => prev.filter((n) => n._id !== id && n.id !== id))
    try {
      await api.delete(`/notifications/${id}`)
    } catch {
      await load()
    }
    window.dispatchEvent(new Event('encore:notifications-updated'))
  }, [load])

  const clearAll = useCallback(async (all = false) => {
    setNotifications([])
    setUnreadCount(0)
    try {
      await api.delete(`/notifications${all ? '?all=true' : ''}`)
    } catch {
      await load()
    }
    window.dispatchEvent(new Event('encore:notifications-updated'))
  }, [load])

  return { notifications, unreadCount, loading, error, refresh: load, markRead, markAllRead, updateNotification, deleteNotification, clearAll }
}
