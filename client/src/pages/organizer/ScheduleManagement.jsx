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

const emptyForm = { title: '', description: '', speaker: '', speakerImage: '', room: '', startTime: '', endTime: '', capacity: '' }

// Validate datetime is not in the past (allows any time today or future)
function isPastDate(dateString) {
  if (!dateString) return false
  const date = new Date(dateString)
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  return date < startOfToday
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
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(emptyForm)
  const [shakeField, setShakeField] = useState(null)
  const [success, setSuccess] = useState(false)
  const [touched, setTouched] = useState({})
  const [viewMode, setViewMode] = useState('list') // 'list' | 'calendar'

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
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }))
    }
  }

  const [errors, setErrors] = useState({})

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
      await api.post(`/events/${eventId}/sessions`, form)
      setForm(emptyForm)
      setShowForm(false)
      setErrors({})
      setTouched({})
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
      await load()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not create session')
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
    setEditForm({
      title: session.title || '',
      description: session.description || '',
      speaker: session.speaker || '',
      speakerImage: session.speakerImage || '',
      room: session.room || '',
      startTime: session.startTime ? new Date(session.startTime).toISOString().slice(0, 16) : '',
      endTime: session.endTime ? new Date(session.endTime).toISOString().slice(0, 16) : '',
      capacity: session.capacity?.toString() || '',
    })
  }

  async function updateSession(sessionId) {
    setBusyId(sessionId)
    try {
      await api.patch(`/events/${eventId}/sessions/${sessionId}`, editForm)
      setEditingId(null)
      setEditForm(emptyForm)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update session')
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
          {eventId && (
            <Button onClick={() => setShowForm((v) => !v)} variant={showForm ? 'outline' : 'primary'}>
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
          )}
        </div>
      </div>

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
          animate={shakeField ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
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
                  <div className="flex items-center gap-2">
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
                        value=""
                        onChange={(e) => handleFieldChange('speakerImage', e.target.value)}
                        className="flex-1 truncate"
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
                  <Textarea id="description" rows={1} placeholder="Key session takeaways..." value={form.description} onChange={(e) => handleFieldChange('description', e.target.value)} />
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
                <Field label="Start time" htmlFor="startTime">
                  <Input 
                    id="startTime" 
                    type="datetime-local" 
                    required 
                    value={form.startTime} 
                    onChange={(e) => handleFieldChange('startTime', e.target.value)}
                    min={toLocalISOString()}
                    className={errors.startTime ? 'border-rose-500' : ''}
                  />
                  {errors.startTime && <p className="mt-1 text-xs text-rose-400">{errors.startTime}</p>}
                </Field>
                <Field label="End time" htmlFor="endTime">
                  <Input 
                    id="endTime" 
                    type="datetime-local" 
                    required 
                    value={form.endTime} 
                    onChange={(e) => handleFieldChange('endTime', e.target.value)}
                    min={form.startTime || toLocalISOString()}
                    className={errors.endTime ? 'border-rose-500' : ''}
                  />
                  {errors.endTime && <p className="mt-1 text-xs text-rose-400">{errors.endTime}</p>}
                </Field>
              </div>
              {formError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{formError}</p>}
              <div className="flex items-center gap-3">
                <Button type="submit" loading={saving}>
                  Create session
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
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
          onAddSession={() => setShowForm(true)}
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
                <div className="mt-4 border-t border-white/10 pt-4">
                  <form onSubmit={(e) => { e.preventDefault(); updateSession(s._id) }} className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Title" htmlFor={`edit-title-${s._id}`}>
                        <Input 
                          id={`edit-title-${s._id}`}
                          value={editForm.title} 
                          onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                        />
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
                        />
                      </Field>
                      <Field label="Capacity" htmlFor={`edit-capacity-${s._id}`}>
                        <Input 
                          id={`edit-capacity-${s._id}`}
                          type="text"
                          inputMode="numeric"
                          value={editForm.capacity} 
                          onChange={(e) => setEditForm((f) => ({ ...f, capacity: sanitizeNumericInput(e.target.value, { allowDecimal: false }) }))}
                        />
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
                        />
                      </Field>
                      <Field label="End time" htmlFor={`edit-end-${s._id}`}>
                        <Input 
                          id={`edit-end-${s._id}`}
                          type="datetime-local" 
                          value={editForm.endTime} 
                          onChange={(e) => setEditForm((f) => ({ ...f, endTime: e.target.value }))}
                          min={editForm.startTime || toLocalISOString()}
                        />
                      </Field>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" loading={busyId === s._id}>
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </div>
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
