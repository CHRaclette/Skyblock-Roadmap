# Nocturne Raid-Stats

Belohnungen aus Raids, Speed Raids und Infinite, live mitgezählt:
[chraclette.github.io/Skyblock-Roadmap](https://chraclette.github.io/Skyblock-Roadmap/)

| Wo | Was |
|---|---|
| `site/` | Die Seite: React, Vite, Tailwind, [shadcn/ui](https://ui.shadcn.com) und [React Bits](https://reactbits.dev). Jeder Push auf `main` baut und veröffentlicht sie. |
| Branch `stats-data` | `stats.json` (Zahlen) und `live.json` (was gerade läuft, mit kleinem Bild). Wird laufend überschrieben, bitte nichts anderes hineinlegen. |
| `site/public/stats.json` | Ältere Kopie der Zahlen, falls der Branch nicht erreichbar ist. |

Lokal starten: `cd site && npm install && npm run dev`

Frühere Projekte aus diesem Repo liegen in eigenen Branches: SensLab in `senslab-backup`,
die Roadmap in `roadmap-backup`, die Mod in `skyanimations`.
