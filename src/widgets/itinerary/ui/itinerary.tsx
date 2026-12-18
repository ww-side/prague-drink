import type { ReactNode } from 'react'
import type { Stop } from '@entities/stop'
import { StopFilters, type Filter } from '@features/filter-stops'
import { BottomSheet, Drawer, type Snap } from '@shared/ui'
import { RouteHeader } from './route-header'
import { StopList } from './stop-list'

type ItineraryProps = {
  layout: { variant: 'sidebar'; open: boolean; onClose: () => void } | { variant: 'sheet'; snap: Snap; onSnap: (s: Snap) => void }
  stops: Stop[]
  visibleStops: Stop[]
  filter: Filter
  onFilterChange: (f: Filter) => void
  activeId: string | null
  onSelect: (id: string) => void
  options: ReactNode
}

export function Itinerary({ layout, stops, visibleStops, filter, onFilterChange, activeId, onSelect, options }: ItineraryProps) {
  const header = <RouteHeader stops={stops} />
  const body = (
    <>
      <StopFilters value={filter} onChange={onFilterChange} />
      <div className="mx-3 mb-2 flex flex-col border-b border-line pb-2">{options}</div>
      <StopList stops={visibleStops} activeId={activeId} onSelect={onSelect} />
    </>
  )
  return layout.variant === 'sidebar' ? (
    <Drawer open={layout.open} onClose={layout.onClose} closeLabel="Hide itinerary" header={header}>
      {body}
    </Drawer>
  ) : (
    <BottomSheet snap={layout.snap} onSnap={layout.onSnap} label="Itinerary" header={header}>
      {body}
    </BottomSheet>
  )
}
