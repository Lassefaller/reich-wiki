# Reich Wiki – Architektur, Betrieb und Verkauf

Stand: 01.12.2026

## Kurzfassung

| Frage | Antwort |
|---|---|
| Wo liegt die Datenbank? | **Supabase** (Postgres), ein eigenes Projekt pro Kunde, Region **Frankfurt (EU)**. |
| Welche Schnittstelle zu Claude? | Die Supabase-Funktion **`frage`** ruft die **Claude Messages API** auf. Der API-Schlüssel liegt nur als Geheimnis in Supabase, nie im Browser. Ein MCP-Server ist **nicht nötig**. |
| Wie oft wird synchronisiert? | **Gar nicht – es gibt nichts zu synchronisieren.** Bei jeder Frage liest die Funktion die Einträge live aus der Datenbank. Speichert der Chef einen Eintrag, gilt er sofort für die nächste Frage. |

## Aufbau

```
Handy / PC (Browser)                 Supabase (EU, Frankfurt)                     Anthropic
┌───────────────────┐  Anmeldung    ┌─────────────────────────────┐
│ Webseite          │──────────────▶│ Auth (Benutzername+Passwort)│
│ GitHub Pages      │  Lesen/Pflegen│ Postgres + Zugriffsregeln   │
│ index.html,assets │──────────────▶│ (Row Level Security)        │
│                   │               │ Speicher: Anhänge, Fotos    │
│                   │  Frage        │                             │   Messages API
│                   │──────────────▶│ Funktion "frage"  ──────────┼──────────────▶ Claude (claude-opus-5-5)
│                   │◀──────────────│  1. Suche im Wiki (SQL)     │◀──────────────  JSON-Antwort
└───────────────────┘  Antwort      │  2. Treffer? → Chef-Antwort │
                                    │  3. sonst Claude fragen     │
                                    └─────────────────────────────┘
```

- **Webseite:** reine HTML/CSS/JS-Dateien, keine Build-Schritte. Liegt auf GitHub Pages (kostenlos) – kann genauso auf jedem anderen Webspace liegen, z. B. `wiki.reich-haustechnik.de`.
- **Datenbank & Anmeldung:** Supabase. Wer was sehen darf, regelt die Datenbank selbst (Row Level Security) – die Webseite kann nichts freischalten.
- **KI:** nur die Supabase-Funktion `frage` spricht mit Claude. Der Browser bekommt den Claude-Schlüssel nie zu sehen.

## Wie läuft der „Server“ über Supabase?

Es gibt **keinen eigenen Server**, den jemand warten, updaten oder neu starten muss. Supabase stellt vier fertige Bausteine bereit:

| Baustein | Was er macht | Läuft wo |
|---|---|---|
| **Postgres-Datenbank** | Einträge, Fragen, Benutzer, Statistik, Suche (deutsche Volltextsuche direkt in der Datenbank) | Supabase-Rechenzentrum Frankfurt, dauerhaft |
| **Auth** | Anmeldung mit Benutzername + Passwort, Sitzungen | Supabase |
| **Storage** | Fotos und PDFs (privat, nur mit Anmeldung abrufbar) | Supabase |
| **Edge Functions** | Unser eigener Server-Code: `frage` (KI) und `zugaenge` (Benutzerverwaltung) | Supabase, **startet nur bei Bedarf** pro Anfrage (serverlos, Deno/TypeScript) |

Ablauf einer Frage: Browser → Edge Function `frage` (prüft Anmeldung, sucht im Wiki, ruft Claude) → Antwort zurück, meist in 2–8 Sekunden.
Die Webseite selbst ist nur eine Sammlung statischer Dateien (GitHub Pages oder jeder Webspace).

Hochladen/Ändern: `supabase functions deploy frage` – die neue Version ist sofort aktiv, ohne Ausfallzeit.
Überwachung: Supabase-Dashboard → Edge Functions → Logs (Fehler, Laufzeit) und Reports (Datenbank-Last).

## Läuft der KI-Agent über Claude?

**Ja – sobald der Claude-Schlüssel hinterlegt ist.** Die Funktion `frage` ruft direkt die offizielle Claude API von Anthropic auf
(Modell `claude-opus-5-5`, mit automatischem Ausweichmodell bei Überlast). Es gibt keinen Umweg über andere KI-Anbieter.

