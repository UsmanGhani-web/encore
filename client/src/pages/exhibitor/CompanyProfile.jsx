import { useEffect, useRef, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Field, { Input, Textarea } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState } from '@/components/common/AsyncState'
import { 
  Building2, Upload, Globe, Mail, Sparkles, CheckCircle2, 
  ExternalLink, Calendar, Users, Eye, ArrowUpRight, ShieldCheck, Tag
} from 'lucide-react'

const POPULAR_CATEGORIES = [
  'Artificial Intelligence', 'Robotics & Automation', 'Enterprise Software',
  'FinTech', 'CleanTech & Energy', 'Healthcare & Biotech', 'Hardware & IoT',
  'Cybersecurity', 'Web3 & Blockchain', 'Cloud Computing'
]

export default function ExhibitorProfilePage() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [shake, setShake] = useState(false)
  const fileInputRef = useRef(null)

  async function load() {
    setError('')
    try {
      const { profile: data } = await api.get('/exhibitors/me')
      setProfile({ ...data, categoriesText: (data.categories ?? []).join(', ') })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your profile')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const categoriesList = useMemo(() => {
    if (!profile?.categoriesText) return []
    return profile.categoriesText.split(',').map((c) => c.trim()).filter(Boolean)
  }, [profile?.categoriesText])

  const completionStats = useMemo(() => {
    if (!profile) return { percent: 0, items: [] }
    const checks = [
      { label: 'Company name defined', done: !!profile.companyName?.trim() },
      { label: 'Brand logo uploaded', done: !!profile.logoUrl },
      { label: 'Company description added', done: !!profile.description?.trim() && profile.description.trim().length > 20 },
      { label: 'Categories & tags specified', done: categoriesList.length > 0 },
      { label: 'Official website linked', done: !!profile.website?.trim() },
      { label: 'Contact email configured', done: !!profile.contactEmail?.trim() },
    ]
    const completed = checks.filter((c) => c.done).length
    return {
      percent: Math.round((completed / checks.length) * 100),
      items: checks,
    }
  }, [profile, categoriesList])

  function toggleCategory(cat) {
    if (!profile) return
    const current = new Set(categoriesList)
    if (current.has(cat)) {
      current.delete(cat)
    } else {
      current.add(cat)
    }
    const updated = Array.from(current).join(', ')
    setProfile((p) => ({ ...p, categoriesText: updated }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormErrors({})
    setError('')

    // Client-side validations for mandatory exhibitor fields
    const errors = {}
    const companyName = profile.companyName?.trim()
    const description = profile.description?.trim()
    const website = profile.website?.trim()
    const contactEmail = profile.contactEmail?.trim()
    const categories = profile.categoriesText
      ? profile.categoriesText.split(',').map((c) => c.trim()).filter(Boolean)
      : []

    if (!companyName || companyName.length < 2) {
      errors.companyName = 'Company name is required (minimum 2 characters)'
    }
    if (!description || description.length < 10) {
      errors.description = 'Company description is required (minimum 10 characters)'
    }
    if (!website) {
      errors.website = 'Official website address is required'
    } else if (!website.includes('.')) {
      errors.website = 'Please provide a valid website address (e.g. https://company.com)'
    }
    if (!contactEmail) {
      errors.contactEmail = 'Contact email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      errors.contactEmail = 'Please provide a valid contact email address'
    }
    if (categories.length === 0) {
      errors.categories = 'Please select or enter at least one industry category'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }

    setSaving(true)
    setSaved(false)
    try {
      const categories = profile.categoriesText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
      const { profile: updated } = await api.patch('/exhibitors/me', {
        companyName: profile.companyName.trim(),
        description: profile.description,
        website: profile.website?.trim(),
        contactEmail: profile.contactEmail?.trim(),
        categories,
      })
      setProfile({ ...updated, categoriesText: categories.join(', ') })
      setSaved(true)
      setTimeout(() => setSaved(false), 4000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save your profile')
      setShake(true)
      setTimeout(() => setShake(false), 500)
    } finally {
      setSaving(false)
    }
  }

  async function handleLogoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    setError('')
    try {
      const { profile: updated } = await api.upload('/uploads/exhibitor-logo', file)
      setProfile((p) => ({ ...p, logoUrl: updated.logoUrl }))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not upload logo')
    } finally {
      setUploadingLogo(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  if (error && !profile) return <ErrorState message={error} onRetry={load} />
  if (!profile) return <LoadingState />

  return (
    <div className="w-full space-y-6 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Company Profile
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Directory
            </span>
          </div>
          <p className="mt-1.5 text-sm text-white/60 max-w-2xl">
            This information is showcased in the official summit directory and visible to registered organizers, delegates, and potential B2B partners.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs text-white/50">Profile Completeness</span>
            <span className="font-mono text-sm font-bold text-[#E5DAC8]">{completionStats.percent}%</span>
          </div>
          <div className="hidden sm:block h-9 w-9 rounded-full bg-white/[0.06] p-1">
            <div
              className="h-full w-full rounded-full border-2 border-emerald-400 border-t-transparent"
              style={{ transform: `rotate(${completionStats.percent * 3.6}deg)` }}
            />
          </div>
        </div>
      </div>

      {/* Main Responsive Grid Layout (Solves Empty Space) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
        {/* Left Column: Form Controls (7 cols on lg, 8 cols on xl) */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Brand Identity / Logo Card */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative group shrink-0">
                <span className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0A131E] shadow-xl">
                  {profile.logoUrl ? (
                    <img src={profile.logoUrl} alt="Company logo" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <Building2 className="h-10 w-10 text-white/40" strokeWidth={1.5} />
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold"
                >
                  Change
                </button>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-semibold text-white">Brand Logo</h3>
                  <span className="text-[11px] rounded-md bg-white/[0.06] px-2 py-0.5 text-white/50 font-medium">1:1 Square</span>
                </div>
                <p className="mt-1 text-xs text-white/50">
                  Recommended: 400×400px minimum. PNG, JPEG or WebP — maximum size 5MB. Appears on booth passes, summit programs, and mobile badges.
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoChange}
                    className="hidden"
                    id="logo-upload"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    type="button"
                    loading={uploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Upload new logo
                  </Button>
                  {profile.logoUrl && (
                    <span className="text-xs text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Company Details Form Card */}
          <motion.div animate={shake ? { x: [-12, 12, -8, 8, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
            <Card className="p-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-white/[0.08] pb-4">
                  <h3 className="font-display text-base font-semibold text-white">Corporate Information</h3>
                  <p className="mt-0.5 text-xs text-white/50">Primary identification and category mapping for floorplan indexing.</p>
                </div>

                <Field label="Company Legal / Trading Name *" htmlFor="companyName" hint="Displayed on official booth signage">
                  <Input
                    id="companyName"
                    required
                    placeholder="e.g. Acme Robotics International"
                    value={profile.companyName}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, companyName: e.target.value }))
                      if (formErrors.companyName) setFormErrors((errs) => ({ ...errs, companyName: '' }))
                    }}
                    className={formErrors.companyName ? 'border-rose-500' : ''}
                  />
                  {formErrors.companyName && <p className="mt-1 text-xs text-rose-400">{formErrors.companyName}</p>}
                </Field>

              <Field
                label="Industry Categories & Keywords *"
                htmlFor="categories"
                hint="Comma-separated tags or select from presets below"
              >
                <Input
                  id="categories"
                  placeholder="e.g. Artificial Intelligence, Robotics, Automation"
                  value={profile.categoriesText}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, categoriesText: e.target.value }))
                    if (formErrors.categories) setFormErrors((errs) => ({ ...errs, categories: '' }))
                  }}
                  className={formErrors.categories ? 'border-rose-500' : ''}
                />
                {formErrors.categories && <p className="mt-1 text-xs text-rose-400">{formErrors.categories}</p>}
                {/* Preset Chips */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {POPULAR_CATEGORIES.map((cat) => {
                    const isSelected = categoriesList.includes(cat)
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          toggleCategory(cat)
                          if (formErrors.categories) setFormErrors((errs) => ({ ...errs, categories: '' }))
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isSelected
                            ? 'bg-[#E5DAC8] text-[#070D14] font-semibold'
                            : 'bg-white/[0.05] text-white/60 hover:bg-white/[0.09] hover:text-white'
                        }`}
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {cat}
                      </button>
                    )
                  })}
                </div>
              </Field>

              <Field
                label="Company Bio & Exhibition Pitch *"
                htmlFor="description"
                hint="Tell organizers and summit delegates about your flagship offerings, booth demos, and mission."
              >
                <Textarea
                  id="description"
                  rows={5}
                  placeholder="Describe your company, key products you will be exhibiting, live demo timings, and what attendees can experience at your booth..."
                  value={profile.description}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, description: e.target.value }))
                    if (formErrors.description) setFormErrors((errs) => ({ ...errs, description: '' }))
                  }}
                  className={formErrors.description ? 'border-rose-500' : ''}
                />
                {formErrors.description && <p className="mt-1 text-xs text-rose-400">{formErrors.description}</p>}
              </Field>

              <div className="border-t border-white/[0.08] pt-4">
                <h3 className="font-display text-base font-semibold text-white">Online Presence & Direct Contact</h3>
                <p className="mt-0.5 text-xs text-white/50">Used by attendees to research your company and schedule B2B meetings.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Official Website *" htmlFor="website">
                  <div className="relative">
                    <Input
                      id="website"
                      placeholder="https://company.com"
                      value={profile.website}
                      onChange={(e) => {
                        setProfile((p) => ({ ...p, website: e.target.value }))
                        if (formErrors.website) setFormErrors((errs) => ({ ...errs, website: '' }))
                      }}
                      className={formErrors.website ? 'border-rose-500' : ''}
                    />
                  </div>
                  {formErrors.website && <p className="mt-1 text-xs text-rose-400">{formErrors.website}</p>}
                </Field>

                <Field label="Inquiries Email *" htmlFor="contactEmail">
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="contact@company.com"
                    value={profile.contactEmail}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, contactEmail: e.target.value }))
                      if (formErrors.contactEmail) setFormErrors((errs) => ({ ...errs, contactEmail: '' }))
                    }}
                    className={formErrors.contactEmail ? 'border-rose-500' : ''}
                  />
                  {formErrors.contactEmail && <p className="mt-1 text-xs text-rose-400">{formErrors.contactEmail}</p>}
                </Field>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-400">
                  {error}
                </div>
              )}

              {saved && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-400 flex items-center gap-2"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  Profile updated successfully. Changes are now live on the attendee summit directory.
                </motion.div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <p className="text-xs text-white/40">
                  Last saved: {profile.updatedAt ? new Date(profile.updatedAt).toLocaleTimeString() : 'Recently'}
                </p>
                <Button type="submit" size="md" variant="primary" loading={saving}>
                  Save profile changes
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </div>

        {/* Right Column: Live Directory Card Preview & Completeness Meter (5 cols on lg, 4 cols on xl) */}
        <div className="space-y-6 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          {/* Live Attendee Directory Preview Card */}
          <div className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0B1522] shadow-2xl">
            {/* Header / Accent Bar */}
            <div className="relative h-24 bg-gradient-to-r from-[#0E4B5E] via-[#1B3B4B] to-[#C88A48]/40 p-4 flex items-start justify-between">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/40 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-white/90">
                <Eye className="h-3 w-3 text-[#E5DAC8]" />
                Public Directory Preview
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                Verified Exhibitor
              </span>
            </div>

            <div className="p-5 pt-0 relative">
              {/* Overlapping Avatar */}
              <div className="-mt-10 mb-3 flex items-end justify-between">
                <div className="h-16 w-16 rounded-2xl border-2 border-[#0B1522] bg-[#070D14] overflow-hidden shadow-lg flex items-center justify-center">
                  {profile.logoUrl ? (
                    <img src={profile.logoUrl} alt="Logo preview" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 className="h-8 w-8 text-white/30" />
                  )}
                </div>
              </div>

              {/* Company Title */}
              <h4 className="font-display text-lg font-bold text-white truncate">
                {profile.companyName || 'Your Company Name'}
              </h4>

              {/* Categories */}
              <div className="mt-2 flex flex-wrap gap-1">
                {categoriesList.length > 0 ? (
                  categoriesList.slice(0, 3).map((cat, i) => (
                    <span key={i} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-[#E5DAC8]">
                      {cat}
                    </span>
                  ))
                ) : (
                  <span className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/40">
                    No categories set
                  </span>
                )}
                {categoriesList.length > 3 && (
                  <span className="rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-white/40">
                    +{categoriesList.length - 3}
                  </span>
                )}
              </div>

              {/* Description Snippet */}
              <p className="mt-3 text-xs leading-relaxed text-white/60 line-clamp-3">
                {profile.description || 'Add a compelling description to inform summit attendees about your solutions and booth activities.'}
              </p>

              {/* Contact Links & CTA */}
              <div className="mt-4 pt-3 border-t border-white/[0.08] space-y-2">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Globe className="h-3.5 w-3.5 text-[#E5DAC8] shrink-0" />
                      <span className="truncate">{profile.website.replace(/^https?:\/\//, '')}</span>
                    </span>
                    <ExternalLink className="h-3 w-3 text-white/40 shrink-0 ml-1" />
                  </a>
                )}

                <div className="w-full py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] text-center text-xs font-semibold text-white/70">
                  Request B2B Meeting (Attendee Action)
                </div>
              </div>
            </div>
          </div>

          {/* Profile Optimization Meter Card */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#DF9638]" />
                <h4 className="font-display text-sm font-semibold text-white">Profile Strength</h4>
              </div>
              <span className="font-mono text-xs font-bold text-[#DF9638]">{completionStats.percent}%</span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden mb-4">
              <div
                className="h-full bg-gradient-to-r from-[#0E4B5E] via-[#DF9638] to-emerald-400 transition-all duration-500 rounded-full"
                style={{ width: `${completionStats.percent}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 text-xs">
              {completionStats.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${item.done ? 'text-emerald-400' : 'text-white/20'}`}
                  />
                  <span className={item.done ? 'text-white/80 font-medium' : 'text-white/40'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] text-white/50 leading-relaxed">
              💡 <strong className="text-white/80">Summit Tip:</strong> Complete company profiles receive up to 3.4× more registered attendee booth visits and meeting reservations during the summit.
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
