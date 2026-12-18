export type ScreenPoint = { id: string; x: number; y: number }

// ponytail: O(n²) greedy pass, fine for a few hundred markers; switch to MapLibre's
// built-in GeoJSON clustering (supercluster) if this ever grows to thousands.
export function groupNearby(points: ScreenPoint[], radius: number): ScreenPoint[][] {
  const taken = new Set<string>()
  const groups: ScreenPoint[][] = []
  for (const p of points) {
    if (taken.has(p.id)) continue
    const group = points.filter((q) => !taken.has(q.id) && Math.hypot(q.x - p.x, q.y - p.y) < radius)
    group.forEach((q) => taken.add(q.id))
    groups.push(group)
  }
  return groups
}
