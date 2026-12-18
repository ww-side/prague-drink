import { lazy } from 'react'

export const CrawlMap = lazy(() => import('./ui/crawl-map'))
export type { CrawlMapProps } from './ui/crawl-map'
export type { Focus, Insets } from './model/types'
