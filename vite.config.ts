import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { requestOsrmRoute } from './src/entities/route/api/osrm.ts'
import { routeKey } from './src/entities/route/lib/route-key.ts'
import { STOPS } from './src/entities/stop/model/stops.ts'

const src = (dir: string) => fileURLToPath(new URL(`./src/${dir}`, import.meta.url))
const LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

const ROUTE_META = 'src/entities/route/data/route.meta.json'
const ROUTE_LINE = 'src/entities/route/data/route.line.json'

/**
 * Bakes the walking route into the bundle so phones don't wait on the router: a tiny summary
 * (distance, time) for the initial chunk and the line coordinates as their own lazy chunk.
 * Re-fetches only when the stops change; if the router is down the old files stay and the app
 * fetches the route in the browser instead.
 */
function prebuiltRoute(): Plugin {
  return {
    name: 'prebuilt-route',
    async buildStart() {
      const key = routeKey(STOPS)
      if (existsSync(ROUTE_META) && JSON.parse(readFileSync(ROUTE_META, 'utf8')).key === key) return
      const route = await requestOsrmRoute(STOPS).catch(() => null)
      if (!route) return this.warn('Walking router unavailable; route will be fetched in the browser.')
      const round = (n: number) => Math.round(n * 1e5) / 1e5
      const { distance, duration, fallback } = route
      writeFileSync(ROUTE_META, JSON.stringify({ key, distance, duration, fallback }) + '\n')
      writeFileSync(ROUTE_LINE, JSON.stringify({ coords: route.coords.map(([lng, lat]) => [round(lng), round(lat)]) }) + '\n')
      this.info(`Wrote ${ROUTE_META} + line (${(distance / 1000).toFixed(1)} km)`)
    },
  }
}

export default defineConfig({
  plugins: [prebuiltRoute(), react(), tailwindcss()],
  resolve: {
    alias: [
      ...LAYERS.map((layer) => ({ find: new RegExp(`^@${layer}(?=/|$)`), replacement: src(layer) })),
      { find: /^@\//, replacement: `${src('')}/` },
    ],
  },
  build: {
    // maplibre-gl alone is ~1 MB minified (~250 KB brotli) and only ever loads lazily.
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'maplibre', test: /node_modules[\\/]maplibre-gl[\\/]/ },
          ],
        },
      },
    },
  },
})
