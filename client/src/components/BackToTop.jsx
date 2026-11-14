import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { useLocation } from 'react-router-dom'

/**
 * BackToTop — Ultra-premium glassmorphic magnetic scroll-to-top button.
 * Visible ONLY when user scrolls near the bottom of the page,
 * and disappears when scrolling back up (in reverse).
 * Hidden on login, register, and when modal dialogs are open.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const location = useLocation()

  const isAuthPage = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/auth',
  ].some((path) => location.pathname.startsWith(path))

  useEffect(() => {
    const checkModals = () => {
      const dialog = document.querySelector('[role="dialog"]')
      const hasOverflowHidden = document.body.classList.contains('overflow-hidden') || document.body.style.overflow === 'hidden'
      setIsModalOpen(Boolean(dialog || hasOverflowHidden))
    }

    const observer = new MutationObserver(checkModals)
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    checkModals()

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let lastY = window.scrollY

    const handleScroll = () => {
      const currentY = window.scrollY
      const scrollHeight = document.documentElement.scrollHeight
      const clientHeight = document.documentElement.clientHeight
      const distanceFromBottom = scrollHeight - (currentY + clientHeight)

      const isScrollingDown = currentY >= lastY
      const isNearBottom = distanceFromBottom < 380 && currentY > 400

      if (isNearBottom && isScrollingDown) {
        setVisible(true)
      } else if (!isNearBottom || currentY < lastY - 25) {
        setVisible(false)
      }

      lastY = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }

  if (isAuthPage || isModalOpen) {
    return null
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="back-to-top"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.7, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 16 }}
          whileHover={{
            scale: 1.1,
            y: -2,
            boxShadow: '0 0 25px rgba(223, 150, 56, 0.65)',
          }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
          className="group fixed bottom-8 left-8 z-[9999] flex h-11 w-11 items-center justify-center rounded-full border border-[#DF9638] bg-[#0F5A6E] cursor-pointer text-white hover:border-[#DF9638] hover:text-white hover:bg-[#0D4A5C] shadow-[0_8px_25px_rgba(15,90,110,0.35)] no-print"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5" strokeWidth={2.2} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
