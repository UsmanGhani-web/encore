import { Link } from "react-router-dom"
import { ArrowRight, Sparkles } from "lucide-react"

export function YourNextExperience() {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0E4B5E]/90 via-[#0D1B28] to-[#070D14] p-5 sm:p-6 shadow-xl transition-all duration-300 hover:border-[#E5DAC8]/30 hover:shadow-2xl">
      {/* Background imagery */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-screen transition-transform duration-700 group-hover:scale-105"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      {/* Gradient shade overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#070D14] via-[#0D1B28]/70 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#0E4B5E]/30 blur-2xl transition-opacity group-hover:opacity-100"
      />

      <div className="relative z-10 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DAC8]/30 bg-[#E5DAC8]/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#E5DAC8] uppercase">
              <Sparkles className="h-2.5 w-2.5" />
              Curated Discovery
            </span>
            <span className="text-[10px] font-semibold text-white/40">2026 Season</span>
          </div>

          <h3 className="mt-3 font-display text-[18px] font-bold leading-tight text-white sm:text-[20px]">
            Your Next
            <br />
            <span className="text-[#E5DAC8]">Experience</span> Awaits
          </h3>
          <p className="mt-2 text-[11px] leading-relaxed text-white/60 sm:text-[12px]">
            Discover world-class summits, connect with industry leaders, and reserve premier exhibition spaces.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E5DAC8] px-4 py-2 text-[11px] font-bold text-[#070D14] transition-all hover:bg-[#F2E8D8] hover:scale-[1.02] active:scale-[0.98] shadow-md"
          >
            Explore Events <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/venue"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[11px] font-semibold text-white/80 transition-all hover:bg-white/[0.1] hover:text-white"
          >
            3D Venues
          </Link>
        </div>
      </div>
    </div>
  )
}

export default YourNextExperience
