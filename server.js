// SensLab-Server für Railway: liefert die Website aus und betreibt den KI-Coach.
// Konto und Verlauf laufen über Supabase (Login, Datenbank), der Coach über die Claude API.
import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const {
  PORT = 3000,
  ANTHROPIC_API_KEY,
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  COACH_MODEL = 'claude-sonnet-5-5',
  COACH_PER_DAY = '25'          // Coach-Antworten pro Nutzer und Tag
} = process.env;

for (const [k, v] of Object.entries({ ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY })) {
  if (!v) console.warn(`Achtung: Umgebungsvariable ${k} fehlt.`);
}

const SYSTEM = `Du bist der KI-Coach von SensLab, einem Tool zur Analyse der Maus-Sensitivity in Valorant.
Beantworte nur Fragen zu Aim, Maus, Sensitivity, Valorant und Aim-Training.
Bei anderen Themen sag in einem Satz, dass du nur beim Aim hilfst.`;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

// Öffentliche Supabase-Daten für den Browser (der Publishable Key darf öffentlich sein, RLS schützt die Daten)
app.get('/config.js', (req, res) => {
  res.type('application/javascript').set('Cache-Control', 'no-store')
    .send(`window.SENSLAB_CONFIG=${JSON.stringify({ supabaseUrl: SUPABASE_URL || '', supabaseKey: SUPABASE_PUBLISHABLE_KEY || '', coach: !!ANTHROPIC_API_KEY })};`);
});

// Prüft das Login-Token bei Supabase und gibt den Nutzer zurück
async function userFromToken(token) {
  if (!token || !SUPABASE_URL) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, authorization: `Bearer ${token}` }
  });
  return r.ok ? r.json() : null;
}

// Einfaches Tageslimit pro Nutzer (im Speicher; Railway läuft mit einer Instanz, Neustart setzt es zurück)
const usage = new Map();
function overLimit(userId) {
  const day = new Date().toISOString().slice(0, 10);
  const u = usage.get(userId);
  const count = u && u.day === day ? u.count + 1 : 1;
  usage.set(userId, { day, count });
  return count > Number(COACH_PER_DAY);
}

function validMessages(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > 14) return false;
  let chars = 0;
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (!m || typeof m.content !== 'string' || m.role !== (i % 2 === 0 ? 'user' : 'assistant')) return false;
    chars += m.content.length;
  }
  return chars <= 40000;
}

app.post('/api/coach', async (req, res) => {
  try {
    const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const user = await userFromToken(token);
    if (!user) return res.status(401).json({ error: 'Nicht angemeldet' });
    if (overLimit(user.id)) return res.status(429).json({ error: 'Tageslimit erreicht' });

    const messages = (req.body?.messages || []).map(m => ({ role: m?.role, content: m?.content }));
    if (!validMessages(messages)) return res.status(400).json({ error: 'Ungültige Anfrage' });

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model: COACH_MODEL, max_tokens: 900, system: SYSTEM, messages })
    });
    if (r.status === 429) return res.status(429).json({ error: 'Claude ist ausgelastet' });
    if (!r.ok) {
      console.error('Claude API', r.status, await r.text());
      return res.status(502).json({ error: 'Coach nicht erreichbar' });
    }
    const data = await r.json();
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
    res.json({ text });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Serverfehler' });
  }
});

app.use(express.static(path.join(dir, 'docs'), { extensions: ['html'] }));

app.listen(PORT, () => console.log(`SensLab läuft auf Port ${PORT}`));