- **Ohne** `ANTHROPIC_API_KEY` läuft der **Demo-Modus**: vorbereitete Antworten aus `demo.ts`. Erkennbar am Hinweis „Demo-KI“ an der Antwort.
- **Mit** Schlüssel antwortet Claude auf jede Frage. Erkennbar am Hinweis „KI-Antwort“ (ohne „Demo“).
- Ob die Demo bei David gerade mit Schlüssel läuft, lässt sich nur im Supabase-Dashboard sehen (Edge Functions → Secrets). Laut Projektverlauf war bisher keiner hinterlegt.

## Die Schnittstelle zu Claude im Detail

Die Funktion `supabase/functions/frage/` besteht aus drei Dateien:

| Datei | Inhalt |
|---|---|
| `index.ts` | Ablauf: Anmeldung prüfen, Wiki durchsuchen, Kostenbremse, Fotos laden, Claude aufrufen, Ergebnis speichern |
| `prompt.ts` | **Alle Anweisungen an Claude** (System-Prompt, Rollen, Detailstufen, Antwort-Schema). Wird auch vom Prüf-Skript benutzt. |
| `demo.ts` | Vorbereitete Antworten, solange kein Claude-Schlüssel hinterlegt ist |

**Was Claude pro Frage bekommt:**
- die bis zu **10 passendsten Wiki-Einträge** (aus der deutschen Volltextsuche `search_entries`)
- bei Nachfragen die **letzten 3 Fragen und Antworten** des Gesprächs
- **wer fragt** (Azubi, Monteur, Helfer, Büro, Chef – aus der Funktion in `assets/team.js`), damit Ton und Tiefe passen
- die gewählte **Detailstufe** („Kurz“ für die Baustelle, „Ausführlich“ mit Ursachen und Praxistipps)
- bis zu 3 **Fotos**

**Was Claude zurückgibt** (festes JSON-Schema, kein Freitext-Parsing):
`match_id` (passender Chef-Eintrag), `kurz` (Antwort in 1–2 Sätzen), `answer` (Schritte/Ursachen), `sicherheit` (konkrete Warnhinweise),
`meister_noetig`, `rueckfragen` (Folgefragen als Klick-Buttons), `vertrauen` (hoch/mittel/niedrig), `fehlende_angaben`,
`quellen_ids` (zitierte Wiki-Einträge), `related_ids`, `hinweis_chef` (z. B. „Eintrag wirkt veraltet“ – sieht nur der Chef).

**Einstellungen** oben in `index.ts`: Modell, Gründlichkeit je Detailstufe (`EFFORT`), Treffer-Schwellen, Tageslimit pro Person (`MAX_AI_CALLS_PER_DAY = 40`).
Der feste Teil des Prompts wird zwischengespeichert (Prompt Caching) – das macht Folgefragen günstiger und schneller.

### Brauchen wir MCP?
Für das Wiki selbst: **nein**. MCP lohnt sich erst, wenn der Chef das Wiki *aus Claude heraus* pflegen will
(z. B. in Claude Desktop: „Leg aus dieser Herstelleranleitung einen Wiki-Eintrag an“). Das wäre ein kleiner
Zusatz-Server, der dieselben Tabellen liest/schreibt – als spätere Ausbaustufe denkbar.

## Synchronisation – was läuft wann?

| Was | Wann | Wie |
|---|---|---|
| Wiki-Einträge → KI | **sofort** (bei jeder Frage) | Funktion liest live aus der Datenbank |
| Chef speichert Eintrag → Team sieht ihn | **sofort** | gleiche Datenbank |
| Offene Fragen → Chef | **sofort** | Zähler in der Seitenleiste beim Seitenwechsel |
| Webseite (Design, Texte) | ca. 1–2 Minuten nach `git push` | GitHub Pages baut automatisch |
| KI-Funktion (Prompt, Logik) | wenn wir sie hochladen | `supabase functions deploy frage` |
| Datensicherung | täglich | automatisch bei Supabase Pro (7 Tage zurück) |
| Aufräumen Kostenbremse | bei jeder Frage | Einträge älter als 2 Tage werden gelöscht |

Ein Cron-Job oder nächtlicher Abgleich ist nicht nötig. Würden wir später eine semantische Suche (Embeddings) ergänzen,
würde der Vektor beim Speichern eines Eintrags berechnet – ebenfalls sofort, nicht nachts.

## Empfehlung für den Verkauf an Kunden

**Ein Supabase-Projekt pro Kunde**, nicht ein gemeinsames Projekt für alle:
- Daten der Kunden sind sauber getrennt (wichtig für DSGVO und fürs Vertrauen)
- jeder Kunde kann eigene Einstellungen, Logo und Prompt bekommen
- Kündigt ein Kunde, wird nur sein Projekt exportiert und gelöscht

