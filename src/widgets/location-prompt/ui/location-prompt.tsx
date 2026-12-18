import type { ReactNode } from 'react'
import type { GeoState } from '@features/my-location'
import { Button, Card } from '@shared/ui'

type LocationPromptProps = {
  state: GeoState
  visible: boolean
  notice: boolean
  onAllow: () => void
  onDismiss: () => void
  onCloseNotice: () => void
}

export function LocationPrompt({ state, visible, notice, onAllow, onDismiss, onCloseNotice }: LocationPromptProps) {
  if (!visible) return null
  if (state === 'ask') {
    return (
      <Prompt
        title="Show your location on the map?"
        text="See where you are on the route. Your location is only used to draw you on this map."
      >
        <Button variant="ghost" onClick={onDismiss}>
          Not now
        </Button>
        <Button variant="primary" onClick={onAllow}>
          Allow
        </Button>
      </Prompt>
    )
  }
  if (notice) {
    return (
      <Prompt
        title="Location is turned off for this site"
        text={
          state === 'unavailable'
            ? 'This browser can’t share your location.'
            : 'To see yourself on the map, allow location for this site in your browser settings, then reload.'
        }
      >
        <Button onClick={onCloseNotice}>OK</Button>
      </Prompt>
    )
  }
  return null
}

function Prompt({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <Card
      role="dialog"
      aria-live="polite"
      className="absolute inset-x-3 bottom-[calc(94px+env(safe-area-inset-bottom))] z-1001 md:inset-x-auto md:top-3 md:bottom-auto md:left-1/2 md:w-[380px] md:-translate-x-1/2"
    >
      <p className="font-medium text-ink">{title}</p>
      <p className="mt-1 text-[13px] text-muted">{text}</p>
      <div className="mt-3 flex justify-end gap-2">{children}</div>
    </Card>
  )
}
