import { KIND, KindIcon, type Kind } from '@entities/stop'
import { Legend } from '@shared/ui'

const ITEMS = (Object.keys(KIND) as Kind[]).map((k) => ({ key: k, icon: <KindIcon kind={k} />, label: KIND[k].label }))

export function MapLegend() {
  return (
    <Legend
      items={ITEMS}
      className="absolute top-[calc(12px+env(safe-area-inset-top))] left-[calc(12px+env(safe-area-inset-left))] z-1000 md:top-auto md:bottom-3 md:left-3"
    />
  )
}
