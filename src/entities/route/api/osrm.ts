// Imported by vite.config.ts too, so only relative and type-only imports here.
import { routeKey } from '../lib/route-key.ts'
import type { WalkingRoute, Waypoint } from '../model/types'

// router.project-osrm.org ignores the "foot" profile and returns car routes (it avoids the
// pedestrian-only Charles Bridge). The FOSSGIS instance runs a real foot profile, keyless, with CORS.
const OSRM_FOOT = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/'

type OsrmResponse = {
  code: string
  routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[]
}

export async function requestOsrmRoute(points: Waypoint[], timeoutMs = 10_000): Promise<WalkingRoute> {
  const res = await fetch(`${OSRM_FOOT}${routeKey(points)}?overview=full&geometries=geojson`, {
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`)
  const data = (await res.json()) as OsrmResponse
  const r = data.routes?.[0]
  if (data.code !== 'Ok' || !r) throw new Error(`OSRM ${data.code}`)
  return { coords: r.geometry.coordinates, distance: r.distance, duration: r.duration, fallback: false }
}
