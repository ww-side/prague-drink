import { Badge } from '@shared/ui'
import { KIND } from '../model/kinds'
import type { Kind } from '../model/types'

export function KindTag({ kind }: { kind: Kind }) {
  const k = KIND[kind]
  return (
    <Badge background={k.fill} color={k.ink} border={k.tagBorder}>
      {k.label}
    </Badge>
  )
}
