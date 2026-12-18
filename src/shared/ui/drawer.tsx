import { Activity, type ReactNode } from 'react'
import { useSettledActivity } from '@shared/lib'
import { Chevron } from './chevron'

type DrawerProps = {
  open: boolean
  onClose: () => void
  closeLabel: string
  header: ReactNode
  children: ReactNode
}

export function Drawer({ open, onClose, closeLabel, header, children }: DrawerProps) {
  const { mode, onTransitionEnd } = useSettledActivity(!open)
  return (
    <aside
      inert={!open}
      onTransitionEnd={onTransitionEnd}
      className={`h-full shrink-0 overflow-hidden bg-white transition-[width] duration-200 ease-out ${
        open ? 'w-[380px] border-r border-line' : 'w-0'
      }`}
    >
      <div className="flex h-full w-[380px] flex-col">
        <div className="flex items-start gap-2 px-6 pt-10 pb-2">
          <div className="min-w-0 flex-1">{header}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-hover"
          >
            <Chevron className="-rotate-90" />
          </button>
        </div>
        <Activity mode={mode}>
          <div className="min-h-0 flex-1 overflow-y-auto pb-6">{children}</div>
        </Activity>
      </div>
    </aside>
  )
}
