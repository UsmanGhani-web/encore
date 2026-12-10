import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import clsx from 'clsx'

const ToastContext = createContext(null)

const DEFAULT_DURATION = 4500

const TONE_CONFIG = {
  success: {
    icon: CheckCircle2,
    borderClass: 'border-[#10B981]/25',
    iconContainerClass: 'bg-[#10B981]/12 border-[#10B981]/25 text-[#10B981]',
    barClass: 'bg-[#10B981]/70',
  },
  warning: {
    icon: AlertTriangle,
    borderClass: 'border-[#DF9638]/30',
    iconContainerClass: 'bg-[#DF9638]/12 border-[#DF9638]/25 text-[#DF9638]',
    barClass: 'bg-[#DF9638]/75',
  },
  error: {
    icon: AlertCircle,
    borderClass: 'border-[#EF4444]/30',
    iconContainerClass: 'bg-[#EF4444]/12 border-[#EF4444]/25 text-[#EF4444]',
    barClass: 'bg-[#EF4444]/70',
  },
  info: {
    icon: Info,
    borderClass: 'border-[#14A89C]/25',
    iconContainerClass: 'bg-[#14A89C]/12 border-[#14A89C]/25 text-[#14A89C]',
    barClass: 'bg-[#14A89C]/70',
  },
}

let idCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())
  const shouldReduceMotion = useReducedMotion()

  const dismiss = useCallback((id) => {
    if (id === undefined) {
      timersRef.current.forEach((timerId) => clearTimeout(timerId))
      timersRef.current.clear()
      setToasts([])
      return
    }
    const timerId = timersRef.current.get(id)
    if (timerId) {
      clearTimeout(timerId)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (tone, message, { title, duration = DEFAULT_DURATION } = {}) => {
      const id = ++idCounter
      const resolvedDuration = typeof duration === 'number' ? duration : DEFAULT_DURATION

      setToasts((prev) => [...prev, { id, tone, message, title, duration: resolvedDuration }])

      if (resolvedDuration > 0 && Number.isFinite(resolvedDuration)) {
        const timerId = setTimeout(() => {
          timersRef.current.delete(id)
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }, resolvedDuration)
        timersRef.current.set(id, timerId)
      }

      return id
    },
    [],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId))
      timers.clear()
    }
  }, [])

  const toast = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      warning: (message, options) => push('warning', message, options),
      error: (message, options) => push('error', message, options),
      info: (message, options) => push('info', message, options),
      dismiss,
    }),
    [push, dismiss],
  )

  const enterInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }
  const enterAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
  const exitTarget = shouldReduceMotion
    ? { opacity: 0, transition: { duration: 0.15 } }
    : { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed right-4 bottom-4 z-[250] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {toasts.map((t) => {
                const cfg = TONE_CONFIG[t.tone] ?? TONE_CONFIG.info
                const Icon = cfg.icon
                return (
                  <motion.div
                    key={t.id}
                    layout={!shouldReduceMotion}
                    role={t.tone === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                    initial={enterInitial}
                    animate={enterAnimate}
                    exit={exitTarget}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className={clsx(
                      'pointer-events-auto relative overflow-hidden rounded-2xl border backdrop-blur-xl bg-[#0B141F]/95 p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)]',
                      cfg.borderClass,
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={clsx(
                          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border',
                          cfg.iconContainerClass,
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        {t.title && (
                          <p className="text-sm leading-snug font-semibold tracking-tight text-[#E5DAC8]">
                            {t.title}
                          </p>
                        )}
                        <p
                          className={clsx(
                            'leading-relaxed text-[#E5DAC8]/80',
                            t.title ? 'mt-0.5 text-[13px]' : 'text-sm text-[#E5DAC8]/90',
                          )}
                        >
                          {t.message}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => dismiss(t.id)}
                        aria-label="Dismiss notification"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#E5DAC8]/55 transition-colors hover:bg-[#0E1A26] hover:text-[#E5DAC8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9638]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    {t.duration > 0 && Number.isFinite(t.duration) && !shouldReduceMotion && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: t.duration / 1000, ease: 'linear' }}
                        className={clsx('absolute inset-x-0 bottom-0 h-[2px] origin-left', cfg.barClass)}
                      />
                    )}
                  </motion.div>
                )
              })}
            </AnimatePresence>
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
