import type { ComponentProps, ReactNode } from 'react'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'onChange'> & {
  label: ReactNode
  trailing?: ReactNode
  onCheckedChange: (checked: boolean) => void
}

export function Checkbox({ label, trailing, onCheckedChange, ...props }: CheckboxProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm text-ink hover:bg-hover md:min-h-9">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-[#191919]"
        onChange={(e) => onCheckedChange(e.target.checked)}
        {...props}
      />
      <span className="flex-1">{label}</span>
      {trailing}
    </label>
  )
}
