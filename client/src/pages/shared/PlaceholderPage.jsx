import { Link } from 'react-router-dom'
import { Sparkles, ArrowLeft, ShieldCheck } from 'lucide-react'

export default function PlaceholderPage({ title, description, icon: Icon }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-8 text-center text-white shadow-2xl">
      <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.12] bg-white/[0.04] shadow-[0_0_24px_rgba(223,150,56,0.15)]">
        {Icon ? (
          <Icon className="h-7 w-7 text-[#E5DAC8]" strokeWidth={1.75} />
        ) : (
          <Sparkles className="h-7 w-7 text-[#DF9638]" />
        )}
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3 py-1 text-[10px] font-bold tracking-widest text-[#DF9638] uppercase">
        Encore Flagship Suite
      </span>

      <h2 className="mt-3 font-display text-2xl font-bold text-white">{title}</h2>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-white/60">
        {description ??
          'This executive intelligence module is actively connected to your workspace. Live synchronized analytics and operations are updating.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 text-xs font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Explore Public Site</span>
        </Link>
        <button
          onClick={() => window.history.back()}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#E5DAC8] px-5 text-xs font-bold text-[#070D14] transition hover:bg-[#F2E8D8] shadow-md cursor-pointer"
        >
          <span>Return to Previous</span>
        </button>
      </div>

      <div className="mt-8 flex items-center gap-2 text-[11px] text-white/35">
        <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
        <span>Enterprise 256-bit encrypted protocol</span>
      </div>
    </div>
  )
}
