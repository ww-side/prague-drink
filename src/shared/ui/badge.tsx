import type { ReactNode } from 'react'

type BadgeProps = { background: string; color: string; border: string; children: ReactNode }

export function Badge({ background, color, border, children }: BadgeProps) {
  return (
    <span
      className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium"
      style={{ background, color, boxShadow: `inset 0 0 0 1px ${border}` }}
    >
      {children}
    </span>
  )
}
