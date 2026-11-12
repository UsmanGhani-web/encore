import { Suspense, lazy, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '@/components/navigation/Sidebar'
import Topbar from '@/components/navigation/Topbar'
import { navigationByRole, roleMeta } from '@/config/navigation'
import BackToTop from '@/components/BackToTop'

// Lazy-load the voice agent — it initializes SpeechRecognition on mount,
// so deferring it keeps dashboard panels fast on first paint.
const JarvisVoiceAgent = lazy(() => import('@/components/jarvis/JarvisVoiceAgent'))

export default function DashboardLayout({ role }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const location = useLocation()
  const items = navigationByRole[role]
  const current = items.find((item) => item.path === location.pathname)

  return (
    <div className="flex min-h-dvh bg-[var(--color-surface-base)]">
      {/* Premium ambient wash weighted top-right so content stays crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(1100px 500px at 100% -8%, rgba(14,75,94,0.22), transparent 55%), radial-gradient(760px 420px at -10% 110%, rgba(14,35,50,0.40), transparent 60%)',
        }}
      />

      <Sidebar
        role={role}
        items={items}
        mobileOpen={mobileOpen}
        onClose={() => {
          setMobileOpen(false)
          requestAnimationFrame(() => menuButtonRef.current?.focus())
        }}
      />

      <div className="relative z-10 flex min-h-dvh min-w-0 flex-1 flex-col">
        <Topbar
          menuButtonRef={menuButtonRef}
          onMenuClick={() => setMobileOpen(true)}
          title={current?.label ?? roleMeta[role].label}
          role={role}
        />

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 xl:px-8 xl:py-7 pb-28 sm:pb-32">
          <div className="mx-auto w-full animate-fade-in-up" style={{ maxWidth: 'var(--width-content-max)' }}>
            <Outlet />
          </div>
        </main>
        <BackToTop />
      </div>

      {/* Voice-enabled Jarvis AI Executive Agent */}
      <Suspense fallback={null}>
        <JarvisVoiceAgent role={role} />
      </Suspense>
    </div>
  )
}

