import { useEffect, useState } from 'react'
import { api, ApiError, BASE_URL, getToken } from '@/lib/api'
import Card from '@/components/common/Card'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

export default function AdminPlatformSettings() {
  const toast = useToast()
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [backingUp, setBackingUp] = useState(false)

  async function load() {
    setError('')
    try {
      const { settings: data } = await api.get('/admin/settings')
      setSettings(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load settings')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const { settings: updated } = await api.patch('/admin/settings', {
        siteName: settings.siteName,
        supportEmail: settings.supportEmail,
        allowOrganizerRegistration: Boolean(settings.allowOrganizerRegistration),
        maintenanceMode: Boolean(settings.maintenanceMode),
        maintenanceMessage: settings.maintenanceMessage,
      })
      setSettings(updated)
      toast.success(`Settings saved. Organizer registration is ${updated.allowOrganizerRegistration ? 'open' : 'paused'}.`, {
        title: 'Settings Updated',
      })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not save settings'
      toast.error(msg, { title: 'Save Failed' })
    } finally {
      setSaving(false)
    }
  }

  async function handleBackup() {
    setBackingUp(true)
    try {
      const token = getToken()
      const response = await fetch(`${BASE_URL}/admin/backup`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })

      if (!response.ok) {
        let serverMessage = 'Failed to download backup'
        try {
          const data = await response.json()
          serverMessage = data?.error?.message || data?.message || serverMessage
        } catch {
          // keep fallback message when response body is not JSON
        }
        throw new Error(serverMessage)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `encore-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Database backup downloaded.', { title: 'Backup Ready' })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err?.message || 'Could not download backup'
      toast.error(msg, { title: 'Backup Failed' })
    } finally {
      setBackingUp(false)
    }
  }

  if (error && !settings) return <ErrorState message={error} onRetry={load} />
  if (!settings) return <LoadingState />

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">Platform settings</h2>
        <p className="mt-1 text-sm text-white/60">Global configuration and operational parameters for the Encore platform.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Platform Identity */}
          <Card className="space-y-5">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Platform Identity</h3>
              <p className="mt-1 text-xs text-white/60">Configure public branding and administrative contact addresses.</p>
            </div>

            <Field label="Site name" htmlFor="siteName">
              <Input id="siteName" value={settings.siteName} onChange={(e) => setSettings((s) => ({ ...s, siteName: e.target.value }))} />
            </Field>

            <Field label="Support email" htmlFor="supportEmail">
              <Input
                id="supportEmail"
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings((s) => ({ ...s, supportEmail: e.target.value }))}
              />
            </Field>
          </Card>

          {/* Card 2: Platform Controls */}
          <Card className="space-y-5">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Operational Controls</h3>
              <p className="mt-1 text-xs text-white/60">Manage registration gates and global availability.</p>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/[0.04] cursor-pointer">
              <span className="pr-4">
                <span className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">Allow organizer registration</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${settings.allowOrganizerRegistration ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {settings.allowOrganizerRegistration ? 'Open' : 'Paused'}
                  </span>
                </span>
                <span className="block text-xs text-white/60 mt-0.5">
                  {settings.allowOrganizerRegistration
                    ? 'New organizer sign-ups are accepted and queued for admin approval.'
                    : 'Organizer registration gate is closed. Public sign-ups for organizers are blocked.'}
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.allowOrganizerRegistration}
                onChange={(e) => setSettings((s) => ({ ...s, allowOrganizerRegistration: e.target.checked }))}
                className="h-5 w-5 rounded accent-[#DF9638] cursor-pointer"
              />
            </label>

            <div className="space-y-3">
              <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/[0.04] cursor-pointer">
                <span className="pr-4">
                  <span className="block text-sm font-semibold text-white">Maintenance mode</span>
                  <span className="block text-xs text-white/60 mt-0.5">
                    Restrict platform access to administrators only and return HTTP 503 to visitors.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))}
                  className="h-5 w-5 rounded accent-[#DF9638] cursor-pointer"
                />
              </label>

              {settings.maintenanceMode && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      Active Maintenance Message
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      Displayed to Attendees
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={settings.maintenanceMessage || ''}
                    placeholder="Enter message shown to visitors during maintenance..."
                    onChange={(e) => setSettings((s) => ({ ...s, maintenanceMessage: e.target.value }))}
                    className="w-full rounded-xl border border-white/10 bg-[#070D14]/80 p-3 text-xs text-white placeholder-white/40 focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                  />
                  <p className="text-[11px] text-white/50">
                    Admins can always sign in and operate the platform normally while maintenance mode is active.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Card 3: Database Backup */}
          <Card className="space-y-5">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Database Backup</h3>
              <p className="mt-1 text-xs text-white/60">Export all platform data as JSON for safekeeping.</p>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Full Database Export
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  JSON Format
                </span>
              </div>
              <p className="text-[11px] text-white/70">
                Downloads all collections (users, events, booths, applications, sessions, audit logs) as a single JSON file.
                Use this for periodic backups or before major changes.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleBackup}
              loading={backingUp}
              size="md"
              variant="outline"
            >
              {backingUp ? 'Downloading...' : 'Download Backup'}
            </Button>
          </Card>
        </div>

        <div>
          <Button type="submit" loading={saving} size="md">
            {saving ? 'Saving settings...' : 'Save settings'}
          </Button>
        </div>
      </form>
    </div>
  )
}
