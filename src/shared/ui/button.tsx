import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'bg-[#191919] font-medium text-white hover:bg-black',
  ghost: 'text-muted hover:bg-hover',
  plain: 'text-ink hover:bg-hover',
  surface: 'border border-line bg-white text-ink hover:bg-hover',
}

const SIZES = {
  md: 'h-11 px-4 text-sm md:h-9',
  sm: 'h-11 px-3 text-[13px] md:h-7',
}

type ButtonProps = ComponentProps<'button'> & { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES }

export function Button({ variant = 'plain', size = 'md', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center gap-2 rounded-md ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
