import type { ReactNode } from 'react'

export type LegendItem = { key: string; icon: ReactNode; label: string }

export function Legend({ items, className = '' }: { items: LegendItem[]; className?: string }) {
  return (
    <div
      className={`pointer-events-none flex gap-3 rounded-md border border-line bg-white px-2.5 py-1.5 text-xs text-ink ${className}`}
    >
      {items.map((item) => (
        <span key={item.key} className="flex items-center gap-1.5">
          {item.icon}
          {item.label}
        </span>
      ))}
    </div>
  )
}
