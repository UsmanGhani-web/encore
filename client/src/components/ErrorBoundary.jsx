import { Component } from 'react'
import {
  AlertTriangle,
  RotateCcw,
  Home,
  HelpCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
} from 'lucide-react'
import { LogoLockup } from '@/components/common/Logo'
import Button from '@/components/common/Button'
import { BASE_URL, getToken } from '@/lib/api'

/**
 * ErrorBoundary — a shared runtime safety net.
 * Catches render/lifecycle errors anywhere in its React subtree.
 * Implemented with the signature Encore luxury dark theme (#070D14, #0E1A26, #0E4B5E, #E5DAC8).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, errorInfo: null, showDetails: false, copied: false }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo })

    // Log full error details for admin/debugging
    console.error('[ErrorBoundary]', error, errorInfo?.componentStack)

    const isChunkLoadError =
      error?.name === 'ChunkLoadError' ||
      /Failed to fetch dynamically imported module|error loading dynamically imported module|Loading chunk/i.test(error?.message || '')
    if (isChunkLoadError) {
      const lastReload = sessionStorage.getItem('chunk_reload_time')
      const now = Date.now()
      if (!lastReload || now - parseInt(lastReload, 10) > 8000) {
        sessionStorage.setItem('chunk_reload_time', String(now))
        window.location.reload()
        return
      }
    }

    // Best-effort report to server AuditLog so page bugs appear in /admin/audit-logs
    try {
      const token = getToken()
      fetch(`${BASE_URL}/health/client-error`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: error?.name || 'Error',
          message: String(error?.message || error || 'Unknown runtime error'),
          url: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '',
          componentStack: errorInfo?.componentStack || '',
        }),
      }).catch(() => {})
    } catch {
      // never throw from error reporting
    }
  }

  handleReset = () => {
    this.setState({ error: null, errorInfo: null, showDetails: false, copied: false })
  }

  handleCopyDetails = () => {
    const { error, errorInfo } = this.state
    const report = [
      `Encore Application Runtime Exception`,
      `Timestamp: ${new Date().toISOString()}`,
      `URL: ${typeof window !== 'undefined' ? window.location.href : 'N/A'}`,
      `Error: ${error?.name || 'Error'}: ${error?.message || String(error)}`,
      error?.stack ? `\nStack:\n${error.stack}` : '',
      errorInfo?.componentStack ? `\nComponent Stack:\n${errorInfo.componentStack}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    navigator.clipboard?.writeText(report)
    this.setState({ copied: true })
    setTimeout(() => this.setState({ copied: false }), 2000)
  }

  render() {
    const { error, errorInfo, showDetails, copied } = this.state
    if (!error) return this.props.children

    const title = error?.name || 'Application Error'
    const message = error?.message || 'An unexpected rendering error occurred.'

    return (
      <main className="relative flex min-h-screen flex-col items-center justify-between bg-[#070D14] px-4 py-8 text-white sm:px-6 sm:py-12 selection:bg-[#0E4B5E]/50">
        {/* Ambient luxury lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(1100px 500px at 50% -10%, rgba(14,75,94,0.32), transparent 60%), radial-gradient(800px 420px at 100% 100%, rgba(229,218,200,0.12), transparent 55%)',
          }}
        />

        {/* Top Header Logo */}
        <header className="relative z-10 w-full max-w-5xl flex items-center justify-between py-2">
          <a href="/" className="inline-flex items-center gap-2">
            <LogoLockup tone="light" className="h-8 w-auto" />
          </a>
          <span className="text-xs font-semibold text-white/40">
            Encore System Guard
          </span>
        </header>

        {/* Centered Error Stage Card */}
        <div className="relative z-10 my-auto w-full max-w-xl py-6">
          <section className="relative w-full rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#0E1A26] to-[#0A131F] p-6 sm:p-10 shadow-2xl text-center overflow-hidden">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 text-[#E5DAC8] shadow-inner">
              <ShieldAlert className="h-7 w-7" strokeWidth={1.75} />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
              <AlertTriangle className="h-3 w-3" />
              Runtime Recovery
            </span>

            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="mx-auto mt-2.5 max-w-md text-sm sm:text-base text-white/60 leading-relaxed font-normal">
              {message}
            </p>

            <p className="mt-4 text-[12px] text-white/40">
              Your session and data are secure. You can try recovering or return to the dashboard.
            </p>

            {/* Action CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                onClick={this.handleReset}
                className="h-11 px-6 text-sm gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Try Recovering
              </Button>
              <a href="/">
                <Button variant="secondary" className="h-11 px-5 text-sm gap-2">
                  <Home className="h-4 w-4" />
                  Return to Dashboard
                </Button>
              </a>
              <a href="/help">
                <Button variant="outline" className="h-11 px-4 text-sm gap-2">
                  <HelpCircle className="h-4 w-4" />
                  Help Center
                </Button>
              </a>
            </div>

            {/* Technical Diagnostics disclosure */}
            <div className="mt-8 border-t border-white/[0.08] pt-4 text-left">
              <button
                type="button"
                onClick={() => this.setState((s) => ({ showDetails: !s.showDetails }))}
                className="flex w-full items-center justify-between text-xs font-semibold text-white/50 transition-colors hover:text-white"
              >
                <span>Technical Diagnostics {showDetails ? '(Hide)' : '(Expand)'}</span>
                {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showDetails && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-white/40">
                      Exception stack trace:
                    </span>
                    <button
                      type="button"
                      onClick={this.handleCopyDetails}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-white/70 hover:bg-white/[0.08] hover:text-white"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy Diagnostic Details</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="max-h-48 overflow-auto rounded-xl border border-white/[0.06] bg-[#070D14] p-3 text-[11px] font-mono text-white/70 leading-relaxed">
                    {String(message)}
                    {error?.stack ? `\n\n${error.stack}` : ''}
                    {errorInfo?.componentStack ? `\n\nComponent Stack:\n${errorInfo.componentStack}` : ''}
                  </pre>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Footer navigation */}
        <footer className="relative z-10 flex flex-wrap items-center justify-center gap-6 text-xs text-white/40">
          <a href="/events" className="hover:text-white/80 transition-colors">
            Browse Events
          </a>
          <a href="/venue" className="hover:text-white/80 transition-colors">
            3D Venues
          </a>
          <a href="/contact" className="hover:text-white/80 transition-colors">
            Contact Support
          </a>
        </footer>
      </main>
    )
  }
}
