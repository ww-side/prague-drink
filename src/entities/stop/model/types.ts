export type Kind = 'pub' | 'restaurant' | 'sight'

/** "HH:MM-HH:MM" (a closing time at or before the opening time means after midnight), or null = closed. */
export type Day = `${number}:${number}-${number}:${number}` | null
/** Opening hours, Monday first. */
export type Week = [Day, Day, Day, Day, Day, Day, Day]

export type Stop = {
  id: string
  n: number // 1-based position on the route (derived)
  kind: Kind
  name: string
  lat: number
  lng: number
  address: string
  note: string
  hours?: Week
  /** 'venue' = checked on the venue's own website; 'osm' = OpenStreetMap only, confirm before going. */
  hoursSource?: 'venue' | 'osm'
}
