import { IconCircle } from '@shared/ui'
import { kindIcon } from '../lib/icon'
import { KIND } from '../model/kinds'
import type { Kind } from '../model/types'

export function KindIcon({ kind }: { kind: Kind }) {
  const k = KIND[kind]
  return (
    <IconCircle
      svg={kindIcon(kind, 11, 2.4)}
      background={k.fill}
      color={k.ink}
      ring={kind === 'sight' ? k.ink : k.fill}
    />
  )
}
