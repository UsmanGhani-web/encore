import { useState, useRef } from 'react'
import { Camera, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuth, ApiError } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { resolveImageUrl } from '@/lib/format'
import Card from '@/components/common/Card'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'
import Avatar from '@/components/common/Avatar'
import { useToast } from '@/components/common/Toaster'
import { useNavigate } from 'react-router-dom'
import Dialog from '@/components/common/Dialog'

export default function AccountSettings() {
  const { user, refresh, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameSaved, setNameSaved] = useState(false)
  const [nameError, setNameError] = useState('')
  const [emailSaving, setEmailSaving] = useState(false)
  const [emailSaved, setEmailSaved] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast?.error?.('Please select a valid image file (PNG, JPG, WebP).')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast?.error?.('Image size must be under 5MB.')
      return
    }

    setAvatarUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await api.postForm('/uploads/avatar', formData)
      const newUrl = res.avatar || res.url
      setAvatar(newUrl)
      await refresh()
      toast?.success?.('Profile photo updated successfully!')
    } catch {
      // Fallback to dataUrl patch if multipart route differs
      const reader = new FileReader()
      reader.onload = async (event) => {
        const dataUrl = event.target?.result
        try {
          await api.patch('/auth/me', { avatar: dataUrl })
          setAvatar(dataUrl)
          await refresh()
          toast?.success?.('Profile photo updated successfully!')
        } catch (err) {
          toast?.error?.(err?.message || 'Could not update profile photo')
        } finally {
          setAvatarUploading(false)
        }
      }
      reader.readAsDataURL(file)
      return
    } finally {
      setAvatarUploading(false)
    }
  }

  async function handleRemoveAvatar() {
    setAvatarUploading(true)
    try {
      await api.patch('/auth/me', { avatar: null })
      setAvatar('')
      await refresh()
      toast?.success?.('Profile photo removed.')
    } catch (err) {
      toast?.error?.(err?.message || 'Could not remove profile photo')
    } finally {
      setAvatarUploading(false)
    }
  }

  async function saveName(e) {
    e.preventDefault()
    setNameSaving(true)
    setNameSaved(false)
    setNameError('')
    try {
      await api.patch('/auth/me', { name })
      await refresh()
      setNameSaved(true)
    } catch (err) {
      setNameError(err instanceof ApiError ? err.message : 'Could not save your name')
    } finally {
      setNameSaving(false)
    }
  }

  async function saveEmail(e) {
    e.preventDefault()
    setEmailSaving(true)
    setEmailSaved(false)
    setEmailError('')
    try {
      await api.patch('/auth/me', { email })
      await refresh()
      setEmailSaved(true)
    } catch (err) {
      setEmailError(err instanceof ApiError ? err.message : 'Could not update your email')
    } finally {
      setEmailSaving(false)
    }
  }

  async function savePassword(e) {
    e.preventDefault()
    setPasswordSaving(true)
    setPasswordSaved(false)
    setPasswordError('')
    try {
      await api.post('/auth/change-password', passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      setPasswordSaved(true)
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : 'Could not update your password')
    } finally {
      setPasswordSaving(false)
    }
  }

  async function handleDeleteAccount() {
    setDeleteConfirm(true)
  }

  async function confirmDeleteAccount() {
    setDeleting(true)
    try {
      await api.delete('/auth/me/account')
      await logout()
      navigate('/login', { replace: true })
    } catch (err) {
      setDeleting(false)
      setPasswordError(err instanceof ApiError ? err.message : 'Could not delete your account')
    }
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">Profile & settings</h2>
        <p className="mt-1 text-sm text-white/60">Manage your account profile picture, credentials, and settings.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column: Profile Photo & Identity */}
        <div className="space-y-6">
          <Card>
            <h3 className="font-display text-base font-semibold text-white">Profile photo</h3>
            <p className="mt-1 text-xs text-white/60">This image will appear on your official badges, dashboard topbar, and attendee directory.</p>
            
            <div className="mt-4 flex items-center gap-5">
              <div className="relative group flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--color-bronze)] bg-[var(--color-surface-sunken)] shadow-md">
                {avatar ? (
                  <img src={resolveImageUrl(avatar)} alt={name || 'User'} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <Avatar name={name || user?.name} size="lg" />
                )}
                {avatarUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white text-[10px] font-bold">
                    Uploading...
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={avatarUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-1.5"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{avatar ? 'Change photo' : 'Upload photo'}</span>
                  </Button>

                  {avatar && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveAvatar}
                      disabled={avatarUploading}
                      className="text-rose-400 hover:text-rose-300 gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </Button>
                  )}
                </div>
                <p className="text-micro text-white/50">Recommended: Square PNG, JPG or WebP (max 5MB).</p>
              </div>
            </div>
          </Card>

          <Card>
            <form onSubmit={saveName} className="space-y-4">
              <Field label="Full name" htmlFor="name">
                <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              {nameError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{nameError}</p>}
              {nameSaved && <p className="text-sm font-medium text-[var(--color-status-approved)]">Name saved.</p>}
              <Button type="submit" loading={nameSaving}>
                Save name
              </Button>
            </form>
          </Card>

          <Card>
            <form onSubmit={saveEmail} className="space-y-4">
              <Field label="Email" htmlFor="email">
                <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              {emailError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{emailError}</p>}
              {emailSaved && <p className="text-sm font-medium text-[var(--color-status-approved)]">Email updated.</p>}
              <Button type="submit" loading={emailSaving}>
                Update email
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Security & Actions */}
        <div className="space-y-6">
          <Card>
            <h3 className="font-display text-base font-semibold text-white">Change password</h3>
            <form onSubmit={savePassword} className="mt-4 space-y-4">
              <Field label="Current password" htmlFor="currentPassword">
                <Input
                  id="currentPassword"
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
                />
              </Field>
              <Field label="New password" htmlFor="newPassword" hint="At least 8 characters">
                <Input
                  id="newPassword"
                  type="password"
                  required
                  minLength={8}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                />
              </Field>
              {passwordError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{passwordError}</p>}
              {passwordSaved && <p className="text-sm font-medium text-[var(--color-status-approved)]">Password updated.</p>}
              <Button type="submit" loading={passwordSaving}>
                Update password
              </Button>
            </form>
          </Card>

          {user?.role === 'admin' ? (
            <Card>
              <div className="flex items-center gap-2 text-[#DF9638]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                <h3 className="font-display text-base font-semibold text-white">System Protection</h3>
              </div>
              <p className="mt-2 text-xs text-white/60 leading-relaxed">
                Administrator accounts cannot be self-deleted to maintain uninterrupted platform governance, security audit trails, and system oversight.
              </p>
              <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-white/50">
                  Role: <strong className="text-white capitalize">Platform Administrator</strong>
                </span>
              </div>
            </Card>
          ) : (
            <Card>
              <h3 className="font-display text-base font-semibold text-white">Danger zone</h3>
              <p className="mt-1 text-xs text-white/60">Permanently delete your account and all associated access.</p>
              <div className="mt-4">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteAccount}
                >
                  Delete my account
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Dialog
        open={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        title="Delete Account"
        description="Are you sure you want to permanently delete your Encore account? All your registrations, data, and access will be irreversibly removed."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={confirmDeleteAccount}
            >
              Permanently delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-white/70">
          This action cannot be undone. Please ensure you have downloaded any necessary event passes or invoices before proceeding.
        </p>
      </Dialog>
    </div>
  )
}
