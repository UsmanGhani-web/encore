import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * AnimatedNumber — Smooth luxury counter animation.
 * Animates from previous number to current number seamlessly without digit strip spillover.
 */
export function AnimatedNumber({ value = 0, className, duration = 0.6 }) {
  const numValue = typeof value === 'number' ? value : parseInt(value, 10) || 0
  const spring = useSpring(numValue, { mass: 0.8, stiffness: 85, damping: 15 })
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString())
  const [renderedText, setRenderedText] = useState(numValue.toLocaleString())

  useEffect(() => {
    spring.set(numValue)
  }, [spring, numValue])

  useEffect(() => {
    return display.on('change', (latest) => {
      setRenderedText(latest)
    })
  }, [display])

  return (
    <span className={cn('tabular-nums font-mono tracking-tight inline-block', className)}>
      {renderedText}
    </span>
  )
}

export function AnimatedScore({ value = 0, className }) {
  return <AnimatedNumber value={value} className={className} />
}

export default AnimatedNumber
