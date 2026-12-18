// Refreshes src/entities/metro/data/metro.json (stations + track lines) from OpenStreetMap (Overpass).
// Run: bun scripts/fetch-metro.ts. The network rarely changes, so this is a one-off script, not a build step.
import { writeFileSync } from 'node:fs'

const MIRRORS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']
// Flora's station node lacks railway=station in OSM, so it's matched by name.
const STATIONS = `[out:json][timeout:90][bbox:49.94,14.22,50.18,14.71];
(node["railway"="station"]["station"="subway"];node["name"="Flora"]["subway"="yes"]["colour"];);out body;`
// One direction of each line's route relation (C Letňany→Háje, A Motol→Depo Hostivař, B Černý Most→Zličín).
const TRACKS = '[out:json][timeout:90];rel(id:58898,58899,58900);out geom;'
const LINE: Record<string, 'A' | 'B' | 'C'> = { green: 'A', yellow: 'B', red: 'C' }

async function overpass(query: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const url of MIRRORS) {
      const res = await fetch(`${url}?data=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(150_000) }).catch(() => null)
      if (res?.ok) return (await res.json()).elements
    }
    await new Promise((r) => setTimeout(r, 10_000)) // mirrors often 504 under load
  }
  throw new Error('All Overpass mirrors failed; try again later.')
}

/* ---------- Stations ---------- */

type Node = { lat: number; lon: number; tags: Record<string, string> }
// Transfer stations (Můstek, Muzeum, Florenc) have one node per line: merge them into one marker.
const byName = new Map<string, { lat: number[]; lng: number[]; lines: Set<string> }>()
for (const e of (await overpass(STATIONS)) as Node[]) {
  const line = LINE[e.tags.colour]
  if (!line) continue
  const s = byName.get(e.tags.name) ?? { lat: [], lng: [], lines: new Set() }
  s.lat.push(e.lat)
  s.lng.push(e.lon)
  s.lines.add(line)
  byName.set(e.tags.name, s)
}
const round = (x: number) => Math.round(x * 1e5) / 1e5
const avg = (xs: number[]) => round(xs.reduce((a, b) => a + b) / xs.length)
const stations = [...byName]
  .map(([name, s]) => ({ name, lat: avg(s.lat), lng: avg(s.lng), lines: [...s.lines].sort().join('') }))
  .sort((a, b) => a.name.localeCompare(b.name, 'cs'))

const perLine = (l: string) => stations.filter((s) => s.lines.includes(l)).length
if (stations.some((s) => !Number.isFinite(s.lat + s.lng))) throw new Error('Station without coordinates')
if (perLine('A') !== 17 || perLine('B') !== 24 || perLine('C') !== 20) {
  throw new Error(`Unexpected station counts A/B/C: ${perLine('A')}/${perLine('B')}/${perLine('C')} (expected 17/24/20)`)
}

/* ---------- Tracks ---------- */

type Pt = [number, number] // [lng, lat]
/** Douglas–Peucker: drops points within `tol` degrees (~5 m) of the line, so the file stays small. */
function simplify(pts: Pt[], tol = 0.00005): Pt[] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  const k = Math.cos((a[1] * Math.PI) / 180) // squash longitude so the tolerance is round, not oval
  const [dx, dy] = [(b[0] - a[0]) * k, b[1] - a[1]]
  const len = Math.hypot(dx, dy) || 1e-12
  let [far, idx] = [0, 0]
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * (pts[i][0] - a[0]) * k - dx * (pts[i][1] - a[1])) / len
    if (d > far) [far, idx] = [d, i]
  }
  if (far <= tol) return [a, b]
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)]
}

type Rel = { tags: { ref: string }; members: { type: string; role: string; geometry?: { lat: number; lon: number }[] }[] }
const lines: Record<string, Pt[][]> = {}
for (const r of (await overpass(TRACKS)) as Rel[]) {
  lines[r.tags.ref] = r.members
    .filter((m) => m.type === 'way' && m.role === '' && m.geometry) // track only, not platforms
    .map((m) => simplify(m.geometry!.map((g) => [round(g.lon), round(g.lat)] as Pt)))
}
if (Object.keys(lines).sort().join('') !== 'ABC') throw new Error(`Unexpected lines: ${Object.keys(lines)}`)

writeFileSync(new URL('../src/entities/metro/data/metro.json', import.meta.url), JSON.stringify({ stations, lines }) + '\n')
const points = Object.values(lines).flat(2).length
console.log(`metro.json: ${stations.length} stations, ${points} track points`)
