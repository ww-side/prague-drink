import type METRO from '../data/metro.json'

// Official Prague metro line colours (as tagged in OpenStreetMap): riders look for "the green line".
export const METRO_LINE_COLOR: Record<string, string> = { A: '#75AC40', B: '#F5D30F', C: '#E63323' }

export type MetroData = typeof METRO
export type Station = MetroData['stations'][number]
