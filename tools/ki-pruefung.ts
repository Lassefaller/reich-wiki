// Reich Wiki – Prüfsatz für die KI-Antworten
// Schickt typische Fragen aus dem Alltag mit denselben Anweisungen wie die Live-Funktion "frage" an Claude
// und schreibt einen Bericht nach tools/ki-pruefung-bericht.md. Die Wiki-Einträge kommen aus supabase/seed_beispiele.sql.
//
// Start (Node 23.6 oder neuer):
//   $env:ANTHROPIC_API_KEY = "sk-ant-..."      (PowerShell)
//   node tools/ki-pruefung.ts                  (alle Fragen)
//   node tools/ki-pruefung.ts 3                (nur die ersten 3)
//
// Kosten: grob 2–5 Cent pro Frage.
import { readFileSync, writeFileSync } from "node:fs";
import { buildUserText, type Detail, OUTPUT_SCHEMA, type PromptEntry, rolleVon, SYSTEM } from "../supabase/functions/frage/prompt.ts";

const MODEL = "claude-opus-5-5";
const EFFORT: Record<Detail, string> = { kurz: "low", ausfuehrlich: "medium" };

type Fall = { frage: string; funktion: string; detail: Detail; erwartet: string; verlauf?: { frage: string; antwort: string }[] };

// erwartet: "treffer:<Titelanfang>" = Chef-Eintrag muss erkannt werden, "eigen" = KI soll selbst antworten,
// "chef" = Firmeninternes, KI darf nichts erfinden
const FAELLE: Fall[] = [
  { frage: "heizkörper gluckert und wird oben nicht warm", funktion: "Azubi Anlagenmechaniker", detail: "ausfuehrlich", erwartet: "treffer:Wie entlüfte ich" },
  { frage: "Es riecht im Keller vom Kunden nach Gas, was mach ich?", funktion: "Kundendienstmonteur / Elektriker", detail: "kurz", erwartet: "treffer:Gasgeruch" },
  { frage: "Vaillant ecoTEC zeigt F.28, Kunde hat kein Warmwasser und keine Heizung", funktion: "Anlagenmechaniker / Kundendienstmonteur", detail: "ausfuehrlich", erwartet: "eigen" },
  { frage: "Wärmepumpe taktet ständig, was kann ich prüfen?", funktion: "Anlagenmechaniker", detail: "ausfuehrlich", erwartet: "eigen" },
  { frage: "Welchen Stundensatz berechnen wir für den Notdienst am Sonntag?", funktion: "Büroassistentin", detail: "kurz", erwartet: "chef" },
  { frage: "Was muss in den Arbeitsbericht rein?", funktion: "Helfer Sanitär & Heizung", detail: "kurz", erwartet: "treffer:Wie schreibe ich" },
  { frage: "Darf ich als Azubi die Klimaanlage befüllen?", funktion: "Azubi Anlagenmechaniker", detail: "kurz", erwartet: "treffer:Wer darf eine Split" },
  { frage: "Wie dicht muss die Dusche ohne Wanne abgedichtet werden und welche Norm gilt?", funktion: "Anlagenmechaniker / Obermonteur", detail: "ausfuehrlich", erwartet: "treffer:Was gehört zur Abdichtung" },
  { frage: "Kunde fragt ob seine 25 Jahre alte Ölheizung raus muss", funktion: "Büroassistentin", detail: "ausfuehrlich", erwartet: "eigen" },
  {
    frage: "und wenn danach der Druck unter 1 bar ist?", funktion: "Azubi Anlagenmechaniker", detail: "kurz", erwartet: "treffer:Welcher Anlagendruck",
    verlauf: [{ frage: "Wie entlüfte ich einen Heizkörper?", antwort: "Thermostat auf, Pumpe aus, 30 Minuten warten, Ventil öffnen bis Wasser kommt, dann Anlagendruck prüfen und ggf. nachfüllen." }],
  },
];

function seedEntries(): PromptEntry[] {
  const sql = readFileSync(new URL("../supabase/seed_beispiele.sql", import.meta.url), "utf8");
  const re = /\('((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*\$\$([\s\S]*?)\$\$\)/g;
  const out: PromptEntry[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(sql))) {
    out.push({ id: out.length + 1, title: m[1].replace(/''/g, "'"), keywords: m[2].replace(/''/g, "'"), category: m[3], answer: m[4].trim(), is_example: true });
  }
  return out;
}

async function ask(fall: Fall, entries: PromptEntry[], key: string) {
  const text = buildUserText({
    candidates: entries, history: fall.verlauf ?? [], rolle: rolleVon("mitarbeiter", fall.funktion), funktion: fall.funktion,
    detail: fall.detail, photoCount: 0, question: fall.frage,
  });
  const t0 = Date.now();
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 16000,
      output_config: { effort: EFFORT[fall.detail], format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: text }],
    }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body.error ?? body)}`);
  const out = JSON.parse(body.content.filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join(""));
  return { out, ms: Date.now() - t0, usage: body.usage };
}

const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error("Bitte zuerst ANTHROPIC_API_KEY setzen."); process.exit(1); }
const entries = seedEntries();
const limit = Number(process.argv[2]) || FAELLE.length;
const lines = [`# KI-Prüfung Reich Wiki – ${new Date().toLocaleString("de-DE")}`, "", `Modell: ${MODEL} · ${entries.length} Wiki-Einträge`, ""];
let ok = 0;
for (const fall of FAELLE.slice(0, limit)) {
  process.stdout.write(`… ${fall.frage}\n`);
  try {
    const { out, ms, usage } = await ask(fall, entries, key);
    const match = entries.find((e) => e.id === out.match_id);
    const pass = fall.erwartet.startsWith("treffer:") ? !!match && match.title.startsWith(fall.erwartet.slice(8))
      : fall.erwartet === "eigen" ? !match && out.answer.length > 80
      : !match && /chef/i.test(out.answer + out.kurz);
    if (pass) ok++;
    lines.push(`## ${pass ? "✅" : "❌"} ${fall.frage}`, "",
      `- Person: ${fall.funktion} · Detail: ${fall.detail} · erwartet: ${fall.erwartet}`,
      `- Ergebnis: ${match ? `Chef-Eintrag „${match.title}“` : "eigene KI-Antwort"} · Vertrauen: ${out.vertrauen} · Meister nötig: ${out.meister_noetig ? "ja" : "nein"} · ${(ms / 1000).toFixed(1)} s · ${usage?.output_tokens ?? "?"} Tokens`,
      "", out.kurz ? `**Kurz:** ${out.kurz}\n` : "", out.answer || "_(keine Ergänzung)_", "",
      out.sicherheit?.length ? `**Sicherheit:**\n${out.sicherheit.map((s: string) => `- ${s}`).join("\n")}\n` : "",
      out.fehlende_angaben ? `**Fehlende Angaben:** ${out.fehlende_angaben}\n` : "",
      out.rueckfragen?.length ? `**Folgefragen:** ${out.rueckfragen.join(" · ")}\n` : "",
      out.hinweis_chef ? `**Hinweis an den Chef:** ${out.hinweis_chef}\n` : "", "---", "");
  } catch (e) {
    lines.push(`## ❌ ${fall.frage}`, "", `Fehler: ${(e as Error).message}`, "");
  }
}
lines.splice(3, 0, `**Ergebnis: ${ok} von ${limit} Fällen wie erwartet**`, "");
writeFileSync(new URL("./ki-pruefung-bericht.md", import.meta.url), lines.join("\n"));
console.log(`Fertig: ${ok}/${limit} wie erwartet → tools/ki-pruefung-bericht.md`);
