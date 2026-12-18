import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * checking    → reading the browser's permission state
 * ask         → never decided: show our prompt (the browser's own prompt only follows "Allow")
 * dismissed   → user chose "Not now" (remembered; the locate button still lets them opt in)
 * locating    → allowed, waiting for the first fix
 * on          → tracking
 * denied      → blocked in the browser; only the browser's site settings can undo it
 * unavailable → no geolocation in this browser
 */
export type GeoState = 'checking' | 'ask' | 'dismissed' | 'locating' | 'on' | 'denied' | 'unavailable'
export type MyPosition = { lng: number; lat: number; accuracy: number }

const DISMISSED_KEY = 'prague-crawl:location-dismissed'

export function useMyLocation() {
  const [state, setState] = useState<GeoState>(() => ('geolocation' in navigator ? 'checking' : 'unavailable'))
  const [position, setPosition] = useState<MyPosition | null>(null)
  const watchId = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
  }, [])

  // Triggers the browser's permission prompt the first time.
  const start = useCallback(() => {
    if (!('geolocation' in navigator) || watchId.current !== null) return
    setState((s) => (s === 'on' ? s : 'locating'))
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        setPosition({ lng: p.coords.longitude, lat: p.coords.latitude, accuracy: p.coords.accuracy })
        setState('on')
      },
      (err) => {
        // Timeouts and weak GPS are transient; the watch keeps trying. Only a refusal is final.
        if (err.code !== err.PERMISSION_DENIED) return
        stop()
        setPosition(null)
        setState('denied')
      },
      { enableHighAccuracy: true, maximumAge: 15_000 },
    )
  }, [stop])

  useEffect(() => {
    let cancelled = false
    const decide = (permission: PermissionState | 'unknown') => {
      if (cancelled) return
      if (permission === 'granted') start() // allowed on an earlier visit: no need to ask again
      else if (permission === 'denied') setState('denied')
      else setState(localStorage.getItem(DISMISSED_KEY) ? 'dismissed' : 'ask')
    }
    if (!('geolocation' in navigator)) return
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then(
        (p) => decide(p.state),
        () => decide('unknown'),
      )
    } else decide('unknown')
    return () => {
      cancelled = true
      stop()
    }
  }, [start, stop])

  const allow = useCallback(() => {
    localStorage.removeItem(DISMISSED_KEY)
    start()
  }, [start])

  const dismiss = useCallback(() => {
    localStorage.setItem(DISMISSED_KEY, '1')
    setState('dismissed')
  }, [])

  return { state, position, allow, dismiss }
}
