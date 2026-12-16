import { useState } from "react"

import CountUp from "@/components/bits/CountUp"
import SpotlightCard from "@/components/bits/SpotlightCard"
import { Frame, Head } from "@/components/frame"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { dayOf, type Loot, LOOT, type Mode, now, shiftDay, type Stats, sumDays } from "@/lib/data"

const SPANS = { day: "Heute", week: "7 Tage", all: "Gesamt" } as const

export function Totals({ stats }: { stats: Stats }) {
  const [span, setSpan] = useState<keyof typeof SPANS>("day")
  const today = dayOf(now())
  const days = span === "all" ? Object.keys(stats.days) : Array.from({ length: span === "day" ? 1 : 7 }, (_, i) => shiftDay(today, -i))
  const runs = (m: Mode) => days.reduce((a, d) => a + (stats.days[d]?.[m]?.runs ?? 0), 0)
  const wave = Math.max(0, ...days.map((d) => stats.days[d]?.infinity?.wave ?? 0))
  const notes: Record<Loot, string> = {
    tokens: `${runs("raid")} Raids, ${runs("speed")} Speed Raids`,
    infinite: wave ? `${runs("infinity")} Runs, beste Welle ${wave}` : `${runs("infinity")} Runs`,
    snowflakes: "nur aus Raids",
    gems: "nur aus Speed Raids",
  }
  return (
    <Frame className="p-5 sm:p-8">
      <Head title="Eingesammelt">
        <Tabs value={span} onValueChange={(v) => setSpan(v as keyof typeof SPANS)}>
          <TabsList>{Object.entries(SPANS).map(([k, v]) => <TabsTrigger key={k} value={k} className="px-3">{v}</TabsTrigger>)}</TabsList>
        </Tabs>
      </Head>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(Object.keys(LOOT) as Loot[]).map((k) => (
          <SpotlightCard key={k} className="rounded-md! p-4! sm:p-5!" spotlightSize={180} proximity={60}
            style={{ "--spotlight-card-surface": "var(--card)", "--spotlight-card-shadow": "none" } as React.CSSProperties}>
            <p className="text-sm text-muted-foreground">{LOOT[k]}</p>
            <p className="mt-3 text-4xl font-light tracking-tight sm:text-5xl">
              <CountUp to={sumDays(stats, days, k)} separator="’" mode="roll" duration={1.1} />
            </p>
            <p className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground">{notes[k]}</p>
          </SpotlightCard>
        ))}
      </div>
    </Frame>
  )
}
