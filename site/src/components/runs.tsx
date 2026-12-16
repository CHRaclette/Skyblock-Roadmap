import { useState } from "react"

import { Frame, Head, Mark } from "@/components/frame"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clock, COLORS, dayOf, dayText, type Loot, LOOT, MODES, now, num, type Stats } from "@/lib/data"

const FILTER = { all: "Alle", raid: "Raid", speed: "Speed", infinity: "Infinite" } as const
const SHORT: Record<Loot, string> = { tokens: "Tokens", infinite: "Tokens", snowflakes: "Flocken", gems: "Gems" }

export function Runs({ stats }: { stats: Stats }) {
  const [filter, setFilter] = useState<keyof typeof FILTER>("all")
  const [open, setOpen] = useState(false)
  const all = stats.runs.filter((r) => (filter === "all" ? r.mode !== "dimension" : r.mode === filter)).reverse()
  const today = dayOf(now())
  return (
    <Frame className="p-5 sm:p-8">
      <Head title="Alle Runs">
        <Tabs value={filter} onValueChange={(v) => { setFilter(v as keyof typeof FILTER); setOpen(false) }}>
          <TabsList>{Object.entries(FILTER).map(([k, v]) => <TabsTrigger key={k} value={k} className="px-2.5 sm:px-3">{v}</TabsTrigger>)}</TabsList>
        </Tabs>
      </Head>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-0">Zeit</TableHead><TableHead>Modus</TableHead><TableHead className="pr-0 text-right">Belohnung</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {all.slice(0, open ? 200 : 10).map((r) => {
            const loot = (Object.keys(LOOT) as Loot[]).filter((k) => r[k])
            const day = dayOf(r.t)
            return (
              <TableRow key={`${r.t}${r.mode}`}>
                <TableCell className="py-3 pl-0 align-top font-mono">
                  {clock(r.t)}{day !== today && <span className="block text-xs text-muted-foreground">{dayText(day, true)}</span>}
                </TableCell>
                <TableCell className="py-3 align-top">
                  <span className="flex items-center gap-2"><Mark color={COLORS[r.mode]} /> {MODES[r.mode]}</span>
                  <span className="block pl-4 font-mono text-xs text-muted-foreground">{r.wave ? `Welle ${r.wave}, ` : ""}{String(r.min).replace(".", ",")} min</span>
                </TableCell>
                <TableCell className="py-3 pr-0 text-right align-top">
                  {loot.length ? loot.map((k) => (
                    <span key={k} className="block"><span className="font-mono">{num(r[k]!)}</span> <span className="text-muted-foreground">{SHORT[k]}</span></span>
                  )) : <span className="text-muted-foreground">{r.mode === "infinity" ? "nicht gezählt" : "nicht erkannt"}</span>}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {all.length > 10 && (
        <Button variant="outline" className="mt-5 h-11" onClick={() => setOpen(!open)}>{open ? "Weniger zeigen" : `Alle ${num(all.length)} Runs zeigen`}</Button>
      )}
    </Frame>
  )
}
