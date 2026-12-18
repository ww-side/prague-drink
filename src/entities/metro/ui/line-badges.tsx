import { METRO_LINE_COLOR } from '../model/lines'

export function LineBadges({ lines = Object.keys(METRO_LINE_COLOR).join('') }: { lines?: string }) {
  return (
    <span className="metro-pin" aria-hidden="true">
      {[...lines].map((line) => (
        <b key={line} className="metro-line" style={{ background: METRO_LINE_COLOR[line] }}>
          {line}
        </b>
      ))}
    </span>
  )
}