**Wem gehört das Projekt?**
- *Empfohlen:* Projekt in **eurer faller-media-Organisation** bei Supabase, ihr betreibt es als Dienstleistung (monatliche Pauschale).
  Ihr schließt den Auftragsverarbeitungsvertrag (AVV) mit dem Kunden, Supabase und Anthropic sind eure Unterauftragsverarbeiter.
- *Alternative:* Der Kunde legt das Supabase-Konto selbst an und lädt euch als Entwickler ein. Weniger Aufwand bei Rechnungen, aber der Kunde muss sich um Konto und Zahlung kümmern.

**Supabase-Tarif:** Für echte Kunden **Pro** (ca. 25 $/Monat pro Organisation, plus ca. 10 $ pro weiterem Projekt).
Der Free-Tarif pausiert Projekte nach 7 Tagen ohne Nutzung und hat keine täglichen Backups – für die Demo okay, für Kunden nicht.

**Laufende Kosten pro Kunde (grob):**

| Posten | Kosten |
|---|---|
| Supabase Pro (bzw. Zusatzprojekt) | ca. 10–25 $ / Monat |
| Claude API | ca. 2–5 Cent pro KI-Antwort; Chef-Antworten aus dem Wiki kosten nichts. Bei 10 Mitarbeitern × 3 Fragen/Tag, davon die Hälfte per KI: ca. 15–30 € / Monat |
| Webseite (GitHub Pages oder Kunden-Webspace) | 0 € |

**Datenschutz-Checkliste vor dem Livegang:**
- AVV mit Supabase (im Dashboard abschließbar) und Anthropic (Commercial Terms / DPA) abschließen
- Claude-API-Schlüssel im Konto von faller-media bzw. des Kunden, nicht in einem Privatkonto
- Hinweis an Mitarbeiter: keine Kundendaten (Namen, Adressen) in Fragen oder auf Fotos
- Datenschutzhinweis im Impressum/Datenschutz des Kunden ergänzen (KI-Dienst, Speicherort EU)

## Technisch an weitere Kunden verkaufen – so geht's

**Was pro Kunde angepasst wird** (heute ca. 2–4 Stunden Einrichtung):

| Was | Wo |
|---|---|
| Supabase-Projekt anlegen (Frankfurt), Migrationen + Beispiel-Einträge einspielen, Funktionen hochladen, Claude-Schlüssel hinterlegen | Supabase-Dashboard / CLI |
| Projekt-Adresse + öffentlicher Schlüssel | `assets/config.js` |
| Logo, Farben, Favicon | `assets/img/`, Farbwerte oben in `assets/app.css` |
| Team-Fotos und Funktionen | `assets/team.js`, `assets/team/` |
| Firmenbeschreibung für die KI (Ort, Gewerke) | erster Absatz von `SYSTEM` in `supabase/functions/frage/prompt.ts` |
| Fachgebiete/Normen im Prompt (nur wenn anderes Gewerk, z. B. Elektro) | `<fachlicher_rahmen>` in `prompt.ts` |
| Eigene Adresse, z. B. `wiki.kundenname.de` | GitHub Pages „Custom domain“ oder Webspace des Kunden |
| Beispiel-Einträge aus der Kunden-Website | `supabase/daten/*.json` → `node tools/seed-bauen.mjs` |

**Empfohlener Ablauf beim Verkauf:**
1. **Vorführen** mit `vorschau.html` (läuft ohne Login und ohne Kosten, Beispieldaten des Kunden einspielbar).
2. **Code-Vorlage:** ein privates Repo `faller-media/wiki-vorlage`; pro Kunde eine Kopie (nicht Fork, damit privat möglich).
3. **Einrichtung** nach der Tabelle oben, danach `node tools/ki-pruefung.ts` laufen lassen und den Bericht dem Kunden zeigen.
4. **Übergabe:** Chef-Zugang anlegen, Mitarbeiter-Zugänge im Wiki unter „Zugänge“, 30 Minuten Einweisung.

**Preismodell (Vorschlag):** einmalige Einrichtung + monatliche Pauschale, in der Supabase, Claude-Kosten (mit Tageslimit pro Person gedeckelt), Updates und Support enthalten sind.
Die laufenden Kosten pro Kunde liegen grob bei 25–55 € im Monat (siehe oben), der Rest ist Marge.

**Rechtliches:** Anthropic erlaubt, Claude über die API in eigene Produkte für Kunden einzubauen (Commercial Terms); die Usage Policy gilt weiter.
Ihr braucht einen AVV mit jedem Kunden und die AVVs mit Supabase und Anthropic als Unterauftragsverarbeiter. Vor dem ersten Verkauf von einem Anwalt bzw. Datenschutzbeauftragten prüfen lassen.

