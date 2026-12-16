import { lazy, Suspense, useState } from "react"

import { Hero } from "@/components/hero"
import { Hours } from "@/components/hours"
import { Rolls } from "@/components/rolls"
import { Runs } from "@/components/runs"
import { Totals } from "@/components/totals"
import { Skeleton } from "@/components/ui/skeleton"
import { clock, dayName, dayOf, now, startHour, type Stats, useLive, useNow, useStats } from "@/lib/data"

const Days = lazy(() => import("@/components/days").then((m) => ({ default: m.Days }))) // the chart library is big

function Page({ stats }: { stats: Stats }) {
  useNow(60) // a new hour or day shows up without new data
  const [picked, setPicked] = useState<string | null>(null)
  const open = (d: string) => {
    setPicked(d === dayOf(now()) ? null : d)
    document.getElementById("stunden")?.scrollIntoView({ behavior: "smooth" })
  }
  const raids = stats.runs.filter((r) => r.mode === "raid" && r.tokens)
  const best = raids.reduce<(typeof raids)[0] | null>((a, r) => (!a || r.tokens! > a.tokens! ? r : a), null)
  return (
    <>
      <Totals stats={stats} />
      <Rolls stats={stats} />
      <Hours stats={stats} day={picked ?? dayOf(now())} onDay={(d) => setPicked(d === dayOf(now()) ? null : d)} />
      <Suspense fallback={<Skeleton className="h-96" />}><Days stats={stats} onDay={open} /></Suspense>
      <Runs stats={stats} />
      <footer className="pb-12 text-sm leading-relaxed text-muted-foreground">
        <p>Stand: {dayName(dayOf(stats.updated))}, {clock(stats.updated)}. Neue Runs erscheinen nach wenigen Minuten.</p>
        {best && <p>Bester Raid: {best.tokens} Tokens ({dayName(dayOf(best.t))}, {startHour(best)} Uhr). Infinite-Tokens zählen seit dem 16. Dezember 2026, 22 Uhr.</p>}
      </footer>
    </>
  )
}

export default function App() {
  const live = useLive()
  const { data, failed } = useStats()
  return (
    <>
      <Hero live={live} />
      <main className="mx-auto grid max-w-5xl gap-8 px-3 pt-4 sm:gap-12 sm:px-5">
        {data ? <Page stats={data} /> : failed ? (
          <p className="py-20 text-center text-muted-foreground">Die Zahlen liessen sich nicht laden. Prüfe die Verbindung und lade die Seite neu.</p>
        ) : <Skeleton className="h-80" />}
      </main>
    </>
  )
}
