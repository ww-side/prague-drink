import type { Waypoint } from '../model/types'

export const routeKey = (points: Waypoint[]) => points.map((p) => `${p.lng},${p.lat}`).join(';')
