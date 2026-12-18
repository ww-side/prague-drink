import type { Kind } from './types'

// Monochrome palette: fill = marker/tag background, ink = icon on it, ring = marker outline.
export const KIND: Record<Kind, { label: string; plural: string; fill: string; ink: string; ring: string; tagBorder: string }> = {
  pub: { label: 'Pub', plural: 'pubs', fill: '#191919', ink: '#FFFFFF', ring: '#FFFFFF', tagBorder: '#191919' },
  // #787774 keeps the white icon readable (4.5:1 contrast).
  restaurant: { label: 'Restaurant', plural: 'restaurants', fill: '#787774', ink: '#FFFFFF', ring: '#FFFFFF', tagBorder: '#787774' },
  sight: { label: 'Sight', plural: 'sights', fill: '#FFFFFF', ink: '#191919', ring: '#191919', tagBorder: '#D3D1CB' },
}
