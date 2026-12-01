// Reich Wiki – Funktion "frage"
// Grundsatz: Die Antwort vom Chef kommt immer zuerst. Die KI ergänzt nur – oder antwortet, wenn es keine Chef-Antwort gibt.
// 1. sucht passende Einträge im Wiki (bei Nachfragen auch mit dem Gesprächsverlauf)
// 2. (fast) dieselbe Frage wie ein Eintrag  -> Antwort des Chefs, ohne KI
// 3. sonst prüft Claude die Einträge (und Fotos):
//    - passt ein Eintrag  -> Antwort des Chefs + ggf. Ergänzung der KI darunter
//    - passt keiner       -> strukturierte KI-Antwort; die Frage landet beim Chef unter "Offene Fragen"
// Die Antwort wird auf die fragende Person abgestimmt (Azubi, Monteur, Büro) und auf die gewünschte Detailstufe.
// Ohne KI (Demo, Tageslimit, Störung) entscheidet der Suchwert, ob ein Eintrag passt.
// Jede Frage wird ohne Namen protokolliert (Statistik).
import Anthropic from "npm:@anthropic-ai/sdk@1.3.0";
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { findDemoAnswer } from "./demo.ts";
import { buildUserText, type Detail, OUTPUT_SCHEMA, rolleVon, SYSTEM } from "./prompt.ts";

const MODEL = "claude-opus-5-5";
// Gründlichkeit je Detailstufe: "kurz" für die schnelle Antwort auf der Baustelle, "ausfuehrlich" für Erklärungen
const EFFORT: Record<Detail, "low" | "medium" | "high"> = { kurz: "low", ausfuehrlich: "low" }; // Test 01.12.: "medium" brauchte 20–27 s, "low" ist deutlich schneller bei gleicher Qualität
const EXACT_MATCH_SIMILARITY = 0.85; // so gut wie dieselbe Frage wie der Titel -> Chef-Antwort ohne KI
// Ohne KI (Demo, Tageslimit, Störung) gilt der beste Eintrag als passend, wenn die Suche ihn sicher genug findet.
// Werte aus einem Prüfsatz mit 44 Alltagsfragen: 27 von 29 Chef-Antworten gefunden, 0 von 15 falsch angezeigt.
// relevanz = gewichteter Anteil der Suchbegriffe im Eintrag (0..1), gewicht = Aussagekraft der Treffer in Titel/Stichworten
const MATCH_RULES = [
  { relevanz: 0.75, gewicht: 1.5 }, // fast alle Begriffe passen, mindestens ein aussagekräftiger im Titel/Stichwort
  { relevanz: 0.65, gewicht: 2.0 }, // die meisten Begriffe passen, mehrere aussagekräftige im Titel/Stichwort
];
const LIKELY_MATCH_SCORE = 1.0;      // bisherige Volltext-Bewertung als zusätzliche Absicherung
const LIKELY_MATCH_SIMILARITY = 0.6; // oder ab dieser Titel-Ähnlichkeit
const MAX_AI_CALLS_PER_DAY = 40;     // Kostenbremse pro Person (alle KI-Aufrufe, auch Ergänzungen)
const MAX_PHOTOS = 3;
const MAX_HISTORY = 3;               // so viele frühere Fragen/Antworten gehen bei Nachfragen mit
const CANDIDATES = 10;               // so viele Wiki-Einträge bekommt die KI zum Prüfen
const PHOTO_BUCKET = "fragen-fotos";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

type AiOut = {
  match_id: number; kurz: string; answer: string; sicherheit: string[]; meister_noetig: boolean; rueckfragen: string[];
  vertrauen: "hoch" | "mittel" | "niedrig"; fehlende_angaben: string; quellen_ids: number[]; related_ids: number[]; hinweis_chef: string;
};

type Entry = {
  id: number; title: string; answer: string; category_id: number | null; category: string | null; keywords: string;
  attachments: unknown; is_example: boolean; updated_at: string; score: number; title_sim: number;
  relevanz: number; gewicht: number;
};

