import { useState } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Frame, Head, Mark } from "@/components/frame"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { COLORS, dayOf, dayText, type Loot, MODES, type Mode, now, num, shiftDay, type Stats, sumDays } from "@/lib/data"

const TABS: Record<Loot, string> = { tokens: "Raid", infinite: "Infinite", snowflakes: "Flocken", gems: "Gems" }
const FROM: Record<Loot, Mode[]> = { tokens: ["raid", "speed"], infinite: ["infinity"], snowflakes: ["raid"], gems: ["speed"] }

export function Days({ stats, onDay }: { stats: Stats; onDay: (d: string) => void }) {
  const [loot, setLoot] = useState<Loot>("tokens")
  const today = dayOf(now())
  const modes = FROM[loot]
  const rows = Array.from({ length: 14 }, (_, i) => shiftDay(today, i - 13)).map((day) => ({
    day, ...Object.fromEntries(modes.map((m) => [m, sumDays(stats, [day], loot, m)])),
  }))
  const total = (m: Mode) => sumDays(stats, rows.map((r) => r.day), loot, m)
  const config = Object.fromEntries(modes.map((m) => [m, { label: MODES[m], color: COLORS[m] }])) satisfies ChartConfig

  return (
    <Frame className="p-5 sm:p-8">
      <Head title="Letzte 14 Tage">
        <Tabs value={loot} onValueChange={(v) => setLoot(v as Loot)}>
          <TabsList>{(Object.keys(TABS) as Loot[]).map((k) => <TabsTrigger key={k} value={k} className="px-2.5 sm:px-3">{TABS[k]}</TabsTrigger>)}</TabsList>
        </Tabs>
      </Head>
      <ChartContainer config={config} className="aspect-auto h-64 w-full font-mono">
        <BarChart data={rows} margin={{ left: 0, right: 14, top: 8 }} accessibilityLayer
          onClick={(e) => { if (typeof e?.activeLabel === "string") onDay(e.activeLabel) }}>
          <CartesianGrid vertical={false} stroke="#1c1c1f" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={18} tickFormatter={(d: string) => dayText(d, true).replace(/\.?$/, "")} />
          <YAxis tickLine={false} axisLine={false} width={44} tickCount={4} allowDecimals={false} tickFormatter={(v: number) => num(v)} />
          <ChartTooltip cursor={{ fill: "#141416" }} content={<ChartTooltipContent labelFormatter={(_, p) => dayText(String(p?.[0]?.payload?.day ?? today))} />} />
          {modes.map((m, i) => (
            <Bar key={m} dataKey={m} stackId="a" fill={`var(--color-${m})`} maxBarSize={24} stroke="#000" strokeWidth={modes.length > 1 ? 2 : 0}
              radius={i === modes.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
          ))}
        </BarChart>
      </ChartContainer>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        {modes.map((m) => <span key={m} className="flex items-center gap-2"><Mark color={COLORS[m]} /> {MODES[m]} {num(total(m))}</span>)}
      </div>
    </Frame>
  )
}
