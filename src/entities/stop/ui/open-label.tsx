import type { OpenStatus } from '../lib/hours'

export function OpenLabel({ status }: { status: OpenStatus }) {
  return (
    <span className={`block truncate text-xs tabular-nums ${status.open ? 'font-medium text-ink' : 'text-muted'}`}>
      {status.label}
    </span>
  )
}
