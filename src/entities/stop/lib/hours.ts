import type { Day, Week } from '../model/types'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MIDNIGHT = 24 * 60

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const fmt = (min: number) => {
  const m = min % MIDNIGHT
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** [open, close] in minutes from that day's midnight; close > MIDNIGHT when it runs past midnight. */
function span(day: Day): [number, number] | null {
  if (!day) return null
  const [a, b] = day.split('-').map(toMin)
  return [a, b <= a ? b + MIDNIGHT : b]
}

/** Weekday (0 = Monday) and minutes since midnight in Prague, whatever the device's time zone. */
function pragueClock(now: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)!.value
  return { day: DAY_NAMES.indexOf(get('weekday')), min: Number(get('hour')) * 60 + Number(get('minute')) }
}

export type OpenStatus = { open: boolean; label: string }

export function openStatus(week: Week, now = new Date()): OpenStatus {
  const { day, min } = pragueClock(now)
  const yesterday = span(week[(day + 6) % 7])
  if (yesterday && min + MIDNIGHT < yesterday[1]) return { open: true, label: `Open · closes ${fmt(yesterday[1])}` }
  const today = span(week[day])
  if (today && min >= today[0] && min < today[1]) return { open: true, label: `Open · closes ${fmt(today[1])}` }
  if (today && min < today[0]) return { open: false, label: `Closed · opens ${fmt(today[0])}` }
  for (let i = 1; i <= 7; i++) {
    const next = span(week[(day + i) % 7])
    if (next) return { open: false, label: `Closed · opens ${i === 1 ? 'tomorrow' : DAY_NAMES[(day + i) % 7]} ${fmt(next[0])}` }
  }
  return { open: false, label: 'Closed' }
}

/** Consecutive days with equal hours merged: [["Mon–Thu", "11:00–23:00"], ["Fri–Sat", ...]]. */
export function weekRows(week: Week): [string, string][] {
  const rows: [string, string][] = []
  let start = 0
  for (let i = 1; i <= 7; i++) {
    if (i < 7 && week[i] === week[start]) continue
    const days = i - 1 === start ? DAY_NAMES[start] : `${DAY_NAMES[start]}–${DAY_NAMES[i - 1]}`
    const d = week[start]
    rows.push([days, d ? d.replace('-', '–') : 'Closed'])
    start = i
  }
  return rows
}

/** Index of today's row in weekRows(), Prague time. */
export function todayRow(week: Week, now = new Date()) {
  const { day } = pragueClock(now)
  let row = 0
  for (let i = 1; i <= day; i++) if (week[i] !== week[i - 1]) row++
  return row
}
