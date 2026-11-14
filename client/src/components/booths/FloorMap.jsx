import { useRef, useState, useCallback } from 'react'
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import clsx from 'clsx'

const STATUS_STYLE = {
  available: 'bg-[var(--color-status-approved-bg)] border-[var(--color-status-approved)] text-[var(--color-status-approved)]',
  pending: 'bg-[var(--color-status-pending-bg)] border-[var(--color-status-pending)] text-[var(--color-status-pending)]',
  assigned: 'bg-[var(--color-status-info-bg)] border-[var(--color-status-info)] text-[var(--color-status-info)]',
  frozen: 'bg-cyan-950/80 border-cyan-400 text-cyan-300 ring-2 ring-cyan-400/40',
}

/**
 * Visual booth floor plan with zoom, pan and (optionally) drag-to-position.
 * `editable` enables dragging booths; `onMove` is called with (boothId, x, y)
 * as percentages when a drag ends. `onSelect` is called on click.
 */
export default function FloorMap({ booths, editable = false, onMove, onSelect, selectedId }) {
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const containerRef = useRef(null)
  const panState = useRef(null)
  const dragState = useRef(null)

  const clampScale = (s) => Math.min(2.5, Math.max(0.6, s))

  function onWheel(e) {
    e.preventDefault()
    setScale((s) => clampScale(s - e.deltaY * 0.001))
  }

  function onCanvasPointerDown(e) {
    if (e.target !== e.currentTarget) return
    panState.current = { startX: e.clientX, startY: e.clientY, origin: { ...pan } }
  }

  function onBoothPointerDown(e, booth) {
    e.stopPropagation()
    if (!editable) {
      onSelect?.(booth)
      return
    }
    const rect = containerRef.current.getBoundingClientRect()
    dragState.current = { boothId: booth._id, rect }
    onSelect?.(booth)
  }

  const onPointerMove = useCallback(
    (e) => {
      if (dragState.current) {
        const { rect, boothId } = dragState.current
        const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
        const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
        dragState.current.last = { x, y }
        const el = document.getElementById(`booth-${boothId}`)
        if (el) {
          el.style.left = `${x}%`
          el.style.top = `${y}%`
        }
        return
      }
      if (panState.current) {
        const { startX, startY, origin } = panState.current
        setPan({ x: origin.x + (e.clientX - startX), y: origin.y + (e.clientY - startY) })
      }
    },
    [],
  )

  function onPointerUp() {
    if (dragState.current?.last) {
      onMove?.(dragState.current.boothId, dragState.current.last.x, dragState.current.last.y)
    }
    dragState.current = null
    panState.current = null
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setScale((s) => clampScale(s - 0.2))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline hover:bg-[var(--color-surface-sand)]"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={() => setScale((s) => clampScale(s + 0.2))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline hover:bg-[var(--color-surface-sand)]"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            setScale(1)
            setPan({ x: 0, y: 0 })
          }}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline hover:bg-[var(--color-surface-sand)]"
          aria-label="Reset view"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--color-ink-taupe)] sm:ml-auto sm:w-auto sm:justify-end">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-status-approved)]" /> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-status-pending)]" /> Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-status-info)]" /> Assigned
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" /> Frozen
          </span>
        </div>
      </div>

      <div
        className="relative h-[min(420px,60dvh)] min-h-[220px] overflow-hidden rounded-2xl border border-hairline bg-[var(--color-surface-sand)]/40"
        onWheel={onWheel}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <div
          ref={containerRef}
          onPointerDown={onCanvasPointerDown}
          className="absolute inset-4 cursor-grab rounded-xl bg-[var(--color-surface-pure)] [background-image:linear-gradient(to_right,rgba(229,218,200,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(229,218,200,0.07)_1px,transparent_1px)] [background-size:24px_24px] active:cursor-grabbing"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`, transformOrigin: 'center' }}
        >
          {booths.map((booth) => (
            <button
              id={`booth-${booth._id}`}
              key={booth._id}
              onPointerDown={(e) => onBoothPointerDown(e, booth)}
              style={{ left: `${booth.x}%`, top: `${booth.y}%` }}
              className={clsx(
                'absolute flex h-14 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-lg border-2 text-[11px] font-semibold shadow-sm transition-shadow',
                STATUS_STYLE[booth.status],
                editable && 'cursor-move touch-none',
                selectedId === booth._id && 'ring-2 ring-[var(--color-bronze-500)] ring-offset-2 ring-offset-[#0E1A26]',
              )}
            >
              {booth.code}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
