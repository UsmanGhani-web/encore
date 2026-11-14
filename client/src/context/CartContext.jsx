import { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'encore-ticket-cart-v1'

function readCart() {
  if (typeof window === 'undefined') return []
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(value)) return []
    const normalized = value.filter((item) => item?.eventId && item?.tierId)
    return normalized
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  const persist = useCallback((update) => {
    setItems((current) => {
      const next = typeof update === 'function' ? update(current) : update
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* cart still works in memory */ }
      return next
    })
  }, [])

  const addToCart = useCallback(({ event, tier, quantity = 1 }) => {
    if (!event?._id || !tier?._id) return false
    const currency = event.currency || 'USD'
    if (items.some((item) => item.currency !== currency)) return false
    persist((current) => {
      const existing = current.find((item) => item.eventId === event._id)
      const item = {
        eventId: event._id,
        eventTitle: event.title,
        eventDate: event.startDate,
        venue: event.venue || '',
        currency: event.currency || 'USD',
        eventTicketPrice: Number(event.ticketPrice) || 0,
        tierId: tier._id,
        tierName: tier.name,
        unitPrice: Number(tier.priceNum) || 0,
        quantity: Math.min(20, Math.max(1, Number(quantity) || 1)),
      }
      if (!existing) return [...current, item]
      if (existing.tierId === tier._id) {
        return current.map((line) => line.eventId === event._id
          ? { ...line, quantity: Math.min(20, line.quantity + item.quantity) }
          : line,
        )
      }
      // An attendee has one registration per event, so each event has one pass line.
      return current.map((line) => line.eventId === event._id ? { ...item, quantity: line.quantity } : line)
    })
    return true
  }, [items, persist])

  const setQuantity = useCallback((eventId, quantity) => {
    const safeQuantity = Math.min(20, Math.max(1, Number(quantity) || 1))
    persist((current) => current.map((item) => item.eventId === eventId ? { ...item, quantity: safeQuantity } : item))
  }, [persist])

  const removeFromCart = useCallback((eventId) => {
    persist((current) => current.filter((item) => item.eventId !== eventId))
  }, [persist])

  const clearCart = useCallback(() => {
    localStorage.removeItem('encore:cart:addedAt')
    persist([])
  }, [persist])

  // Recurring abandoned cart reminder trigger (runs every 10 minutes strictly within a 24-hour window)
  useEffect(() => {
    if (!items.length) {
      localStorage.removeItem('encore:cart:addedAt')
      return
    }

    const TEN_MINUTES_MS = 10 * 60 * 1000
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000
    const now = Date.now()
    const storedAddedAt = Number(localStorage.getItem('encore:cart:addedAt') || now)
    if (!localStorage.getItem('encore:cart:addedAt')) {
      localStorage.setItem('encore:cart:addedAt', String(now))
    }

    const elapsed = now - storedAddedAt
    if (elapsed > TWENTY_FOUR_HOURS_MS) {
      // 24 hours have passed — reminder window ends
      return
    }

    const delay = Math.max(1000, TEN_MINUTES_MS - (elapsed % TEN_MINUTES_MS))

    async function sendCartReminder() {
      const currentElapsed = Date.now() - storedAddedAt
      if (currentElapsed > TWENTY_FOUR_HOURS_MS) {
        return
      }
      try {
        const { api } = await import('@/lib/api')
        await api.post('/notifications/abandoned-cart', { items })
      } catch {
        // user may be guest or not authenticated
      }
    }

    // Initial timeout for the first 10-minute cycle
    const timer = setTimeout(() => {
      sendCartReminder()
    }, delay)

    // Recurring interval every 10 minutes
    const interval = setInterval(() => {
      sendCartReminder()
    }, TEN_MINUTES_MS)

    return () => {
      clearTimeout(timer)
      clearInterval(interval)
    }
  }, [items])
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const value = useMemo(() => ({ items, count, total, addToCart, setQuantity, removeFromCart, clearCart }), [items, count, total, addToCart, setQuantity, removeFromCart, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
