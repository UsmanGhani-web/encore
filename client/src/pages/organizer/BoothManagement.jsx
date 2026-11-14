import { useEffect, useState, useCallback } from 'react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import Field, { Input, Select } from '@/components/common/Field'
import FloorMap from '@/components/booths/FloorMap'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { MapPinned, Plus, LayoutGrid, Map, Pencil, Trash2, X, Check, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

const statusTone = { available: 'approved', pending: 'pending', assigned: 'info', frozen: 'danger' }

const BOOTH_CATEGORIES = [
  'Standard',
  'Premium',
  'Exclusive',
  'Corner Booth',
  'Island Booth',
  'Executive Pavilion',
  'Startup Pod',
  'Sponsor Lounge',
]

export default function OrganizerBooths() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [booths, setBooths] = useState(null)
  const [approvedExhibitors, setApprovedExhibitors] = useState([])
  const [assigningExhibitorId, setAssigningExhibitorId] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ code: '', category: 'Standard', size: '3x3', price: '' })
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [view, setView] = useState('map')
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState({ code: '', category: 'Standard', size: '', price: '' })
  const [savingEdit, setSavingEdit] = useState(false)
  const [formShake, setFormShake] = useState(false)
  const [createSuccess, setCreateSuccess] = useState(false)
  const [editShake, setEditShake] = useState(false)
  const [editSuccess, setEditSuccess] = useState(false)

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setBooths(null)
    try {
      const [{ booths: data }, { applications: apps }] = await Promise.all([
        api.get(`/events/${eventId}/booths`),
        api.get(`/events/${eventId}/applications`).catch(() => ({ applications: [] })),
      ])
      setBooths(data)
      const approved = (apps || []).filter((a) => a.status === 'approved' && a.exhibitor)
      setApprovedExhibitors(approved)
      if (approved.length > 0 && !assigningExhibitorId) {
        setAssigningExhibitorId(approved[0].exhibitor._id)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load booths')
    }
  }, [eventId, assigningExhibitorId])

  useEffect(() => {
    load()
  }, [load])

  async function createBooth(e) {
    e.preventDefault()
    setError('')
    if (!form.code.trim()) {
      setFormShake(true)
      setTimeout(() => setFormShake(false), 550)
      return
    }
    setCreating(true)
    try {
      await api.post(`/events/${eventId}/booths`, {
        ...form,
        price: form.price === '' ? 0 : Number(form.price),
      })
      setForm({ code: '', category: 'Standard', size: '3x3', price: '' })
      setCreateSuccess(true)
      setTimeout(() => setCreateSuccess(false), 3500)
      await load()
    } catch (err) {
      setFormShake(true)
      setTimeout(() => setFormShake(false), 550)
      setError(err instanceof ApiError ? err.message : 'Could not create booth')
    } finally {
      setCreating(false)
    }
  }

  async function setStatus(boothId, status) {
    setBusyId(boothId)
    try {
      await api.patch(`/events/${eventId}/booths/${boothId}`, { status })
      await load()
      if (selected?._id === boothId) {
        setSelected((s) => (s ? { ...s, status, assignedExhibitor: null } : null))
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update booth')
    } finally {
      setBusyId(null)
    }
  }

  async function assignBooth(boothId, exhibitorId) {
    if (!exhibitorId) return
    setBusyId(boothId)
    try {
      const res = await api.patch(`/events/${eventId}/booths/${boothId}`, {
        assignedExhibitor: exhibitorId,
        status: 'assigned',
      })
      await load()
      if (selected?._id === boothId) {
        setSelected(res.booth)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not assign booth')
    } finally {
      setBusyId(null)
    }
  }

  function startEdit(booth) {
    setEditing(booth._id)
    setEditForm({
      code: booth.code,
      category: booth.category,
      size: booth.size,
      price: booth.price ?? '',
    })
  }

  async function saveEdit(boothId) {
    setError('')
    if (!editForm.code.trim()) {
      setEditShake(true)
      setTimeout(() => setEditShake(false), 550)
      return
    }
    setSavingEdit(true)
    try {
      await api.patch(`/events/${eventId}/booths/${boothId}`, {
        code: editForm.code,
        category: editForm.category,
        size: editForm.size,
        price: editForm.price === '' ? 0 : Number(editForm.price),
      })
      setEditing(null)
      setEditSuccess(true)
      setTimeout(() => setEditSuccess(false), 3500)
      await load()
      if (selected?._id === boothId) {
        setSelected((s) => (s ? { ...s, ...editForm, price: editForm.price === '' ? 0 : Number(editForm.price) } : null))
      }
    } catch (err) {
      setEditShake(true)
      setTimeout(() => setEditShake(false), 550)
      setError(err instanceof ApiError ? err.message : 'Could not update booth')
    } finally {
      setSavingEdit(false)
    }
  }

  async function deleteBooth(booth) {
    if (!window.confirm(`Delete booth ${booth.code}? This cannot be undone.`)) return
    setBusyId(booth._id)
    setError('')
    try {
      await api.delete(`/events/${eventId}/booths/${booth._id}`)
      if (selected?._id === booth._id) setSelected(null)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete booth')
    } finally {
      setBusyId(null)
    }
  }

  async function handleMove(boothId, x, y) {
    setBooths((bs) => bs.map((b) => (b._id === boothId ? { ...b, x, y } : b)))
    try {
      await api.patch(`/events/${eventId}/booths/${boothId}`, { x, y })
    } catch {
      await load()
    }
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Booth & floor plan</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Define booths, drag to arrange, and track availability.</p>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
          {booths && booths.length > 0 && (
            <div className="flex rounded-xl border border-hairline p-1">
              <button
                onClick={() => setView('map')}
                className={clsx('flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors', view === 'map' ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm' : 'text-white/60 hover:text-white')}
              >
                <Map className="h-3.5 w-3.5" /> Map
              </button>
              <button
                onClick={() => setView('list')}
                className={clsx('flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors', view === 'list' ? 'bg-[#E5DAC8] text-[#070D14] shadow-sm' : 'text-white/60 hover:text-white')}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> List
              </button>
            </div>
          )}
        </div>
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && (
        <EmptyState icon={MapPinned} title="No events yet" description="Create an event first to start laying out booths." />
      )}

      {eventId && (
        <motion.div
          animate={formShake ? { x: [-12, 12, -9, 9, -5, 5, -2, 2, 0] } : {}}
          transition={{ duration: 0.45 }}
        >
          <Card className="p-4 sm:p-5">
            <AnimatePresence>
              {createSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-3.5 flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Booth created and added to floor plan!</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={createBooth} className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 items-end">
              <div>
                <label htmlFor="code" className="block text-xs font-semibold text-white/70 mb-1.5">
                  Booth Code *
                </label>
                <Input
                  id="code"
                  required
                  placeholder="e.g. A-14"
                  className="w-full"
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-xs font-semibold text-white/70 mb-1.5">
                  Category
                </label>
                <Select
                  id="category"
                  className="w-full"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                >
                  {BOOTH_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="size" className="block text-xs font-semibold text-white/70 mb-1.5">
                  Size
                </label>
                <Select
                  id="size"
                  className="w-full"
                  value={form.size}
                  onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                >
                  <option value="3x3">3x3</option>
                  <option value="3x6">3x6</option>
                  <option value="6x6">6x6</option>
                  <option value="6x9">6x9</option>
                </Select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="price" className="text-xs font-semibold text-white/70">
                    Booth Fee ($)
                  </label>
                  <span className="text-[10px] text-white/40">
                    {events?.find(e => e._id === eventId)?.boothPrice ? `Def: $${events?.find(e => e._id === eventId)?.boothPrice}` : '0=Free'}
                  </span>
                </div>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="1"
                  placeholder={String(events?.find(e => e._id === eventId)?.boothPrice || 0)}
                  className="w-full"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                />
              </div>

              <Button type="submit" loading={creating} variant="primary" className="h-10 w-full justify-center shadow-md font-bold">
                <Plus className="h-4 w-4 mr-1.5" strokeWidth={2} /> Add booth
              </Button>
            </form>
          </Card>
        </motion.div>
      )}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && booths === null && !error && <LoadingState />}
      {booths && booths.length === 0 && <EmptyState icon={MapPinned} title="No booths yet" description="Add your first booth above." />}

      {booths && booths.length > 0 && view === 'map' && (
        <div className="space-y-4">
          <FloorMap booths={booths} editable onMove={handleMove} onSelect={setSelected} selectedId={selected?._id} />
          {selected && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold text-white">Booth {selected.code}</p>
                  <p className="text-xs text-white/50">
                    {selected.category} · {selected.size}
                    {Number(selected.price) > 0
                      ? ` · Fee: $${Number(selected.price).toLocaleString()}`
                      : ` · Fee: $${Number(events?.find(e => e._id === eventId)?.boothPrice || 0).toLocaleString()} (Event Base)`}
                    {selected.assignedExhibitor && ` · Assigned to ${selected.assignedExhibitor.companyName ?? selected.assignedExhibitor.name}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone[selected.status]}>{selected.status[0].toUpperCase() + selected.status.slice(1)}</Badge>
                  <Button size="sm" variant="outline" onClick={() => { setView('list'); startEdit(selected) }}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  {selected.status !== 'assigned' && (
                    <Button size="sm" variant="outline" loading={busyId === selected._id} onClick={() => deleteBooth(selected)} className="text-[var(--color-status-rejected)]">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  )}
                  {selected.status !== 'available' && (
                    <Button size="sm" variant="outline" loading={busyId === selected._id} onClick={() => setStatus(selected._id, 'available')}>
                      Unassign & Mark Available
                    </Button>
                  )}
                </div>
              </div>

              {selected.status === 'available' && (
                <div className="border-t border-white/[0.08] pt-4">
                  <label className="block text-xs font-semibold text-white/70 mb-2">
                    Assign to Confirmed Exhibitor:
                  </label>
                  {approvedExhibitors.length > 0 ? (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl">
                      <select
                        aria-label="Assign to Confirmed Exhibitor"
                        style={{ colorScheme: 'dark', backgroundColor: '#0E1A26', color: '#E5DAC8' }}
                        className="h-10 flex-1 rounded-xl border border-white/20 bg-[#0E1A26] px-3.5 text-xs text-[#E5DAC8] focus:border-[#E5DAC8] focus:outline-none focus:ring-1 focus:ring-[#E5DAC8]"
                        value={assigningExhibitorId}
                        onChange={(e) => setAssigningExhibitorId(e.target.value)}
                      >
                        {approvedExhibitors.map((app) => (
                          <option key={app.exhibitor._id} value={app.exhibitor._id}>
                            {app.companyName || app.exhibitor.name} ({app.exhibitor.email})
                          </option>
                        ))}
                      </select>
                      <Button
                        size="md"
                        variant="primary"
                        className="shrink-0 px-5 font-medium shadow-md"
                        loading={busyId === selected._id}
                        onClick={() => assignBooth(selected._id, assigningExhibitorId || approvedExhibitors[0]?.exhibitor?._id)}
                      >
                        Assign Booth
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-white/40 italic py-1">
                      No approved exhibitors available yet. Approve applications in the Applications tab to assign booths.
                    </p>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {booths && booths.length > 0 && view === 'list' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {booths.map((booth) => (
            <Card key={booth._id}>
              {editing === booth._id ? (
                <motion.div
                  animate={editShake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      aria-label="Booth code"
                      placeholder="Code (e.g. A-14)"
                      value={editForm.code}
                      onChange={(e) => setEditForm((f) => ({ ...f, code: e.target.value }))}
                      className="h-9 text-xs"
                    />
                    <Select
                      aria-label="Category"
                      value={editForm.category}
                      onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                      className="h-9 text-xs"
                    >
                      {BOOTH_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </Select>
                    <Select
                      aria-label="Size"
                      value={editForm.size}
                      onChange={(e) => setEditForm((f) => ({ ...f, size: e.target.value }))}
                      className="h-9 text-xs"
                    >
                      <option value="3x3">3x3</option>
                      <option value="3x6">3x6</option>
                      <option value="6x6">6x6</option>
                      <option value="6x9">6x9</option>
                    </Select>
                    <Input
                      aria-label="Booth fee"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Fee"
                      value={editForm.price}
                      onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" loading={savingEdit} onClick={() => saveEdit(booth._id)}>
                      <Check className="h-3.5 w-3.5" /> Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
                      <X className="h-3.5 w-3.5" /> Cancel
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">{booth.code}</p>
                      <p className="text-xs text-[var(--color-ink-taupe)]">
                        {booth.category} · {booth.size}
                        {Number(booth.price) > 0 && ` · $${Number(booth.price).toLocaleString()}`}
                      </p>
                    </div>
                    <Badge tone={statusTone[booth.status]}>
                      {booth.status === 'frozen' ? 'Frozen' : booth.status[0].toUpperCase() + booth.status.slice(1)}
                    </Badge>
                  </div>
                  {booth.status === 'frozen' && (
                    <p className="mt-1 text-xs text-rose-400 font-medium">
                      Exhibitor account suspended · Booth frozen
                    </p>
                  )}
                  {booth.assignedExhibitor && (
                    <p className="mt-2 text-xs text-[var(--color-ink-taupe)]">
                      Assigned to {booth.assignedExhibitor.companyName ?? booth.assignedExhibitor.name}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {booth.status !== 'available' && (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busyId === booth._id}
                        onClick={() => setStatus(booth._id, 'available')}
                        className="whitespace-nowrap px-2.5 text-xs shrink-0"
                      >
                        <Check className="h-3 w-3 mr-1 text-emerald-400" /> Available
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="px-2.5 text-xs shrink-0" onClick={() => startEdit(booth)}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busyId === booth._id}
                      onClick={() => deleteBooth(booth)}
                      className="text-[var(--color-status-rejected)] px-2.5 text-xs shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </div>
                </>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
