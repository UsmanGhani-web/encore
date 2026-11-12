import { createContext, useCallback, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import clsx from 'clsx'

const ToastContext = createContext(null)

const tones = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-[var(--color-status-approved)]',
    ring: 'ring-[var(--color-status-approved)]/25',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-[var(--color-status-rejected)]',
    ring: 'ring-[var(--color-status-rejected)]/25',
  },
  info: {
    icon: Info,
    iconClass: 'text-[var(--color-status-info)]',
    ring: 'ring-[var(--color-status-info)]/25',
  },
}

let idCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const push = useCallback(
    (tone, message, { title, duration = 4000 } = {}) => {
      const id = ++idCounter
      setToasts((t) => [...t, { id, tone, message, title }])
      if (duration > 0) setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss],
  )

  const toast = {
    success: (m, o) => push('success', m, o),
    error: (m, o) => push('error', m, o),
    info: (m, o) => push('info', m, o),
    dismiss,
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(
        <div
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none fixed right-4 bottom-4 z-[9999] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
        >
          {toasts.map((t) => {
            const cfg = tones[t.tone] ?? tones.info
            const Icon = cfg.icon
            return (
              <div
                key={t.id}
                role={t.tone === 'error' ? 'alert' : 'status'}
                className={clsx(
                  'pointer-events-auto flex animate-slide-in-right items-start gap-3 rounded-xl border border-hairline bg-[var(--color-surface-raised)] p-4 shadow-overlay ring-1',
                  cfg.ring,
                )}
              >
                <Icon className={clsx('mt-0.5 h-5 w-5 shrink-0', cfg.iconClass)} strokeWidth={1.75} />
                <div className="min-w-0 flex-1">
                  {t.title && <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{t.title}</p>}
                  <p className="text-sm text-[var(--color-ink-taupe)]">{t.message}</p>
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-surface-sand)] hover:text-[var(--color-ink-charcoal)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
