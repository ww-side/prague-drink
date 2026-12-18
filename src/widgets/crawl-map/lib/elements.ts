import { lineBadgesHtml, type Station } from '@entities/metro'
import { KIND, kindIcon, openStatus, todayRow, weekRows, type Stop } from '@entities/stop'
import { escapeHtml as esc } from '@shared/lib'

// Markers are plain DOM (MapLibre positions them), so they're built as HTML strings.

export function stopMarkerElement(s: Stop) {
  const k = KIND[s.kind]
  const el = document.createElement('div')
  el.className = `stop-icon is-${s.kind}`
  el.title = s.name
  el.setAttribute('aria-label', `${k.label} ${s.n}: ${s.name}`)
  el.innerHTML = `<span class="stop-pin" style="background:${k.fill};color:${k.ink};border-color:${k.ring}">${kindIcon(s.kind, 15, 2.2)}</span>`
  return el
}

export function clusterElement(members: Stop[]) {
  const drinks = members.some((s) => s.kind !== 'sight')
  const names = members.map((s) => s.name)
  const el = document.createElement('button')
  el.type = 'button'
  el.className = `stop-cluster${drinks ? ' has-drinks' : ''}`
  el.title = names.join('\n')
  el.setAttribute('aria-label', `${members.length} stops: ${names.join(', ')}. Zoom in`)
  el.innerHTML = `<span class="stop-cluster-pin">${drinks ? kindIcon('pub', 12, 2.4) : ''}${members.length}</span>`
  return el
}

export function stopPopupHtml(s: Stop) {
  const k = KIND[s.kind]
  return `
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2 pr-6 text-xs text-muted">
        <span class="rounded px-1.5 py-0.5 font-medium" style="background:${k.fill};color:${k.ink};box-shadow:inset 0 0 0 1px ${k.tagBorder}">${k.label}</span>
        <span>Stop ${s.n}</span>
      </div>
      <div class="text-[15px] font-semibold leading-snug text-ink">${esc(s.name)}</div>
      <div class="text-[13px] leading-relaxed text-muted">${esc(s.note)}</div>
      ${s.hours ? hoursHtml(s) : ''}
      <div class="border-t border-line pt-2 text-xs text-muted">${esc(s.address)}</div>
    </div>`
}

function hoursHtml(s: Stop) {
  const week = s.hours!
  const status = openStatus(week)
  const today = todayRow(week)
  const rows = weekRows(week)
    .map(
      ([days, hours], i) =>
        `<tr class="${i === today ? 'font-medium text-ink' : ''}"><td class="py-px pr-3">${days}</td><td class="py-px text-right tabular-nums">${hours}</td></tr>`,
    )
    .join('')
  return `
    <div class="border-t border-line pt-2 text-xs text-muted">
      <div class="mb-1 ${status.open ? 'font-semibold text-ink' : 'font-medium'}">${status.label}</div>
      <table class="w-full">${rows}</table>
      ${s.hoursSource === 'osm' ? '<div class="mt-1 text-[11px]">From OpenStreetMap, so check before you go.</div>' : ''}
    </div>`
}

export function stationMarkerElement(s: Station) {
  const el = document.createElement('div')
  el.className = 'metro-icon'
  el.title = `${s.name} (metro)`
  el.setAttribute('aria-label', `Metro ${[...s.lines].join(', ')}: ${s.name}`)
  el.innerHTML = `<span class="metro-pin">${lineBadgesHtml(s.lines)}<span class="metro-name">${esc(s.name)}</span></span>`
  return el
}

export function stationPopupHtml(s: Station) {
  return `
    <div class="flex flex-col gap-2">
      <div class="pr-6 text-xs text-muted">Metro station</div>
      <div class="text-[15px] font-semibold leading-snug text-ink">${esc(s.name)}</div>
      <div class="flex items-center gap-1.5 text-xs text-muted">${lineBadgesHtml(s.lines)} Line ${[...s.lines].join(' · ')}</div>
    </div>`
}
