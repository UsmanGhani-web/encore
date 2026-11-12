import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import { useAuth } from '@/context/AuthContext'

/**
 * useSeatHold — hold / release a seat or booth via the server.
 * Returns { holdSeat, releaseSeat, holding, heldSeat }
 */
export function useSeatHold(eventId) {
  const toast = useToast()
  const { user } = useAuth()
  const [holding, setHolding] = useState(false)
  const [heldSeat, setHeldSeat] = useState(null)
  const [remainingSeconds, setRemainingSeconds] = useState(null)
  const guestHoldStorageKey = `encore-guest-seat-hold:${eventId}`

  useEffect(() => {
    setHeldSeat(null)
    if (!eventId) return undefined
    let active = true
    const restoreHold = async () => {
      const guestHoldToken = window.sessionStorage.getItem(guestHoldStorageKey)
      if (!user && guestHoldToken) {
        try {
          const hold = await api.post(`/venue/${eventId}/guest-hold`, { guestHoldToken })
          if (active) {
            setRemainingSeconds(Math.max(0, Math.ceil((new Date(hold.holdUntil).getTime() - Date.now()) / 1000)))
            setHeldSeat(hold.reservationGroupId ? {
              _id: hold.reservationGroupId,
              code: `${hold.seats.length} seats`,
              name: hold.seats[0]?.section?.name || 'Seat sheet reservation',
              type: 'sheet',
              status: 'pending',
              bookingIds: hold.bookingIds,
              seats: hold.seats,
              expiresAt: hold.holdUntil,
              guestHoldToken,
            } : { ...hold.seat, bookingId: hold.bookingId, expiresAt: hold.holdUntil, guestHoldToken })
          }
        } catch {
          window.sessionStorage.removeItem(guestHoldStorageKey)
        }
        return
      }
      if (!user) return

      let guestClaimConflict = false
      if (guestHoldToken) {
        try {
          await api.post(`/venue/${eventId}/claim-hold`, { guestHoldToken })
          window.sessionStorage.removeItem(guestHoldStorageKey)
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
            window.sessionStorage.removeItem(guestHoldStorageKey)
          } else if (err instanceof ApiError && err.status === 409) {
            guestClaimConflict = true
          }
        }
      }

      try {
        const { bookings = [] } = await api.get('/bookings/mine')
        if (!active) return
        const booking = bookings.find((item) =>
          item.state === 'held' && item.resource === 'seat' &&
          String(item.event?._id ?? item.event) === String(eventId) &&
          item.seat && new Date(item.holdUntil).getTime() > Date.now(),
        )
        if (booking) {
          const activeGroup = booking.reservationGroupId
            ? bookings.filter((item) => item.reservationGroupId === booking.reservationGroupId && item.state === 'held')
            : [booking]
          setRemainingSeconds(Math.max(0, Math.ceil((new Date(booking.holdUntil).getTime() - Date.now()) / 1000)))
          setHeldSeat(booking.reservationGroupId ? {
            _id: booking.reservationGroupId,
            code: `${activeGroup.length} seats`,
            name: activeGroup[0]?.seat?.section?.name || 'Seat sheet reservation',
            type: 'sheet',
            status: 'pending',
            bookingIds: activeGroup.map((item) => item._id),
            seats: activeGroup.map((item) => ({ ...item.seat, bookingId: item._id, status: 'pending', holdUntil: item.holdUntil })),
            expiresAt: booking.holdUntil,
          } : {
            ...booking.seat,
            status: 'pending',
            bookingId: booking._id,
            expiresAt: booking.holdUntil,
          })
        } else if (guestClaimConflict && guestHoldToken) {
          const guestHold = await api.post(`/venue/${eventId}/guest-hold`, { guestHoldToken })
          setRemainingSeconds(Math.max(0, Math.ceil((new Date(guestHold.holdUntil).getTime() - Date.now()) / 1000)))
          setHeldSeat(guestHold.reservationGroupId ? {
            _id: guestHold.reservationGroupId,
            code: `${guestHold.seats.length} seats`,
            name: guestHold.seats[0]?.section?.name || 'Seat sheet reservation',
            type: 'sheet',
            status: 'pending',
            bookingIds: guestHold.bookingIds,
            seats: guestHold.seats,
            expiresAt: guestHold.holdUntil,
            guestHoldToken,
          } : { ...guestHold.seat, bookingId: guestHold.bookingId, expiresAt: guestHold.holdUntil, guestHoldToken })
        }
      } catch {
        // Venue availability continues to refresh even if hold restoration fails.
      }
    }
    restoreHold()
    return () => { active = false }
  }, [eventId, guestHoldStorageKey, user])

  useEffect(() => {
    if (!heldSeat?.expiresAt) return undefined

    const updateCountdown = () => {
      const seconds = Math.max(0, Math.ceil((new Date(heldSeat.expiresAt).getTime() - Date.now()) / 1000))
      setRemainingSeconds(seconds)
      if (seconds === 0) setHeldSeat(null)
    }

    const timer = window.setInterval(updateCountdown, 1000)
    return () => window.clearInterval(timer)
  }, [heldSeat?.expiresAt])

  const holdSeat = useCallback(async (seat) => {
    if (!eventId) return false
    setHolding(true)
    try {
      let guestHoldToken = null
      if (!user) {
        guestHoldToken = window.sessionStorage.getItem(guestHoldStorageKey)
      }
      const data = await api.post(`/venue/${eventId}/hold`, {
        seatId: seat._id,
        ...(guestHoldToken ? { guestHoldToken } : {}),
      })
      if (data.guestHoldToken) window.sessionStorage.setItem(guestHoldStorageKey, data.guestHoldToken)
      const hold = {
        ...seat,
        status: 'pending',
        holdBy: user?._id,
        holdUntil: data.holdUntil,
        bookingId: data.bookingId,
        expiresAt: data.holdUntil,
        guestHoldToken: data.guestHoldToken,
      }
      setRemainingSeconds(Math.max(0, Math.ceil((new Date(data.holdUntil).getTime() - Date.now()) / 1000)))
      setHeldSeat(hold)
      if (typeof toast === 'function') {
        toast(`Your seat ${seat.code} is reserved for 10 minutes.`)
      } else if (toast?.success) {
        toast.success(`Your seat ${seat.code} is reserved for 10 minutes.`, {
          title: 'Seat reserved',
          duration: 6000,
        })
      }
      return hold
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not place hold'
      if (typeof toast === 'function') {
        toast(msg)
      } else if (toast?.error) {
        toast.error(msg)
      } else {
        console.error('[SeatHold]', msg)
      }
      return false
    } finally {
      setHolding(false)
    }
  }, [eventId, guestHoldStorageKey, toast, user])

  const holdSeats = useCallback(async (seats, section) => {
    if (!eventId || !seats?.length) return false
    setHolding(true)
    try {
      const guestHoldToken = user ? null : window.sessionStorage.getItem(guestHoldStorageKey)
      const data = await api.post(`/venue/${eventId}/hold-seats`, {
        seatIds: seats.map((seat) => seat._id),
        durationMinutes: 10,
        ...(guestHoldToken ? { guestHoldToken } : {}),
      })
      if (data.guestHoldToken) window.sessionStorage.setItem(guestHoldStorageKey, data.guestHoldToken)
      const hold = {
        _id: data.reservationGroupId,
        code: `${data.reserved} seats`,
        name: section.name || section.code,
        type: 'sheet',
        status: 'pending',
        bookingIds: data.bookingIds,
        seats: seats.map((seat, index) => ({ ...seat, bookingId: data.bookingIds[index], status: 'pending', holdUntil: data.holdUntil })),
        expiresAt: data.holdUntil,
        guestHoldToken: data.guestHoldToken,
      }
      setRemainingSeconds(Math.max(0, Math.ceil((new Date(data.holdUntil).getTime() - Date.now()) / 1000)))
      setHeldSeat(hold)
      toast.success(`${data.reserved} seats held for 10 minutes.`)
      return hold
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not hold this seat sheet')
      return false
    } finally {
      setHolding(false)
    }
  }, [eventId, guestHoldStorageKey, toast, user])

  const confirmSeat = useCallback(async (bookingId, ticketPrice = 0) => {
    if (!eventId || !bookingId) return false
    setHolding(true)
    try {
      const bookingIds = Array.isArray(bookingId) ? bookingId : [bookingId]
      let confirmedCount = 0
      for (const id of bookingIds) {
        if (Array.isArray(bookingId)) {
          const { booking } = await api.get(`/bookings/${id}`)
          if (booking.state === 'confirmed') {
            confirmedCount += 1
            setHeldSeat((current) => current?.type === 'sheet' ? { ...current, confirmedCount } : current)
            continue
          }
          if (booking.state !== 'held') throw new ApiError(409, `Seat booking is ${booking.state}`)
        }
        if (ticketPrice > 0) {
          const { payment } = await api.post('/payments/intent', {
            targetType: 'booking',
            targetId: id,
            method: 'card',
          })
          await api.post(`/payments/${payment._id}/pay`, { method: 'card' })
        } else {
          await api.post(`/venue/${eventId}/confirm`, { bookingId: id })
        }
        confirmedCount += 1
        if (Array.isArray(bookingId)) {
          setHeldSeat((current) => current?.type === 'sheet' ? { ...current, confirmedCount } : current)
        }
      }
      setHeldSeat(null)
      toast.success('Seat booking confirmed')
      return true
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not confirm seat booking'
      toast.error(msg)
      return false
    } finally {
      setHolding(false)
    }
  }, [eventId, toast])

  const releaseSeat = useCallback(async (seat) => {
    if (!eventId) return false
    setHolding(true)
    try {
      const guestHoldToken = seat.guestHoldToken
      const seatsToRelease = seat.type === 'sheet' ? seat.seats : [seat]
      for (const heldSeat of seatsToRelease) {
        if (seat.type === 'sheet' && heldSeat.bookingId && !guestHoldToken) {
          const { booking } = await api.get(`/bookings/${heldSeat.bookingId}`)
          if (booking.state !== 'held') continue
        }
        try {
          await api.post(`/venue/${eventId}/release`, {
            seatId: heldSeat._id,
            ...(guestHoldToken ? { guestHoldToken } : {}),
          })
        } catch (err) {
          // Retrying a partially completed guest sheet release can encounter seats already freed.
          if (!(guestHoldToken && err instanceof ApiError && err.status === 404)) throw err
        }
      }
      if (guestHoldToken) window.sessionStorage.removeItem(guestHoldStorageKey)
      setHeldSeat(null)
      const queuedGuestHoldToken = window.sessionStorage.getItem(guestHoldStorageKey)
      if (user && queuedGuestHoldToken) {
        try {
          await api.post(`/venue/${eventId}/claim-hold`, { guestHoldToken: queuedGuestHoldToken })
          window.sessionStorage.removeItem(guestHoldStorageKey)
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) window.sessionStorage.removeItem(guestHoldStorageKey)
        }
        try {
          const { bookings = [] } = await api.get('/bookings/mine')
          const nextHold = bookings.find((item) =>
            item.state === 'held' && item.resource === 'seat' &&
            String(item.event?._id ?? item.event) === String(eventId) &&
            item.seat && new Date(item.holdUntil).getTime() > Date.now(),
          )
          if (nextHold) {
            const activeGroup = nextHold.reservationGroupId
              ? bookings.filter((item) => item.reservationGroupId === nextHold.reservationGroupId && item.state === 'held')
              : [nextHold]
            setRemainingSeconds(Math.max(0, Math.ceil((new Date(nextHold.holdUntil).getTime() - Date.now()) / 1000)))
            setHeldSeat(nextHold.reservationGroupId ? {
              _id: nextHold.reservationGroupId,
              code: `${activeGroup.length} seats`,
              name: activeGroup[0]?.seat?.section?.name || 'Seat sheet reservation',
              type: 'sheet',
              status: 'pending',
              bookingIds: activeGroup.map((item) => item._id),
              seats: activeGroup.map((item) => ({ ...item.seat, bookingId: item._id, status: 'pending', holdUntil: item.holdUntil })),
              expiresAt: nextHold.holdUntil,
            } : { ...nextHold.seat, status: 'pending', bookingId: nextHold._id, expiresAt: nextHold.holdUntil })
          }
        } catch {
          // The successful release remains successful even if hold restoration fails.
        }
      }
      toast.success(seat.type === 'sheet' ? 'Seat sheet hold released' : `Hold released for ${seat.code}`)
      return true
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not release hold'
      toast.error(msg)
      return false
    } finally {
      setHolding(false)
    }
  }, [eventId, guestHoldStorageKey, toast, user])

  return { holdSeat, holdSeats, confirmSeat, releaseSeat, holding, heldSeat, remainingSeconds }
}
