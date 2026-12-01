// Reich Wiki – baut aus den JSON-Dateien in supabase/daten/ die SQL-Datei supabase/seed_reich_wissen.sql
// und die Datei assets/vorschau-daten.js für vorschau.html.
// Start:  node tools/seed-bauen.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const dir = new URL("supabase/daten/", root);
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const seen = new Set();
const entries = [];
for (const f of files) {
  for (const e of JSON.parse(readFileSync(new URL(f, dir), "utf8"))) {
    const key = e.title.trim().toLowerCase();
    if (seen.has(key) || !e.title || !e.answer || !e.category) continue;
    seen.add(key);
    entries.push({ title: e.title.trim(), keywords: (e.keywords || "").trim(), category: e.category.trim(), answer: e.answer.trim() });
  }
}

const q = (s) => "'" + s.replace(/'/g, "''") + "'";
const dollar = (s) => { let tag = "$$"; let n = 0; while (s.includes(tag)) tag = `$t${++n}$`; return tag + s + tag; };
const sql = `-- =====================================================================
-- Reich Wiki – weitere Beispiel-Einträge (${entries.length} Stück), erzeugt mit: node tools/seed-bauen.mjs
-- Quellen: supabase/daten/*.json (Firmen-Website reich-haustechnik.de + Fachwissen)
-- Ausführen mit:  supabase db query --linked -f supabase/seed_reich_wissen.sql
-- Alle Einträge sind als "Beispiel" markiert; der Chef kann sie ändern oder löschen.
-- Schon vorhandene Titel werden übersprungen – die Datei kann mehrfach ausgeführt werden.
-- =====================================================================

insert into public.categories (name, sort) values ('Firma & Team', 5) on conflict (name) do nothing;

insert into public.entries (title, keywords, category_id, is_example, answer)
select v.title, v.keywords, c.id, true, v.answer
from (values
${entries.map((e) => `(${q(e.title)}, ${q(e.keywords)}, ${q(e.category)},\n${dollar(e.answer)})`).join(",\n")}
) as v(title, keywords, category, answer)
left join public.categories c on c.name = v.category
where not exists (select 1 from public.entries x where lower(x.title) = lower(v.title));
`;
writeFileSync(new URL("supabase/seed_reich_wissen.sql", root), sql);
writeFileSync(new URL("assets/vorschau-daten.js", root),
  "/* Reich Wiki – Beispiel-Einträge für vorschau.html, erzeugt mit: node tools/seed-bauen.mjs */\nwindow.REICH_VORSCHAU_EINTRAEGE = " +
  JSON.stringify(entries, null, 0).replace(/\},\{/g, "},\n{") + ";\n");
const perCat = {};
for (const e of entries) perCat[e.category] = (perCat[e.category] || 0) + 1;
console.log(`${entries.length} Einträge`, perCat);
