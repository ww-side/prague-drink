import { useEffect, useEffectEvent } from 'react'
import type { MapEventType } from 'maplibre-gl'
import { useMap } from './context'

export function useMapEvent<T extends keyof MapEventType>(type: T, handler: (e: MapEventType[T]) => void) {
  const { map } = useMap()
  const onEvent = useEffectEvent(handler)
  useEffect(() => {
    const listener = (e: MapEventType[T]) => onEvent(e)
    map.on(type, listener)
    return () => {
      map.off(type, listener)
    }
  }, [map, type])
}
