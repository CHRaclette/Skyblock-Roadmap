# SensLab: Website mit KI-Coach, Login und Datenbank

**Aufbau**

```
Browser ──▶ Railway (server.js) ──▶ Claude API      (KI-Coach, dein API-Key bleibt auf dem Server)
   │             └─ liefert docs/ aus
   └──────▶ Supabase                                  (Login mit Discord oder E-Mail, Tabelle "tests")
```

| Datei | Wofür |
|---|---|
| `docs/index.html` | Die App: Flicktest, Screenshots, Mikro-Analyse, KI-Coach, persönliches Modell, Login |
| `server.js` | Express-Server: Website, `/config.js` (Supabase-Daten), `/api/coach` (prüft Login, Tageslimit, ruft Claude) |
| `schema.sql` | Tabelle `tests` mit Row Level Security: jeder sieht nur seine eigenen Tests |
| `docs/config.js` | Supabase-Daten für GitHub Pages (auf Railway ersetzt der Server diese Datei) |
| `.env.example` | Vorlage für die Umgebungsvariablen |
| `docs/manifest.webmanifest`, `docs/sw.js` | Macht die Website als App installierbar |

Ohne Login funktioniert alles ausser dem Coach, der Verlauf liegt dann nur im Browser.
Mit Login wird jeder gespeicherte Test samt allen einzelnen Flicks in Supabase abgelegt.
Diese Daten kannst du später für bessere Modelle nutzen.

---

## GitHub Pages (läuft schon, ohne KI-Coach)

Das Repo ist so aufgebaut, dass GitHub Pages den Ordner `docs/` direkt ausliefert
(*Settings → Pages → Deploy from a branch → main / docs*).
GitHub Pages hat keinen Server, deshalb ist der KI-Coach dort ausgeblendet. Alles andere läuft.

**Login und Cloud-Verlauf auf GitHub Pages:** Mach Schritt 1 (Supabase) unten, trag dann
Project URL und Publishable key in `docs/config.js` ein und pushe. In Supabase unter
*Authentication → URL Configuration* die Pages-Adresse als Site URL und Redirect URL eintragen,
z. B. `https://chraclette.github.io/senslab/`.

**Coach dazu:** Dasselbe Repo auf Railway deployen (Schritte 2 bis 5). Dann läuft die volle Version dort.

## 1. Supabase einrichten (ca. 10 Min.)

1. Auf <https://supabase.com> ein neues Projekt anlegen, Region in Europa (z. B. Frankfurt).
2. **SQL Editor** → Inhalt von `schema.sql` einfügen → **Run**.
3. **Project Settings → API Keys**: Notier dir die **Project URL** und den **Publishable key** (`sb_publishable_...`).
   Den *Secret key* brauchst du hier nicht. Gib ihn nie in den Browser.
4. **Login per E-Mail** funktioniert sofort. Der eingebaute Mailversand von Supabase schafft aber nur wenige Mails pro Stunde.
   Hast du mehr Nutzer, trag unter *Authentication → Emails → SMTP* einen eigenen Anbieter ein (z. B. Resend).
5. **Login per Discord** (optional, passt zu deinem Bot):
   - <https://discord.com/developers/applications> → neue Application (oder die deines Bots) → **OAuth2**
   - Redirect hinzufügen: `https://DEIN-PROJEKT.supabase.co/auth/v1/callback`
   - Client ID und Client Secret kopieren → Supabase **Authentication → Sign In / Providers → Discord** aktivieren und einfügen.

## 2. Claude-API-Key holen

<https://console.anthropic.com> → Guthaben laden → *API Keys* → Key erstellen.
Setz unbedingt ein **monatliches Ausgabenlimit**. Zusätzlich begrenzt `server.js` jeden Nutzer auf
25 Coach-Antworten pro Tag (`COACH_PER_DAY`).

## 3. Auf GitHub hochladen

Neues Repo, z. B. `senslab`, und diesen Ordner hochladen. `node_modules` und `.env` lässt die `.gitignore` automatisch weg.

```bash
git init && git add . && git commit -m "SensLab"
git branch -M main
git remote add origin https://github.com/DEIN-NAME/senslab.git
git push -u origin main
```

## 4. Auf Railway deployen

1. <https://railway.com> → **New Project → Deploy from GitHub repo** → `senslab` wählen.
   Railway erkennt Node selbst und führt `npm install` und `npm start` aus.
2. Im Service → **Variables**: `ANTHROPIC_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` eintragen.
3. **Settings → Networking → Generate Domain**. Du bekommst z. B. `senslab-production.up.railway.app`.
   Eine eigene Domain kannst du dort auch verbinden.
4. Jeder Push auf `main` deployt automatisch neu.

## 5. Supabase mit der Domain verbinden

Supabase → **Authentication → URL Configuration**:
- **Site URL**: deine Railway-Adresse, z. B. `https://senslab-production.up.railway.app`
- **Redirect URLs**: dieselbe Adresse und `http://localhost:3000` zum lokalen Testen

Ohne diesen Schritt landen Login-Links im Nichts.

## 6. Testen

Seite öffnen → *Anmelden* → Flicktest → *Speichern* → *Auswertung starten*.
Im Supabase-Dashboard unter *Table Editor → tests* siehst du die gespeicherten Tests.

---

## Lokal entwickeln

```bash
npm install
cp .env.example .env      # Werte eintragen
npm run dev               # http://localhost:3000
```

## Als App installieren

Sobald die Seite auf Railway läuft: in Chrome oder Edge auf *App installieren* in der Adressleiste klicken.
Am Handy *Zum Startbildschirm*, dort gehen aber nur die Screenshots (der Flicktest braucht eine Maus).

## Später

- **Videos analysieren:** Ein zweiter Endpunkt in `server.js` nimmt Clips an und speichert sie in Supabase Storage.
  Die Auswertung (Fadenkreuz-Bewegung herausmessen) kann als eigener Python-Service auf Railway laufen.
- **Discord-Bot:** Er kann mit dem *Secret key* direkt in die Tabelle `tests` schreiben oder daraus lesen.
  Dafür bräuchte die Tabelle eine Spalte mit der Discord-ID. Supabase speichert sie beim Discord-Login in `auth.users`.
- **Bezahlung** wie bei Sensito: Stripe Checkout und eine Spalte `plan` pro Nutzer.
  Dann brauchst du auch ein Impressum und eine Datenschutzerklärung.
