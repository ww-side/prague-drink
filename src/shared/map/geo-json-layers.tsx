import { useEffect } from 'react'
import type { GeoJSONSourceSpecification, LayerSpecification } from 'maplibre-gl'
import { isLive, useMap } from './context'

export type SourcelessLayer = LayerSpecification extends infer L ? (L extends { source: string } ? Omit<L, 'source'> : never) : never

type GeoJsonLayersProps = {
  id: string
  data: GeoJSONSourceSpecification['data']
  layers: SourcelessLayer[]
  beforeId?: string
}

export function GeoJsonLayers({ id, data, layers, beforeId }: GeoJsonLayersProps) {
  const { map, ready } = useMap()

  useEffect(() => {
    if (!ready) return
    const before =
      beforeId && map.getLayer(beforeId)
        ? beforeId
        : map.getLayersOrder().find((layerId) => map.getLayer(layerId)?.type === 'symbol')
    map.addSource(id, { type: 'geojson', data })
    for (const layer of layers) map.addLayer({ ...layer, source: id } as LayerSpecification, before)
    return () => {
      if (!isLive(map)) return
      for (const layer of layers) map.removeLayer(layer.id)
      map.removeSource(id)
    }
  }, [map, ready, id, data, layers, beforeId])

  return null
}
