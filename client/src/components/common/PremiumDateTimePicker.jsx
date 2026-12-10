import { useState, useRef, useEffect } from 'react'
import { Calendar, Clock, ChevronDown, ChevronUp } from 'lucide-react'

const HOURS = ['09', '10', '11', '12', '01', '02', '03', '04', '05', '06', '07', '08']
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']
const AMPM = ['AM', 'PM']

export default function PremiumDateTimePicker({ value, onChange, minDate, label, error }) {
  const [isOpen, setIsOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => value ? new Date(value) : new Date())
  const [hour, setHour] = useState(() => value ? new Date(value).getHours() : 9)
  const [minute, setMinute] = useState(() => value ? new Date(value).getMinutes() : 0)
  const [ampm, setAmpm] = useState(() => value && new Date(value).getHours() >= 12 ? 'PM' : 'AM')
  const containerRef = useRef(null)

  // Auto-close on outside click and Escape key
  useEffect(() => {
    if (!isOpen) return
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false)
    }
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false) }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  const formatDisplay = (date) => {
    if (!date) return ''
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const days = []
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = firstDayOfMonth(year, month)
  const totalDays = getDaysInMonth(year, month)

  for (let i = 0; i < firstDay; i++) days.push(null)
  for (let i = 1; i <= totalDays; i++) days.push(i)

  const isSelected = (day) => {
    if (!value || !day) return false
    const d = new Date(value)
    return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year
  }

  // datetime-local format: YYYY-MM-DDTHH:mm in local time
  const toLocalInput = (d) => {
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const handleDateSelect = (day) => {
    if (!day) return
    const newDate = new Date(year, month, day)
    const hours = ampm === 'PM' ? (parseInt(hour) % 12) + 12 : parseInt(hour)
    newDate.setHours(hours, parseInt(minute), 0, 0)
    setViewDate(newDate)
    onChange(toLocalInput(newDate))
    setIsOpen(false)
  }

  const handleTimeApply = () => {
    const hours = ampm === 'PM' ? (parseInt(hour) % 12) + 12 : parseInt(hour)
    const newDate = new Date(viewDate)
    newDate.setHours(hours, parseInt(minute), 0, 0)
    setViewDate(newDate)
    onChange(toLocalInput(newDate))
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={containerRef}>
      {label && <label className="block text-xs font-semibold text-white/70 mb-1.5">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm text-white transition-colors ${
          error ? 'border-rose-500 bg-rose-500/10' : 'border-white/15 bg-white/[0.04] hover:bg-white/[0.08]'
        }`}
      >
        <span className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#DF9638]" />
          {value ? formatDisplay(new Date(value)) : 'Select date & time'}
        </span>
        <ChevronDown className="h-4 w-4 text-white/40" />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full max-w-sm rounded-2xl border border-white/15 bg-[#0A111A] shadow-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-1 rounded-lg hover:bg-white/10 text-white/60"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <span className="font-display text-sm font-bold text-white">
                {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-1 rounded-lg hover:bg-white/10 text-white/60"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="text-[10px] font-bold text-white/40 py-1">{d}</span>
              ))}
              {days.map((day, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={!day}
                  onClick={() => handleDateSelect(day)}
                  className={`h-8 w-8 rounded-lg text-xs font-semibold transition-all ${
                    !day ? 'invisible' : isSelected(day)
                      ? 'bg-[#DF9638] text-[#070D14] font-bold'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-black/20">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-[#DF9638]" />
              <span className="text-xs font-semibold text-white/70">Time</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <select
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  className="w-full rounded-lg bg-white/[0.06] border border-white/10 px-2 py-1.5 text-xs text-white focus:border-[#DF9638] focus:outline-none"
                >
                  {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <span className="text-white/40">:</span>
              <div className="flex-1">
                <select
                  value={String(minute).padStart(2, '0')}
                  onChange={(e) => setMinute(e.target.value)}
                  className="w-full rounded-lg bg-white/[0.06] border border-white/10 px-2 py-1.5 text-xs text-white focus:border-[#DF9638] focus:outline-none"
                >
                  {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex gap-1">
                {AMPM.map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setAmpm(period)}
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      ampm === period
                        ? 'bg-[#DF9638] text-[#070D14]'
                        : 'bg-white/[0.06] text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleTimeApply}
              className="mt-3 w-full rounded-lg bg-[#DF9638] py-2 text-xs font-bold text-[#070D14] hover:bg-[#E5DAC8] transition-colors"
            >
              Apply Time
            </button>
          </div>
        </div>
      )}
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  )
}
