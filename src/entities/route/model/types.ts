export type Waypoint = { lng: number; lat: number }

export type RouteSummary = {
  distance: number
  duration: number
  fallback: boolean
}

export type WalkingRoute = RouteSummary & { coords: [number, number][] }
