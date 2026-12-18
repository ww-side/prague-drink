import type { MetroData } from '../model/lines'

let metro: Promise<MetroData> | undefined

export const loadMetro = () => (metro ??= import('../data/metro.json').then((m) => m.default))
