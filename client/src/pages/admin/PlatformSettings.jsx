import { useEffect, useState } from 'react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState } from '@/components/common/AsyncState'

export default function AdminPlatformSettings() {
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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
    setSaved(false)
    setError('')
    try {
      const { settings: updated } = await api.patch('/admin/settings', {
        siteName: settings.siteName,
        supportEmail: settings.supportEmail,
        allowOrganizerRegistration: settings.allowOrganizerRegistration,
        maintenanceMode: settings.maintenanceMode,
      })
      setSettings(updated)
      setSaved(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save settings')
    } finally {
      setSaving(false)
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
                <span className="block text-sm font-semibold text-white">Allow organizer registration</span>
                <span className="block text-xs text-white/60 mt-0.5">New organizer sign-ups are accepted (still require admin approval).</span>
              </span>
              <input
                type="checkbox"
                checked={settings.allowOrganizerRegistration}
                onChange={(e) => setSettings((s) => ({ ...s, allowOrganizerRegistration: e.target.checked }))}
                className="h-5 w-5 rounded accent-[#DF9638] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/[0.04] cursor-pointer">
              <span className="pr-4">
                <span className="block text-sm font-semibold text-white">Maintenance mode</span>
                <span className="block text-xs text-white/60 mt-0.5">Flag the platform as under maintenance for regular attendees.</span>
              </span>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))}
                className="h-5 w-5 rounded accent-[#DF9638] cursor-pointer"
              />
            </label>
          </Card>
        </div>

        {error && <p className="text-sm font-medium text-rose-400">{error}</p>}
        {saved && <p className="text-sm font-medium text-emerald-400">Settings saved successfully.</p>}

        <div>
          <Button type="submit" loading={saving} size="md">
            Save settings
          </Button>
        </div>
      </form>
    </div>
  )
}
