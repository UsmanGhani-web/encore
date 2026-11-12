import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, ApiError } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import Field, { Input, Textarea } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { ImagePlus, RefreshCw, AlertCircle } from 'lucide-react'
import { sanitizeNumericInput } from '@/lib/numericInput'
import { motion, AnimatePresence } from 'framer-motion'

const FALLBACK_CATEGORIES = ['Conference', 'Trade Show', 'Exhibition', 'Seminar', 'Workshop', 'Summit', 'Networking', 'General']

const initial = {
  title: '',
  description: '',
  category: '',
  venue: '',
  address: '',
  startDate: '',
  endDate: '',
  // Keep as strings so placeholder shows and leading-zero stripping works.
  capacity: '',
  ticketPrice: '',
  boothPrice: '',
  isInviteOnly: false,
  waitlistEnabled: false,
}

// Fields that hold numbers: capacity is a whole number, prices allow decimals.
const NUMERIC_FIELDS = { capacity: false, ticketPrice: true, boothPrice: true }

export default function OrganizerCreateEvent() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [imageError, setImageError] = useState('')
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const imageInputRef = useRef(null)

  useEffect(() => {
    if (!coverPreview) return undefined
    return () => URL.revokeObjectURL(coverPreview)
  }, [coverPreview])

  // Fetch categories from admin-managed list
  useEffect(() => {
    api.get('/categories')
      .then(({ categories: cats }) => {
        if (cats?.length) {
          setCategories(cats.map((c) => c.name))
          if (!form.category) setForm((f) => ({ ...f, category: cats[0].name }))
        } else {
          if (!form.category) setForm((f) => ({ ...f, category: FALLBACK_CATEGORIES[0] }))
        }
      })
      .catch(() => {
        if (!form.category) setForm((f) => ({ ...f, category: FALLBACK_CATEGORIES[0] }))
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function update(field) {
    return (e) => {
      const value = field in NUMERIC_FIELDS
        ? sanitizeNumericInput(e.target.value, { allowDecimal: NUMERIC_FIELDS[field] })
        : e.target.value
      setForm((f) => ({ ...f, [field]: value }))
    }
  }

  function handleCoverSelect(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setCoverFile(null)
      setCoverPreview('')
      setImageError('Choose a PNG, JPEG, or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setCoverFile(null)
      setCoverPreview('')
      setImageError('Choose an image smaller than 5 MB.')
      return
    }

    setImageError('')
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const pendingApproval = user?.organizerStatus !== 'approved'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    const newErrors = {}
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!form.title.trim()) newErrors.title = 'Event title is required'
    if (!form.description.trim()) newErrors.description = 'Description is required'
    if (!form.category) newErrors.category = 'Category is required'
    if (!form.startDate) {
      newErrors.startDate = 'Start date is required'
    } else {
      const start = new Date(form.startDate)
      if (start < today) {
        newErrors.startDate = 'Start date cannot be in the past'
      }
    }
    if (!form.endDate) {
      newErrors.endDate = 'End date is required'
    } else if (form.startDate && new Date(form.endDate) < new Date(form.startDate)) {
      newErrors.endDate = 'End date must be after start date'
    }
    if (!form.venue.trim()) newErrors.venue = 'Venue is required'
    if (!form.address.trim()) newErrors.address = 'Address is required'
    if (!form.capacity || Number(form.capacity) <= 0) newErrors.capacity = 'Valid capacity is required'
    if (form.ticketPrice === '' || Number(form.ticketPrice) < 0) newErrors.ticketPrice = 'Valid ticket price is required'
    if (form.boothPrice === '' || Number(form.boothPrice) < 0) newErrors.boothPrice = 'Valid booth price is required'

    setFieldErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      setLoading(false)
      const firstField = Object.keys(newErrors)[0]
      const el = document.getElementById(firstField)
      if (el) el.focus()
      return
    }

    try {
      const { event } = await api.post('/events', form)
      if (coverFile) {
        try {
          await api.upload(`/events/${event._id}/cover`, coverFile)
        } catch {
          toast.error('Your event was created, but its cover image could not be uploaded. Add it from the event details page.')
          navigate('/organizer/events', { state: { created: event._id, coverUploadFailed: true } })
          return
        }
      }
      navigate('/organizer/events', { state: { created: event._id } })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create event')
    } finally {
      setLoading(false)
    }
  }

  if (pendingApproval) {
    return (
      <Card className="py-10 text-center">
        <h2 className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">Awaiting admin approval</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--color-ink-taupe)]">
          Your organizer account needs to be approved before you can create events. You'll get a notification as soon as it's reviewed.
        </p>
      </Card>
    )
  }

  return (
    <div className="w-full max-w-6xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Create event</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Events start as drafts. Publish when you're ready.</p>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)]">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Event title" htmlFor="title" error={fieldErrors.title}>
              <Input id="title" required value={form.title} onChange={update('title')} invalid={!!fieldErrors.title} />
            </Field>

            <Field label="Description" htmlFor="description" error={fieldErrors.description}>
              <Textarea id="description" rows={4} value={form.description} onChange={update('description')} invalid={!!fieldErrors.description} />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Category" htmlFor="category">
                <select
                  id="category"
                  value={form.category}
                  onChange={update('category')}
                  className="h-10 w-full rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface-sand)] px-3 text-sm text-[var(--color-ink-charcoal)] focus:border-[var(--color-focus-ring)] focus:ring-2 focus:ring-[var(--color-focus-ring)]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </Field>
              <Field label="Capacity" htmlFor="capacity" error={fieldErrors.capacity}>
                <Input
                  id="capacity"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 500"
                  value={form.capacity}
                  onChange={update('capacity')}
                  invalid={!!fieldErrors.capacity}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Venue" htmlFor="venue" error={fieldErrors.venue}>
                <Input id="venue" value={form.venue} onChange={update('venue')} invalid={!!fieldErrors.venue} />
              </Field>
              <Field label="Address" htmlFor="address" error={fieldErrors.address}>
                <Input id="address" value={form.address} onChange={update('address')} invalid={!!fieldErrors.address} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Start date" htmlFor="startDate" error={fieldErrors.startDate}>
                <Input id="startDate" type="date" required value={form.startDate} onChange={update('startDate')} invalid={!!fieldErrors.startDate} />
              </Field>
              <Field label="End date" htmlFor="endDate" error={fieldErrors.endDate}>
                <Input id="endDate" type="date" required value={form.endDate} onChange={update('endDate')} invalid={!!fieldErrors.endDate} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Ticket price (USD)" htmlFor="ticketPrice" hint="Enter 0 for free tickets" error={fieldErrors.ticketPrice}>
                <Input
                  id="ticketPrice"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={form.ticketPrice}
                  onChange={update('ticketPrice')}
                  invalid={!!fieldErrors.ticketPrice}
                />
              </Field>
              <Field label="Booth price (USD)" htmlFor="boothPrice" hint="Enter 0 for free booths" error={fieldErrors.boothPrice}>
                <Input
                  id="boothPrice"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={form.boothPrice}
                  onChange={update('boothPrice')}
                  invalid={!!fieldErrors.boothPrice}
                />
              </Field>
            </div>

            {/* Invite-only & Waitlist options */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] p-4 cursor-pointer hover:border-[var(--color-hairline-strong)] transition">
                <input
                  type="checkbox"
                  checked={form.isInviteOnly}
                  onChange={(e) => setForm(prev => ({ ...prev, isInviteOnly: e.target.checked }))}
                  className="h-4 w-4 rounded border-[var(--color-hairline-strong)] text-[var(--color-accent-bronze)] focus:ring-[var(--color-accent-bronze)]"
                />
                <div>
                  <span className="text-sm font-medium text-[var(--color-ink-charcoal)]">Invite-only event</span>
                  <p className="text-xs text-[var(--color-ink-taupe)] mt-0.5">Only invited users can register</p>
                </div>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] p-4 cursor-pointer hover:border-[var(--color-hairline-strong)] transition">
                <input
                  type="checkbox"
                  checked={form.waitlistEnabled}
                  onChange={(e) => setForm(prev => ({ ...prev, waitlistEnabled: e.target.checked }))}
                  className="h-4 w-4 rounded border-[var(--color-hairline-strong)] text-[var(--color-accent-bronze)] focus:ring-[var(--color-accent-bronze)]"
                />
                <div>
                  <span className="text-sm font-medium text-[var(--color-ink-charcoal)]">Enable waitlist</span>
                  <p className="text-xs text-[var(--color-ink-taupe)] mt-0.5">Allow users to join waitlist when full</p>
                </div>
              </label>
            </div>

            {error && <p role="alert" className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}

            <Button type="submit" loading={loading}>
              Create event
            </Button>
          </form>
        </Card>

        <Card className="min-w-0 xl:sticky xl:top-24">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">Event cover image</h3>
            <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Add a photo to make your event stand out.</p>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-dashed border-[var(--color-hairline-strong)] bg-[var(--color-surface-sunken)]">
            {coverPreview ? (
              <img src={coverPreview} alt="Selected event cover preview" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 px-5 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] text-[var(--color-ink-taupe)]">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink-charcoal)]">No image selected</p>
                  <p className="mt-1 text-xs text-[var(--color-ink-taupe)]">PNG, JPEG, or WebP, up to 5 MB</p>
                </div>
              </div>
            )}
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleCoverSelect}
            className="sr-only"
            aria-label="Choose event cover image"
          />
          <div className="mt-4 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => imageInputRef.current?.click()}
            >
              {coverPreview ? <RefreshCw className="h-4 w-4 mr-1.5" aria-hidden="true" /> : <ImagePlus className="h-4 w-4 mr-1.5" aria-hidden="true" />}
              {coverPreview ? 'Change image' : 'Choose image'}
            </Button>
            {coverPreview && (
              <Button
                type="button"
                variant="ghost"
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                onClick={() => {
                  setCoverFile(null)
                  setCoverPreview('')
                }}
              >
                Remove
              </Button>
            )}
          </div>
          {imageError && <p role="alert" className="mt-2 text-sm text-[var(--color-status-rejected)]">{imageError}</p>}
        </Card>
      </div>
    </div>
  )
}
