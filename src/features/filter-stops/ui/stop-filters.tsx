import { KIND, KindIcon } from '@entities/stop'
import { Chip } from '@shared/ui'
import { FILTERS, type Filter } from '../model/filter'

export function StopFilters({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto px-3 py-3" role="group" aria-label="Filter stops">
      {FILTERS.map((f) => (
        <Chip key={f} pressed={value === f} onClick={() => onChange(f)} className="capitalize">
          {f !== 'all' && <KindIcon kind={f} />}
          {f === 'all' ? 'All' : KIND[f].plural}
        </Chip>
      ))}
    </div>
  )
}
