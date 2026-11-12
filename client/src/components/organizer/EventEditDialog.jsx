import { useEffect, useRef, useState } from 'react'
import { ImagePlus, RefreshCw, Trash2, CheckCircle2 } from 'lucide-react'
import Dialog from '@/components/common/Dialog'
import Field, { Input, Textarea, Select } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { sanitizeNumericInput } from '@/lib/numericInput'
import { resolveImageUrl } from '@/lib/format'

// capacity is a whole number; the two prices allow decimals.
const NUMERIC_FIELDS = { capacity: false, ticketPrice: true, boothPrice: true }
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export default function EventEditDialog({ event, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: event.title || '',
    description: event.description || '',
    category: event.category || 'General',
    venue: event.venue || '',
    address: event.address || '',
    startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : '',
    endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : '',
    capacity: event.capacity ?? '',
    ticketPrice: event.ticketPrice ?? '',
    boothPrice: event.boothPrice ?? '',
    currency: event.currency || 'USD',
  })
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [imageError, setImageError] = useState('')
  const [removeCover, setRemoveCover] = useState(false)
  const imageInputRef = useRef(null)

  useEffect(() => {
    if (!coverPreview) return undefined
    return () => URL.revokeObjectURL(coverPreview)
  }, [coverPreview])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name in NUMERIC_FIELDS
        ? sanitizeNumericInput(value, { allowDecimal: NUMERIC_FIELDS[name] })
        : value,
    }))
  }

  function handleCoverSelect(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type)) {
      setCoverFile(null)
      setCoverPreview('')
      setImageError('Choose a PNG, JPEG, or WebP image.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setCoverFile(null)
      setCoverPreview('')
      setImageError('Choose an image smaller than 5 MB.')
      return
    }

    setImageError('')
    setRemoveCover(false)
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  function handleRemoveCover() {
    setCoverFile(null)
    setCoverPreview('')
    setRemoveCover(true)
    setImageError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = { ...formData }
    for (const key of Object.keys(NUMERIC_FIELDS)) {
      if (payload[key] === '') delete payload[key]
    }
    if (removeCover) {
      payload.coverImage = null
    }
    onSave(payload, coverFile)
  }

  const existingResolvedImage = (!removeCover && event.coverImage) ? resolveImageUrl(event.coverImage) : ''
  const displayImage = coverPreview || existingResolvedImage

  return (
    <Dialog
      open={true}
      onClose={onClose}
      title="Edit Event"
      description="Update your event details and cover branding"
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save Changes</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Event Title" htmlFor="title" required>
          <Input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </Field>

        <Field label="Description" htmlFor="description">
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
          />
        </Field>

        <Field label="Category" htmlFor="category">
          <Select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="General">General</option>
            <option value="Technology">Technology</option>
            <option value="Business">Business</option>
            <option value="Art">Art</option>
            <option value="Music">Music</option>
            <option value="Sports">Sports</option>
            <option value="Education">Education</option>
            <option value="Health">Health</option>
            <option value="Food">Food</option>
            <option value="Other">Other</option>
          </Select>
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Venue" htmlFor="venue">
            <Input
              id="venue"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
            />
          </Field>

          <Field label="Address" htmlFor="address">
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Start Date & Time" htmlFor="startDate" required>
            <Input
              id="startDate"
              name="startDate"
              type="datetime-local"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </Field>

          <Field label="End Date & Time" htmlFor="endDate" required>
            <Input
              id="endDate"
              name="endDate"
              type="datetime-local"
              value={formData.endDate}
              onChange={handleChange}
              required
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Capacity" htmlFor="capacity">
            <Input
              id="capacity"
              name="capacity"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 500"
              value={formData.capacity}
              onChange={handleChange}
            />
          </Field>

          <Field label="Ticket Price (USD)" htmlFor="ticketPrice" hint="0 for free">
            <Input
              id="ticketPrice"
              name="ticketPrice"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.ticketPrice}
              onChange={handleChange}
            />
          </Field>

          <Field label="Booth Price (USD)" htmlFor="boothPrice" hint="0 for free">
            <Input
              id="boothPrice"
              name="boothPrice"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.boothPrice}
              onChange={handleChange}
            />
          </Field>
        </div>

        <Field label="Event Cover Image" htmlFor="coverImage">
          <div className="overflow-hidden rounded-xl border border-dashed border-[var(--color-hairline-strong)] bg-[var(--color-surface-sunken)]">
            {displayImage ? (
              <div className="relative group">
                <img src={displayImage} alt="Event cover preview" className="aspect-[16/9] w-full object-cover" loading="lazy" />
                <div className="absolute top-2 left-2 rounded-md bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  <span>{coverFile ? 'New Image Selected' : 'Current Cover Image'}</span>
                </div>
              </div>
            ) : (
              <div className="flex aspect-[16/9] flex-col items-center justify-center gap-3 px-5 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] text-[var(--color-ink-taupe)]">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink-charcoal)]">No cover image uploaded</p>
                  <p className="mt-1 text-xs text-[var(--color-ink-taupe)]">PNG, JPEG, or WebP, up to 5 MB</p>
                </div>
              </div>
            )}
          </div>
          <input
            ref={imageInputRef}
            id="coverImage"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleCoverSelect}
            className="sr-only"
          />
          <div className="mt-3 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => imageInputRef.current?.click()}
            >
              {displayImage ? <RefreshCw className="h-4 w-4 mr-1.5" /> : <ImagePlus className="h-4 w-4 mr-1.5" />}
              {displayImage ? 'Replace Photo' : 'Upload Cover Photo'}
            </Button>
            {displayImage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                onClick={handleRemoveCover}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Remove Photo
              </Button>
            )}
          </div>
          {imageError && <p role="alert" className="mt-2 text-sm text-[var(--color-status-rejected)]">{imageError}</p>}
        </Field>
      </form>
    </Dialog>
  )
}
