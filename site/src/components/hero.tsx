import DecryptedText from "@/components/bits/DecryptedText"
import DotField from "@/components/bits/DotField"
import { Badge } from "@/components/ui/badge"
import { ago, type Live, MODES, type Mode, useNow } from "@/lib/data"
import { cn } from "@/lib/utils"

const FRESH = 15 * 60 // a sign of life comes every 4 min, GitHub keeps files for up to 5

export function Hero({ live }: { live: Live | null }) {
  const t = useNow(1)
  const left = 3600 - (Math.floor(t) % 3600)
  const age = live ? t - live.t : 0
  const on = !!live && age < FRESH && live.state !== "stopped"
  const title = !live ? "Raid-Stats" : !on ? (live.state === "stopped" ? "Gestoppt" : "Offline")
    : live.state === "run" ? `${MODES[live.mode as Mode] ?? "Ein Run"} läuft` : "Zwischen zwei Runs"
  const mins = live?.since ? Math.max(0, Math.round((live.t - live.since) / 60)) : 0

  return (
    <header className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(#000,#000_55%,transparent)]">
        <DotField dotSpacing={11} dotRadius={1.5} gradientFrom="#ffffff" gradientTo="#7a68ff" gradientAngle={120} baseOpacity={0.3}
          waveAmplitude={7} speed={0.5} glowColor="#7a68ff" glowIntensity={0.35} cursorRadius={210} bulgeStrength={34}
          maxDevicePixelRatio={1.75} />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_52%_at_50%_44%,#000_35%,transparent)]" />
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-5">
        <span className="font-mono text-sm font-medium">Nocturne</span>
        <Badge variant="outline" className="gap-2 bg-black/70 font-mono">
          <i aria-hidden className={cn("size-1.5 rounded-full", on ? "animate-pulse bg-emerald-400" : "bg-muted-foreground")} />
          {on ? "Online" : live ? "Offline" : "Verbinden"}
        </Badge>
      </div>
      <div className="mx-auto max-w-5xl px-5 pt-16 pb-12 text-center sm:pt-24">
        <h1 className="text-5xl font-light tracking-tighter text-balance sm:text-7xl">
          <DecryptedText key={title} text={title} animateOn="view" sequential speed={35} />
        </h1>
        <p className="mt-5 text-muted-foreground">
          {on && mins > 0 ? `Seit ${mins} min dran. ` : !on && live ? `Zuletzt gesehen ${ago(age)}. ` : ""}
          Nächster Raid in{" "}
          <span className="font-mono text-foreground tabular-nums">
            {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </span>
        </p>
        {live?.img && (
          <figure className="mx-auto mt-10 max-w-2xl border bg-card p-1.5 text-left">
            <img src={live.img} width={640} height={344} alt="Letztes Bild aus dem Spiel"
              className={cn("block aspect-[640/344] w-full object-cover", !on && "brightness-50 grayscale")} />
            <figcaption className="px-1.5 pt-2 pb-1 font-mono text-xs text-muted-foreground">Bild {ago(age)}, Namen unkenntlich</figcaption>
          </figure>
        )}
      </div>
    </header>
  )
}
