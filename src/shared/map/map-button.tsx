import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ControlPosition } from 'maplibre-gl'
import { isLive, useMap } from './context'

type MapButtonProps = {
  title: string
  onClick: () => void
  className?: string
  position?: ControlPosition
  children: ReactNode
}

export function MapButton({ title, onClick, className = '', position = 'top-right', children }: MapButtonProps) {
  const { map } = useMap()
  const [host] = useState(() => {
    const el = document.createElement('div')
    el.className = 'maplibregl-ctrl maplibregl-ctrl-group'
    return el
  })

  useEffect(() => {
    const control = { onAdd: () => host, onRemove: () => host.remove() }
    map.addControl(control, position)
    return () => {
      if (isLive(map)) map.removeControl(control)
    }
  }, [map, host, position])

  return createPortal(
    <button type="button" title={title} aria-label={title} className={className} onClick={onClick}>
      {children}
    </button>,
    host,
  )
}
