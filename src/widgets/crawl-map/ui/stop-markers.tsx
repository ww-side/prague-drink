import { useEffect, useEffectEvent, useRef } from 'react'
import type { Stop } from '@entities/stop'
import { matchesFilter, type Filter } from '@features/filter-stops'
import { groupNearby } from '@shared/lib'
import { LngLatBounds, Marker, Popup, useMap, useMapEvent } from '@shared/map'
import { clusterElement, stopMarkerElement, stopPopupHtml } from '../lib/elements'
import { centreOffset, padBy } from '../lib/geometry'
import {
  CLUSTER_MAX_ZOOM,
  CLUSTER_PAD,
  CLUSTER_PX,
  COMPACT_BELOW_ZOOM,
  FOCUS_ZOOM,
  POPUP_LIFT,
} from '../model/config'
import type { Focus, Insets } from '../model/types'

type StopMarkersProps = {
  stops: Stop[]
  filter: Filter
  activeId: string | null
  focus: Focus | null
  insets: Insets
  onSelect: (id: string) => void
}

export function StopMarkers({ stops, filter, activeId, focus, insets, onSelect }: StopMarkersProps) {
  const { map } = useMap()
  const markers = useRef(new Map<string, Marker>())
  const clusters = useRef<Marker[]>([])
  const clusterBounds = useRef(new WeakMap<Element, LngLatBounds>())
  const select = useEffectEvent(onSelect)
  const zoomInto = useEffectEvent((bounds: LngLatBounds) =>
    map.fitBounds(bounds, { padding: padBy(insets, CLUSTER_PAD), maxZoom: CLUSTER_MAX_ZOOM }),
  )

  useEffect(() => {
    const created = new Map<string, Marker>()
    for (const s of stops) {
      const popup = new Popup({ offset: 18, maxWidth: '260px', focusAfterOpen: false }).setHTML(stopPopupHtml(s))
      if (s.hours) popup.on('open', () => popup.setHTML(stopPopupHtml(s)))
      const marker = new Marker({ element: stopMarkerElement(s) }).setLngLat([s.lng, s.lat]).setPopup(popup)
      marker.getElement().addEventListener('click', () => select(s.id))
      created.set(s.id, marker)
    }
    markers.current = created
    return () => {
      created.forEach((m) => m.remove())
      clusters.current.forEach((c) => c.remove())
      clusters.current = []
    }
  }, [map, stops])

  const layout = () => {
    const shown = stops.filter((s) => matchesFilter(filter, s.kind))
    const points = shown.filter((s) => s.id !== activeId).map((s) => ({ id: s.id, ...map.project([s.lng, s.lat]) }))
    const groups = groupNearby(points, CLUSTER_PX)
    const solo = new Set(groups.filter((g) => g.length === 1).map((g) => g[0].id))
    if (activeId && shown.some((s) => s.id === activeId)) solo.add(activeId)
    markers.current.forEach((m, id) => {
      const onMap = m.getElement().isConnected
      if (solo.has(id) && !onMap) m.addTo(map)
      else if (!solo.has(id) && onMap) m.remove()
    })
    const byId = new Map(stops.map((s) => [s.id, s]))
    clusters.current.forEach((c) => c.remove())
    clusters.current = groups
      .filter((g) => g.length > 1)
      .map((g) => {
        const members = g.map((p) => byId.get(p.id)!)
        const bounds = new LngLatBounds()
        members.forEach((s) => bounds.extend([s.lng, s.lat]))
        const el = clusterElement(members)
        clusterBounds.current.set(el, bounds)
        return new Marker({ element: el }).setLngLat(bounds.getCenter()).addTo(map)
      })
  }
  const relayout = useEffectEvent(layout)
  useEffect(() => relayout(), [map, stops, filter, activeId])
  useMapEvent('zoomend', layout)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest('.stop-cluster')
      const bounds = el && clusterBounds.current.get(el)
      if (bounds) zoomInto(bounds)
    }
    const container = map.getCanvasContainer()
    container.addEventListener('click', onClick)
    return () => container.removeEventListener('click', onClick)
  }, [map])

  const compact = () => {
    map.getContainer().classList.toggle('is-compact', map.getZoom() < COMPACT_BELOW_ZOOM)
  }
  const initCompact = useEffectEvent(compact)
  useEffect(() => initCompact(), [map])
  useMapEvent('zoom', compact)

  useMapEvent('dragstart', () => {
    if (matchMedia('(pointer: coarse)').matches) markers.current.forEach((m) => m.getPopup()?.remove())
  })

  useEffect(() => {
    markers.current.forEach((m, id) => m.getElement().classList.toggle('is-active', id === activeId))
  }, [map, stops, activeId])

  const currentInsets = useEffectEvent(() => insets)
  useEffect(() => {
    if (!focus) return
    markers.current.forEach((m) => m.getPopup()?.remove())
    if (!('id' in focus)) return
    const marker = markers.current.get(focus.id)
    if (!marker) return
    const open = () => {
      if (marker.getElement().isConnected && !marker.getPopup().isOpen()) marker.togglePopup()
    }
    map.once('moveend', open)
    map.flyTo({
      center: marker.getLngLat(),
      zoom: Math.max(map.getZoom(), FOCUS_ZOOM),
      offset: centreOffset(currentInsets(), POPUP_LIFT),
      duration: 900,
    })
    return () => {
      map.off('moveend', open)
    }
  }, [map, focus])

  return null
}
