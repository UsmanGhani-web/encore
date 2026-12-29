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

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[#070D14] text-white">
      {/* Header placeholder */}
      <div className="border-b border-white/[0.06] bg-[#070D14]/90 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Shimmer className="h-8 w-28 rounded-xl" />
          <div className="hidden items-center gap-3 md:flex">
            <Shimmer className="h-4 w-16 rounded-md" />
            <Shimmer className="h-4 w-16 rounded-md" />
            <Shimmer className="h-4 w-16 rounded-md" />
            <Shimmer className="h-4 w-16 rounded-md" />
          </div>
          <Shimmer className="h-9 w-24 rounded-full" />
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Hero card skeleton */}
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-6 sm:p-10 lg:p-12 space-y-4">
          <Shimmer className="h-5 w-36 rounded-full" />
          <Shimmer className="h-9 w-2/3 max-w-xl rounded-lg" />
          <Shimmer className="h-4 w-1/2 max-w-md rounded-md" />
          <div className="flex gap-3 pt-2">
            <Shimmer className="h-10 w-32 rounded-full" />
            <Shimmer className="h-10 w-28 rounded-full" />
          </div>
        </div>

        {/* 3-column card grid skeleton */}
        <EventGridSkeleton count={3} />
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page title row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Shimmer className="h-6 w-48 rounded-md" />
          <Shimmer className="h-3.5 w-72 max-w-full rounded-md" />
        </div>
        <Shimmer className="h-9 w-32 rounded-xl" />
      </div>

      {/* Stats row */}
      <StatsGridSkeleton />

      {/* Panel blocks */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-5 lg:col-span-8 space-y-4">
          <Shimmer className="h-5 w-40 rounded-md" />
          <Shimmer className="h-56 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-[#0E1A26] p-5 lg:col-span-4 space-y-3">
          <Shimmer className="h-5 w-32 rounded-md" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
          <Shimmer className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}

