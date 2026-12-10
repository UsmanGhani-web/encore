import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { CalendarDays, MapPin, ScanLine, ImageUp, X, ChevronLeft, ChevronRight } from "lucide-react"
import Button from "@/components/common/Button"
import ScannerTabs from "@/components/scanner/ScannerTabs"
import { api } from "@/lib/api"
import { formatDateRange } from "@/lib/format"

const Scanner = () => {
  const [activeTab, setActiveTab] = useState("text")
  const [query, setQuery] = useState("")
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date())
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [events, setEvents] = useState([])
  const [filteredEvents, setFilteredEvents] = useState([])
  const [scanning, setScanning] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    api
      .get("/events")
      .then(({ events: data }) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => setEvents([]))
  }, [])

  // Revoke object URL when image changes
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null)
      return
    }
    const url = URL.createObjectURL(imageFile)
    setImagePreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setQuery("")
    setImageFile(null)
    setFilteredEvents([])
    setHasSearched(false)
  }

  const clearImage = () => {
    setImageFile(null)
    if (fileRef.current) fileRef.current.value = ""
  }

  const computeResults = () => {
    const q = query.trim().toLowerCase()
    if (activeTab === "text") {
      return events.filter(
        (event) =>
          event.title?.toLowerCase().includes(q) ||
          event.description?.toLowerCase().includes(q) ||
          event.venue?.toLowerCase().includes(q) ||
          event.category?.toLowerCase().includes(q)
      )
    }
    if (activeTab === "date" && q) {
      const queryDate = new Date(query)
      if (isNaN(queryDate.getTime())) return []
      return events.filter((event) => {
        const d = new Date(event.startDate)
        return (
          d.getFullYear() === queryDate.getFullYear() &&
          d.getMonth() === queryDate.getMonth() &&
          d.getDate() === queryDate.getDate()
        )
      })
    }
    // Image scan: mock visual matching — hash filename to a deterministic subset
    const seed = (imageFile?.name || "scan").split("").reduce((a, c) => a + c.charCodeAt(0), 0)
    return events.filter((_, i) => (i + seed) % 3 === 0)
  }

  const handleScan = () => {
    if (activeTab === "text" && !query.trim()) return
    if (activeTab === "date" && !query) return
    if (activeTab === "image" && !imageFile) return
    setScanning(true)
    setHasSearched(true)
    setFilteredEvents([])
    setTimeout(() => {
      setFilteredEvents(computeResults())
      setScanning(false)
    }, 1600)
  }

  const scanDisabled =
    scanning ||
    (activeTab === "text" && !query.trim()) ||
    (activeTab === "date" && !query) ||
    (activeTab === "image" && !imageFile)

  return (
    <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#DF9638]/30 bg-[#0A1117]/80 px-6 py-6 shadow-2xl backdrop-blur-xl sm:px-8 lg:py-8">
      {/* Neon laser sweep while scanning */}
      <AnimatePresence>
        {scanning && (
          <motion.div
            key="laser"
            initial={{ top: "0%", opacity: 0 }}
            animate={{ top: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "linear", times: [0, 0.1, 0.9, 1] }}
            className="pointer-events-none absolute inset-x-0 z-20 h-[3px]"
          >
            <div className="h-full w-full bg-gradient-to-r from-transparent via-[#0F5A6E] to-transparent shadow-[0_0_20px_#0F5A6E,0_0_40px_#DF9638]" />
            <div className="absolute -top-8 bottom-0 left-0 right-0 bg-gradient-to-b from-[#0F5A6E]/10 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10">
        <div className="flex items-center gap-2">
          <ScanLine className="h-5 w-5 text-[#DF9638]" strokeWidth={1.75} />
          <h2 className="font-display text-xl font-bold text-white">Futuristic Event Scanner</h2>
        </div>
        <p className="mt-1 text-xs text-white/50">
          Scan by keyword, date, or image to detect matching summits.
        </p>

        <div className="mt-5">
          <ScannerTabs activeTab={activeTab} setActiveTab={handleTabChange} />
        </div>

        <div className="mt-6">
          {activeTab === "text" && (
            <div>
              <label className="mb-3 block text-sm font-medium text-white/60">
                Search events by title, description, venue, or category
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
                placeholder="e.g. DevWorld, Dubai, AI..."
                className="w-full rounded-xl border border-white/15 bg-[#070D14] px-4 py-3 text-white placeholder-white/40 transition-all focus:border-[#0F5A6E] focus:outline-none focus:shadow-[0_0_20px_rgba(15,90,110,0.8)]"
              />
            </div>
          )}

          {activeTab === "date" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-sm font-medium text-white/70">
                  Select a date on the luxury summit calendar
                </label>
                {/* Quick Date Selectors */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { label: 'Today', daysOffset: 0 },
                    { label: 'Tomorrow', daysOffset: 1 },
                    { label: 'This Weekend', daysOffset: (6 - new Date().getDay() + 7) % 7 },
                  ].map((chip) => {
                    const target = new Date()
                    target.setDate(target.getDate() + chip.daysOffset)
                    const iso = target.toISOString().split('T')[0]
                    const isActive = query === iso
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          setQuery(iso)
                          setCalendarViewDate(target)
                        }}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer border ${
                          isActive
                            ? 'bg-[#DF9638] text-[#070D14] border-[#DF9638]'
                            : 'border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {chip.label}
                      </button>
                    )
                  })}
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="rounded-full px-2 py-1 text-[10px] text-white/40 hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Luxury Calendar Container */}
              <div className="rounded-2xl border border-white/10 bg-[#070D14] p-4 sm:p-5 shadow-inner">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setCalendarViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[#DF9638]" />
                    <span className="font-display text-sm font-bold tracking-widest text-[#E5DAC8] uppercase">
                      {calendarViewDate.toLocaleString('default', { month: 'long' })} {calendarViewDate.getFullYear()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCalendarViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Days of Week Header */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
                    <span key={day} className="text-[10px] font-bold tracking-wider text-white/40 py-1">
                      {day}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                {(() => {
                  const year = calendarViewDate.getFullYear()
                  const month = calendarViewDate.getMonth()
                  const firstDay = new Date(year, month, 1).getDay()
                  const totalDays = new Date(year, month + 1, 0).getDate()
                  const cells = []

                  for (let i = 0; i < firstDay; i++) {
                    cells.push(null)
                  }
                  for (let d = 1; d <= totalDays; d++) {
                    cells.push(d)
                  }

                  return (
                    <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                      {cells.map((day, idx) => {
                        if (!day) return <div key={`pad-${idx}`} className="h-9 sm:h-10" />
                        const cellIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                        const isSelected = query === cellIso
                        const hasEvent = events.some((e) => {
                          if (!e.startDate) return false
                          const ed = new Date(e.startDate)
                          return ed.getFullYear() === year && ed.getMonth() === month && ed.getDate() === day
                        })

                        return (
                          <button
                            key={cellIso}
                            type="button"
                            onClick={() => setQuery(cellIso)}
                            className={`relative flex h-9 sm:h-10 flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] text-[#070D14] shadow-[0_0_15px_rgba(223,150,56,0.5)] font-bold scale-105 z-10'
                                : 'text-white/80 hover:bg-white/[0.08] hover:text-white border border-transparent hover:border-white/10'
                            }`}
                          >
                            <span>{day}</span>
                            {hasEvent && !isSelected && (
                              <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#DF9638]" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )
                })()}

                {/* Selected Date Indicator */}
                {query && (
                  <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-white/70">
                    <span>Target Date: <strong className="text-[#E5DAC8]">{new Date(query + 'T00:00:00').toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</strong></span>
                    <span className="text-[11px] text-[#DF9638]">Ready to scan</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "image" && (
            <div>
              <label className="mb-3 block text-sm font-medium text-white/60">
                Upload an event poster or photo to scan
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              {imagePreview ? (
                <div className="relative h-40 w-full overflow-hidden rounded-xl border-2 border-dashed border-[#DF9638]/50 bg-black/20">
                  <img
                    src={imagePreview}
                    alt="Scan preview"
                    className="h-full w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove image"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/80 backdrop-blur transition hover:bg-black/80 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#DF9638]/40 bg-black/20 text-white/60 transition-all hover:border-[#DF9638]/70 hover:text-white/80"
                >
                  <ImageUp className="h-8 w-8 text-[#DF9638]" strokeWidth={1.5} />
                  <span className="text-sm font-semibold">Drop or click to upload image</span>
                </button>
              )}
            </div>
          )}

          <div className="mx-auto mt-4 w-full max-w-md">
            <Button
              onClick={handleScan}
              disabled={scanDisabled}
              className="w-full rounded-xl border border-[#DF9638]/50 bg-gradient-to-r from-[#0F5A6E] to-[#1E1E24] py-3 font-bold tracking-widest text-white transition-all hover:shadow-[0_0_25px_rgba(223,150,56,0.45)] disabled:opacity-40"
            >
              {scanning ? "SCANNING MATRIX..." : "SCAN"}
            </Button>
          </div>
        </div>

        {scanning && (
          <div className="mt-6 text-center">
            <p className="text-sm text-white/60">Scanning matrix</p>
            <div className="mt-1 text-sm font-mono text-[#0F5A6E]">
              {".".repeat(1 + Math.floor(Math.random() * 3))}
            </div>
          </div>
        )}

        {!scanning && hasSearched && filteredEvents.length === 0 && (
          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center">
            <ScanLine className="mx-auto h-10 w-10 text-white/20" strokeWidth={1.5} />
            <p className="mt-3 font-display text-base font-bold text-white">No signals detected</p>
            <p className="mt-1 text-xs text-white/50">
              No events matched your scan. Try different keywords, a date, or another image.
            </p>
          </div>
        )}

        {!scanning && filteredEvents.length > 0 && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredEvents.map((event) => (
              <motion.div
                key={event._id}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
                }}
              >
                <Link
                  to={`/events/${event._id}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0F1E2C] to-[#070D14] transition-all hover:border-[#DF9638]/40 hover:shadow-[0_0_25px_rgba(223,150,56,0.25)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A1117]">
                    {event.coverImage ? (
                      <img
                        src={event.coverImage}
                        alt={event.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F5A6E]/40 to-[#070D14]">
                        <CalendarDays className="h-10 w-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D14] via-transparent to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h4 className="font-display text-base font-bold leading-snug text-white">{event.title}</h4>
                    <p className="mt-1 line-clamp-2 text-sm text-white/60">{event.description}</p>
                    <div className="mt-auto pt-3">
                      <p className="flex items-center gap-1 text-xs text-white/50">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{event.venue || "Venue TBD"}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#E5DAC8]">
                        <CalendarDays className="h-3 w-3 shrink-0" />
                        {formatDateRange(event.startDate, event.endDate)}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default Scanner
