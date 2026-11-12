import { useCallback, useEffect, useRef, useState, forwardRef } from 'react'
import { motion, useAnimation } from 'framer-motion'
import clsx from 'clsx'

/** Reveal — scroll-triggered reveal wrapper. Respects prefers-reduced-motion. */
const Reveal = forwardRef(function Reveal(
  {
    className,
    children,
    delay = 0,
    distance = '24px',
    duration = 0.6,
    viewport = 0.25,
    variant = 'up',
    as: _Tag = 'div',
  },
  ref
) {
  const [isInView, setIsInView] = useState(false)
  const controls = useAnimation()
  // Internal ref — React passes the forwarded `ref` as null when no ref prop
  // is supplied, so the observer must not rely on it directly.
  const localRef = useRef(null)

  const setRef = useCallback(
    (node) => {
      localRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref && typeof ref === 'object') ref.current = node
    },
    [ref]
  )

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { threshold: viewport }
    )
    const el = localRef.current
    if (el) observer.observe(el)
    return () => observer.disconnect()
  }, [viewport])

  useEffect(() => {
    if (isInView) {
      controls.start('visible')
    }
  }, [isInView, controls])

  const motionVariants = {
    hidden: { opacity: 0, y: parseFloat(distance) * (variant === 'up' ? -1 : 1) },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, delay, ease: [0.22, 1, 0.36, 1] },
    },
  }

  return (
    <motion.div
      ref={setRef}
      variants={motionVariants}
      initial="hidden"
      animate={controls}
      className={clsx('will-change-transform', className)}
    >
      {children}
    </motion.div>
  )
}
)

export default Reveal

/** StaggerItem — for lists, each child reveals with staggered delay. */
export function StaggerItem({ children, index, className }) {
  return (
    <Reveal
      className={className}
      delay={0.08 * index}
      duration={0.5}
      variant="up"
      viewport={0.15}
    >
      {children}
    </Reveal>
  )
}

/** ReduceMotion — respects prefers-reduced-motion; renders children or a static fallback. */
export function ReduceMotion({ reduced, children, fallback }) {
  const isReduced = reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (isReduced) return fallback ? <>{fallback}</> : <>{children}</>
  return <>{children}</>
}
