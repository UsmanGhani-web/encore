import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"

function fmtShortDate(start, end) {
  if (!start) return ""
  const s = new Date(start)
  const e = end ? new Date(end) : s
  const mon = (d) => d.toLocaleDateString("en-US", { month: "short" })
  const day = (d) => d.getDate()
  return s.getMonth() === e.getMonth()
    ? `${day(s)}–${day(e)} ${mon(s)}`
    : `${day(s)} ${mon(s)} – ${day(e)} ${mon(e)}`
}

const hallLabels = ["Hall A", "Hall B", "Hall C"]

const fallbackRows = [
  { tag: "Conference", name: "DevWorld 2026", meta: "Hall A · 24-26 Mar" },
  { tag: "Trade Show", name: "DesignX Expo", meta: "Hall B · 12-14 Apr" },
  { tag: "Seminar", name: "Future of Retail", meta: "Hall C · 5-6 May" },
]

export default function LiveProgramme({ events = [] }) {
  const programmeEvents = events.slice(0, 3)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.3 }}
      className="w-full max-w-[280px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1E1E24]/90 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6)] backdrop-blur-xl lg:max-w-[300px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <span className="text-[11px] font-bold tracking-[0.14em] text-white/90 uppercase">
          Live Programme
        </span>
        <span className="text-[10px] font-semibold tracking-[0.12em] text-white/40 uppercase">
          Encore Live
        </span>
      </div>

      {/* Rows */}
      <div className="space-y-0 px-3 py-2.5 overflow-hidden">
        {programmeEvents.length > 0
          ? programmeEvents.map((ev, i) => {
              const catLabel = ev.category || "General"
              const isFirst = i === 0
              return (
                <Link
                  to={`/events/${ev._id}`}
                  key={ev._id}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors ${
                    isFirst
                      ? "bg-[#0F5A6E] text-white"
                      : "text-white/70 hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase ${
                      isFirst
                        ? "bg-[#DF9638]/20 text-[#DF9638]"
                        : "bg-white/[0.08] text-white/50"
                    }`}
                  >
                    {catLabel}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12px] font-semibold max-w-[140px]">
                    {ev.title}
                  </span>
                  <span className={`shrink-0 text-[10px] ${isFirst ? "text-white/50" : "text-white/35"} truncate max-w-[75px]`}>
                    {hallLabels[i]} · {fmtShortDate(ev.startDate, ev.endDate)}
                  </span>
                </Link>
              )
            })
          : fallbackRows.map((row, i) => (
              <div
                key={row.name}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 ${
                  i === 0 ? "bg-[#0F5A6E] text-white" : "text-white/70"
                }`}
              >
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase ${
                    i === 0
                      ? "bg-[#DF9638]/20 text-[#DF9638]"
                      : "bg-white/[0.08] text-white/50"
                    }`}
                >
                  {row.tag}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">{row.name}</span>
                <span className={`shrink-0 text-[10px ${i === 0 ? "text-white/50" : "text-white/35"}`}>
                  {row.meta}
                </span>
              </div>
            ))}
      </div>

      {/* Footer chip */}
      <div className="border-t border-white/[0.06] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 items-center justify-center rounded-full bg-emerald-500">
            <span className="h-1 w-1 rounded-full bg-emerald-300" />
          </span>
          <span className="text-[10px] font-semibold text-white/60">Registration confirmed</span>
        </div>
      </div>
    </motion.div>
  )
}
