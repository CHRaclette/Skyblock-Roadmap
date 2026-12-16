import { cn } from "@/lib/utils"

const TICK = "pointer-events-none absolute size-2.5 border-foreground/70"

/** Dashed box with a mark in every corner. */
export function Frame({ className, children, ...props }: React.ComponentProps<"section">) {
  return (
    <section className={cn("frame", className)} {...props}>
      <i aria-hidden className={cn(TICK, "-top-px -left-px border-t border-l")} />
      <i aria-hidden className={cn(TICK, "-top-px -right-px border-t border-r")} />
      <i aria-hidden className={cn(TICK, "-bottom-px -left-px border-b border-l")} />
      <i aria-hidden className={cn(TICK, "-right-px -bottom-px border-r border-b")} />
      {children}
    </section>
  )
}

export function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <h2 className="text-2xl font-light tracking-tight sm:text-3xl">{title}</h2>
      {children}
    </div>
  )
}

export function Mark({ color, className }: { color: string; className?: string }) {
  return <i aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: color }} />
}
