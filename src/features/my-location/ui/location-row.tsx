import { Button } from '@shared/ui'
import type { GeoState } from '../model/use-my-location'

export function LocationRow({ state, onClick }: { state: GeoState; onClick: () => void }) {
  if (state !== 'dismissed' && state !== 'denied') return null
  const blocked = state === 'denied'
  return (
    <div className="flex min-h-11 items-center gap-3 px-2.5 text-sm text-ink md:min-h-9">
      <span className="grid size-4 shrink-0 place-items-center" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-me ring-3 ring-me/20" />
      </span>
      <span className="min-w-0 flex-1">{blocked ? 'Location is blocked for this site' : 'Show where you are'}</span>
      <Button variant="primary" size="sm" onClick={onClick}>
        {blocked ? 'How to fix' : 'Allow'}
      </Button>
    </div>
  )
}
