import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

import { Frame, Head, Mark } from "@/components/frame"
import { Button } from "@/components/ui/button"
import { clock, COLORS, dayName, dayOf, hourOf, lootText, MODES, now, type Run, shiftDay, startHour, type Stats } from "@/lib/data"
import { cn } from "@/lib/utils"

type Cell = { hour: number; raid?: Run; speeds: Run[]; state: "done" | "unread" | "missed" | "live" | "next" | "open" | "before" }

function cellsOf(stats: Stats, day: string): Cell[] {
  const t = now(), today = dayOf(t), hour = hourOf(t)
  const runs = stats.runs.filter((r) => dayOf(r.t) === day)
  const first = stats.runs.find((r) => r.mode === "raid")
  const firstDay = first && dayOf(first.t)
  let next = false
  return Array.from({ length: 24 }, (_, h): Cell => {
    const raid = runs.find((r) => r.mode === "raid" && startHour(r) === h)
    const speeds = runs.filter((r) => r.mode === "speed" && startHour(r) === h)
    const cell = { hour: h, raid, speeds }
    if (raid) return { ...cell, state: raid.tokens ? "done" : "unread" }
    if (day === today && h === hour && (t / 60) % 60 < 15) return { ...cell, state: "live" }
    if (day === today && h > hour) {
      const state = next ? "open" : "next"
      next = true
      return { ...cell, state }
    }
    if (!firstDay || day < firstDay || (day === firstDay && h < startHour(first))) return { ...cell, state: "before" }
    return { ...cell, state: "missed" }
  })
}

const TEXT = { live: "Raid läuft gerade", next: "Nächster Raid", open: "Kommt noch", before: "Damals noch nicht gezählt", missed: "Raid verpasst" }

export function Hours({ stats, day, onDay }: { stats: Stats; day: string; onDay: (d: string) => void }) {
  const [picked, setPicked] = useState<{ day: string; hour: number } | null>(null)
  const cells = cellsOf(stats, day)
  const last = cells.findLast((c) => c.raid)?.hour
  const hour = picked?.day === day ? picked.hour : last
  const cell = hour === undefined ? undefined : cells[hour]
  const firstDay = Object.keys(stats.days).sort()[0] ?? day
  const hh = (h: number) => `${String(h).padStart(2, "0")}:00`

  return (
    <Frame id="stunden" className="scroll-mt-4 p-5 sm:p-8">
      <Head title="Raids pro Stunde">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-11" aria-label="Tag zurück" disabled={day <= firstDay} onClick={() => onDay(shiftDay(day, -1))}><ChevronLeft /></Button>
          <output className="min-w-28 text-center text-sm">{dayName(day)}</output>
          <Button variant="ghost" size="icon" className="size-11" aria-label="Tag vor" disabled={day >= dayOf(now())} onClick={() => onDay(shiftDay(day, 1))}><ChevronRight /></Button>
        </div>
      </Head>
      <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-12">
        {cells.map((c) => (
          <button key={c.hour} type="button" aria-pressed={c.hour === hour} onClick={() => setPicked({ day, hour: c.hour })}
            aria-label={`${hh(c.hour)} ${c.raid ? lootText(c.raid) || "Raid, nicht erkannt" : TEXT[c.state as keyof typeof TEXT]}`}
            className={cn(
              "relative flex h-[4.75rem] flex-col items-center justify-between rounded-sm border py-2 font-mono transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              c.raid ? "border-transparent bg-[color-mix(in_srgb,var(--raid)_24%,#000)] hover:bg-[color-mix(in_srgb,var(--raid)_34%,#000)]" : "border-dashed bg-transparent hover:bg-card",
              c.state === "next" && "border-solid border-foreground/60", c.state === "live" && "animate-pulse border-solid border-raid",
              c.hour === hour && "ring-1 ring-foreground",
            )}>
            <span className="text-[0.7rem] leading-none text-muted-foreground">{String(c.hour).padStart(2, "0")}</span>
            <span className={cn("text-base leading-none", !c.raid && "text-muted-foreground")}>
              {c.raid ? (c.raid.tokens ?? "?") : c.state === "missed" ? "✕" : c.state === "live" ? "…" : ""}
            </span>
            <span className="flex h-1.5 gap-1">{c.speeds.map((s) => <Mark key={s.t} color={COLORS.speed} className="size-1.5" />)}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 min-h-20 border-l-2 border-raid py-1 pl-4 text-sm leading-relaxed">
        {cell ? (
          <>
            <p>{hh(cell.hour)} {cell.raid ? `Raid: ${lootText(cell.raid) || "gespielt, Belohnungen nicht erkannt"}` : TEXT[cell.state as keyof typeof TEXT]}</p>
            {cell.speeds.map((s) => <p key={s.t} className="text-muted-foreground">{clock(s.t)} Speed Raid: {lootText(s) || "gespielt, Belohnungen nicht erkannt"}</p>)}
          </>
        ) : <p className="text-muted-foreground">An diesem Tag gibt es keine Raids.</p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><Mark color={COLORS.raid} /> {MODES.raid}, Zahl = Tokens</span>
        <span className="flex items-center gap-2"><Mark color={COLORS.speed} /> {MODES.speed}</span>
        <span>✕ verpasst</span>
      </div>
    </Frame>
  )
}
