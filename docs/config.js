// Statische Einstellungen für GitHub Pages.
// Trag hier deine Supabase-Daten ein, dann funktionieren Login und Verlauf in der Cloud.
// Der Publishable Key darf öffentlich sein (Row Level Security schützt die Daten).
// Auf Railway wird diese Datei vom Server ersetzt (server.js, Route /config.js).
window.SENSLAB_CONFIG = {
  supabaseUrl: '',   // z. B. 'https://abcd1234.supabase.co'
  supabaseKey: '',   // z. B. 'sb_publishable_...'
  coach: false       // GitHub Pages hat keinen Server, also kein KI-Coach
};
