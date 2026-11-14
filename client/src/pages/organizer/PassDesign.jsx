import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  Ticket,
  Sparkles,
  Check,
  Save,
  Printer,
  Eye,
  RefreshCw,
  Crown,
  ShieldCheck,
  Layers,
  Palette,
  DollarSign,
  QrCode,
  Calendar,
  MapPin,
} from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Field, { Input } from '@/components/common/Field'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'
import { formatDateRange } from '@/lib/format'
import { sanitizeNumericInput } from '@/lib/numericInput'

const PASS_THEMES = [
  {
    id: 'luxury',
    name: 'Luxury Obsidian',
    bg: 'bg-gradient-to-br from-[#0B1522] via-[#0E2030] to-[#070D14]',
    border: 'border-[#DF9638]/40',
    accent: '#DF9638',
    glow: 'rgba(223, 150, 56, 0.35)',
    textColor: 'text-[#E5DAC8]',
  },
  {
    id: 'emerald',
    name: 'Emerald Pavilion',
    bg: 'bg-gradient-to-br from-[#062419] via-[#0B3A28] to-[#04160F]',
    border: 'border-emerald-400/40',
    accent: '#10B981',
    glow: 'rgba(16, 185, 129, 0.35)',
    textColor: 'text-emerald-200',
  },
  {
    id: 'sapphire',
    name: 'Cyber Sapphire',
    bg: 'bg-gradient-to-br from-[#081B38] via-[#0F3260] to-[#050F22]',
    border: 'border-cyan-400/40',
    accent: '#06B6D4',
    glow: 'rgba(6, 182, 212, 0.35)',
    textColor: 'text-cyan-200',
  },
  {
    id: 'ruby',
    name: 'Executive Burgundy',
    bg: 'bg-gradient-to-br from-[#2D0B16] via-[#4A1224] to-[#18050B]',
    border: 'border-rose-400/40',
    accent: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.35)',
    textColor: 'text-rose-200',
  },
]

const DEFAULT_PERKS = [
  'Full Day Hall & Keynote Access',
  'VIP Executive Lounge & Hospitality',
  'Priority Check-in & Concierge Line',
  'Private B2B Networking Reception',
  'Exclusive Digital Resource Kit',
]

