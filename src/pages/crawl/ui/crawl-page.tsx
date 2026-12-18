import { startTransition, Suspense, useDeferredValue, useMemo, useState } from 'react'
import { STOPS } from '@entities/stop'
import { matchesFilter, type Filter } from '@features/filter-stops'
import { LocationRow, useMyLocation, type MyPosition } from '@features/my-location'
import { MetroToggle } from '@features/toggle-metro'
import { haversine, useMediaQuery } from '@shared/lib'
import { Button, PEEK_PX, type Snap } from '@shared/ui'
import { CrawlMap, type Focus, type Insets } from '@widgets/crawl-map'
import { Itinerary } from '@widgets/itinerary'
import { LocationPrompt } from '@widgets/location-prompt'
import { MapLegend } from '@widgets/map-legend'

const NEAR_ROUTE_M = 2000
const nearRoute = (p: MyPosition) => STOPS.some((s) => haversine([p.lng, p.lat], [s.lng, s.lat]) < NEAR_ROUTE_M)

export function CrawlPage() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [filter, setFilter] = useState<Filter>('all')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [focus, setFocus] = useState<Focus | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [snap, setSnap] = useState<Snap>('peek')
  const [showMetro, setShowMetro] = useState(false)
  const [flyOnFix, setFlyOnFix] = useState<'always' | 'near' | null>(null)
  const [geoNotice, setGeoNotice] = useState(false)
  const geo = useMyLocation()

  const mapFilter = useDeferredValue(filter)
  const mapShowsMetro = useDeferredValue(showMetro)
  const visibleStops = useMemo(() => STOPS.filter((s) => matchesFilter(mapFilter, s.kind)), [mapFilter])

  if (flyOnFix && geo.position) {
    setFlyOnFix(null)
    if (flyOnFix === 'always' || nearRoute(geo.position)) setFocus({ me: true })
  }

  const allowLocation = (fly: 'always' | 'near') => {
    setFlyOnFix(fly)
    geo.allow()
  }

  const locate = () => {
    if (!isDesktop) setSnap('peek')
    if (geo.state === 'denied' || geo.state === 'unavailable') return setGeoNotice(true)
    if (geo.position) startTransition(() => setFocus({ me: true }))
    else allowLocation('always')
  }

  const select = (id: string) => {
    setActiveId(id)
    if (!isDesktop) setSnap('peek')
    startTransition(() => setFocus({ id }))
  }

  const insets = useMemo<Insets>(
    () =>
      isDesktop
        ? { top: 56, right: 56, bottom: 56, left: 56 }
        : { top: 64, right: 56, bottom: (snap === 'peek' ? PEEK_PX : window.innerHeight / 2) + 24, left: 24 },
    [isDesktop, snap],
  )

  const itinerary = {
    stops: STOPS,
    visibleStops,
    filter,
    onFilterChange: setFilter,
    activeId,
    onSelect: select,
    options: (
      <>
        <LocationRow state={geo.state} onClick={locate} />
        <MetroToggle checked={showMetro} onChange={setShowMetro} />
      </>
    ),
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-surface font-sans text-ink">
      {isDesktop && (
        <Itinerary layout={{ variant: 'sidebar', open: sidebarOpen, onClose: () => setSidebarOpen(false) }} {...itinerary} />
      )}

      <main className="relative min-w-0 flex-1">
        <Suspense>
          <CrawlMap
            stops={STOPS}
            filter={mapFilter}
            activeId={activeId}
            focus={focus}
            me={geo.position}
            insets={insets}
            showMetro={mapShowsMetro}
            attribution={isDesktop ? 'bottom-right' : 'top-right'}
            onMarkerClick={setActiveId}
            onLocate={locate}
          />
        </Suspense>

        {isDesktop && !sidebarOpen && (
          <Button variant="surface" onClick={() => setSidebarOpen(true)} className="absolute top-3 left-3 z-1000 md:h-9">
            <span aria-hidden="true">🍻</span> Itinerary
          </Button>
        )}

        <MapLegend />

        <LocationPrompt
          state={geo.state}
          visible={isDesktop || snap === 'peek'}
          notice={geoNotice}
          onAllow={() => allowLocation('near')}
          onDismiss={geo.dismiss}
          onCloseNotice={() => setGeoNotice(false)}
        />

        {!isDesktop && <Itinerary layout={{ variant: 'sheet', snap, onSnap: setSnap }} {...itinerary} />}
      </main>
    </div>
  )
}
