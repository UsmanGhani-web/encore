import clsx from 'clsx'
import { motion } from 'framer-motion'
import { AnimatedNumber } from '@/components/ui/animated-number'

/**
 * StatCard — a single KPI tile. Value uses the display face for weight.
 * deltaTone: approved | rejected | neutral | accent
 */
const deltaTones = {
  approved: 'text-[var(--color-status-approved)]',
  rejected: 'text-[var(--color-status-rejected)]',
  neutral: 'text-[var(--color-ink-taupe)]',
  accent: 'text-[var(--color-bronze-700)]',
}

function StatValue({ value }) {
  if (value === null || value === undefined) return '0'
  if (typeof value === 'number') {
    return <AnimatedNumber value={value} />
  }
  if (typeof value === 'string') {
    const match = value.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/)
    if (match) {
      const [, prefix, numStr, suffix] = match
      const cleanNum = parseFloat(numStr.replace(/,/g, ''))
      if (!isNaN(cleanNum)) {
        return (
          <span>
            {prefix}
            <AnimatedNumber value={cleanNum} />
            {suffix}
          </span>
        )
      }
    }
  }
  return <span>{value}</span>
}

export default function StatCard({ label, value, delta, deltaTone = 'neutral', icon: Icon, className }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={clsx(
        'relative overflow-hidden rounded-2xl border border-hairline bg-[var(--color-surface-raised)] p-5 shadow-card transition-shadow hover:shadow-raised',
        className,
      )}
    >
      {Icon && (
        <div className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-surface-sand)] border border-hairline text-[var(--color-ink-charcoal)] shadow-sm">
          <Icon className="h-5 w-5 text-[var(--color-ink-charcoal)]" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <p className="text-sm font-medium text-[var(--color-ink-taupe)]">{label}</p>
      <div className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink-charcoal)]">
        <StatValue value={value} />
      </div>
      {delta && (
        <p className={clsx('mt-1.5 text-xs font-semibold', deltaTones[deltaTone] ?? deltaTones.neutral)}>
          {delta}
        </p>
      )}
    </motion.div>
  )
}

