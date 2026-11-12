import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'

/**
 * PremiumPreloader — Full-screen luxury initial loading reveal.
 * Displays letter-by-letter brand animation and a 2.0s sleek progress line.
 * Slides up smoothly (y: -100%) to reveal the platform.
 */
export default function PremiumPreloader({ onFinish, onComplete }) {
  const [complete, setComplete] = useState(false)
  const letters = 'ENCORE'.split('')

  useEffect(() => {
    // ~1.4 seconds total reveal time
    const timer = setTimeout(() => {
      setComplete(true)
      onFinish?.()
      onComplete?.()
    }, 1400)

    return () => clearTimeout(timer)
  }, [onFinish])

  return (
    <AnimatePresence>
      {!complete && (
        <motion.div
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0A1117] text-white select-none pointer-events-auto"
        >
          {/* Subtle Ambient Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(700px 500px at 50% 45%, rgba(15,90,110,0.22), transparent 70%), radial-gradient(400px 300px at 50% 55%, rgba(200,138,72,0.12), transparent 75%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Tagline */}
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.3em] uppercase text-[#C88A48]"
            >
              <Sparkles className="h-3 w-3 text-[#C88A48]" />
              <span>Flagship Events & Venues</span>
            </motion.div>

            {/* Letter by letter reveal */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.08,
                    delayChildren: 0.2,
                  },
                },
              }}
              className="mt-4 flex items-center justify-center gap-1.5"
            >
              {letters.map((char, index) => (
                <motion.span
                  key={index}
                  variants={{
                    hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  className="font-display text-4xl sm:text-6xl font-black tracking-[0.2em] text-[#E5DAC8]"
                >
                  {char}
                </motion.span>
              ))}
            </motion.div>

            {/* Progress line bar */}
            <div className="mt-8 h-[2px] w-48 sm:w-64 overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.15, ease: 'easeInOut', delay: 0.12 }}
                className="h-full bg-gradient-to-r from-[#0F5A6E] via-[#C88A48] to-[#FC2500]"
              />
            </div>

            {/* Status indicator */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="mt-3 font-mono text-[9px] tracking-widest text-white/40 uppercase"
            >
              Synchronizing Quantum Workspaces...
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

