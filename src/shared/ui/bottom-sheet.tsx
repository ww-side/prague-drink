import { Activity, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useSettledActivity } from '@shared/lib'
import { Chevron } from './chevron'

export type Snap = 'peek' | 'half' | 'full'

export const PEEK_PX = 82
const TOP_GAP_PX = 56
const TAP_PX = 6
const SNAPS: Snap[] = ['peek', 'half', 'full']
const NEXT: Record<Snap, Snap> = { peek: 'half', half: 'full', full: 'peek' }
const HEIGHT: Record<Snap, string> = {
  peek: `calc(${PEEK_PX}px + env(safe-area-inset-bottom))`,
  half: '50dvh',
  full: `calc(100dvh - ${TOP_GAP_PX}px)`,
}

function snapPx(s: Snap) {
  const h = window.innerHeight
  return s === 'peek' ? PEEK_PX : s === 'half' ? h / 2 : h - TOP_GAP_PX
}

type BottomSheetProps = {
  snap: Snap
  onSnap: (s: Snap) => void
  label: string
  header: ReactNode
  children: ReactNode
}

export function BottomSheet({ snap, onSnap, label, header, children }: BottomSheetProps) {
  const sheet = useRef<HTMLElement>(null)
  const drag = useRef<{ y: number; h: number } | null>(null)
  const [dragH, setDragH] = useState<number | null>(null)
  const { mode, onTransitionEnd } = useSettledActivity(snap === 'peek' && dragH === null)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { y: e.clientY, h: sheet.current!.offsetHeight }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dy = e.clientY - d.y
    if (dragH === null && Math.abs(dy) < TAP_PX) return
    setDragH(Math.min(Math.max(d.h - dy, PEEK_PX), snapPx('full')))
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    setDragH(null)
    if (!d) return
    const dy = e.clientY - d.y
    if (Math.abs(dy) < TAP_PX) return onSnap(NEXT[snap])
    const target = d.h - dy * 2
    onSnap(SNAPS.reduce((a, b) => (Math.abs(snapPx(b) - target) < Math.abs(snapPx(a) - target) ? b : a)))
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onSnap(NEXT[snap])
  }

  return (
    <section
      ref={sheet}
      aria-label={label}
      onTransitionEnd={onTransitionEnd}
      className="absolute inset-x-0 bottom-0 z-1000 flex flex-col rounded-t-2xl border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(15,15,15,0.06)]"
      style={{
        height: dragH ?? HEIGHT[snap],
        transition: dragH === null ? 'height 250ms cubic-bezier(.2,.8,.2,1)' : 'none',
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={snap !== 'peek'}
        aria-label={snap === 'full' ? `Collapse ${label.toLowerCase()}` : `Expand ${label.toLowerCase()}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null
          setDragH(null)
        }}
        onKeyDown={onKeyDown}
        className="shrink-0 cursor-grab touch-none px-4 pt-2 pb-3 select-none active:cursor-grabbing"
      >
        <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-[#DDDDDA]" />
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">{header}</div>
          <span className="grid size-11 shrink-0 place-items-center rounded-full text-muted">
            <Chevron className={snap === 'full' ? 'rotate-180' : ''} />
          </span>
        </div>
      </div>
      <Activity mode={mode}>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-line pb-4">{children}</div>
      </Activity>
    </section>
  )
}
