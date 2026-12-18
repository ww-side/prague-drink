# Prague Pub Crawl

A walking pub crawl through Malá Strana and the Old Town on a real street map, styled in black, grey and white. It has 6 pubs (black) and 1 restaurant (grey), each with live “open now” hours, and 21 sights along the way (white). It shows a black street-level walking route with its distance and walking time. If you allow it, your own position appears on the map.

Vite + React + TypeScript + Tailwind CSS v4 + MapLibre GL. There is no backend and no API keys.

## Run locally

```bash
npm install      # or: bun install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm run lint     # oxlint, including the layer import rules
```

## Deploy to Vercel

**Dashboard:** push the repo to GitHub, choose **Add New → Project** in Vercel and import it. Vercel detects Vite (build command `npm run build`, output directory `dist`). Click **Deploy**. You don't need any environment variables.

**CLI:**

```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

## Editing the route

All stops live in [`src/entities/stop/model/stops.ts`](src/entities/stop/model/stops.ts), in walking order. Add, remove or reorder entries there. Stop numbers, markers, the itinerary list and the walking route all follow the array order. Each entry has a `kind` (`'pub'`, `'restaurant'` or `'sight'`), coordinates, an address and a short note. Kind colours and labels live in `KIND` in [`kinds.ts`](src/entities/stop/model/kinds.ts) next to it.

Pubs and restaurants also have `hours`: seven `"HH:MM-HH:MM"` strings, Monday first, or `null` for a closed day. A closing time at or before the opening time means after midnight, e.g. `"11:00-03:00"`. “Open now” is always worked out in Prague time. `hoursSource: 'osm'` marks hours taken only from OpenStreetMap; the popup asks people to check those.

When stops would overlap on screen (the zoomed-out Old Town), they merge into a numbered bubble. A bubble that holds a pub or restaurant is dark with a beer icon, so drinks never disappear into a group. Tap a bubble to zoom in until its stops separate. The selected stop always shows on its own.

The walking route is computed **at build time** into `src/entities/route/data/`, so phones never wait on the router. `route.meta.json` holds the distance and time for the header (in the initial bundle); `route.line.json` holds the line coordinates (a separate lazy chunk). `npm run dev` and `npm run build` refresh both whenever the stops change. Commit them with your edits. If the router is down at build time, the old files stay and the browser fetches the route itself; that response is deduplicated and cached in `localStorage`, so it's fetched once per device.

## Free services used

| Purpose | Service | Notes |
| --- | --- | --- |
| Basemap | [OpenFreeMap](https://openfreemap.org) Positron style | Free, no key, no usage limits |
| Walking route | [FOSSGIS OSRM](https://routing.openstreetmap.de) foot profile | Free, no key. Called at build time, and in the browser only as a fallback |
| Metro stations | [OpenStreetMap](https://www.openstreetmap.org) via Overpass | Fetched once into `src/entities/metro/data/metro.json` (58 stations plus simplified track lines A/B/C, ~5 KB gzipped). Refresh with `bun scripts/fetch-metro.ts` |

The public `router.project-osrm.org` demo ignores the `foot` profile and returns **car** routes (for example, it avoids the pedestrian-only Charles Bridge), so the app uses the FOSSGIS instance, which runs a real foot profile. If the route can't be fetched at all, the app draws dashed straight lines between stops and shows a straight-line distance estimate.

## Your location

On a first visit the app asks with its own card (“Show your location on the map?”) before the browser's permission prompt appears. Choosing **Not now** is remembered. To opt in later, use the **Allow** row in the itinerary (above the stop list) or the crosshair button under the zoom controls. If the browser itself blocked location, that row explains how to unblock it in the browser's site settings. If you allowed location on an earlier visit, tracking starts without asking again. Your position is used only to draw the blue dot and its accuracy halo. The map flies to you only if you're within 2 km of the route, or when you tap the crosshair. Geolocation needs HTTPS, which Vercel provides; `localhost` also works.

## Metro stations

Tick **Show metro stations** in the itinerary to add the Prague metro to the map: the A, B and C lines along their real tracks, in the official line colours (A green, B yellow, C red), plus every station. Transfer stations show both lines. Station names appear from street-level zoom, and tapping a station shows its lines. The stations sit underneath the crawl's own markers.

## Loading on mobile data

- Initial JS is ~68 KB (brotli): the app (~10 KB) plus React (~58 KB, its own long-cached chunk).
- The map loads lazily: MapLibre (~250 KB, its own `maplibre` chunk, so app deploys don't invalidate it), then the map widget (~4 KB) and the route line (~2 KB).
- Metro data (~3.5 KB) is fetched only the first time **Show metro stations** is ticked.
- The route is baked into the bundle, with no runtime routing request.
- The map style is slimmed (`slimStyle` in `src/shared/map`): one label font (2 glyph files instead of 5) and no icon sprite. That saves about 270 KB.
- MapLibre runs 2 tile workers instead of one per two CPU cores: less memory and script parsing on phones, with no slower map load.
- `index.html` preconnects to the tile server and preloads the style, the tile index and the glyphs while the JS downloads.
- `vercel.json` caches the hashed `/assets/*` files for a year, so repeat visits load the app code from cache.
- On phones with 3× screens the map draws at 2× resolution, which uses less GPU and battery.

## Structure

Layered, [Feature-Sliced](https://feature-sliced.design)-style. Each layer may import only from the layers below it, every slice is imported through its `index.ts`, and `npm run lint` enforces both (plus no import cycles).

```
app → pages → widgets → features → entities → shared
```

| Alias | Folder | What lives there |
| --- | --- | --- |
| `@app` | `src/app` | App shell, global CSS |
| `@pages/*` | `src/pages` | `crawl`: page state and layout |
| `@widgets/*` | `src/widgets` | `crawl-map` (lazy map + overlays), `itinerary`, `map-legend`, `location-prompt` |
| `@features/*` | `src/features` | `filter-stops`, `my-location`, `toggle-metro` |
| `@entities/*` | `src/entities` | `stop` (data, hours, icons), `route` (OSRM, prebuilt route), `metro` (stations + lines) |
| `@shared/*` | `src/shared` | `ui` (Button, Chip, Badge, Card, Checkbox, Legend, Drawer, BottomSheet), `lib` (geo, grouping, hooks), `map` (MapLibre canvas, controls, layers) |
| `@/*` | `src` | Escape hatch |

Aliases are defined in `tsconfig.app.json` (`paths`) and `vite.config.ts` (`resolve.alias`).

```
scripts/fetch-metro.ts    refreshes metro.json from OpenStreetMap
vercel.json               long-term caching for hashed assets
```
