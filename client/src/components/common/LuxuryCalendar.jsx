import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus, Clock, MapPin, CheckSquare, Bell, Calendar as CalendarIcon, FileText } from 'lucide-react'

const DAYS_OF_WEEK = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
]

export default function LuxuryCalendar({
  sessions = [],
  onSelectDate,
  onAddSession,
  className = '',
}) {
  const [tab, setTab] = useState('schedule') // 'schedule' | 'note'
  const [viewDate, setViewDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [notes, setNotes] = useState([
    { id: 1, title: 'Floorplan walkthrough', time: '09:00 AM', text: 'Confirm Hall B acoustic baffle setup' },
    { id: 2, title: 'Keynote Tech Check', time: '02:00 PM', text: 'AV synchrony & wireless lapel mic calibration' },
  ])
  const [newNoteText, setNewNoteText] = useState('')
  const [showAddNote, setShowAddNote] = useState(false)

  const currentYear = viewDate.getFullYear()
  const currentMonth = viewDate.getMonth()

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay()
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate()
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate()

    const days = []

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        month: currentMonth - 1,
        year: currentYear,
        isCurrentMonth: false,
      })
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      days.push({
        day: d,
        month: currentMonth,
        year: currentYear,
        isCurrentMonth: true,
      })
    }

    // Next month padding to fill grid
    const remaining = 35 - days.length
    for (let n = 1; n <= (remaining > 0 ? remaining : 42 - days.length); n++) {
      days.push({
        day: n,
        month: currentMonth + 1,
        year: currentYear,
        isCurrentMonth: false,
      })
    }

    return days
  }, [currentYear, currentMonth])

  const prevMonth = () => setViewDate(new Date(currentYear, currentMonth - 1, 1))
  const nextMonth = () => setViewDate(new Date(currentYear, currentMonth + 1, 1))

  const isSameDay = (d1, d2) => {
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    )
  }

  // Filter sessions for selected date
  const daySessions = useMemo(() => {
    return (sessions || []).filter((s) => {
      if (!s.startTime) return false
      const sessionDate = new Date(s.startTime)
      return isSameDay(sessionDate, selectedDate)
    })
  }, [sessions, selectedDate])

  return (
    <div className={`overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0A111A] text-white shadow-2xl ${className}`}>
      {/* Top Header & Brand Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-gradient-to-r from-[#0E1A26] via-[#0A131F] to-[#070D14]">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#DF9638]" />
          <span className="font-display text-sm font-bold tracking-tight text-white">Encore Calendar</span>
        </div>

        {/* Schedule / Note Segmented Pill Toggle */}
        <div className="flex rounded-xl bg-white/[0.06] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('schedule')}
            className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
              tab === 'schedule'
                ? 'bg-[#DF9638] text-[#070D14] shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Schedule
          </button>
          <button
            type="button"
            onClick={() => setTab('note')}
            className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
              tab === 'note'
                ? 'bg-[#DF9638] text-[#070D14] shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Note
          </button>
        </div>
      </div>

      {/* Month & Year Navigation */}
      <div className="p-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-black tracking-widest text-[#E5DAC8]">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 text-center mb-2">
          {DAYS_OF_WEEK.map((day, idx) => (
            <span
              key={day}
              className={`text-[10px] font-bold tracking-wider ${
                idx === 0 ? 'text-rose-400/80' : 'text-white/40'
              }`}
            >
              {day}
            </span>
          ))}
        </div>

        {/* Calendar Day Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {calendarDays.map((item, idx) => {
            const dateObj = new Date(item.year, item.month, item.day)
            const isSelected = isSameDay(dateObj, selectedDate)
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const dayStart = new Date(dateObj)
            dayStart.setHours(0, 0, 0, 0)
            const isPast = dayStart.getTime() < today.getTime()
            const hasSessions = (sessions || []).some((s) => {
              if (!s.startTime) return false
              return isSameDay(new Date(s.startTime), dateObj)
            })

            return (
              <button
                key={idx}
                type="button"
                disabled={isPast}
                onClick={() => {
                  if (isPast) return
                  setSelectedDate(dateObj)
                  onSelectDate?.(dateObj)
                }}
                className={`relative flex h-9 w-9 mx-auto items-center justify-center rounded-full text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#DF9638] to-[#C88A48] text-[#070D14] font-black shadow-[0_0_16px_rgba(223,150,56,0.5)] scale-105'
                    : item.isCurrentMonth
                    ? isPast
                      ? 'text-white/15 cursor-not-allowed'
                      : 'text-white/80 hover:bg-white/10'
                    : 'text-white/20 hover:text-white/40'
                }`}
              >
                <span>{item.day}</span>
                {hasSessions && !isSelected && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#DF9638]" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Day Timeline & Schedule View */}
      <div className="border-t border-white/[0.08] p-6 pt-5 bg-black/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white/50">
              {tab === 'schedule' ? 'Schedule' : 'Notes'} ·{' '}
              <span className="text-[#E5DAC8]">
                {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </span>
          </div>

          {onAddSession && (
            <button
              type="button"
              onClick={onAddSession}
              className="flex items-center gap-1 text-xs font-bold text-[#DF9638] hover:text-[#E5DAC8] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Session
            </button>
          )}
        </div>

        {tab === 'schedule' ? (
          <div className="space-y-3">
            {daySessions.length > 0 ? (
              <div className="relative pl-6 space-y-4">
                {/* Vertical timeline connecting line */}
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#DF9638] via-white/20 to-transparent" />

                {daySessions.map((session, sIdx) => (
                  <div key={session._id || sIdx} className="relative group">
                    {/* Timeline Node Dot */}
                    <div className="absolute -left-6 top-3 flex h-5 w-5 items-center justify-center rounded-full border border-[#DF9638] bg-[#070D14] text-[10px] font-bold text-[#DF9638]">
                      {sIdx + 1}
                    </div>

                    {/* Schedule Card */}
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 transition-all hover:border-[#DF9638]/40 hover:bg-white/[0.06]">
                      <div className="flex items-center justify-between text-xs text-white/50 mb-1">
                        <span className="flex items-center gap-1 font-mono text-[#E5DAC8]">
                          <Clock className="h-3 w-3" />
                          {session.startTime ? new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                        {session.room && (
                          <span className="flex items-center gap-1 text-white/40">
                            <MapPin className="h-3 w-3" /> {session.room}
                          </span>
                        )}
                      </div>

                      <h4 className="font-display text-sm font-bold text-white group-hover:text-[#E5DAC8] transition-colors">
                        {session.title}
                      </h4>

                      {session.speaker && (
                        <p className="mt-1 text-xs text-white/60">
                          Speaker: <span className="text-[#DF9638] font-medium">{session.speaker}</span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-6 text-center">
                <p className="text-xs text-white/40">
                  {new Date(selectedDate).setHours(0,0,0,0) < new Date(new Date().setHours(0,0,0,0))
                    ? 'Past dates cannot have new sessions.'
                    : 'No sessions scheduled for this date.'}
                </p>
                {onAddSession && !(new Date(selectedDate).setHours(0,0,0,0) < new Date(new Date().setHours(0,0,0,0))) && (
                  <button
                    type="button"
                    onClick={onAddSession}
                    className="mt-3 inline-flex items-center gap-1 rounded-xl bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/[0.1] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#DF9638]" /> Add session to this day
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div key={note.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xs font-bold text-white">{note.title}</p>
                  <p className="mt-0.5 text-xs text-white/50">{note.text}</p>
                </div>
                <span className="font-mono text-[10px] text-[#DF9638] shrink-0">{note.time}</span>
              </div>
            ))}

            <div className="pt-2">
              <input
                type="text"
                placeholder="Write a quick date note..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newNoteText.trim()) {
                    setNotes((prev) => [
                      ...prev,
                      { id: Date.now(), title: newNoteText, time: 'Just now', text: 'Added from calendar' },
                    ])
                    setNewNoteText('')
                  }
                }}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

