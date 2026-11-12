import { useState } from 'react'
import clsx from 'clsx'
import { resolveImageUrl } from '@/lib/format'

const sizes = {
  xs: 'h-6 w-6 text-micro',
  sm: 'h-8 w-8 text-2xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-md',
}

function initialsOf(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function Avatar({ name = '', src, size = 'md', className }) {
  const [imgError, setImgError] = useState(false)
  const imageSrc = resolveImageUrl(src)

  return (
    <span
      className={clsx(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        'bg-[var(--color-bronze-200)] font-bold text-[var(--color-bronze-800)]',
        'ring-1 ring-[var(--color-bronze-300)]/60',
        sizes[size],
        className,
      )}
    >
      {imageSrc && !imgError ? (
        <img
          src={imageSrc}
          alt={name}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
      {(!imageSrc || imgError) && <span className="sr-only">{name}</span>}
    </span>
  )
}

export function AvatarGroup({ users = [], max = 3, size = 'sm' }) {
  const shown = users.slice(0, max)
  const overflow = users.length - shown.length
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((u, i) => (
        <Avatar key={u._id ?? i} name={u.name} size={size} className="ring-2 ring-[var(--color-surface-raised)]" />
      ))}
      {overflow > 0 && (
        <span
          className={clsx(
            'inline-flex items-center justify-center rounded-full bg-[var(--color-surface-sunken)] font-semibold text-[var(--color-ink-taupe)] ring-2 ring-[var(--color-surface-raised)]',
            sizes[size],
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  )
}
