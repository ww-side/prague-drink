import { useState, type TransitionEvent } from 'react'

// <Activity> mode for a collapsible panel: visible at once when opening, hidden only after the
// collapse transition ends, so the closing animation never shows an empty panel.
export function useSettledActivity(hidden: boolean) {
  const [settled, setSettled] = useState(hidden)
  if (!hidden && settled) setSettled(false)
  const onTransitionEnd = (e: TransitionEvent) => {
    if (hidden && e.target === e.currentTarget) setSettled(true)
  }
  return { mode: settled ? ('hidden' as const) : ('visible' as const), onTransitionEnd }
}
