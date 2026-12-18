import { KIND, type Kind } from '@entities/stop'

export type Filter = 'all' | Kind

export const FILTERS: Filter[] = ['all', ...(Object.keys(KIND) as Kind[])]

export const matchesFilter = (filter: Filter, kind: Kind) => filter === 'all' || filter === kind
