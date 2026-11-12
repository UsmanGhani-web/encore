import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ClipboardList,
  Edit2,
  Trash2,
  RotateCcw,
  Ban,
  MessageSquare,
  Building2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
  X,
  CreditCard,
} from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import Field, { Input, Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
  cancelled: 'neutral',
}

export default function ExhibitorApplicationsMine() {
  const toast = useToast()
  const [applications, setApplications] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Edit / Resubmit Modal state
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [editForm, setEditForm] = useState({ companyName: '', message: '' })
  const [savingEdit, setSavingEdit] = useState(false)
  const [isResubmitting, setIsResubmitting] = useState(false)

  // Delete confirmation
  const [deletingId, setDeletingId] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)

  async function load() {
    setError('')
    try {
      const { applications: data } = await api.get('/applications/mine')
      setApplications(data || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openEditModal(app, resubmit = false) {
    setEditingApp(app)
    setIsResubmitting(resubmit)
    setEditForm({
      companyName: app.companyName || '',
      message: app.message || '',
    })
    setEditModalOpen(true)
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!editingApp) return
    setSavingEdit(true)
    try {
      if (isResubmitting) {
        await api.post(`/applications/${editingApp._id}/resubmit`, editForm)
        toast.success(`Application for ${editingApp.event?.title || 'event'} resubmitted successfully!`)
      } else {
        await api.patch(`/applications/${editingApp._id}`, editForm)
        toast.success('Application updated successfully')
      }
      setEditModalOpen(false)
      setEditingApp(null)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update application')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDelete(appId) {
    if (!window.confirm('Are you sure you want to delete this application permanently?')) return
    setDeletingId(appId)
    try {
      await api.delete(`/applications/${appId}`)
      toast.success('Application deleted successfully')
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete application')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleCancel(appId) {
    if (!window.confirm('Are you sure you want to cancel this application? Any assigned booth will be released.')) return
    setCancellingId(appId)
    try {
      await api.post(`/applications/${appId}/cancel`)
      toast.success('Application cancelled successfully')
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not cancel application')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#DF9638]">
              <Sparkles className="h-3 w-3" />
              Exhibitor Management
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Track, update, resubmit, or cancel your summit exhibition applications and booth placements.
          </p>
        </div>

        <Link to="/exhibitor/discover">
          <Button variant="primary" size="md" className="gap-2 shadow-lg">
            <span>Discover Events to Apply</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && applications && applications.length === 0 && (
        <EmptyState
          icon={ClipboardList}
          title="No applications yet"
          description="Explore world-class developer summits and apply to exhibit your products."
          action={
            <Link to="/exhibitor/discover">
              <Button variant="primary">Browse Events</Button>
            </Link>
          }
        />
      )}

      {!loading && applications && applications.length > 0 && (
        <div className="space-y-4">
          {applications.map((app) => {
            const isApproved = app.status === 'approved'
            const isPending = app.status === 'pending'
            const isRejected = app.status === 'rejected'
            const isCancelled = app.status === 'cancelled'
            const isPaid = app.paymentStatus === 'paid'

            return (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-5 sm:p-6 border border-white/[0.1] bg-[#0E1A26] shadow-xl hover:border-white/20 transition-all">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-lg font-bold text-white truncate">
                          {app.event?.title || 'Summit Event'}
                        </h3>
                        <Badge tone={statusTone[app.status]}>
                          {app.status[0].toUpperCase() + app.status.slice(1)}
                        </Badge>
                        {isPaid && (
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                            ✓ Fee Paid
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
                        <span>Applied: {formatDate(app.createdAt)}</span>
                        {app.companyName && (
                          <span className="text-[#E5DAC8]">
                            Company: <strong className="text-white">{app.companyName}</strong>
                          </span>
                        )}
                        {app.requestedBooth && (
                          <span className="text-[#DF9638]">
                            Booth: <strong className="text-[#E5DAC8] font-mono">{app.requestedBooth.code || 'Requested'}</strong>
                          </span>
                        )}
                      </div>

                      {app.message && (
                        <p className="text-xs text-white/70 italic bg-white/[0.02] border-l-2 border-[#DF9638]/50 pl-2.5 py-1 rounded-r">
                          "{app.message}"
                        </p>
                      )}

                      {/* Review Notes (e.g. why rejected or instructions) */}
                      {app.reviewNotes && (
                        <div
                          className={`rounded-xl p-3 text-xs ${
                            isRejected
                              ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
                              : isApproved
                              ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border border-white/10 bg-white/[0.04] text-white/70'
                          }`}
                        >
                          <strong>Organizer note:</strong> {app.reviewNotes}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons Strip */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 lg:pt-0 border-t border-white/[0.06] lg:border-t-0">
                      {/* If Approved & Unpaid -> Proceed to Payment */}
                      {isApproved && !isPaid && (
                        <Link to={`/booth-payment/${app.event?._id || app.event}`}>
                          <Button size="sm" variant="primary" className="gap-1.5 shadow-md font-semibold">
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Pay Booth Fee</span>
                          </Button>
                        </Link>
                      )}

                      {/* If Approved -> Message Organizer */}
                      {isApproved && (
                        <Link to={`/exhibitor/messages?event=${app.event?._id || app.event}`}>
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Message Organizer</span>
                          </Button>
                        </Link>
                      )}

                      {/* If Rejected or Cancelled -> Edit & Resubmit */}
                      {(isRejected || isCancelled) && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => openEditModal(app, true)}
                          className="gap-1.5 text-xs font-semibold"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Edit & Resubmit</span>
                        </Button>
                      )}

                      {/* If Pending -> Edit Details */}
                      {isPending && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(app, false)}
                          className="gap-1.5 text-xs text-white/70 hover:text-white"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Button>
                      )}

                      {/* Cancel Application (if pending or approved and unpaid) */}
                      {(isPending || (isApproved && !isPaid)) && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={cancellingId === app._id}
                          onClick={() => handleCancel(app._id)}
                          className="gap-1.5 text-xs text-amber-400 hover:text-amber-300 hover:border-amber-400/30"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </Button>
                      )}

                      {/* Delete Application (if rejected, cancelled, or pending) */}
                      {!isPaid && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={deletingId === app._id}
                          onClick={() => handleDelete(app._id)}
                          className="gap-1.5 text-xs text-rose-400 hover:text-rose-300 hover:border-rose-400/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Edit / Resubmit Modal */}
      <AnimatePresence>
        {editModalOpen && editingApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#DF9638]" />
                  <h3 className="font-display text-base font-bold text-white">
                    {isResubmitting ? 'Resubmit Application' : 'Edit Application'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <p className="text-xs text-white/60">
                  Event: <strong className="text-white">{editingApp.event?.title}</strong>
                </p>

                <Field label="Company Legal / Trading Name" htmlFor="companyName">
                  <Input
                    id="companyName"
                    required
                    value={editForm.companyName}
                    onChange={(e) => setEditForm((f) => ({ ...f, companyName: e.target.value }))}
                    placeholder="e.g. Acme Robotics International"
                  />
                </Field>

                <Field
                  label={isResubmitting ? 'Revised Pitch & Exhibition Message' : 'Message to Organizer'}
                  htmlFor="message"
                  hint="Detail what you will showcase, booth requirements, or address previous rejection feedback."
                >
                  <Textarea
                    id="message"
                    rows={4}
                    value={editForm.message}
                    onChange={(e) => setEditForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Describe your exhibition setup, products, or provide requested clarifications..."
                  />
                </Field>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={savingEdit}
                  >
                    {isResubmitting ? 'Resubmit for Review' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
