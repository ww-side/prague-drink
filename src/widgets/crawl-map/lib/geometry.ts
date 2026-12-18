import type { Insets } from '../model/types'

type Point = { lng: number; lat: number }

export function boundsOf(points: Point[]): [[number, number], [number, number]] {
  const lngs = points.map((p) => p.lng)
  const lats = points.map((p) => p.lat)
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ]
}

export const centreOffset = ({ top, right, bottom, left }: Insets, lift = 0): [number, number] => [
  (left - right) / 2,
  (top - bottom) / 2 + lift,
]

export const padBy = ({ top, right, bottom, left }: Insets, pad: number): Insets => ({
  top: top + pad,
  right: right + pad,
  bottom: bottom + pad,
  left: left + pad,
})
