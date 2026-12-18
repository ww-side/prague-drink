import { MapButton } from '@shared/map'

export function LocateButton({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <MapButton title="Show my location" className={`locate-btn${on ? ' is-on' : ''}`} onClick={onClick}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="7" />
        <circle className="locate-core" cx="12" cy="12" r="2.5" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    </MapButton>
  )
}
