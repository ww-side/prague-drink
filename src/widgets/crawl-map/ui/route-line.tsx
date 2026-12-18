import { useMemo } from 'react'
import { useWalkingRoute, type Waypoint } from '@entities/route'
import { GeoJsonLayers, type SourcelessLayer } from '@shared/map'
import { ROUTE_COLOR } from '../model/config'

const layout = { 'line-cap': 'round', 'line-join': 'round' } as const
const casing: SourcelessLayer = { id: 'route-casing', type: 'line', layout, paint: { 'line-color': '#FFFFFF', 'line-width': 8 } }
const line = (dashed: boolean): SourcelessLayer => ({
  id: 'route-line',
  type: 'line',
  layout,
  paint: {
    'line-color': ROUTE_COLOR,
    'line-width': 4,
    'line-opacity': 0.85,
    ...(dashed && { 'line-dasharray': [1, 2.5] }),
  },
})
const SOLID = [casing, line(false)]
const DASHED = [casing, line(true)]

export function RouteLine({ stops }: { stops: Waypoint[] }) {
  const route = useWalkingRoute(stops)
  const data = useMemo(
    () => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates: route.coords } }),
    [route],
  )
  return <GeoJsonLayers id="route" data={data} layers={route.fallback ? DASHED : SOLID} />
}
