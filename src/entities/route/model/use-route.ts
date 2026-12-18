import { use } from 'react'
import { prebuiltSummary, walkingRoute } from '../api/walking-route'
import type { RouteSummary, WalkingRoute, Waypoint } from './types'

export const useRouteSummary = (points: Waypoint[]): RouteSummary => prebuiltSummary(points) ?? use(walkingRoute(points))

export const useWalkingRoute = (points: Waypoint[]): WalkingRoute => use(walkingRoute(points))
