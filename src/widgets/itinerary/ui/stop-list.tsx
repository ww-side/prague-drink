import { KindIcon, KindTag, OpenLabel, openStatus, type Stop } from '@entities/stop'
import { useNow } from '@shared/lib'

type StopListProps = { stops: Stop[]; activeId: string | null; onSelect: (id: string) => void }

export function StopList({ stops, activeId, onSelect }: StopListProps) {
  const now = useNow()
  return (
    <ol className="flex flex-col gap-px px-1.5">
      {stops.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onSelect(s.id)}
            aria-current={s.id === activeId || undefined}
            className={`flex min-h-11 w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-hover ${
              s.id === activeId ? 'bg-hover' : ''
            }`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded bg-surface text-xs font-medium text-muted tabular-nums">
              {s.n}
            </span>
            <KindIcon kind={s.kind} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink">{s.name}</span>
              {s.hours && <OpenLabel status={openStatus(s.hours, now)} />}
            </span>
            <KindTag kind={s.kind} />
          </button>
        </li>
      ))}
    </ol>
  )
}