export default function PassDesign() {
  const { events, error, reload } = useMyEvents()
  const toast = useToast()

  const [selectedEventId, setSelectedEventId] = useState('')
  const [saving, setSaving] = useState(false)

  // Pass configuration state
  const [selectedTheme, setSelectedTheme] = useState('luxury')
  const [badgeTitle, setBadgeTitle] = useState('ALL-ACCESS VIP')
  const [sampleDelegateName, setSampleDelegateName] = useState('Alex Rivera')
  const [customAccent, setCustomAccent] = useState('')
  const [generalPrice, setGeneralPrice] = useState('')
  const [vipPrice, setVipPrice] = useState('')
  const [delegatePrice, setDelegatePrice] = useState('')
  const [selectedPerks, setSelectedPerks] = useState(DEFAULT_PERKS)
  const [customPerkText, setCustomPerkText] = useState('')

  // 3D Card tilt motion hooks
  const cardRef = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 200, damping: 25 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 200, damping: 25 })

  function handleMouseMove(e) {
    if (!cardRef.current) return
    const { left, top, width, height } = cardRef.current.getBoundingClientRect()
    mx.set((e.clientX - left) / width - 0.5)
    my.set((e.clientY - top) / height - 0.5)
  }
  function handleMouseLeave() {
    mx.set(0)
    my.set(0)
  }

  // Pick first event when events load
  useEffect(() => {
    if (events?.length && !selectedEventId) {
      setSelectedEventId(events[0]._id)
    }
  }, [events, selectedEventId])

  // Sync state when selected event changes
  const activeEvent = useMemo(() => {
    return events?.find((e) => e._id === selectedEventId) || null
  }, [events, selectedEventId])

  useEffect(() => {
    if (!activeEvent) return
    setGeneralPrice(String(activeEvent.ticketPrice ?? 0))
    const design = activeEvent.passDesign || {}
    setSelectedTheme(design.theme || 'luxury')
    setBadgeTitle(design.badgeTitle || 'VIP DELEGATE PASS')
    setSampleDelegateName(design.sampleDelegateName || 'Alex Rivera')
    setCustomAccent(design.customAccent || '')
    setVipPrice(String(design.vipPrice ?? (Number(activeEvent.ticketPrice || 0) * 2 || 199)))
    setDelegatePrice(String(design.delegatePrice ?? (Number(activeEvent.ticketPrice || 0) * 3 || 399)))
    if (design.perks?.length) {
      setSelectedPerks(design.perks)
    }
  }, [activeEvent])

  const themeConfig = useMemo(() => {
    return PASS_THEMES.find((t) => t.id === selectedTheme) || PASS_THEMES[0]
  }, [selectedTheme])

  const effectiveAccent = customAccent || themeConfig.accent

  function togglePerk(perk) {
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    )
  }

  function addCustomPerk() {
    if (!customPerkText.trim()) return
    if (!selectedPerks.includes(customPerkText.trim())) {
      setSelectedPerks((prev) => [...prev, customPerkText.trim()])
    }
    setCustomPerkText('')
  }

  async function handleResetDesign() {
    if (!activeEvent) return
    if (!window.confirm('Reset this event\'s pass design and theme to default?')) return
    setSaving(true)
    try {
      const payload = {
        passDesign: {
          theme: 'luxury',
          badgeTitle: 'OFFICIAL ACCESS PASS',
          sampleDelegateName: 'Alex Rivera',
          vipPrice: 0,
          delegatePrice: 0,
          customAccent: '#DF9638',
          perks: DEFAULT_PERKS,
        },
      }
      await api.patch(`/events/${activeEvent._id}`, payload)
      setSelectedTheme('luxury')
      setBadgeTitle('OFFICIAL ACCESS PASS')
      setSampleDelegateName('Alex Rivera')
      setCustomAccent('#DF9638')
      setVipPrice('0')
      setDelegatePrice('0')
      setSelectedPerks(DEFAULT_PERKS)
      toast?.success?.('Pass design reset to default for ' + activeEvent.title)
      await reload()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not reset pass design'
      toast?.error?.(msg)
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveDesign() {
    if (!activeEvent) return
    setSaving(true)
    try {
      const payload = {
        ticketPrice: generalPrice === '' ? 0 : Number(generalPrice),
        passDesign: {
          theme: selectedTheme,
          badgeTitle,
          sampleDelegateName: sampleDelegateName.trim() || 'Alex Rivera',
          customAccent: effectiveAccent,
          vipPrice: vipPrice === '' ? 0 : Number(vipPrice),
          delegatePrice: delegatePrice === '' ? 0 : Number(delegatePrice),
          perks: selectedPerks,
        },
      }

      await api.patch(`/events/${activeEvent._id}`, payload)
      toast?.success?.('Pass design and tier prices saved successfully for ' + activeEvent.title)
      await reload()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not save pass design'
      toast?.error?.(msg)
    } finally {
      setSaving(false)
    }
  }

  if (events === null) return <LoadingState />
  if (!events?.length) {
    return (
      <EmptyState
        icon={Ticket}
        title="No Events Found"
        description="Create an event first before customizing pass tiers and badge designs."
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-0.5 text-xs font-semibold text-[#DF9638] mb-1.5">
            <Sparkles className="h-3 w-3" />
            <span>Pass Studio · Tier Pricing & Credentials</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            Custom Pass Designer
          </h2>
          <p className="text-xs text-white/60">
            Configure dynamic pass tiers, pricing, and visual branding per event.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="md"
            variant="outline"
            disabled={saving}
            onClick={handleResetDesign}
            className="gap-2 text-white/70 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" /> Reset Template
          </Button>
          <Button
            size="md"
            loading={saving}
            onClick={handleSaveDesign}
            className="gap-2"
          >
            <Save className="h-4 w-4" /> Save Pass Design
          </Button>
        </div>
      </div>

      {/* Event Selector Strip */}
      <Card className="p-4 bg-gradient-to-r from-white/[0.04] to-white/[0.01] border-white/10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="event-picker" className="text-xs font-bold uppercase tracking-wider text-white/60">
            Active Event for Pass Customization:
          </label>
          <select
            id="event-picker"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            style={{ colorScheme: 'dark', backgroundColor: '#0A1117', color: '#E5DAC8' }}
            className="h-10 rounded-xl border border-white/10 bg-[#0A1117] px-3 text-sm font-semibold text-[#E5DAC8] focus:outline-none focus:ring-2 focus:ring-[#DF9638]/40"
          >
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title} ({ev.category || 'General'}) · Base: ${ev.ticketPrice ?? 0}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Main Grid: Controls on Left, 3D Interactive Pass Card on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Card Themes */}
          <Card className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Palette className="h-4 w-4 text-[#DF9638]" />
              <h3 className="font-display text-sm font-bold text-white">
                1. Pass Card Theme & Finish
              </h3>
            </div>
            <p className="text-xs text-white/60 mb-4">
              Choose the luxury texture and ambient foil reflection for this event's passes.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PASS_THEMES.map((theme) => {
                const isSelected = selectedTheme === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`relative flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-all ${
                      isSelected
                        ? 'border-2 border-[#DF9638] bg-[#DF9638]/[0.08] shadow-md ring-2 ring-[#DF9638]/20'
                        : 'border border-white/10 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div
                      className={`h-9 w-full rounded-xl ${theme.bg} border ${theme.border} shadow-inner`}
                    />
                    <span className="text-[11px] font-bold text-white truncate max-w-full">
                      {theme.name}
                    </span>
                    {isSelected && (
                      <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-bronze-500)] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Pricing Tiers */}
          <Card className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4 text-[#DF9638]" />
              <h3 className="font-display text-sm font-bold text-white">
                2. Tier Pricing ($ USD)
              </h3>
            </div>
            <p className="text-xs text-white/60 mb-4">
              Configure different pass prices for attendees. General pass synchronizes with the event's base ticket.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="General Pass" htmlFor="gen-price" hint="Base attendee ticket">
                <Input
                  id="gen-price"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={generalPrice}
                  onChange={(e) => setGeneralPrice(sanitizeNumericInput(e.target.value, { allowDecimal: true }))}
                />
              </Field>

              <Field label="VIP Pass" htmlFor="vip-price" hint="VIP Lounge & Perks">
                <Input
                  id="vip-price"
                  type="text"
                  inputMode="decimal"
                  placeholder="199.00"
                  value={vipPrice}
                  onChange={(e) => setVipPrice(sanitizeNumericInput(e.target.value, { allowDecimal: true }))}
                />
              </Field>

              <Field label="All-Access Delegate" htmlFor="delegate-price" hint="Keynote & Networking">
                <Input
                  id="delegate-price"
                  type="text"
                  inputMode="decimal"
                  placeholder="399.00"
                  value={delegatePrice}
                  onChange={(e) => setDelegatePrice(sanitizeNumericInput(e.target.value, { allowDecimal: true }))}
                />
              </Field>
            </div>
          </Card>

          {/* Badge Credentials Title & Perks */}
          <Card className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="h-4 w-4 text-[#DF9638]" />
              <h3 className="font-display text-sm font-bold text-white">
                3. Badge Header & Included Perks
              </h3>
            </div>

            <div className="space-y-4">
              <Field label="Badge Ribbon Title" htmlFor="badge-title">
                <Input
                  id="badge-title"
                  type="text"
                  placeholder="e.g. VIP EXECUTIVE DELEGATE"
                  value={badgeTitle}
                  onChange={(e) => setBadgeTitle(e.target.value)}
                />
              </Field>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-charcoal)] mb-2">
                  Included Privileges on Pass:
                </label>
                <div className="space-y-2">
                  {selectedPerks.map((perk) => (
                    <div
                      key={perk}
                      className="flex items-center justify-between rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-sunken)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink-charcoal)]"
                    >
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{perk}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => togglePerk(perk)}
                        className="text-rose-400 hover:text-rose-600 text-[11px] font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder="Add custom perk (e.g. Private Speaker Lounge)"
                    value={customPerkText}
                    onChange={(e) => setCustomPerkText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomPerk())}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addCustomPerk}>
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Live Interactive Preview Column (5 cols) */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="sticky top-24 overflow-hidden border-hairline bg-[#070D14] text-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#DF9638]" />
                <h3 className="font-display text-sm font-bold text-white">Live 3D Holographic Pass</h3>
              </div>
              <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#E5DAC8]">
                Interactive
              </span>
            </div>

            {/* 3D Motion Pass Card */}
            <div className="flex items-center justify-center py-4">
              <motion.div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                  rotateX: rx,
                  rotateY: ry,
                  transformStyle: 'preserve-3d',
                  boxShadow: `0 20px 50px -15px ${themeConfig.glow}`,
                }}
                className={`relative h-64 w-full max-w-[340px] cursor-pointer select-none overflow-hidden rounded-3xl ${themeConfig.bg} border ${themeConfig.border} p-6 shadow-2xl transition-shadow duration-300`}
              >
                {/* Metallic holographic sheen overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-white/10" />

                {/* Top Bar of Pass */}
                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" style={{ color: effectiveAccent }} />
                      <span className="font-display text-[10px] font-black uppercase tracking-[0.2em] text-[#E5DAC8]">
                        ENCORE CREDENTIAL
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-white/50 uppercase">
                      Official Access Pass
                    </p>
                  </div>

                  <div
                    className="rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-[#070D14]"
                    style={{ backgroundColor: effectiveAccent }}
                  >
                    {badgeTitle || 'VIP PASS'}
                  </div>
                </div>

                {/* Event Name & Dates */}
                <div className="relative z-10 mt-6">
                  <h4 className="font-display text-lg font-bold text-white truncate">
                    {activeEvent?.title || 'Encore Flagship Summit'}
                  </h4>
                  <p className="text-[11px] text-white/70 flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3 text-white/40" />
                    <span>{formatDateRange(activeEvent?.startDate, activeEvent?.endDate)}</span>
                  </p>
                  <p className="text-[10px] text-white/50 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-white/40" />
                    <span className="truncate">{activeEvent?.venue || 'The Obsidian Grand Dome'}</span>
                  </p>
                </div>

                {/* Bottom Bar: Delegate Name + Holographic QR Chip */}
                <div className="relative z-10 mt-6 flex items-end justify-between border-t border-white/[0.08] pt-3">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/40">
                      DELEGATE PASS
                    </p>
                    <p className="font-display text-xs font-bold text-white">{sampleDelegateName || 'Alex Rivera'}</p>
                    <p className="text-[9px] font-mono text-[#DF9638]">ENC-2026-VIP</p>
                  </div>

                  {/* QR Mockup */}
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-md">
                    <QrCode className="h-7 w-7 text-white" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Pass Tier Quick Summary */}
            <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E5DAC8]">
                Configured Pass Rates for Event:
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                  <span className="text-[10px] text-white/40 block">General</span>
                  <span className="font-display font-bold text-white">${generalPrice || '0'}</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                  <span className="text-[10px] text-white/40 block">VIP</span>
                  <span className="font-display font-bold text-[#DF9638]">${vipPrice || '0'}</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                  <span className="text-[10px] text-white/40 block">Delegate</span>
                  <span className="font-display font-bold text-emerald-400">${delegatePrice || '0'}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