type Turn = { frage: string; antwort: string };

function norm(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function toBase64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function cleanList(a: unknown, max: number, maxLen: number) {
  return (Array.isArray(a) ? a : []).map((x) => String(x ?? "").trim()).filter(Boolean).slice(0, max).map((x) => x.slice(0, maxLen));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  // Wer fragt?
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: userData } = await admin.auth.getUser(token);
  const user = userData?.user;
  if (!user) return json({ error: "nicht_angemeldet" }, 401);
  const { data: profile } = await admin.from("profiles").select("id, active, role, must_change_password, display_name").eq("id", user.id).maybeSingle();
  if (!profile?.active) return json({ error: "zugang_gesperrt" }, 403);
  if (profile.must_change_password) return json({ error: "passwort_aendern" }, 403);

  let question = "";
  let photoPaths: string[] = [];
  let detail: Detail = "ausfuehrlich";
  let funktion = "";
  let history: Turn[] = [];
  try {
    const body = await req.json();
    question = String(body?.question ?? "").trim().replace(/\s+/g, " ");
    if (Array.isArray(body?.photos)) photoPaths = body.photos.map((p: unknown) => String(p ?? ""));
    if (body?.detail === "kurz") detail = "kurz";
    funktion = String(body?.funktion ?? "").slice(0, 80);
    if (Array.isArray(body?.verlauf)) {
      history = body.verlauf.slice(-MAX_HISTORY).map((t: { frage?: unknown; antwort?: unknown }) => ({
        frage: String(t?.frage ?? "").slice(0, 600), antwort: String(t?.antwort ?? "").slice(0, 2500),
      })).filter((t: Turn) => t.frage);
    }
  } catch { /* leer */ }
  if (question.length < 3) return json({ error: "frage_zu_kurz" }, 400);
  if (question.length > 1000) question = question.slice(0, 1000);
  // Fotos nur aus dem eigenen Ordner, höchstens 3
  photoPaths = [...new Set(photoPaths)].filter((p) => p.startsWith(`${user.id}/`) && !p.includes("..")).slice(0, MAX_PHOTOS);
  const hasPhotos = photoPaths.length > 0;
  const isFollowUp = history.length > 0;
  const rolle = rolleVon(profile.role, funktion);
  // Namen für die Antwort: „frag Sohel“ statt „frag den Chef“
  const { data: chefs } = await admin.from("profiles").select("display_name").eq("role", "chef").eq("active", true).order("created_at").limit(1);
  const vorname = (n?: string | null) => (n ?? "").trim().split(/\s+/)[0] || "";
  const namen = { frager: vorname(profile.display_name), chef: vorname(chefs?.[0]?.display_name) };

  const log = async (result: "wiki" | "ki" | "keine", entry?: Entry | null, questionId?: number | null) => {
    const { error } = await admin.from("ask_log").insert({
      result, entry_id: entry?.id ?? null, category_id: entry?.category_id ?? null, question_id: questionId ?? null, has_photos: hasPhotos,
    });
    if (error) console.error("ask_log", error);
  };
  // Nachfragen landen mit Bezug beim Chef, damit er sie versteht
  const chefText = isFollowUp ? `${question}\n\n(Nachfrage zu: „${history[history.length - 1].frage}“)` : question;
  const storeQuestion = async (aiAnswer: string | null) => {
    const { data, error } = await admin.from("questions")
      .insert({ question: chefText.slice(0, 1000), asked_by: user.id, ai_answer: aiAnswer, photos: photoPaths }).select("id").single();
    if (error) console.error("questions insert", error);
    return data?.id ?? null;
  };

  // 1) Suche im Wiki – bei Nachfragen zusätzlich mit der vorherigen Frage, damit „und bei Fußbodenheizung?“ das Thema findet
  const search = async (q: string) => {
    const { data, error } = await admin.rpc("search_entries", { q, max_results: CANDIDATES });
    if (error) console.error("search_entries", error);
    return (data as Entry[]) ?? [];
  };
  let candidates = await search(question);
  if (isFollowUp) {
    const ctx = await search(`${history[history.length - 1].frage} ${question}`);
    const seen = new Set(candidates.map((c) => c.id));
    candidates = [...candidates, ...ctx.filter((c) => !seen.has(c.id))].slice(0, CANDIDATES);
  }
  const byId = new Map(candidates.map((e) => [e.id, e]));
  const top = candidates[0];
  const sameTitle = !!top && norm(top.title) === norm(question);
  const exact = top && !hasPhotos && !isFollowUp && (sameTitle || top.title_sim >= EXACT_MATCH_SIMILARITY) ? top : null;
  const likely = top && !isFollowUp && (sameTitle || top.score >= LIKELY_MATCH_SCORE || top.title_sim >= LIKELY_MATCH_SIMILARITY ||
    MATCH_RULES.some((r) => (top.relevanz ?? 0) >= r.relevanz && (top.gewicht ?? 0) >= r.gewicht)) ? top : null;
  const others = (e: Entry) => candidates.filter((c) => c.id !== e.id).slice(0, 3);

  // Antwort des Chefs (+ ggf. Ergänzung der KI). Die Frage ist damit beantwortet – Fotos werden nicht mehr gebraucht.
  const chefAnswer = async (entry: Entry, related: Entry[], via: string, supplement: string | null,
                            opts: { demo?: boolean; note?: string; extra?: Partial<AiOut> } = {}) => {
    await log("wiki", entry);
    if (hasPhotos) await admin.storage.from(PHOTO_BUCKET).remove(photoPaths);
    const x = opts.extra ?? {};
    return json({
      type: "entry", entry, related, via, supplement: supplement || null, supplement_demo: !!opts.demo, note: opts.note ?? null,
      sicherheit: cleanList(x.sicherheit, 4, 300), rueckfragen: cleanList(x.rueckfragen, 3, 90), meister_noetig: !!x.meister_noetig,
    });
  };

  // 2) (Fast) dieselbe Frage -> direkt die Antwort des Chefs
  if (exact) return chefAnswer(exact, others(exact), "suche", null);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");

  // Demo-Modus (ohne Claude-Schlüssel): Chef-Antwort nach Suchwert, vorbereitete Demo-KI als Ergänzung bzw. Antwort
  if (!apiKey) {
    const demo = findDemoAnswer(isFollowUp ? `${history[history.length - 1].frage} ${question}` : question);
    if (likely) {
      return chefAnswer(likely, others(likely), "suche", demo?.answer ?? null,
        { demo: !!demo, note: hasPhotos ? "fotos_demo" : demo ? undefined : "ki_demo", extra: demo ? { rueckfragen: demo.rueckfragen } : {} });
    }
    if (demo) {
      const id = await storeQuestion(demo.answer);
      await log("ki", null, id);
      return json({
        type: "ai", demo: true, answer: demo.answer, kurz: demo.kurz, sicherheit: demo.sicherheit, rueckfragen: demo.rueckfragen,
        meister_noetig: demo.meister_noetig, vertrauen: "mittel", fehlende_angaben: "", quellen: [], related: candidates.slice(0, 3), question_id: id,
      });
    }
    const id = await storeQuestion(null);
    await log("keine", null, id);
    return json({ type: "none", question_id: id, related: candidates.slice(0, 3), reason: "ki_demo" });
  }

  // Kostenbremse: zählt alle KI-Aufrufe der letzten 24 Stunden
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count: used } = await admin.from("ki_nutzung").select("id", { count: "exact", head: true })
    .eq("user_id", user.id).gte("created_at", since);
  if ((used ?? 0) >= MAX_AI_CALLS_PER_DAY) {
    if (likely) return chefAnswer(likely, others(likely), "suche", null, { note: "tageslimit" });
    const id = await storeQuestion(null);
    await log("keine", null, id);
    return json({ type: "none", question_id: id, related: candidates.slice(0, 3), reason: "tageslimit" });
  }
  await admin.from("ki_nutzung").insert({ user_id: user.id });
  await admin.from("ki_nutzung").delete().lt("created_at", new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString());

  // Fotos laden (aus dem privaten Speicher)
  const images: { type: "image"; source: { type: "base64"; media_type: string; data: string } }[] = [];
  for (const p of photoPaths) {
    const { data: blob, error } = await admin.storage.from(PHOTO_BUCKET).download(p);
    if (error || !blob) { console.error("foto laden", p, error); continue; }
    const type = /^image\/(jpeg|png|webp)$/.test(blob.type) ? blob.type : "image/jpeg";
    images.push({ type: "image", source: { type: "base64", media_type: type, data: toBase64(new Uint8Array(await blob.arrayBuffer())) } });
  }

  // 3) Claude fragen
  const text = buildUserText({ candidates, history, rolle, funktion, detail, photoCount: images.length, question, namen });

  try {
    const client = new Anthropic({ apiKey });
    const msg = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: EFFORT[detail], format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: [...images, { type: "text", text }] }],
      // deno-lint-ignore no-explicit-any
    } as any);

    if (msg.stop_reason === "refusal") {
      if (likely) return chefAnswer(likely, others(likely), "suche", null);
      const id = await storeQuestion(null);
      await log("keine", null, id);
      return json({ type: "none", question_id: id, related: candidates.slice(0, 3), reason: "ki_abgelehnt" });
    }
    const out = JSON.parse(msg.content.filter((b: { type: string }) => b.type === "text")
      .map((b: { type: string; text?: string }) => b.text ?? "").join("")) as AiOut;

    const match = out.match_id ? byId.get(out.match_id) : undefined;
    const related = (out.related_ids || []).map((id) => byId.get(id)).filter((e): e is Entry => !!e && e.id !== match?.id).slice(0, 3);
    const quellen = (out.quellen_ids || []).map((id) => byId.get(id)).filter((e): e is Entry => !!e)
      .slice(0, 4).map((e) => ({ id: e.id, title: e.title, category: e.category }));
    const answer = (out.answer || "").trim();
    // Hinweis an den Chef (z. B. veralteter Eintrag) – nur der Chef kann ihn lesen
    const saveHint = async (entryId: number | null, questionId: number | null) => {
      const h = (out.hinweis_chef || "").trim();
      if (!h) return;
      const { error } = await admin.from("ki_hinweise").insert({ entry_id: entryId, question_id: questionId, hinweis: h.slice(0, 1000) });
      if (error) console.error("ki_hinweise", error);
    };
    if (match) {
      await saveHint(match.id, null);
      return chefAnswer(match, related, "ki", answer || null, { extra: out });
    }

    const id = await storeQuestion(answer || null);
    await saveHint(quellen[0]?.id ?? null, id);
    await log(answer ? "ki" : "keine", null, id);
    if (!answer) return json({ type: "none", question_id: id, related, reason: "keine_antwort" });
    return json({
      type: "ai", answer, kurz: (out.kurz || "").trim(), sicherheit: cleanList(out.sicherheit, 4, 300),
      rueckfragen: cleanList(out.rueckfragen, 3, 90), meister_noetig: !!out.meister_noetig,
      vertrauen: ["hoch", "mittel", "niedrig"].includes(out.vertrauen) ? out.vertrauen : "mittel",
      fehlende_angaben: (out.fehlende_angaben || "").trim(), quellen, related, question_id: id,
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.error("Claude: rate limit");
    else if (err instanceof Anthropic.AuthenticationError) console.error("Claude: API-Schlüssel ungültig");
    else if (err instanceof Anthropic.APIError) console.error("Claude API", err.status, err.message);
    else console.error("frage", err);
    // Ohne KI trotzdem die Chef-Antwort zeigen, wenn die Suche eine gute gefunden hat
    if (likely) return chefAnswer(likely, others(likely), "suche", null, { note: "ki_fehler" });
    const id = await storeQuestion(null);
    await log("keine", null, id);
    return json({ type: "none", question_id: id, related: candidates.slice(0, 3), reason: "ki_fehler" });
  }
});
