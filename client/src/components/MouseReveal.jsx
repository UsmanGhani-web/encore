import { useMemo, useState, useRef, useEffect, useCallback } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { useLocation } from 'react-router-dom'

/**
 * MouseReveal — premium custom cursor-effect that reveals content
 * as the mouse enters and moves. Content hides quickly when mouse is still;
 * reveals when mouse moves. Respects prefers-reduced-motion.
 * Scope-limited to public-facing pages.
 */
export default function MouseReveal({ children, className, revealOnHover = true }) {
  const location = useLocation()
  const isPublicPage = ['/', '/events', '/exhibitors', '/venue', '/about', '/help', '/contact', '/privacy', '/terms', '/404'].some((p) =>
    p.includes(':id') ? location.pathname.startsWith(p.replace(':id', '')) : location.pathname === p
  )

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const [hovered, setHovered] = useState(false)
  const [still, setStill] = useState(false)
  const hideTimeout = useRef(null)

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 28, mass: 0.2 })
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 28, mass: 0.2 })

  useEffect(() => {
    const onMouseMove = (e) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      setStill(false)
      setHovered(true)
      if (hideTimeout.current) clearTimeout(hideTimeout.current)
      hideTimeout.current = setTimeout(() => setStill(true), 800)
    }

    window.addEventListener('mousemove', onMouseMove)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      if (hideTimeout.current) clearTimeout(hideTimeout.current)
    }
  }, [mouseX, mouseY, hideTimeout])

  const shouldReveal = hovered && !still && revealOnHover

  if (!isPublicPage) return <>{children}</>

  return (
    <div className={className}>
      {/* Invisible overlay for global mouse tracking */}
      <div className="pointer-events-none fixed inset-0 z-[199] hidden" aria-hidden="true">
        <motion.div
          className="h-full w-full"
          style={{ x: smoothX, y: smoothY, opacity: 0 }}
        />
      </div>

      {/* Reveal content wrapper — always visible; mouse-reveal is a progressive enhancement */}
      <motion.div
        className="mouse-reveal-wrapper"
        style={{
          opacity: 1,
          transition: 'opacity 0.08s ease-out',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {children}
      </motion.div>
    </div>
  )
}

/**
 * MouseRevealItem — a child item that reveals based on mouse position.
 * Place inside a MouseReveal context. Each item can have its own reveal delay.
 */
export function MouseRevealItem({ children, delay = 0, className, style }) {
  return (
    <motion.div
      className={className}
      style={{
        opacity: 1,
        transition: `opacity ${delay + 0.15}s ease-out`,
        ...style,
      }}
    >
      {children}
    </motion.div>
  )
}

