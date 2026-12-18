import type { ComponentProps } from 'react'

type ChipProps = Omit<ComponentProps<'button'>, 'type'> & { pressed: boolean }

export function Chip({ pressed, className = '', ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors md:h-8 ${
        pressed ? 'border-ink/15 bg-hover text-ink' : 'border-line text-muted hover:bg-hover'
      } ${className}`}
      {...props}
    />
  )
}
