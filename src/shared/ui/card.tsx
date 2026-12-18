import type { ComponentProps } from 'react'

export function Card({ className = '', ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={`rounded-xl border border-line bg-white p-4 shadow-[0_4px_16px_rgba(15,15,15,0.08)] ${className}`}
      {...props}
    />
  )
}
