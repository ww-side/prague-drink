import type { Kind } from '../model/types'

/*
 * Lucide icons (https://lucide.dev), copied from lucide-static v1.94.0 rather than installed as a package:
 * markers are plain HTML strings and three icons don't justify a dependency.
 * ISC License, Copyright (c) 2026 Lucide Icons and Contributors.
 */
const PATHS: Record<Kind, string[]> = {
  // lucide "beer"
  pub: [
    'M17 11h1a3 3 0 0 1 0 6h-1',
    'M9 12v6',
    'M13 12v6',
    'M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5',
    'M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8',
  ],
  // lucide "utensils"
  restaurant: ['M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2', 'M7 2v20', 'M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7'],
  // lucide "landmark"
  sight: [
    'M10 18v-7',
    'M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z',
    'M14 18v-7',
    'M18 18v-7',
    'M3 22h18',
    'M6 18v-7',
  ],
}

/** SVG markup for a kind's icon, drawn in currentColor. */
export function kindIcon(kind: Kind, size: number, strokeWidth = 2) {
  const paths = PATHS[kind].map((d) => `<path d="${d}"/>`).join('')
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
}
