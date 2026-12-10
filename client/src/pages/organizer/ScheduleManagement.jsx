import { useEffect, useState, useCallback } from 'react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Field, { Input, Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { CalendarClock, Plus, X, Users, Edit2, Check, AlertCircle, CheckCircle2, Upload, Calendar as CalendarIcon, List } from 'lucide-react'
import { sanitizeNumericInput } from '@/lib/numericInput'
import { motion, AnimatePresence } from 'framer-motion'
import LuxuryCalendar from '@/components/common/LuxuryCalendar'
import PremiumDateTimePicker from '@/components/common/PremiumDateTimePicker'

const emptyForm = { title: '', description: '', speaker: '', speakerImage: '', room: '', startTime: '', endTime: '', capacity: '' }

const FORM_STORAGE_KEY = 'schedule_draft_form'

function loadDraftForm() {
  try {
    const saved = localStorage.getItem(FORM_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return emptyForm
}

function saveDraftForm(form) {
  try {
    localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(form))
  } catch {}
}

function clearDraftForm() {
  try {
    localStorage.removeItem(FORM_STORAGE_KEY)
  } catch {}
}

// Validate datetime is not in the past (allows any time today or future)
function isPastDate(dateString) {
  if (!dateString) return false
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return false
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const dateMidnight = new Date(date)
  dateMidnight.setHours(0, 0, 0, 0)
  // Only strictly previous days are considered past; any time on today is permitted
  return dateMidnight.getTime() < startOfToday.getTime()
}

// Local ISO string for datetime-local min attribute (starts at 00:00 today)
function toLocalISOString(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T00:00`
}

// Validate end time is after start time
function isEndAfterStart(start, end) {
  if (!start || !end) return true
  return new Date(end) > new Date(start)
}

export default function OrganizerSchedule() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState(() => loadDraftForm())
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(emptyForm)
  const [shakeField, setShakeField] = useState(null)
  const [success, setSuccess] = useState(false)
  const [toast, setToast] = useState(null) // { type: 'success'|'error'|'info', text }
  const [editErrors, setEditErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [viewMode, setViewMode] = useState('list') // 'list' | 'calendar'
  const [calendarDate, setCalendarDate] = useState(null)

  const showToast = (type, text) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3000)
  }

  // Validate edit form — returns { errors, firstError }
  const validateEditForm = (data) => {
    const errors = {}
    if (!data.title.trim()) errors.title = 'Session title cannot be blank'
    if (!data.room.trim()) errors.room = 'Room cannot be blank'
    if (!data.startTime) errors.startTime = 'Start time is required'
    if (!data.endTime) errors.endTime = 'End time is required'
    if (data.startTime && data.endTime && new Date(data.endTime) <= new Date(data.startTime)) {
      errors.endTime = 'End time must be after start time'
    }
    if (data.capacity !== '' && parseInt(data.capacity, 10) < 1) {
      errors.capacity = 'Capacity must be at least 1'
    }
    return errors
  }

  // Detect whether any field actually changed vs the original session
  const hasChanges = (session, data) => {
    const norm = (v) => (v ?? '').toString().trim()
    return (
      norm(data.title) !== norm(session.title) ||
      norm(data.speaker) !== norm(session.speaker) ||
      norm(data.speakerImage) !== norm(session.speakerImage) ||
      norm(data.description) !== norm(session.description) ||
      norm(data.room) !== norm(session.room) ||
      norm(data.capacity) !== norm(session.capacity) ||
      (data.startTime && new Date(data.startTime).getTime() !== new Date(session.startTime).getTime()) ||
      (data.endTime && new Date(data.endTime).getTime() !== new Date(session.endTime).getTime())
    )
  }

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setSessions(null)
    try {
      const { sessions: data } = await api.get(`/events/${eventId}/sessions`)
      setSessions(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the schedule')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  // Validate form fields
  const validateForm = (data) => {
    const errors = {}
    
    if (!data.title.trim()) errors.title = 'Session title is required'
    if (!data.room.trim()) errors.room = 'Room is required'
    if (!data.startTime) errors.startTime = 'Start time is required'
    if (!data.endTime) errors.endTime = 'End time is required'
    
    // Check if start time is in the past
    if (data.startTime && isPastDate(data.startTime)) {
      errors.startTime = 'Start time cannot be in the past'
    }
    
    // Check if end time is in the past
    if (data.endTime && isPastDate(data.endTime)) {
      errors.endTime = 'End time cannot be in the past'
    }
    
    // Check if end time is after start time
    if (data.startTime && data.endTime && !isEndAfterStart(data.startTime, data.endTime)) {
      errors.endTime = 'End time must be after start time'
    }
    
    // Check capacity if provided
    if (data.capacity && parseInt(data.capacity) < 1) {
      errors.capacity = 'Capacity must be at least 1'
    }
    
    return errors
  }

  const handleFieldChange = (field, value) => {
    const newForm = { ...form, [field]: value }
    setForm(newForm)
    saveDraftForm(newForm)
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }))
    }
  }

  const [errors, setErrors] = useState({})
  const [payloadError, setPayloadError] = useState(false)

  async function createSession(e) {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    
    // Validate form
    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setFormError('Please fix the errors below')
      setSaving(false)
      
      // Shake the first field with error
      const firstError = Object.keys(validationErrors)[0]
      if (firstError) {
        setShakeField(firstError)
        setTimeout(() => setShakeField(null), 500)
      }
      return
    }
    
    try {
      const payload = {
        ...form,
        capacity: form.capacity !== '' && form.capacity !== undefined ? Number(form.capacity) : undefined
      }
      await api.post(`/events/${eventId}/sessions`, payload)
      setForm(emptyForm)
      clearDraftForm()
      setShowForm(false)
      setErrors({})
      setTouched({})
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
      await load()
    } catch (err) {
      if (err instanceof ApiError && err.status === 413) {
        setPayloadError(true)
        setFormError('Request payload too large — try reducing image sizes or text fields')
        setTimeout(() => setPayloadError(false), 500)
      } else {
        setFormError(err instanceof ApiError ? err.message : 'Could not create session')
      }
    } finally {
      setSaving(false)
    }
  }

  async function cancelSession(sessionId) {
    setBusyId(sessionId)
    try {
      await api.delete(`/events/${eventId}/sessions/${sessionId}`)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not cancel session')
    } finally {
      setBusyId(null)
    }
  }

  function startEdit(session) {
    setEditingId(session._id)
    setEditErrors({})
    const toLocalInput = (d) => {
      const pad = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    }
    setEditForm({
      title: session.title || '',
      description: session.description || '',
      speaker: session.speaker || '',
      speakerImage: session.speakerImage || '',
      room: session.room || '',
      startTime: session.startTime ? toLocalInput(new Date(session.startTime)) : '',
      endTime: session.endTime ? toLocalInput(new Date(session.endTime)) : '',
      capacity: session.capacity?.toString() || '',
    })
  }

  async function updateSession(sessionId) {
    const session = (sessions || []).find((s) => s._id === sessionId)

    // 1) Validate — block blank/invalid fields with clear messages
    const validationErrors = validateEditForm(editForm)
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors)
      const firstError = Object.keys(validationErrors)[0]
      setShakeField(`edit-${firstError}`)
      setTimeout(() => setShakeField(null), 500)
      showToast('error', `Cannot save: ${validationErrors[firstError]}`)
      return
    }

    // 2) No-change detection — don't hit the API or show fake success
    if (session && !hasChanges(session, editForm)) {
      showToast('info', 'No changes made — session is already up to date.')
      setEditingId(null)
      setEditForm(emptyForm)
      setEditErrors({})
      return
    }

    setBusyId(sessionId)
    try {
      const payload = {
        ...editForm,
        capacity: editForm.capacity !== '' && editForm.capacity !== undefined ? Number(editForm.capacity) : undefined
      }
      await api.patch(`/events/${eventId}/sessions/${sessionId}`, payload)
      setEditingId(null)
      setEditForm(emptyForm)
      setEditErrors({})
      showToast('success', 'Session updated successfully!')
      await load()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update session'
      setEditErrors({ form: msg })
      showToast('error', msg)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Schedule management</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Build sessions for your event — overlapping room bookings are blocked automatically.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
          <div className="flex rounded-xl bg-white/[0.06] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'list' ? 'bg-[#DF9638] text-[#070D14]' : 'text-white/60 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'calendar' ? 'bg-[#DF9638] text-[#070D14]' : 'text-white/60 hover:text-white'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Add Session — aligned right under the List/Calendar tabs */}
      {eventId && (
        <div className="flex justify-end">
          <Button onClick={() => {
            if (calendarDate) {
              const d = new Date(calendarDate)
              d.setHours(9, 0, 0, 0)
              const e = new Date(d)
              e.setHours(10, 0, 0, 0)
              const pad = (n) => String(n).padStart(2, '0')
              const toInput = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`
              setForm((f) => ({ ...f, startTime: toInput(d), endTime: toInput(e) }))
            }
            setShowForm((v) => !v)
          }} variant={showForm ? 'outline' : 'primary'} size="sm">
            {showForm ? (
              <>
                <X className="h-4 w-4" strokeWidth={2} /> Cancel
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={2} /> Add session
              </>
            )}
          </Button>
        </div>
      )}

      {/* Toast notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className={`fixed top-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : toast.type === 'error'
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : toast.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CalendarClock className="h-4 w-4" />}
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Animation */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex items-center gap-2 rounded-xl bg-emerald-500/20 p-4 text-emerald-400"
          >
            <Check className="h-5 w-5" />
            <span className="font-semibold">Session created successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {!events && <LoadingState />}
      {events && events.length === 0 && (
        <EmptyState icon={CalendarClock} title="No events yet" description="Create an event first to start building its schedule." />
      )}

      {showForm && (
        <motion.div
          animate={shakeField ? { x: [-10, 10, -8, 8, -4, 4, 0] } : payloadError ? { x: [-5, 5, -3, 3, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <Card>
            <form onSubmit={createSession} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Session title" htmlFor="title">
                  <Input 
                    id="title" 
                    required 
                    placeholder="e.g. Next-Gen Cloud Architecture"
                    value={form.title} 
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                    className={errors.title ? 'border-rose-500' : ''}
                  />
                  {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
                </Field>
                <Field label="Speaker Name" htmlFor="speaker">
                  <Input id="speaker" placeholder="e.g. Professor Ahmed" value={form.speaker} onChange={(e) => handleFieldChange('speaker', e.target.value)} />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Speaker Photo (Image URL or Upload)" htmlFor="speakerImage">
                  <div className={`flex items-center gap-2 ${payloadError ? 'border-2 border-rose-500 rounded-xl p-1' : ''}`}>
                    {form.speakerImage ? (
                      <div className="flex items-center gap-2 flex-1 rounded-xl border border-white/15 bg-white/5 p-1.5 min-w-0">
                        <img
                          src={form.speakerImage}
                          alt="Speaker preview"
                          className="h-8 w-8 rounded-lg object-cover border border-white/20 shrink-0"
                        />
                        <span className="text-xs text-white/70 truncate flex-1">
                          {form.speakerImage.startsWith('data:') ? 'Photo attached' : form.speakerImage}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleFieldChange('speakerImage', '')}
                          className="rounded-lg p-1 text-white/50 hover:text-white hover:bg-white/10"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <Input
                        id="speakerImage"
                        placeholder="https://... or upload photo"
                        value={form.speakerImage || ''}
                        onChange={(e) => handleFieldChange('speakerImage', e.target.value)}
                        className="flex-1 truncate max-w-full overflow-hidden"
                      />
                    )}
                    <label className="flex h-10 px-3 items-center justify-center rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 cursor-pointer text-xs font-semibold text-white shrink-0">
                      <Upload className="h-3.5 w-3.5 mr-1" /> {form.speakerImage ? 'Change' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          const reader = new FileReader()
                          reader.onload = () => handleFieldChange('speakerImage', reader.result)
                          reader.readAsDataURL(file)
                        }}
                      />
                    </label>
                  </div>
                </Field>
                <Field label="Description" htmlFor="description">
                  <Textarea id="description" rows={1} placeholder="Key session takeaways..." value={form.description} onChange={(e) => handleFieldChange('description', e.target.value)} className={payloadError ? 'border-rose-500' : ''} />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Room" htmlFor="room">
                  <Input 
                    id="room" 
                    required 
                    placeholder="e.g. Grand Auditorium Hall B"
                    value={form.room} 
                    onChange={(e) => handleFieldChange('room', e.target.value)}
                    className={errors.room ? 'border-rose-500' : ''}
                  />
                  {errors.room && <p className="mt-1 text-xs text-rose-400">{errors.room}</p>}
                </Field>
                <Field label="Capacity" htmlFor="capacity">
                  <Input
                    id="capacity"
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 100"
                    value={form.capacity}
                    onChange={(e) => handleFieldChange('capacity', sanitizeNumericInput(e.target.value, { allowDecimal: false }))}
                    className={errors.capacity ? 'border-rose-500' : ''}
                  />
                  {errors.capacity && <p className="mt-1 text-xs text-rose-400">{errors.capacity}</p>}
                </Field>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <PremiumDateTimePicker
                  label="Start time"
                  value={form.startTime}
                  onChange={(v) => handleFieldChange('startTime', v)}
                  minDate={new Date()}
                  error={errors.startTime}
                />
                <PremiumDateTimePicker
                  label="End time"
                  value={form.endTime}
                  onChange={(v) => handleFieldChange('endTime', v)}
                  minDate={form.startTime ? new Date(form.startTime) : new Date()}
                  error={errors.endTime}
                />
              </div>
              {formError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{formError}</p>}
              <div className="flex items-center gap-3">
                <Button type="submit" loading={saving}>
                  Create session
                </Button>
                <Button type="button" variant="outline" onClick={() => {
                  setShowForm(false)
                  clearDraftForm()
                  setForm(emptyForm)
                }}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-400 text-sm font-semibold"
          >
            <CheckCircle2 className="h-5 w-5" />
            Session updated successfully!
          </motion.div>
        )}
      </AnimatePresence>

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && sessions === null && !error && <LoadingState />}

      {viewMode === 'calendar' ? (
        <LuxuryCalendar
          sessions={sessions || []}
          onSelectDate={setCalendarDate}
          onAddSession={() => {
            if (calendarDate) {
              const d = new Date(calendarDate)
              d.setHours(9, 0, 0, 0)
              const e = new Date(d)
              e.setHours(10, 0, 0, 0)
              const pad = (n) => String(n).padStart(2, '0')
              const toInput = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`
              setForm((f) => ({ ...f, startTime: toInput(d), endTime: toInput(e) }))
            }
            setShowForm(true)
          }}
        />
      ) : (
        <>
          {sessions && sessions.length === 0 && <EmptyState icon={CalendarClock} title="No sessions yet" description="Add your first session above." />}

          {sessions && sessions.length > 0 && (
            <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s._id} className={s.status === 'cancelled' ? 'opacity-60' : ''}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {s.speakerImage && (
                    <img
                      src={s.speakerImage}
                      alt={s.speaker || 'Speaker'}
                      className="h-10 w-10 rounded-full object-cover border border-white/20 shrink-0 mt-0.5 shadow-sm"
                    />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">{formatDateTime(s.startTime)}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{s.title}</h3>
                    <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                      {s.speaker && `${s.speaker} · `}
                      {s.room}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-ink-taupe)]">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {s.registeredCount}/{s.capacity} registered
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {s.status === 'scheduled' ? (
                    <>
                      <Button size="sm" variant="outline" onClick={() => startEdit(s)}>
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button size="sm" variant="text" loading={busyId === s._id} onClick={() => cancelSession(s._id)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-[var(--color-status-rejected)]">Cancelled</span>
                  )}
                </div>
              </div>
              
              {/* Edit Form */}
              {editingId === s._id && (
                <motion.div
                  animate={shakeField?.startsWith(`edit-`) ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className="mt-4 border-t border-white/10 pt-4"
                >
                  <form onSubmit={(e) => { e.preventDefault(); updateSession(s._id) }} className="space-y-3">
                    {editErrors.form && (
                      <p className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300">
                        <AlertCircle className="h-4 w-4 shrink-0" /> {editErrors.form}
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Title" htmlFor={`edit-title-${s._id}`}>
                        <Input 
                          id={`edit-title-${s._id}`}
                          value={editForm.title} 
                          onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                          className={editErrors.title ? 'border-rose-500' : ''}
                        />
                        {editErrors.title && <p className="mt-1 text-xs text-rose-400">{editErrors.title}</p>}
                      </Field>
                      <Field label="Speaker" htmlFor={`edit-speaker-${s._id}`}>
                        <Input 
                          id={`edit-speaker-${s._id}`}
                          value={editForm.speaker} 
                          onChange={(e) => setEditForm((f) => ({ ...f, speaker: e.target.value }))}
                        />
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Room" htmlFor={`edit-room-${s._id}`}>
                        <Input 
                          id={`edit-room-${s._id}`}
                          value={editForm.room} 
                          onChange={(e) => setEditForm((f) => ({ ...f, room: e.target.value }))}
                          className={editErrors.room ? 'border-rose-500' : ''}
                        />
                        {editErrors.room && <p className="mt-1 text-xs text-rose-400">{editErrors.room}</p>}
                      </Field>
                      <Field label="Capacity" htmlFor={`edit-capacity-${s._id}`}>
                        <Input 
                          id={`edit-capacity-${s._id}`}
                          type="text"
                          inputMode="numeric"
                          value={editForm.capacity} 
                          onChange={(e) => setEditForm((f) => ({ ...f, capacity: sanitizeNumericInput(e.target.value, { allowDecimal: false }) }))}
                          className={editErrors.capacity ? 'border-rose-500' : ''}
                        />
                        {editErrors.capacity && <p className="mt-1 text-xs text-rose-400">{editErrors.capacity}</p>}
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Start time" htmlFor={`edit-start-${s._id}`}>
                        <Input 
                          id={`edit-start-${s._id}`}
                          type="datetime-local" 
                          value={editForm.startTime} 
                          onChange={(e) => setEditForm((f) => ({ ...f, startTime: e.target.value }))}
                          min={toLocalISOString()}
                          className={editErrors.startTime ? 'border-rose-500' : ''}
                        />
                        {editErrors.startTime && <p className="mt-1 text-xs text-rose-400">{editErrors.startTime}</p>}
                      </Field>
                      <Field label="End time" htmlFor={`edit-end-${s._id}`}>
                        <Input 
                          id={`edit-end-${s._id}`}
                          type="datetime-local" 
                          value={editForm.endTime} 
                          onChange={(e) => setEditForm((f) => ({ ...f, endTime: e.target.value }))}
                          min={editForm.startTime || toLocalISOString()}
                          className={editErrors.endTime ? 'border-rose-500' : ''}
                        />
                        {editErrors.endTime && <p className="mt-1 text-xs text-rose-400">{editErrors.endTime}</p>}
                      </Field>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" loading={busyId === s._id}>
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => { setEditingId(null); setEditErrors({}) }}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
            </Card>
          ))}
        </div>
      )}
      </>
    )}
    </div>
  )
}
