import { motion, AnimatePresence } from 'framer-motion'

/**
 * ENCORE — Premium motion system ("21st dev" art direction).
 * Shared, token-driven variants for consistent, high-end feel across
 * marketing + dashboard surfaces. All values reference design tokens.
 */

export const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
}

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

export const slideInLeft = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
}

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.6,
      delayChildren: 0.1,
      staggerChildren: 0.12,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

export const hoverLift = {
  rest: { y: 0 },
  hover: { y: -6, transition: { duration: 0.2, ease: 'easeOut' } },
}

export const hoverScale = {
  rest: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.2, ease: 'easeOut' } },
}

export const tapScale = {
  rest: { scale: 1 },
  tap: { scale: 0.96 },
}

export const sidebarItem = {
  rest: { x: 0, opacity: 1 },
  hover: { x: 6, opacity: 1 },
}

export const menuDropdown = {
  hidden: { opacity: 0, y: -8, transition: { duration: 0.2 } },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
}

export const pageTransition = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.3 } },
}

export const textReveal = {
  hidden: { y: '100%', opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.7, ease: [0.25, 1, 0.5, 1] },
  },
}

export const float = {
  animate: {
    y: [0, -8, 0],
    transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
  },
}

export const pulseGlow = {
  animate: {
    boxShadow: [
      '0 0 0 rgba(193,151,119,0)',
      '0 0 32px rgba(193,151,119,0.35)',
      '0 0 0 rgba(193,151,119,0)',
    ],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
  },
}

/**
 * PageTransition — wrapper for route-level fade/slide transitions.
 * Wrap route elements to get premium page changes.
 */
export function PageTransition({ children }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={pageTransition}
        className="relative min-h-0"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

/**
 * RevealList — staggered reveal for a list of elements.
 * children must be <motion.*> elements or wrapped in RevealItem.
 */
export function RevealList({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className={className}
      style={{ transitionDelay: delay }}
    >
      {children}
    </motion.div>
  )
}

/**
 * RevealItem — single stagger item. Use inside RevealList.
 */
export function RevealItem({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      style={{ transitionDelay: delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export { AnimatePresence }