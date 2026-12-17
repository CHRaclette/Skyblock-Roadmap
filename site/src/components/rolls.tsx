import { ArrowLeftRight } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import Counter from "@/components/bits/Counter"
import { Frame, Head, Mark } from "@/components/frame"
import { Button } from "@/components/ui/button"
import { clock, dayName, dayOf, now, num, PITY, RAID_TOKENS_PER_SPIN, type Stats, sumDays, TOKENS_PER_ROLL } from "@/lib/data"

/** 1000 dots, one per roll until the Celestial is certain: grown ones are done or paid for. */
function PityField({ done, paid }: { done: number; paid: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const level = useRef({ done: 0, paid: 0 })
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const from = { ...level.current }
    const t0 = performance.now()
    let raf = 0
    const draw = (p: number) => {
      const ease = 1 - (1 - p) ** 3
      const a = from.done + (done - from.done) * ease
      const b = from.paid + (paid - from.paid) * ease
      level.current = { done: a, paid: b }
      const w = canvas.clientWidth
      const cols = w < 560 ? 40 : 50
      const rows = PITY / cols
      const cell = w / cols
      const k = Math.min(2, devicePixelRatio)
      canvas.style.height = `${cell * rows}px`
      if (canvas.width !== Math.round(w * k)) canvas.width = Math.round(w * k)
      if (canvas.height !== Math.round(cell * rows * k)) canvas.height = Math.round(cell * rows * k)
      ctx.setTransform(k, 0, 0, k, 0, 0)
      ctx.clearRect(0, 0, w, cell * rows)
      for (let i = 0; i < PITY; i++) {
        const full = Math.min(1, Math.max(0, a + b - i))
        // the dots right after the edge swell a little: halftone instead of a hard end
        const near = a + b > 0 ? Math.max(0, 1 - (i - a - b) / (cols * 0.6)) : 0
        const r = cell * (full > 0 ? 0.16 + 0.24 * full : 0.09 + 0.07 * near)
        ctx.fillStyle = i < a ? "#7a68ff" : full > 0 ? "#ffffff" : `rgba(255,255,255,${0.2 + 0.25 * near})`
        ctx.beginPath()
        ctx.arc((i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2, r, 0, 7)
        ctx.fill()
      }
    }
    const step = (t: number) => {
      const p = still ? 1 : Math.min(1, (t - t0) / 900)
      draw(p)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    const resize = new ResizeObserver(() => draw(1))
    resize.observe(canvas.parentElement!)
    return () => { cancelAnimationFrame(raf); resize.disconnect() }
  }, [done, paid])
  return <div><canvas ref={ref} role="img" aria-label={`${done + paid} von ${PITY} Rolls`} className="block w-full" /></div>
}

function Have({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-md bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-light tracking-tight">{value}</p>
      <p className="mt-2 font-mono text-xs leading-relaxed text-muted-foreground">{note}</p>
    </div>
  )
}

export function Rolls({ stats }: { stats: Stats }) {
  const [converted, setConverted] = useState(false)
  const have = stats.wallet
  const tokens = have?.trait ?? sumDays(stats, Object.keys(stats.days), "infinite")
  const rolls = Math.floor(tokens / TOKENS_PER_ROLL)
  const since = (have?.divine ?? 0) % PITY
  const open = PITY - since - rolls // rolls still missing
  const read = stats.runs.filter((r) => r.mode === "infinity" && r.infinite && r.min >= 2)
  const perHour = read.length ? read.reduce((a, r) => a + r.infinite!, 0) / (read.reduce((a, r) => a + r.min, 0) / 60) : 0
  const hours = perHour > 0 && open > 0 ? (open * TOKENS_PER_ROLL - (tokens % TOKENS_PER_ROLL)) / perHour : 0

  return (
    <Frame className="p-5 sm:p-8">
      <Head title={have ? "Dein Guthaben" : "Trait-Tokens"}>
        {have && <p className="text-sm text-muted-foreground">Stand {dayOf(have.t) === dayOf(now()) ? "" : `${dayName(dayOf(have.t))}, `}{clock(have.t)} Uhr, neu nach jedem Raid</p>}
      </Head>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3 text-6xl font-light tracking-tighter sm:text-7xl">
            <Counter value={converted ? rolls : tokens} locale="de-CH" duration={0.7} textColor="currentColor" padding={0} fontSize="1em" fontWeight={300} />
            <span className="text-xl tracking-tight text-muted-foreground">{converted ? (rolls === 1 ? "Roll" : "Rolls") : "Trait-Tokens"}</span>
          </p>
          <p className="mt-3 min-h-12 text-muted-foreground">
            {converted
              ? open > 0
                ? `Dazu ${tokens % TOKENS_PER_ROLL} Tokens übrig. Noch ${num(open)} Rolls bis zur sicheren Celestial.`
                : `Das reicht für ${num(Math.floor((since + rolls) / PITY))} sichere Celestial.`
              : `${TOKENS_PER_ROLL} Tokens sind 1 Roll, nach ${num(PITY)} Rolls ist eine Celestial sicher.`}
          </p>
          <Button size="lg" className="mt-4 h-11" onClick={() => setConverted(!converted)} aria-pressed={converted}>
            <ArrowLeftRight /> {converted ? "Zurück zu Tokens" : "In Trait-Rolls umrechnen"}
          </Button>
        </div>
        {have && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Have label="Raid-Tokens" value={num(have.raid)} note={`reicht für ${num(Math.floor(have.raid / RAID_TOKENS_PER_SPIN))} Spins`} />
            <Have label="Divine Guarantee" value={have.divine === undefined ? "?" : num(have.divine)} note={`von ${num(PITY)} Rolls`} />
          </div>
        )}
      </div>
      <div className="mt-8">
        <PityField done={since} paid={converted ? Math.min(rolls, PITY - since) : 0} />
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {since > 0 && <span className="flex items-center gap-2"><Mark color="var(--raid)" /> {num(since)} schon gemacht</span>}
          <span className="flex items-center gap-2"><Mark color="#fff" /> {num(rolls)} mit deinen Tokens</span>
          <span className="flex items-center gap-2"><Mark color="#55555c" /> {num(Math.max(0, open))} fehlen</span>
          {hours > 0 && <span className="sm:ml-auto">Bei {num(perHour)} Tokens pro Stunde noch etwa {num(Math.max(1, hours))} h Infinite</span>}
        </div>
      </div>
    </Frame>
  )
}
