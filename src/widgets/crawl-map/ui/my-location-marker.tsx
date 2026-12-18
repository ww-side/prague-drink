import { useEffect, useEffectEvent, useState } from 'react'
import type { MyPosition } from '@features/my-location'
import { metresPerPixel } from '@shared/lib'
import { Marker, useMap, useMapEvent } from '@shared/map'
import { centreOffset } from '../lib/geometry'
import { ME_ZOOM } from '../model/config'
import type { Focus, Insets } from '../model/types'

type MyLocationMarkerProps = { me: MyPosition | null; focus: Focus | null; insets: Insets }

function createMarker() {
  const el = document.createElement('div')
  el.className = 'me-marker'
  el.ariaLabel = 'Your location'
  el.innerHTML = '<span class="me-halo"></span><span class="me-dot"></span>'
  return new Marker({ element: el })
}

export function MyLocationMarker({ me, focus, insets }: MyLocationMarkerProps) {
  const { map } = useMap()
  const [marker] = useState(createMarker)

  const sizeHalo = () => {
    if (!me) return
    const halo = marker.getElement().firstElementChild as HTMLElement
    const px = Math.min((2 * me.accuracy) / metresPerPixel(me.lat, map.getZoom()), 600)
    halo.style.width = halo.style.height = `${Math.max(px, 16)}px`
  }
  const syncHalo = useEffectEvent(sizeHalo)
  useMapEvent('zoom', sizeHalo)

  useEffect(() => {
    if (!me) {
      marker.remove()
      return
    }
    marker.setLngLat([me.lng, me.lat])
    if (!marker.getElement().isConnected) marker.addTo(map)
    syncHalo()
  }, [map, marker, me])

  useEffect(() => () => void marker.remove(), [map, marker])

  const flyToMe = useEffectEvent(() => {
    if (!me) return
    map.flyTo({
      center: [me.lng, me.lat],
      zoom: Math.max(map.getZoom(), ME_ZOOM),
      offset: centreOffset(insets),
      duration: 900,
    })
  })
  useEffect(() => {
    if (focus && 'me' in focus) flyToMe()
  }, [map, focus])

  return null
}
