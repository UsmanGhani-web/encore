import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HangingCharacter from '@/components/illustration/HangingCharacter'

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--color-surface-base)] px-4 py-8 sm:px-6 sm:py-12 selection:bg-[#558B2F]/20">
      {/* Warm ambient background wash from Image 4 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(1100px 550px at 50% -5%, rgba(191, 184, 174, 0.15), transparent 60%), radial-gradient(700px 400px at 100% 100%, rgba(232, 228, 220, 0.5), transparent 60%)',
        }}
      />

      <div className="relative z-10 w-full max-w-xl flex flex-col items-center">
        {/* 404 Stage Card from Image 1 */}
        <motion.section
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-6 sm:p-10 shadow-2xl text-center overflow-hidden"
        >
          {/* Animated Caveman Illustration Scene */}
          <div className="relative mx-auto max-w-md">
            <HangingCharacter className="w-full h-auto drop-shadow-sm" />
          </div>

          {/* Heading & Subtitle */}
          <div className="mt-4 sm:mt-6 space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
              Looks like you're lost
            </h1>
            <p className="mx-auto text-sm sm:text-base text-white/50 max-w-sm font-medium">
              The page you are looking for is not available or has moved.
            </p>

            {/* Go to Home CTA button */}
            <div className="pt-5 flex items-center justify-center">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full bg-[#E5DAC8] hover:bg-[#F2E8D8] text-[#070D14] px-8 py-3 text-sm font-bold tracking-wide shadow-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  )
}
