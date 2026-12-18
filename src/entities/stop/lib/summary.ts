import { KIND } from '../model/kinds'
import type { Kind, Stop } from '../model/types'

export const kindSummary = (stops: Stop[]) =>
  (Object.keys(KIND) as Kind[])
    .map((k) => [k, stops.filter((s) => s.kind === k).length] as const)
    .filter(([, n]) => n > 0)
    .map(([k, n]) => `${n} ${n === 1 ? KIND[k].label.toLowerCase() : KIND[k].plural}`)
    .join(' · ')
