import { useState } from 'react'
import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom'
import {
  AlertTriangle,
  RotateCcw,
  Home,
  HelpCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import { LogoLockup } from '@/components/common/Logo'
import Button from '@/components/common/Button'

/**
 * RouteError — the router's `errorElement`.
 * Catches route loaders, actions, and component rendering exceptions.
 * Implemented with the signature Encore luxury dark theme (#070D14, #0E1A26, #0E4B5E, #E5DAC8).
 */
export default function RouteError() {
  const error = useRouteError()
  const [showDetails, setShowDetails] = useState(false)
  const [copied, setCopied] = useState(false)

  let statusCode = '500'
  let title = 'Something went wrong'
  let message = 'An unexpected error occurred while loading this interface.'
  let stack = null

  if (isRouteErrorResponse(error)) {
    statusCode = String(error.status)
    title = error.statusText || `HTTP ${error.status}`
    message = error.data?.message || 'The requested page or resource could not be loaded.'
  } else if (error instanceof Error) {
    statusCode = 'Error'
    title = error.name || 'Application Error'
    message = error.message || 'An unexpected runtime error occurred.'
    stack = error.stack
  } else if (error && typeof error === 'object') {
    title = error.title || error.name || 'System Exception'
    message = error.message || JSON.stringify(error)
    stack = error.stack
  } else if (typeof error === 'string') {
    message = error
  }

  function handleCopyDetails() {
    const report = [
      `Encore Application Error Report`,
      `Timestamp: ${new Date().toISOString()}`,
      `URL: ${window.location.href}`,
      `Status: ${statusCode}`,
      `Title: ${title}`,
      `Message: ${message}`,
      stack ? `\nStack Trace:\n${stack}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    navigator.clipboard?.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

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
        <Link to="/" className="inline-flex items-center gap-2">
          <LogoLockup tone="light" className="h-8 w-auto" />
        </Link>
        <span className="text-xs font-semibold text-white/40">
          Encore Platform Safety Net
        </span>
      </header>

      {/* Centered Error Stage Card */}
      <div className="relative z-10 my-auto w-full max-w-xl py-6">
        <section className="relative w-full rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#0E1A26] to-[#0A131F] p-6 sm:p-10 shadow-2xl text-center overflow-hidden">
          {/* Subtle top indicator bar */}
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 text-[#E5DAC8] shadow-inner">
            <ShieldAlert className="h-7 w-7" strokeWidth={1.75} />
          </div>

          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#E5DAC8] uppercase">
            <AlertTriangle className="h-3 w-3" />
            Notice · {statusCode}
          </span>

          {/* Heading & description */}
          <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm sm:text-base text-white/60 leading-relaxed font-normal">
            {message}
          </p>

          <p className="mt-4 text-[12px] text-white/40">
            Your authenticated session, permissions, and data remain safe.
          </p>

          {/* Action CTAs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/">
              <Button variant="primary" className="h-11 px-6 text-sm gap-2">
                <Home className="h-4 w-4" />
                Return to Dashboard
              </Button>
            </Link>
            <Button
              variant="secondary"
              onClick={() => window.location.reload()}
              className="h-11 px-5 text-sm gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Page
            </Button>
            <Link to="/help">
              <Button variant="outline" className="h-11 px-4 text-sm gap-2">
                <HelpCircle className="h-4 w-4" />
                Help Center
              </Button>
            </Link>
          </div>

          {/* Technical Diagnostics disclosure (Stack / error info) */}
          {(stack || error) && (
            <div className="mt-8 border-t border-white/[0.08] pt-4 text-left">
              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold text-white/50 transition-colors hover:text-white"
              >
                <span>Technical Diagnostics {showDetails ? '(Hide)' : '(Expand)'}</span>
                {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showDetails && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-white/40">
                      Error details and stack:
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyDetails}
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
                    {stack ? `\n\n${stack}` : ''}
                  </pre>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Footer navigation */}
      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-6 text-xs text-white/40">
        <Link to="/events" className="hover:text-white/80 transition-colors">
          Browse Events
        </Link>
        <Link to="/venue" className="hover:text-white/80 transition-colors">
          3D Venues
        </Link>
        <Link to="/exhibitors" className="hover:text-white/80 transition-colors">
          Exhibitor Directory
        </Link>
        <Link to="/contact" className="hover:text-white/80 transition-colors">
          Contact Support
        </Link>
      </footer>
    </main>
  )
}
