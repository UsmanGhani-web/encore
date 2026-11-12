import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function MaskedAvatars({ avatars = [], size = 44, limit = 5, className }) {
  const defaultAvatars = [
    { name: 'Sarah Whitmore', role: 'Head of Events, NovaLabs', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80' },
    { name: 'James Okafor', role: 'Exhibitor, Atlantis Solutions', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80' },
    { name: 'Mei-Ling Tan', role: 'Organizer, TechForward Summit', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&q=80' },
    { name: 'David Chen', role: 'Director, QuantumX', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80' },
    { name: 'Elena Rostova', role: 'Keynote Speaker', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80' },
  ]

  const items = avatars.length > 0 ? avatars : defaultAvatars
  const displayItems = items.slice(0, limit)
  const remaining = Math.max(0, items.length - limit)

  return (
    <div className={cn('flex items-center -space-x-3', className)}>
      {displayItems.map((av, index) => (
        <motion.div
          key={av.name || index}
          whileHover={{ scale: 1.15, zIndex: 30 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="relative inline-block overflow-hidden rounded-full border-2 border-[#0A1117] bg-[#122334] shadow-lg ring-1 ring-white/10"
          style={{ width: size, height: size }}
          title={`${av.name} — ${av.role}`}
        >
          <img
            src={av.image}
            alt={av.name}
            className="h-full w-full object-cover transition-transform duration-300"
            loading="lazy"
          />
        </motion.div>
      ))}

      {remaining > 0 && (
        <div
          className="relative flex items-center justify-center rounded-full border-2 border-[#0A1117] bg-[#0F5A6E] text-[11px] font-bold text-[#E5DAC8] shadow-lg"
          style={{ width: size, height: size }}
        >
          +{remaining}
        </div>
      )}
    </div>
  )
}
export default MaskedAvatars

