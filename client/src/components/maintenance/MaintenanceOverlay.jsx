import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { LogoLockup } from '@/components/common/Logo'
import { Wrench, ShieldCheck, RefreshCw, AlertTriangle, Mail, ArrowRight, Lock, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '@/lib/api'

export default function MaintenanceOverlay() {
  const { user } = useAuth()
  const location = useLocation()
  const [maintenance, setMaintenance] = useState(false)
  const [maintenanceMessage, setMaintenanceMessage] = useState('')
  const [checking, setChecking] = useState(false)
  const [supportEmail, setSupportEmail] = useState('support@encore.com')
  const [dismissed, setDismissed] = useState(false)

  // Auth pages (e.g. /login, /register) must never be blocked by the overlay so admins can authenticate
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password', '/auth'].some((path) =>
    location.pathname.startsWith(path)
  )

  // Check public settings on mount and listen to custom event from api.js
  useEffect(() => {
    async function checkPublicSettings() {
      try {
        const res = await fetch('/api/settings/public')
        if (res.ok) {
          const data = await res.json()
          if (data?.settings?.maintenanceMode) {
            setMaintenance(true)
            if (data.settings.maintenanceMessage) {
              setMaintenanceMessage(data.settings.maintenanceMessage)
            }
            if (data.settings.supportEmail) {
              setSupportEmail(data.settings.supportEmail)
            }
          } else {
            setMaintenance(false)
          }
        }
      } catch {
        /* ignore */
      }
    }

    checkPublicSettings()

    function handleMaintenanceEvent(e) {
      setMaintenance(true)
      if (e.detail?.message) {
        setMaintenanceMessage(e.detail.message)
      }
    }

    window.addEventListener('encore:maintenance', handleMaintenanceEvent)
    return () => window.removeEventListener('encore:maintenance', handleMaintenanceEvent)
  }, [])

  async function recheckStatus() {
    setChecking(true)
    try {
      const res = await fetch('/api/settings/public')
      if (res.ok) {
        const data = await res.json()
        if (data?.settings?.maintenanceMode) {
          setMaintenance(true)
          if (data.settings.maintenanceMessage) {
            setMaintenanceMessage(data.settings.maintenanceMessage)
          }
        } else {
          setMaintenance(false)
          window.location.reload()
        }
      }
    } catch {
      /* ignore */
    } finally {
      setTimeout(() => setChecking(false), 500)
    }
  }

  if (!maintenance || isAuthPage || (dismissed && user?.role !== 'admin')) return null

  // If user is an Admin, do not block the page; show a luxury top notification banner instead
  if (user?.role === 'admin') {
    return (
      <div className="sticky top-0 z-[100] border-b border-[#DF9638]/30 bg-[#DF9638]/15 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 text-xs font-medium text-white">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#DF9638] animate-ping" />
            <AlertTriangle className="h-4 w-4 text-[#DF9638]" />
            <span>
              <strong>Maintenance Mode is currently ACTIVE:</strong> Non-admin user access is restricted.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-1 rounded-full bg-[#DF9638] px-3 py-1 text-[11px] font-bold text-[#070D14] hover:bg-[#E5DAC8] transition-colors"
            >
              Configure Settings <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Non-admin / Guest Visitor: Full Luxury Maintenance Screen & User Guide
  return (
    <div className="fixed inset-0 z-[99999] flex min-h-screen flex-col justify-between overflow-y-auto bg-[#070D14] p-4 text-[#e3e3e3] sm:p-8">
      {/* Top Header */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div style={{ height: 'clamp(24px, 4vw, 32px)' }} className="flex items-center">
            <LogoLockup tone="light" className="h-full w-auto shrink-0" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#DF9638]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DF9638] animate-ping" />
            Scheduled Upgrade
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Close maintenance guide"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center Content & User Guide */}
      <div className="my-auto mx-auto w-full max-w-3xl py-8">
        <div className="rounded-[28px] border border-white/[0.1] bg-gradient-to-b from-[#0E1A26] to-[#0A131F] p-6 shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DF9638]/10 text-[#DF9638] mb-6">
            <Wrench className="h-6 w-6" strokeWidth={1.75} />
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Platform Maintenance in Progress
          </h1>

          <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-sm leading-relaxed text-[#c4c7c5]">
            <p className="font-medium text-white mb-1">Notice from Platform Operations:</p>
            <p>
              {maintenanceMessage ||
                'Encore is currently undergoing scheduled platform upgrades and database optimizations. We will be back online shortly.'}
            </p>
          </div>

          {/* User Guide Cards */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <ShieldCheck className="h-5 w-5 text-[#10B981] mb-2" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Tickets Safe</h3>
              <p className="mt-1 text-xs text-white/60 leading-relaxed">
                All registered passes, badges, and payments remain 100% secure.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <Lock className="h-5 w-5 text-[#DF9638] mb-2" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Actions Paused</h3>
              <p className="mt-1 text-xs text-white/60 leading-relaxed">
                Pass purchases and account edits are temporarily halted during migration.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <Mail className="h-5 w-5 text-[#a8c7fa] mb-2" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Support Active</h3>
              <p className="mt-1 text-xs text-white/60 leading-relaxed">
                Operations staff is on standby at {supportEmail}.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={recheckStatus}
              disabled={checking}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] px-6 py-2.5 text-xs font-bold text-[#070D14] shadow-md transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? 'Checking Status...' : 'Check System Status'}</span>
            </button>

            <Link
              to="/login"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-2.5 text-xs font-semibold text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <span>Admin Sign In</span>
              <ArrowRight className="h-3.5 w-3.5 text-white/50" />
            </Link>

            <a
              href={`mailto:${supportEmail}`}
              className="text-xs text-white/50 hover:text-white transition-colors sm:ml-auto"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-white/40">
        <span>&copy; {new Date().getFullYear()} Encore Platform. All rights reserved.</span>
        <span>Platform Telemetry &bull; Zero Data Loss Guarantee</span>
      </div>
    </div>
  )
}
