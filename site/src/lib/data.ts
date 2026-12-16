import { useEffect, useState } from "react"

export type Mode = "raid" | "speed" | "infinity" | "dimension"
export type Loot = "tokens" | "infinite" | "snowflakes" | "gems"
export type Run = { t: number; mode: Mode; min: number; wave?: number } & Partial<Record<Loot, number>>
export type DaySum = { runs: number; min: number; missed?: number; wave?: number } & Partial<Record<Loot, number>>
export type Stats = { updated: number; raid: string; days: Record<string, Partial<Record<Mode, DaySum>>>; runs: Run[] }
export type Live = { t: number; state: "run" | "menu" | "stopped"; mode: string; since?: number; img?: string }

const SOURCE = "https://raw.githubusercontent.com/CHRaclette/Skyblock-Roadmap/stats-data/"
const TZ = "Europe/Zurich"

export const MODES: Record<Mode, string> = { raid: "Raid", speed: "Speed Raid", infinity: "Infinite", dimension: "Dimension" }
export const COLORS: Record<Mode, string> = {
  raid: "var(--raid)", speed: "var(--speed)", infinity: "var(--infinity)", dimension: "var(--muted-foreground)",
}
export const LOOT: Record<Loot, string> = {
  tokens: "Raid-Tokens", infinite: "Infinite-Tokens", snowflakes: "Schneeflocken", gems: "Gems",
}
export const TOKENS_PER_ROLL = 100
export const PITY = 1000

export const now = () => Date.now() / 1000
export const num = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "’")
const iso = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ })
const clockFormat = new Intl.DateTimeFormat("de-CH", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })
export const dayOf = (t: number) => iso.format(t * 1000)
export const clock = (t: number) => clockFormat.format(t * 1000)
export const hourOf = (t: number) => Number(clock(t).slice(0, 2))
export const shiftDay = (d: string, k: number) => {
  const x = new Date(`${d}T12:00Z`)
  x.setUTCDate(x.getUTCDate() + k)
  return x.toISOString().slice(0, 10)
}
export const dayText = (d: string, short = false) =>
  new Intl.DateTimeFormat("de-CH", { timeZone: "UTC", day: "numeric", month: short ? "short" : "long" }).format(new Date(`${d}T12:00Z`))
export const dayName = (d: string) => {
  const today = dayOf(now())
  return d === today ? "Heute" : d === shiftDay(today, -1) ? "Gestern" : dayText(d)
}
export const ago = (s: number) =>
  s < 90 ? "gerade eben" : s < 5400 ? `vor ${Math.round(s / 60)} min` : s < 86400 ? `vor ${Math.round(s / 3600)} h` : `am ${dayText(dayOf(now() - s))}`
/** Raids start on the hour; the log has the end and the length. */
export const startHour = (r: Run) => hourOf(r.t - r.min * 60 + 60)
export const lootText = (r: Partial<Record<Loot, number>>) =>
  (Object.keys(LOOT) as Loot[]).filter((k) => r[k]).map((k) => `${num(r[k]!)} ${LOOT[k]}`).join(", ")

export function sumDays(s: Stats, days: string[], loot: Loot, mode?: Mode) {
  let n = 0
  for (const d of days)
    for (const [m, v] of Object.entries(s.days[d] ?? {})) if (!mode || m === mode) n += v?.[loot] ?? 0
  return n
}

async function get<T>(name: string): Promise<T | null> {
  try {
    const r = await fetch(`${name}${name.startsWith("http") ? `?t=${Math.floor(now() / 30)}` : ""}`)
    return r.ok ? ((await r.json()) as T) : null
  } catch {
    return null
  }
}

/** Reloads by itself; a hidden tab waits until it is looked at again. */
function usePoll(load: () => Promise<void>, seconds: number) {
  useEffect(() => {
    const go = () => { if (!document.hidden) void load() }
    void load()
    const id = setInterval(go, seconds * 1000)
    document.addEventListener("visibilitychange", go)
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", go) }
  }, [load, seconds])
}

let statsCache: Stats | null = null
export function useStats() {
  const [state, set] = useState<{ data: Stats | null; failed: boolean }>({ data: statsCache, failed: false })
  const [load] = useState(() => async () => {
    const d = (await get<Stats>(`${SOURCE}stats.json`)) ?? (statsCache ? null : await get<Stats>("./stats.json"))
    if (d && (!statsCache || d.updated >= statsCache.updated)) statsCache = d
    set({ data: statsCache, failed: !statsCache })
  })
  usePoll(load, 120)
  return state
}

export function useLive() {
  const [live, set] = useState<Live | null>(null)
  const [load] = useState(() => async () => {
    const d = await get<Live>(`${SOURCE}live.json`)
    if (!d?.t) return
    if (!/^data:image\/webp;base64,[\w+/=]+$/.test(d.img ?? "")) delete d.img
    set((old) => (old && old.t > d.t ? old : d))
  })
  usePoll(load, 60)
  return live
}

export function useNow(seconds: number) {
  const [t, set] = useState(now)
  useEffect(() => {
    const id = setInterval(() => set(now()), seconds * 1000)
    return () => clearInterval(id)
  }, [seconds])
  return t
}

/** A number that this browser remembers. */
export function useSaved(key: string): [number, (v: number) => void] {
  const [v, set] = useState(() => {
    try { return Number(localStorage.getItem(key)) || 0 } catch { return 0 }
  })
  return [v, (x) => {
    set(x)
    try { localStorage.setItem(key, String(x)) } catch { /* private mode: only for now */ }
  }]
}
