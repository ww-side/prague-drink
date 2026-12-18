import { Suspense } from 'react'
import { formatDistance, formatDuration, useRouteSummary } from '@entities/route'
import { kindSummary, type Stop } from '@entities/stop'

export function RouteHeader({ stops }: { stops: Stop[] }) {
  return (
    <header className="min-w-0">
      <div className="mb-3 hidden text-4xl leading-none md:block" aria-hidden="true">
        🍻
      </div>
      <h1 className="truncate text-base font-semibold text-ink md:text-[26px] md:leading-tight md:font-bold">
        Prague Pub Crawl
      </h1>
      <Suspense fallback={<RouteStats stops={stops} meta="Finding walking route…" />}>
        <WalkingStats stops={stops} />
      </Suspense>
      <p className="mt-3 hidden text-sm leading-relaxed text-muted md:block">
        From the Castle steps through Malá Strana, across Charles Bridge and into the Old Town, finishing with live jazz.
      </p>
    </header>
  )
}

function WalkingStats({ stops }: { stops: Stop[] }) {
  const route = useRouteSummary(stops)
  const meta = `${route.fallback ? '≈ ' : ''}${formatDistance(route.distance)} · ${formatDuration(route.duration)} walk`
  return (
    <>
      <RouteStats stops={stops} meta={meta} />
      {route.fallback && (
        <p className="mt-1 hidden text-xs text-muted md:block">Street routing unavailable, so showing direct lines.</p>
      )}
    </>
  )
}

function RouteStats({ stops, meta }: { stops: Stop[]; meta: string }) {
  return (
    <p className="mt-0.5 truncate text-[13px] text-muted md:mt-2 md:whitespace-normal">
      <span className="md:hidden">{stops.length} stops · </span>
      <span className="hidden md:inline">{kindSummary(stops)} · </span>
      <span className="whitespace-nowrap tabular-nums">{meta}</span>
    </p>
  )
}
