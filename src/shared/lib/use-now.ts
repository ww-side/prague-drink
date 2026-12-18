import { useSyncExternalStore } from 'react'

const MINUTE = 60_000
const listeners = new Set<() => void>()
let now = new Date()
let timer: ReturnType<typeof setInterval> | undefined

function tick() {
  now = new Date()
  listeners.forEach((l) => l())
}

// One shared minute clock. Subscribers inside a hidden <Activity> unsubscribe, so the timer
// stops when nothing is on screen; the first subscriber back refreshes a stale reading.
function subscribe(onChange: () => void) {
  if (Date.now() - now.getTime() >= MINUTE) now = new Date()
  listeners.add(onChange)
  timer ??= setInterval(tick, MINUTE)
  return () => {
    listeners.delete(onChange)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

export const useNow = () => useSyncExternalStore(subscribe, () => now)
