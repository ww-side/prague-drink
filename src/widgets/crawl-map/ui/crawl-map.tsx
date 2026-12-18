import { Suspense, useMemo } from 'react'
import type { Stop } from '@entities/stop'
import type { Filter } from '@features/filter-stops'
import type { MyPosition } from '@features/my-location'
import { MapCanvas, type ControlPosition } from '@shared/map'
import { boundsOf } from '../lib/geometry'
import { FONT, STYLE_URL } from '../model/config'
import type { Focus, Insets } from '../model/types'
import { LocateButton } from './locate-button'
import { MetroOverlay } from './metro-overlay'
import { MyLocationMarker } from './my-location-marker'
import { RouteLine } from './route-line'
import { StopMarkers } from './stop-markers'

export type CrawlMapProps = {
  stops: Stop[]
  filter: Filter
  activeId: string | null
  focus: Focus | null
  me: MyPosition | null
  insets: Insets
  showMetro: boolean
  attribution: ControlPosition
  onMarkerClick: (id: string) => void
  onLocate: () => void
}

export default function CrawlMap({
  stops,
  filter,
  activeId,
  focus,
  me,
  insets,
  showMetro,
  attribution,
  onMarkerClick,
  onLocate,
}: CrawlMapProps) {
  const bounds = useMemo(() => boundsOf(stops), [stops])
  return (
    <MapCanvas styleUrl={STYLE_URL} font={FONT} bounds={bounds} padding={insets} attribution={attribution}>
      <LocateButton on={me !== null} onClick={onLocate} />
      <Suspense>
        <RouteLine stops={stops} />
      </Suspense>
      {showMetro && (
        <Suspense>
          <MetroOverlay />
        </Suspense>
      )}
      <StopMarkers
        stops={stops}
        filter={filter}
        activeId={activeId}
        focus={focus}
        insets={insets}
        onSelect={onMarkerClick}
      />
      <MyLocationMarker me={me} focus={focus} insets={insets} />
    </MapCanvas>
  )
}
