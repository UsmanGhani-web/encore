import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export function ImageTrail({ images = [], maxImages = 5, distance = 40, className, children }) {
  const containerRef = useRef(null)
  const [trail, setTrail] = useState([])
  const lastPos = useRef({ x: 0, y: 0 })

  const defaultImages = [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&q=80',
    'https://images.unsplash.com/photo-1511578314322-379afb476865?w=300&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=300&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=300&q=80',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=300&q=80',
  ]

  const galleryImages = images.length > 0 ? images : defaultImages

  function handleMouseMove(e) {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const dist = Math.hypot(x - lastPos.current.x, y - lastPos.current.y)
    if (dist > distance) {
      lastPos.current = { x, y }
      const newImg = galleryImages[Math.floor(Math.random() * galleryImages.length)]
      const id = Date.now() + Math.random()

      setTrail((prev) => [...prev.slice(-maxImages), { id, x, y, src: newImg }])
    }
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTrail((prev) => (prev.length > 0 ? prev.slice(1) : prev))
    }, 1200)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={cn('relative overflow-hidden', className)}
    >
      <AnimatePresence>
        {trail.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.6, rotate: Math.random() * 20 - 10 }}
            animate={{ opacity: 0.85, scale: 1, rotate: Math.random() * 10 - 5 }}
            exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.4 } }}
            className="pointer-events-none absolute z-20 h-28 w-36 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-white/20 shadow-2xl"
            style={{ left: item.x, top: item.y }}
          >
            <img src={item.src} alt="" className="h-full w-full object-cover" loading="lazy" />
          </motion.div>
        ))}
      </AnimatePresence>
      {children}
    </div>
  )
}
export default ImageTrail