**Was vor dem zweiten Kunden noch sinnvoll wäre** (nicht nötig für Reich):
- Firmenname/-beschreibung aus `prompt.ts` in eine Einstellungstabelle verschieben, damit kein Code pro Kunde geändert werden muss
- Einrichtung als Skript (`tools/neuer-kunde.mjs`), das Projekt, Migrationen und Funktionen in einem Rutsch anlegt

## Stand der Demo und was für den Livegang fehlt

Die Demo `https://david754342.github.io/reich-wiki/` läuft gegen das Supabase-Projekt `ktgyllpfcpokieoltkvz`.
Ohne hinterlegten `ANTHROPIC_API_KEY` antwortet sie mit den vorbereiteten Demo-Antworten.

Für die neue Version (01.12.2026):
1. Migration und neue Beispiel-Einträge einspielen: `supabase db query --linked -f supabase/migrations/20261201000000_ki_hinweise.sql` und `supabase db query --linked -f supabase/seed_reich_wissen.sql`
2. Funktion hochladen: `supabase functions deploy frage --use-api` (lädt `index.ts`, `prompt.ts`, `demo.ts`)
3. `ANTHROPIC_API_KEY` als Geheimnis hinterlegen (Supabase → Edge Functions → Secrets)
4. Antwortqualität prüfen: `node tools/ki-pruefung.ts` (braucht den Schlüssel als Umgebungsvariable) → Bericht in `tools/ki-pruefung-bericht.md`

Die Webseite ist abwärtskompatibel: Solange die alte Funktion läuft, zeigt sie die Antworten wie bisher – Kurzfassung,
Sicherheitsblock und Folgefragen erscheinen, sobald die neue Funktion hochgeladen ist.

## Beispiel-Einträge (Stand 01.12.2026)

110 Einträge: 15 ursprüngliche (`seed_beispiele.sql`) + 95 neue (`seed_reich_wissen.sql`, Quelle `supabase/daten/*.json`).

- **35 Firmen-Einträge** (`reich_firma.json`) stammen aus dem **Website-Entwurf von faller-media**, nicht aus der offiziellen Reich-Website.
  Vor dem Import bitte mit Sohel abstimmen. Offene Widersprüche: Notdienstzeiten (Samstag fehlt, „rund um die Uhr“ vs. bis 22 Uhr),
  Bewerbungs-E-Mail (info@ oder miah@), 36-Stunden- vs. 4-Tage-Woche, Notdienst-Zuschläge nur für Stammkunden.
- **60 Fachwissen-Einträge** (`reich_fachwissen.json`). Von einer Fachkraft gegenlesen lassen, vor allem konkrete Zahlen:
  CO-Grenzwerte, Prüfdrücke Gas/Trinkwasser, Dämmstärken GEG, TA-Lärm-Werte, Maße DIN 18040-2, F-Gase-Kategorien, Steuerbonus.
- Alle sind als „Beispiel“ markiert. Ändern: JSON bearbeiten → `node tools/seed-bauen.mjs` → SQL erneut ausführen (vorhandene Titel werden übersprungen).

## Live-Betrieb Reich (Stand 01.12.2026)

- Supabase-Projekt **`reich-wiki`** (`nxoejnxqodytkfklwono`, Frankfurt, Free-Tarif) in der Organisation von Lasse.
- Funktionen: `frage` (KI), `zugaenge` (Benutzer). `einrichten` und `ki-test` sind abgeschaltet (antworten mit 410).
- Die Live-Version von `frage` lädt `prompt.ts` fest verknüpft aus GitHub (jsDelivr, Commit-Hash im Import) und enthält **keine** Demo-Antworten.
  Neue Anweisungen live bringen: `prompt.ts` ändern → committen/pushen → Commit-Hash im Import der Live-Funktion anpassen → `frage` neu hochladen.
- Claude-Schlüssel `reich-wiki-supabase` (gültig bis **8.12.2027**) liegt als Secret `ANTHROPIC_API_KEY` in Supabase. Vor Ablauf neuen Schlüssel anlegen und das Secret ersetzen.
- Live-Test 01.12.: Treffer im Wiki werden erkannt und ergänzt, eigene Antworten fachlich gut, keine erfundenen Preise. Gründlichkeit für beide Stufen „low“ (vorher „medium“: 20–27 s).
- Zugangsdaten: lokal in `Zugangsdaten-Reich-Wiki.txt` (nie im Repo).
