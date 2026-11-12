import { useState, useCallback } from 'react'
import { MapPinned, LayoutList, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import clsx from 'clsx'

const STATUS_STYLE = {
  available: 'border-emerald-200 bg-emerald-500 text-emerald-950 shadow-[0_0_10px_rgba(16,185,129,0.24)] hover:bg-emerald-300',
  pending: 'border-amber-200 bg-amber-500 text-amber-950 shadow-[0_0_10px_rgba(245,158,11,0.2)] hover:bg-amber-300',
  sold: 'border-rose-200 bg-rose-600 text-white',
  assigned: 'border-rose-200 bg-rose-600 text-white',
  maintenance: 'border-slate-500 bg-slate-700 text-slate-200',
}

export default function VenueViewerFallback({ sections, seats, selectedId, selectedSectionId, onSelect, onSelectSection, onSwitchTo3D }) {
  const [view, setView] = useState('grid')
  const [zoom, setZoom] = useState(1)

  const handleSelect = useCallback((seat) => {
    onSelect?.(seat)
  }, [onSelect])

  const bookableSeats = seats.filter((seat) => seat.type === 'seat')
  const availableSeats = bookableSeats.filter((seat) => seat.status === 'available').length
  const pendingSeats = bookableSeats.filter((seat) => seat.status === 'pending').length
  const occupiedSeats = bookableSeats.filter((seat) => ['sold', 'assigned'].includes(seat.status)).length
  const totalSeats = bookableSeats.length
  const points = [
    ...seats.map((seat) => ({ x: Number(seat.x) || 0, z: Number(seat.y ?? seat.z) || 0 })),
    ...sections.flatMap((section) => {
      const x = Number(section.x) || 0
      const z = Number(section.y ?? section.z) || 0
      const width = Number(section.width) || 0
      const depth = Number(section.height) || 0
      return [{ x: x - width / 2, z: z - depth / 2 }, { x: x + width / 2, z: z + depth / 2 }]
    }),
  ]
  const xValues = points.map((point) => point.x)
  const zValues = points.map((point) => point.z)
  const bounds = {
    minX: Math.min(-12, ...xValues) - 2,
    maxX: Math.max(12, ...xValues) + 2,
    minZ: Math.min(-20, ...zValues) - 2,
    maxZ: Math.max(20, ...zValues) + 2,
  }
  const rangeX = Math.max(1, bounds.maxX - bounds.minX)
  const rangeZ = Math.max(1, bounds.maxZ - bounds.minZ)
  const plot = { left: 7, top: 9, width: 86, height: 78 }
  const toLeft = (x) => plot.left + ((x - bounds.minX) / rangeX) * plot.width
  const toTop = (z) => plot.top + ((bounds.maxZ - z) / rangeZ) * plot.height
  const stageSection = sections.find((section) => section.code === 'STAGE' || section.type === 'landmark' || section.type === 'stage')
  const rowLabelMap = new Map()
  bookableSeats.forEach((seat) => {
    const code = seat.code || ''
    const row = code.match(/^SEAT[-_ ]?([A-Z])\d/i)?.[1]
      ?? code.match(/^[A-Z0-9]+[-_ ]([A-Z]+)[-_ ]/i)?.[1]
      ?? code.match(/^([A-Z]+)[-_ ]/i)?.[1]
    if (!row) return
    const key = `${String(seat.section?._id ?? seat.section ?? 'general')}:${row}`
    const position = rowLabelMap.get(key) || { row, minX: Infinity, totalZ: 0, count: 0 }
    position.minX = Math.min(position.minX, Number(seat.x) || 0)
    position.totalZ += Number(seat.y ?? seat.z) || 0
    position.count += 1
    rowLabelMap.set(key, position)
  })

  return (
    <div className="w-full h-full bg-[var(--color-surface-raised)] rounded-2xl border border-hairline overflow-hidden flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-hairline bg-[var(--color-surface-sand)]/40 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('grid')}
            className={clsx('flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors', view === 'grid' ? 'bg-[#E5DAC8]/15 text-[#E5DAC8]' : 'text-white/55 hover:bg-white/10 hover:text-white')}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
          >
            <MapPinned className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={clsx('flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors', view === 'list' ? 'bg-[#E5DAC8]/15 text-[#E5DAC8]' : 'text-white/55 hover:bg-white/10 hover:text-white')}
            aria-label="List view"
            aria-pressed={view === 'list'}
          >
            <LayoutList className="h-4 w-4" />
          </button>
          <span className="mx-1 h-5 border-l border-hairline" />
          <button
            onClick={() => setZoom((value) => Math.max(0.7, Number((value - 0.15).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors hover:bg-white/10"
            aria-label="Zoom out of 2D seat map"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom((value) => Math.min(1.9, Number((value + 0.15).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors hover:bg-white/10"
            aria-label="Zoom in on 2D seat map"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors hover:bg-white/10"
            aria-label="Reset 2D seat map zoom"
            title="Reset zoom"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        <div className="ml-auto inline-flex items-center rounded-full border border-white/10 bg-[#08111A] p-1" role="group" aria-label="Venue view">
          <button type="button" disabled aria-pressed="true" className="cursor-default rounded-full bg-[#E5DAC8] px-3 py-1.5 text-xs font-bold text-[#07111A]">2D</button>
          <button
            type="button"
            onClick={onSwitchTo3D}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-white/65 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5DAC8]"
            aria-label="Switch to 3D view"
          >
            3D
          </button>
        </div>
      </div>

      {view === 'grid' && (
        <div className="flex-1 overflow-auto bg-[#080d14] p-3 sm:p-5">
          {seats.length > 0 ? (
            <div className="mx-auto w-[1120px] max-w-none" style={{ zoom }}>
              <div className="mb-3 flex justify-end">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-full border border-white/15 bg-[#07111b] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
                  <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-emerald-400" />Available <b className="text-white">{availableSeats}</b></span>
                  <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-amber-400" />Pending <b className="text-white">{pendingSeats}</b></span>
                  <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-rose-500" />Occupied <b className="text-white">{occupiedSeats}</b></span>
                </div>
              </div>
              <div className="relative h-[580px] overflow-hidden rounded-2xl border border-white/10 bg-[#101b27] shadow-inner [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:28px_28px]">
                {sections.map((section) => {
                  const x = Number(section.x) || 0
                  const z = Number(section.y ?? section.z) || 0
                  const width = Math.max(0, Number(section.width) || 0)
                  const depth = Math.max(0, Number(section.height) || 0)
                  const left = toLeft(x - width / 2)
                  const top = toTop(z + depth / 2)
                  const isStage = section.code === 'STAGE' || section.type === 'landmark' || section.type === 'stage'
                  return (
                    <button
                      type="button"
                      key={section._id ?? section.code}
                      onClick={() => !isStage && onSelectSection?.(section)}
                      aria-pressed={selectedSectionId === (section._id ?? section.code)}
                      className={clsx(
                        'absolute flex items-start justify-center rounded-lg border text-center transition-colors',
                        isStage ? 'items-center rounded-md border-amber-300/80 bg-amber-400 text-[#17202a] shadow-[0_0_28px_rgba(251,191,36,0.2)]' : 'cursor-pointer border-white/20 bg-white/[0.035] text-white/55 hover:border-[#E5DAC8]/70 hover:bg-[#E5DAC8]/10',
                        selectedSectionId === (section._id ?? section.code) && 'border-[#E5DAC8] bg-[#E5DAC8]/15 text-white ring-1 ring-[#E5DAC8]/50',
                      )}
                      style={{ left: `${left}%`, top: `${top}%`, width: `${Math.max(1, (width / rangeX) * plot.width)}%`, height: `${Math.max(1.2, (depth / rangeZ) * plot.height)}%` }}
                      aria-label={section.name || section.code}
                    >
                      <span className={clsx(
                        'pointer-events-none font-semibold uppercase tracking-[0.12em]',
                        isStage
                          ? 'px-1.5 text-[10px] text-[#17202a]'
                          : 'absolute left-1/2 top-0 z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-white/10 bg-[#07111b]/95 px-2 py-1 text-[9px] text-white/80 shadow-sm',
                      )}>
                        {isStage ? 'SCREEN' : (section.name || section.code)}
                      </span>
                    </button>
                  )
                })}

                {[...rowLabelMap.entries()].map(([key, position]) => (
                  <span
                    key={key}
                    aria-hidden="true"
                    className="absolute z-[5] -translate-x-1/2 -translate-y-1/2 rounded bg-[#07111b]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white/75"
                    style={{ left: `${toLeft(position.minX - 1.25)}%`, top: `${toTop(position.totalZ / position.count)}%` }}
                  >
                    {position.row}
                  </span>
                ))}

                {seats.map((seat) => {
                  const x = Number(seat.x) || 0
                  const z = Number(seat.y ?? seat.z) || 0
                  const isSelected = selectedId === seat._id
                  const statusClass = STATUS_STYLE[seat.status] || STATUS_STYLE.available
                  const section = sections.find((item) => String(item._id ?? item.code) === String(seat.section?._id ?? seat.section ?? ''))
                  const left = toLeft(x)
                  const top = toTop(z)
                  const width = seat.type === 'booth' ? 34 : 22
                  const height = seat.type === 'booth' ? 28 : 19
                  return (
                    <button
                      key={seat._id}
                      type="button"
                      onClick={() => seat.status === 'available' && handleSelect(seat)}
                      disabled={seat.status !== 'available'}
                      title={`${seat.code} · ${section?.name || seat.section || 'Seat'} · ${seat.status}`}
                      aria-label={`${seat.type === 'booth' ? 'Booth' : 'Seat'} ${seat.code}, ${seat.status}${section?.name ? `, ${section.name}` : ''}`}
                      aria-pressed={isSelected}
                      className={clsx(
                        'absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-[5px] border shadow-sm transition-[transform,filter,box-shadow] duration-150 motion-reduce:transition-none',
                        seat.status === 'available' && 'cursor-pointer hover:z-20 hover:brightness-110 hover:scale-110 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:hover:scale-100',
                        seat.status !== 'available' && 'cursor-not-allowed',
                        seat.type === 'booth' ? 'rounded-md' : 'rounded-[5px]',
                        statusClass,
                        isSelected && 'z-20 ring-2 ring-white ring-offset-2 ring-offset-[#101b27] scale-110',
                      )}
                      style={{ left: `${left}%`, top: `${top}%`, width, height }}
                    />
                  )
                })}

                {!stageSection && (
                  <div className="absolute bottom-[5%] left-[30%] right-[30%] flex h-8 items-center justify-center rounded-md border border-amber-300/80 bg-amber-400 text-[10px] font-bold tracking-[0.2em] text-[#17202a] shadow-[0_0_28px_rgba(251,191,36,0.2)]">
                    SCREEN
                  </div>
                )}
                <div className="pointer-events-none absolute bottom-3 left-4 rounded-full border border-white/10 bg-[#07111bd9] px-3 py-1.5 text-[10px] text-white/55">
                  {availableSeats} of {totalSeats} seats available · Select a seat to view booking options
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
              <p className="text-sm text-white/65">No seats have been published for this event.</p>
            </div>
          )}
        </div>
      )}

      {view === 'list' && (
        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-1 gap-2 border-t border-hairline">
            {sections.map((section) => (
              <button
                type="button"
                key={section._id ?? section.code}
                onClick={() => onSelectSection?.(section)}
                aria-pressed={selectedSectionId === (section._id ?? section.code)}
                className={clsx('block w-full border-b border-hairline px-4 py-3 text-left transition-colors', selectedSectionId === (section._id ?? section.code) ? 'bg-[#E5DAC8]/15' : 'bg-[var(--color-surface-sand)]/20 hover:bg-[var(--color-surface-sand)]/40')}
              >
                <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{section.code}: {section.name}</p>
                <p className="text-xs text-[var(--color-ink-taupe)]">{section.type}</p>
              </button>
            ))}
            {seats.map((seat) => {
              const isSelected = selectedId === seat._id
              return (
                <button
                  key={seat._id}
                  onClick={() => handleSelect(seat)}
                  className={clsx(
                    'flex items-center justify-between gap-4 border-b border-hairline bg-[var(--color-surface-raised)] px-4 py-3 text-left transition-colors',
                    isSelected ? 'bg-[var(--color-bronze-100)]' : 'hover:bg-[var(--color-surface-sand)]/60',
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{seat.code}</p>
                    <p className="text-xs text-[var(--color-ink-taupe)]">
                      {seat.type === 'booth' ? 'Booth' : 'Seat'} · {seat.category} · {seat.status}
                    </p>
                  </div>
                  <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded', STATUS_STYLE[seat.status])}>
                    {seat.status}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
