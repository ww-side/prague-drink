import { use, useEffect, useMemo } from 'react'
import { loadMetro, METRO_LINE_COLOR } from '@entities/metro'
import { GeoJsonLayers, Marker, Popup, useMap, type SourcelessLayer } from '@shared/map'
import { stationMarkerElement, stationPopupHtml } from '../lib/elements'

const LAYERS: SourcelessLayer[] = [
  {
    id: 'metro-line',
    type: 'line',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 16, 5],
      'line-opacity': 0.75,
    },
  },
]

export function MetroOverlay() {
  const metro = use(loadMetro())
  const { map } = useMap()

  const lines = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: Object.entries(metro.lines).map(([line, coordinates]) => ({
        type: 'Feature' as const,
        properties: { color: METRO_LINE_COLOR[line] },
        geometry: { type: 'MultiLineString' as const, coordinates },
      })),
    }),
    [metro],
  )

  useEffect(() => {
    const stations = metro.stations.map((s) =>
      new Marker({ element: stationMarkerElement(s) })
        .setLngLat([s.lng, s.lat])
        .setPopup(new Popup({ offset: 14, maxWidth: '240px', focusAfterOpen: false }).setHTML(stationPopupHtml(s)))
        .addTo(map),
    )
    return () => stations.forEach((m) => m.remove())
  }, [map, metro])

  return <GeoJsonLayers id="metro" data={lines} layers={LAYERS} beforeId="route-casing" />
}
