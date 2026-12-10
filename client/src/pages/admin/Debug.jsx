import { useCallback, useEffect, useState, useRef } from 'react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import PageHeader from '@/components/common/PageHeader'
import Card, { CardHeader } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import { LoadingState } from '@/components/common/AsyncState'
import {
  Activity,
  Database,
  Mail,
  RefreshCw,
  Server,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  Radio,
  Send,
  Zap,
  HardDrive,
  Cpu,
} from 'lucide-react'

// Live probes against real backend API endpoints
const PROBES = [
  { label: 'Platform health', path: '/health', auth: false },
  { label: 'Detailed health', path: '/health/detailed', auth: false },
  { label: 'Events catalog', path: '/events', auth: false },
  { label: 'Admin statistics', path: '/admin/stats', auth: true },
  { label: 'Audit logs', path: '/admin/audit-logs', auth: true },
  { label: 'Feedback & support', path: '/feedback', auth: true },
  { label: 'Notifications', path: '/notifications', auth: true },
  { label: 'Venues & booths', path: '/venue/booths', auth: false },
  { label: 'Pending organizers', path: '/admin/pending-organizers', auth: true },
  { label: 'User directory', path: '/admin/users', auth: true },
]

export default function AdminDebug() {
  const { user } = useAuth()
  const [health, setHealth] = useState(null)
  const [detailed, setDetailed] = useState(null)
  const [emails, setEmails] = useState([])
  const [probes, setProbes] = useState([])
  const [running, setRunning] = useState(false)
  const [lastRun, setLastRun] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [testEmailTo, setTestEmailTo] = useState('')
  const [sendingTestEmail, setSendingTestEmail] = useState(false)
  const [testEmailResult, setTestEmailResult] = useState(null)
  const timerRef = useRef(null)

  const loadHealthAndEmails = useCallback(async () => {
    try {
      const [h, d, e] = await Promise.all([
        api.get('/health').catch(() => null),
        api.get('/health/detailed').catch(() => null),
        api.get('/health/emails').catch(() => null),
      ])
      if (h) setHealth(h)
      if (d) setDetailed(d)
      if (e?.emails) setEmails(e.emails.slice(0, 8))
      setLastRun(new Date())
    } catch {
      /* ignore background poll failures */
    }
  }, [])

  const runProbes = useCallback(async () => {
    setRunning(true)
    setProbes(PROBES.map((p) => ({ ...p, status: 'pending', ms: null, error: null })))

    for (const probe of PROBES) {
      const started = performance.now()
      try {
        const data = await api.get(probe.path.replace(/^\/api/, ''))
        const ms = Math.round(performance.now() - started)
        const updated = {
          ...probe,
          status: ms > 500 ? 'slow' : 'ok',
          ms,
          error: null,
          sample: summarize(data),
        }
        setProbes((prev) => prev.map((p) => (p.path === probe.path ? updated : p)))
      } catch (err) {
        const ms = Math.round(performance.now() - started)
        const updated = {
          ...probe,
          status: 'error',
          ms,
          error: err?.message || 'Request failed',
          sample: null,
        }
        setProbes((prev) => prev.map((p) => (p.path === probe.path ? updated : p)))
      }
    }

    setLastRun(new Date())
    setRunning(false)
  }, [])

  // Auto-refresh interval (every 6 seconds for live real-time feel)
  useEffect(() => {
    loadHealthAndEmails()
    runProbes()
  }, [loadHealthAndEmails, runProbes])

  useEffect(() => {
    if (!autoRefresh) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = setInterval(() => {
      loadHealthAndEmails()
    }, 6000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [autoRefresh, loadHealthAndEmails])

  async function handleSendTestEmail(e) {
    e.preventDefault()
    if (!testEmailTo.trim()) return
    setSendingTestEmail(true)
    setTestEmailResult(null)
    try {
      const res = await api.post('/health/test-email', { to: testEmailTo.trim() })
      setTestEmailResult({ ok: true, msg: 'Test email queued successfully!' })
      setTestEmailTo('')
      loadHealthAndEmails()
    } catch (err) {
      setTestEmailResult({ ok: false, msg: err?.message || 'Failed to send test email' })
    } finally {
      setSendingTestEmail(false)
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-rose-500" />
          <h2 className="mb-2 text-xl font-bold text-white">Access Denied</h2>
          <p className="text-white/60">This page is only accessible to administrators.</p>
        </div>
      </div>
    )
  }

  const broken = probes.filter((p) => p.status === 'error')
  const slow = probes.filter((p) => p.status === 'slow')

  return (
    <div className="space-y-6">
      <PageHeader
        title="System debug console"
        subtitle="Real-time telemetry, live database document counts, and live API endpoint probes."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                autoRefresh
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-white/10 bg-white/5 text-white/50'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${autoRefresh ? 'animate-pulse text-emerald-400' : ''}`} />
              <span>{autoRefresh ? 'Live Streaming' : 'Polling Paused'}</span>
            </button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                loadHealthAndEmails()
                runProbes()
              }}
              loading={running}
            >
              <RefreshCw className="h-4 w-4" /> Re-run probes
            </Button>
          </div>
        }
      />

      {/* Health telemetry summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2.5 ${
                health?.db === 'connected' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
              }`}
            >
              <Database className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Database</p>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-sm font-bold ${
                    health?.db === 'connected' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {health ? health.db : 'Checking…'}
                </span>
                {detailed?.database?.pingMs != null && (
                  <span className="rounded bg-white/10 px-1.5 py-0.2 text-[10px] font-mono text-white/70">
                    {detailed.database.pingMs}ms
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2.5 ${
                health?.smtp?.ok ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
              }`}
            >
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">SMTP / Email</p>
              <p
                className={`text-sm font-bold ${
                  health?.smtp?.ok ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {health ? (health.smtp.ok ? 'Operational' : 'Fallback (Outbox)') : 'Checking…'}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-500/15 p-2.5 text-sky-400">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Server Uptime</p>
              <p className="text-sm font-bold text-white">{health ? formatUptime(health.uptime) : '—'}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2.5 ${
                broken.length === 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
              }`}
            >
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Endpoint Status</p>
              <p className={`text-sm font-bold ${broken.length === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {probes.length ? `${broken.length} failing` : 'Probing…'}
                {slow.length > 0 && <span className="ml-1 text-amber-400">· {slow.length} slow</span>}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Live Collection Stats */}
      {detailed?.database?.collections && (
        <Card>
          <CardHeader
            title="Database collections"
            subtitle="Live document counts directly from MongoDB Atlas"
            action={
              lastRun && (
                <span className="text-xs text-white/40">
                  Updated {lastRun.toLocaleTimeString()}
                </span>
              )
            }
          />
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 sm:gap-2.5">
            {Object.entries(detailed.database.collections).map(([name, count]) => (
              <div
                key={name}
                className="group flex flex-col items-center justify-center min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-1 py-2.5 sm:px-2 sm:py-3 text-center transition hover:border-[#DF9638]/40 hover:bg-white/[0.06]"
              >
                <p className="truncate text-lg sm:text-xl font-bold text-white group-hover:text-[#DF9638] transition-colors leading-tight">
                  {count}
                </p>
                <p
                  className="mt-1 w-full truncate text-[9px] sm:text-[9.5px] font-semibold uppercase tracking-wider text-white/50 group-hover:text-white/80 transition-colors"
                  title={name}
                >
                  {name}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Live Endpoint probes */}
      <Card>
        <CardHeader
          title="Endpoint probes"
          subtitle={lastRun ? `Last probed at ${lastRun.toLocaleTimeString()}` : 'Probing…'}
        />
        {running && probes.length === 0 && <LoadingState />}
        <div className="divide-y divide-white/5">
          {probes.map((p) => (
            <div key={p.path} className="flex flex-wrap items-center gap-3 py-3">
              <span className="w-48 shrink-0 text-sm font-semibold text-white/80">{p.label}</span>
              <code className="hidden max-w-64 truncate rounded bg-white/5 px-2 py-0.5 text-[11px] font-mono text-white/50 sm:block">
                {p.path}
              </code>
              <div className="ml-auto flex items-center gap-3">
                {p.ms != null && (
                  <span
                    className={`flex items-center gap-1 font-mono text-xs ${
                      p.ms <= 200 ? 'text-emerald-400 font-semibold' : p.ms <= 500 ? 'text-teal-400' : p.ms <= 1000 ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  >
                    <Clock className="h-3 w-3" /> {p.ms}ms
                  </span>
                )}
                {p.status === 'ok' && (
                  <Badge tone="approved">
                    <CheckCircle2 className="mr-1 inline h-3 w-3" />
                    OK{p.sample ? ` · ${p.sample}` : ''}
                  </Badge>
                )}
                {p.status === 'slow' && (
                  <Badge tone="pending">
                    <Clock className="mr-1 inline h-3 w-3" />
                    Slow{p.sample ? ` · ${p.sample}` : ''}
                  </Badge>
                )}
                {p.status === 'error' && (
                  <Badge tone="rejected">
                    <XCircle className="mr-1 inline h-3 w-3" />
                    {p.error}
                  </Badge>
                )}
                {p.status === 'pending' && <Badge tone="neutral">Probing…</Badge>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Live Email Outbox & SMTP Tester */}
      <Card>
        <CardHeader
          title="Live email outbox"
          subtitle="Real-time delivery logs for OTP codes, tickets, and notifications"
          action={
            <form onSubmit={handleSendTestEmail} className="flex items-center gap-2">
              <input
                type="email"
                placeholder="test@example.com"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                className="h-8 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#DF9638] focus:outline-none"
              />
              <Button type="submit" variant="brand" size="sm" loading={sendingTestEmail}>
                <Send className="h-3.5 w-3.5 mr-1" /> Test Send
              </Button>
            </form>
          }
        />
        {testEmailResult && (
          <div
            className={`mb-3 rounded-lg px-3 py-2 text-xs font-medium ${
              testEmailResult.ok
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}
          >
            {testEmailResult.msg}
          </div>
        )}
        {emails.length === 0 ? (
          <p className="py-4 text-center text-xs text-white/40">No emails dispatched in this session yet.</p>
        ) : (
          <div className="divide-y divide-white/5 overflow-hidden">
            {emails.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0 max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white truncate">{e.subject}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        e.status === 'delivered'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {e.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/50 truncate">To: {e.to} · {e.preview}</p>
                </div>
                <span className="text-[11px] text-white/40 font-mono">
                  {new Date(e.sentAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* System Runtime Details */}
      {detailed?.system && (
        <Card>
          <CardHeader title="Runtime & infrastructure" subtitle="Process & memory statistics" />
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-xs text-white/50 flex items-center gap-1.5"><Cpu className="h-3.5 w-3.5" /> Node Engine</p>
              <p className="mt-1 font-semibold text-white">{detailed.system.nodeVersion}</p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-xs text-white/50 flex items-center gap-1.5"><Server className="h-3.5 w-3.5" /> Platform OS</p>
              <p className="mt-1 font-semibold text-white">{detailed.system.platform}</p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-xs text-white/50 flex items-center gap-1.5"><HardDrive className="h-3.5 w-3.5" /> Memory (Heap Used)</p>
              <p className="mt-1 font-semibold text-white">{detailed.system.memory?.used} / {detailed.system.memory?.total}</p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-xs text-white/50 flex items-center gap-1.5"><Zap className="h-3.5 w-3.5" /> Health State</p>
              <p className="mt-1 font-semibold text-emerald-400 capitalize">{detailed.system.status}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m ${Math.floor(seconds % 60)}s`
}

function summarize(data) {
  if (!data || typeof data !== 'object') return null
  if (Array.isArray(data)) return `${data.length} items`
  for (const key of [
    'events',
    'applications',
    'payments',
    'registrations',
    'notifications',
    'users',
    'logs',
    'booths',
    'organizers',
    'feedback',
  ]) {
    if (Array.isArray(data[key])) return `${data[key].length} ${key}`
  }
  if (typeof data.totalUsers === 'number') return `${data.totalUsers} users`
  if (typeof data.totalEvents === 'number') return `${data.totalEvents} events`
  return null
}
