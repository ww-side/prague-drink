import {
  AttributionControl,
  Map as MlMap,
  NavigationControl,
  setWorkerCount,
  setWorkerUrl,
  type ControlPosition,
  type LngLatBoundsLike,
  type PaddingOptions,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import './map-theme.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { isLive, MapContext, markRemoved } from './context'
import { slimStyle } from './slim-style'

setWorkerUrl(workerUrl)
setWorkerCount(2)

type MapCanvasProps = {
  styleUrl: string
  font: string
  bounds: LngLatBoundsLike
  padding: PaddingOptions
  attribution: ControlPosition
  children: ReactNode
}

export function MapCanvas({ styleUrl, font, bounds, padding, attribution, children }: MapCanvasProps) {
  const [map, setMap] = useState<MlMap | null>(null)
  const [ready, setReady] = useState(false)
  const initial = useRef({ styleUrl, font, bounds, padding })

  const container = useCallback((el: HTMLDivElement) => {
    const { styleUrl, font, bounds, padding } = initial.current
    const m = new MlMap({
      container: el,
      style: styleUrl,
      transformStyle: slimStyle(font),
      bounds,
      fitBoundsOptions: { padding },
      attributionControl: false,
      pixelRatio: Math.min(devicePixelRatio, 2),
      dragRotate: false,
      pitchWithRotate: false,
    })
    m.touchZoomRotate.disableRotation()
    m.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    m.on('load', () => setReady(true))
    let frame = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => m.resize())
    })
    ro.observe(el)
    setMap(m)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      markRemoved(m)
      m.remove()
      setMap(null)
      setReady(false)
    }
  }, [])

  useEffect(() => {
    if (!map) return
    const compact = attribution.startsWith('top')
    const control = new AttributionControl({ compact })
    map.addControl(control, attribution)
    const collapse = () =>
      map.getContainer().querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show')
    if (compact) map.once('idle', collapse)
    return () => {
      map.off('idle', collapse)
      if (isLive(map)) map.removeControl(control)
    }
  }, [map, attribution])

  const state = useMemo(() => (map ? { map, ready } : null), [map, ready])

  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />
      {state && <MapContext value={state}>{children}</MapContext>}
    </div>
  )
}
