import { haversine, type LngLat } from '@shared/lib'
import META from '../data/route.meta.json'
import { routeKey } from '../lib/route-key'
import type { RouteSummary, WalkingRoute, Waypoint } from '../model/types'
import { requestOsrmRoute } from './osrm'

const WALK_SPEED = 1.25
const STORAGE_KEY = 'prague-crawl:route'
const pending = new Map<string, Promise<WalkingRoute>>()

export function prebuiltSummary(points: Waypoint[]): RouteSummary | null {
  return routeKey(points) === META.key ? META : null
}

// One promise per stop list: deduplicates StrictMode double renders, the header and the map
// asking at once, and remounts. The prebuilt route needs no network; the line coordinates ship
// as a separate chunk so they stay out of the initial bundle.
export function walkingRoute(points: Waypoint[]): Promise<WalkingRoute> {
  const key = routeKey(points)
  let route = pending.get(key)
  if (!route) {
    route =
      key === META.key
        ? import('../data/route.line.json').then((m) => ({ ...META, coords: m.default.coords as LngLat[] }))
        : stored(key) ?? fetchAndStore(points, key)
    pending.set(key, route)
  }
  return route
}

function stored(key: string): Promise<WalkingRoute> | null {
  try {
    const hit = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { key: string; route: WalkingRoute } | null
    return hit?.key === key ? Promise.resolve(hit.route) : null
  } catch {
    return null
  }
}

async function fetchAndStore(points: Waypoint[], key: string): Promise<WalkingRoute> {
  try {
    const route = await requestOsrmRoute(points)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ key, route }))
    } catch {
      /* storage full or disabled: the in-memory promise still dedupes */
    }
    return route
  } catch (err) {
    console.warn('Walking route unavailable, drawing straight lines:', err)
    const coords = points.map((p): LngLat => [p.lng, p.lat])
    const distance = coords.slice(1).reduce((sum, c, i) => sum + haversine(coords[i], c), 0)
    return { coords, distance, duration: distance / WALK_SPEED, fallback: true }
  }
}
