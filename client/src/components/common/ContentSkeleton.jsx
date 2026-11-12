import { cn } from '@/lib/utils'

/**
 * Premium Shimmer Skeleton Components
 * Generates instant content-matched skeleton screen placeholders during data fetching.
 */
export function Shimmer({ className }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-white/[0.04] before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/[0.07] before:to-transparent',
        className,
      )}
    />
  )
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-4 shadow-xl">
      {/* Aspect ratio cover image skeleton */}
      <Shimmer className="aspect-[16/10] w-full rounded-xl" />

      {/* Title & subtitle skeleton lines */}
      <div className="mt-4 space-y-2">
        <Shimmer className="h-4 w-3/4 rounded-md" />
        <Shimmer className="h-3 w-1/2 rounded-md" />
      </div>

      {/* Meta tags skeleton */}
      <div className="mt-4 flex gap-2">
        <Shimmer className="h-5 w-16 rounded-full" />
        <Shimmer className="h-5 w-20 rounded-full" />
      </div>
    </div>
  )
}

export function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function StatsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-4">
          <Shimmer className="h-8 w-8 rounded-xl" />
          <Shimmer className="mt-3 h-6 w-20 rounded-md" />
          <Shimmer className="mt-1.5 h-3 w-28 rounded-md" />
        </div>
      ))}
    </div>
  )
}

export function VenueViewerSkeleton() {
  return (
    <div className="relative h-[620px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#070D14] p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <Shimmer className="h-8 w-36 rounded-xl" />
        <div className="flex gap-2">
          <Shimmer className="h-8 w-20 rounded-lg" />
          <Shimmer className="h-8 w-20 rounded-lg" />
        </div>
      </div>
      <div className="my-auto flex flex-col items-center justify-center">
        <Shimmer className="h-48 w-48 rounded-full" />
        <Shimmer className="mt-4 h-4 w-40 rounded-md" />
      </div>
      <div className="flex items-center justify-between">
        <Shimmer className="h-8 w-44 rounded-xl" />
        <Shimmer className="h-8 w-28 rounded-xl" />
      </div>
    </div>
  )
}

