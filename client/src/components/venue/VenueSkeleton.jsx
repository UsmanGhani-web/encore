export default function VenueSkeleton() {
  return (
    <div className="relative flex h-full min-h-[500px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070D14] p-6 shadow-2xl">
      {/* Shimmer sweep gradient overlay */}
      <div
        className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
        style={{
          animationDuration: '1.8s',
          animationIterationCount: 'infinite',
        }}
      />

      {/* Top Header & Stage Area Skeleton */}
      <div className="flex flex-col items-center">
        {/* Controls skeleton row */}
        <div className="flex w-full items-center justify-between border-b border-white/[0.05] pb-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded-full bg-white/[0.06] animate-pulse" />
            <div className="h-6 w-32 rounded-full bg-white/[0.04] animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-white/[0.05] animate-pulse" />
            <div className="h-8 w-8 rounded-full bg-white/[0.05] animate-pulse" />
            <div className="h-8 w-20 rounded-full bg-white/[0.05] animate-pulse" />
          </div>
        </div>

        {/* Stage Landmark Skeleton Bar */}
        <div className="mt-8 flex w-full max-w-lg flex-col items-center">
          <div className="relative flex h-12 w-full items-center justify-center rounded-2xl border border-[#DF9638]/20 bg-gradient-to-r from-[#DF9638]/5 via-[#DF9638]/15 to-[#DF9638]/5 shadow-[0_0_25px_rgba(223,150,56,0.15)] animate-pulse">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#DF9638] animate-ping" />
              <span className="font-display text-xs font-bold uppercase tracking-[0.25em] text-[#E5DAC8]/70">
                MAIN KEYNOTE STAGE
              </span>
            </div>
          </div>
          <div className="mt-2 h-1 w-32 rounded-full bg-white/10" />
        </div>
      </div>

      {/* Center: Auditorium Seating Matrix Grid Skeleton */}
      <div className="my-8 flex flex-col items-center justify-center gap-3.5">
        {/* VIP Front Rows (Gold glow) */}
        {[0, 1].map((row) => (
          <div key={`vip-${row}`} className="flex items-center justify-center gap-2 sm:gap-2.5">
            {Array.from({ length: 10 }).map((_, col) => (
              <div
                key={col}
                className="h-4 w-5 sm:h-5 sm:w-6 rounded-md border border-[#DF9638]/20 bg-[#DF9638]/10 animate-pulse"
                style={{ animationDelay: `${(row * 10 + col) * 30}ms` }}
              />
            ))}
          </div>
        ))}

        {/* Center Aisle Spacer */}
        <div className="h-2 w-48 rounded-full bg-white/[0.03]" />

        {/* General Standard Rows (Teal glow) */}
        {[0, 1, 2, 3].map((row) => (
          <div key={`gen-${row}`} className="flex items-center justify-center gap-2 sm:gap-2.5">
            {Array.from({ length: 14 }).map((_, col) => (
              <div
                key={col}
                className="h-4 w-4 sm:h-5 sm:w-5 rounded-md border border-[#0F5A6E]/30 bg-[#0F5A6E]/15 animate-pulse"
                style={{ animationDelay: `${(row * 14 + col) * 25}ms` }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Bottom Footer Info Skeleton */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.05] pt-4 sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#DF9638]/40 border border-[#DF9638]" />
            <span className="text-[11px] font-medium text-white/50">VIP Executive</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#0F5A6E]/50 border border-[#0F5A6E]" />
            <span className="text-[11px] font-medium text-white/50">General Seating</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-white/20 border border-white/30" />
            <span className="text-[11px] font-medium text-white/50">Available</span>
          </div>
        </div>

        {/* Shimmering Loading Status pill */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DF9638] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#DF9638]" />
          </span>
          <span className="font-mono text-xs font-semibold text-[#E5DAC8]">
            Rendering 3D Spatial Matrix...
          </span>
        </div>
      </div>
    </div>
  )
}

