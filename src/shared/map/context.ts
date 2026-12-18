import { createContext, use } from 'react'
import type { Map } from 'maplibre-gl'

export type MapState = { map: Map; ready: boolean }

export const MapContext = createContext<MapState | null>(null)

export function useMap() {
  const state = use(MapContext)
  if (!state) throw new Error('useMap() must be used inside <MapCanvas>')
  return state
}

// map.remove() runs before child effect cleanups, which must then skip their own removals.
const removed = new WeakSet<Map>()
export const markRemoved = (map: Map) => removed.add(map)
export const isLive = (map: Map) => !removed.has(map)
