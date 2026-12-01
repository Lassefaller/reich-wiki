-- =====================================================================
-- Reich Wiki – weitere Beispiel-Einträge (110 Stück), erzeugt mit: node tools/seed-bauen.mjs
-- Quellen: supabase/daten/*.json (Firmen-Website reich-haustechnik.de + Fachwissen)
-- Ausführen mit:  supabase db query --linked -f supabase/seed_reich_wissen.sql
-- Alle Einträge sind als "Beispiel" markiert; der Chef kann sie ändern oder löschen.
-- Schon vorhandene Titel werden übersprungen – die Datei kann mehrfach ausgeführt werden.
-- =====================================================================

insert into public.categories (name, sort) values ('Firma & Team', 5) on conflict (name) do nothing;

insert into public.entries (title, keywords, category_id, is_example, answer)
select v.title, v.keywords, c.id, true, v.answer
from (values
('Wie entlüfte ich einen Heizkörper?', 'entlüften, Luft im Heizkörper, gluckern, Heizkörper wird nicht warm, Entlüftungsschlüssel', 'Heizung',
$$**So gehst du vor:**

1. Thermostatventil am Heizkörper ganz aufdrehen.
2. Umwälzpumpe bzw. Heizung kurz ausschalten und etwa 30 Minuten warten, damit sich die Luft oben sammelt.
3. Tuch und kleines Gefäß unter das Entlüftungsventil halten.
4. Ventil mit dem Entlüftungsschlüssel langsam öffnen (gegen den Uhrzeigersinn), bis nur noch Wasser ohne Zischen kommt – dann wieder schließen.
5. Anlagendruck am Manometer prüfen und bei Bedarf Wasser nachfüllen.
6. Heizung wieder einschalten.

**Wichtig:** Immer beim höchstgelegenen Heizkörper zuletzt entlüften. Wenn öfter Luft drin ist, Ursache suchen (Druck zu niedrig, Ausdehnungsgefäß, undichte Stelle) und dem Meister Bescheid geben.$$),
('Welcher Anlagendruck ist bei einer Heizung normal?', 'Druck, bar, Manometer, Wasser nachfüllen, Druckverlust', 'Heizung',
$$Bei einem Einfamilienhaus liegt der Anlagendruck im **kalten Zustand meist zwischen 1,5 und 2,0 bar**.

- Faustregel: statische Höhe der Anlage in Metern ÷ 10 + 0,2 bis 0,5 bar.
- Im warmen Betrieb steigt der Druck etwas an – das ist normal.
- Maßgeblich sind immer die Herstellerangaben und der Vordruck des Ausdehnungsgefäßes.

**Fällt der Druck immer wieder ab**, nicht einfach nachfüllen, sondern Ursache klären (Undichtigkeit, Sicherheitsventil tropft, Ausdehnungsgefäß defekt).$$),
('Gasgeruch beim Kunden – was tun?', 'Gas riecht, Gasleck, Notfall, Gasgeruch, Gasaustritt', 'Arbeitssicherheit',
$$**Sofort und in dieser Reihenfolge:**

1. **Keine Funken:** keine Lichtschalter, Klingeln, Stecker oder Handys im Gebäude benutzen, nicht rauchen.
2. **Fenster und Türen öffnen.**
3. **Gashahn schließen** (Hauptabsperreinrichtung), wenn das gefahrlos geht.
4. **Alle Personen aus dem Gebäude** bringen, Nachbarn warnen.
5. **Von draußen** den Notruf des Gasversorgers bzw. 112 anrufen.
6. Danach sofort den Chef bzw. Meister informieren.

Erst wieder ins Gebäude, wenn Feuerwehr oder Netzbetreiber es freigeben.$$),
('Was muss ich bei einer Wärmepumpen-Beratung beim Kunden aufnehmen?', 'Wärmepumpe Beratung, Vor-Ort-Termin, Checkliste, Bestandsaufnahme, Heizungstausch', 'Wärmepumpe',
$$**Checkliste für den Vor-Ort-Termin:**

- Baujahr Gebäude und Heizung, Wohnfläche, Anzahl Personen
- Energieverbrauch der letzten 3 Jahre (Öl, Gas, Strom)
- Wärmeverteilung: Heizkörper, Fußbodenheizung oder beides – und die nötige Vorlauftemperatur
- Dämmung: neue Fenster, Fassade, Dach
- Möglicher Aufstellort für das Außengerät (Abstand zum Nachbarn, Schall, Kondensat-Ablauf)
- Zählerschrank: Platz für einen zusätzlichen Zähler bzw. eine Absicherung
- Warmwasserbereitung und vorhandener Speicher
- Fotos: Heizung, Typenschild, Heizkörper, Zählerschrank, Außenbereich

Tipp: Der Kunde kann vorab die **Bestandsaufnahme Heizung** auf unserer Webseite ausfüllen.$$),
('Was tun bei einem Wasserrohrbruch beim Kunden?', 'Rohrbruch, Wasserschaden, Leck, Wasser läuft, Notfall', 'Kundendienst & Notdienst',
$$1. **Hauptabsperrventil schließen** (meist beim Wasserzähler).
2. Wenn Wasser in der Nähe von Elektrik ist: betroffenen Stromkreis abschalten lassen und nichts Nasses anfassen.
3. **Fotos machen** – vor der Reparatur (wichtig für die Versicherung des Kunden).
4. Schaden provisorisch sichern bzw. reparieren.
5. Alles im **Arbeitsbericht** festhalten: Ursache, Material, Zeiten.
6. Kunden auf eine Trocknungsfirma hinweisen, wenn Wände oder Böden nass sind.$$),
('Was ist bei Legionellen und Warmwasser zu beachten?', 'Legionellen, Trinkwasserhygiene, Warmwasser Temperatur, Zirkulation, Trinkwasserverordnung', 'Sanitär & Trinkwasser',
$$- Warmwasser am Speicheraustritt **mindestens 60 °C**, in der Zirkulation darf es um **nicht mehr als 5 K** abkühlen (also mindestens 55 °C).
- **Stagnation vermeiden:** keine toten Leitungen, selten genutzte Zapfstellen regelmäßig spülen.
- Kaltwasser möglichst **unter 25 °C** halten (Leitungen nicht neben warmen Leitungen ohne Dämmung führen).
- Bei **Großanlagen** in vermieteten oder gewerblichen Gebäuden (Speicher über 400 Liter oder mehr als 3 Liter Inhalt in einer Leitung zwischen Speicher und Zapfstelle) ist eine regelmäßige Untersuchung nach Trinkwasserverordnung vorgeschrieben.

Bei Fragen zur Probenahme bitte beim Meister melden.$$),
('Welche Unterlagen brauchen wir für ein Badangebot?', 'Bad Angebot, Badsanierung, Aufmaß, Badplanung, Kunde Bad', 'Bad',
$$- **Aufmaß:** Länge, Breite, Raumhöhe, Lage von Fenster und Tür
- **Fotos** von allen Wänden, Boden und den vorhandenen Anschlüssen
- **Wünsche des Kunden:** bodengleiche Dusche, Wanne, Wand-WC, Doppelwaschtisch, Stil
- **Budget** und Wunschtermin
- Ob das Bad während des Umbaus genutzt werden muss bzw. ob es ein Ausweich-Bad gibt

Am einfachsten: Der Kunde füllt vorab die **Bestandsaufnahme Bad** auf unserer Webseite aus. Für die Auswahl lohnt sich ein Besuch in der Ausstellung unserer Partner.$$),
('Was gehört zur Abdichtung im Duschbereich?', 'Abdichtung, Dusche, Verbundabdichtung, DIN 18534, Dichtband, bodengleich', 'Bad',
$$- Abdichtung im **Verbund** unter den Fliesen nach **DIN 18534**.
- **Dichtband** in alle Ecken und Übergänge Wand/Boden einlegen.
- **Dichtmanschetten** an allen Durchdringungen (Armaturen, Abläufe).
- Abdichtung in der vom Hersteller vorgeschriebenen Schichtstärke, meist in **zwei Lagen**.
- Trocknungszeiten laut Hersteller einhalten, bevor gefliest wird.

Bei bodengleichen Duschen auf ausreichendes Gefälle zum Ablauf achten.$$),
('Wer darf eine Split-Klimaanlage befüllen und in Betrieb nehmen?', 'Kältemittel, F-Gase, Sachkunde, Zertifikat, Klimaanlage befüllen, Inbetriebnahme', 'Klimaanlage',
$$Arbeiten am **Kältemittelkreislauf** (Befüllen, Evakuieren, Dichtheitsprüfung, Inbetriebnahme) dürfen nur Personen mit **Sachkundenachweis nach F-Gase-Verordnung** durchführen.

- Azubis dürfen dabei **nur unter Aufsicht** einer zertifizierten Fachkraft mitarbeiten.
- Montage von Innen- und Außengerät, Kondensatleitung und Halterungen ist ohne Zertifikat möglich – das Verbinden und Befüllen nicht.
- Kältemittelmengen und Prüfungen immer im **Anlagenlogbuch** dokumentieren.$$),
('Wie oft muss eine Klimaanlage gewartet werden?', 'Klima Wartung, Dichtheitsprüfung, Filter reinigen, Intervall, Klimaanlage Service', 'Klimaanlage',
$$- **Empfehlung:** mindestens **einmal im Jahr** warten – Filter reinigen, Wärmetauscher und Kondensatablauf prüfen, desinfizieren.
- **Dichtheitsprüfung** ist bei Anlagen ab **5 t CO₂-Äquivalent** Kältemittel Pflicht (je nach Menge alle 12 Monate oder öfter). Kleine Split-Geräte liegen oft darunter – Typenschild prüfen.
- Wartungen in der Kundenkartei eintragen, damit der Kunde rechtzeitig erinnert wird.$$),
('Wie läuft ein Notdienst-Einsatz ab?', 'Notdienst, Bereitschaft, Wochenende, Notfall Kunde, Einsatz', 'Kundendienst & Notdienst',
$$1. Anruf annehmen und **Name, Adresse, Telefonnummer und Problem** notieren.
2. Einschätzen: Ist es wirklich ein Notfall (Wasser läuft, keine Heizung im Winter, Gasgeruch)? Bei Gasgeruch zuerst den Kunden anweisen (siehe Eintrag „Gasgeruch“).
3. Kunden auf die **Notdienst-Pauschale** hinweisen.
4. Vor Ort: Schaden sichern, Fotos vorher/nachher.
5. **Notdienstbericht** ausfüllen und vom Kunden unterschreiben lassen.
6. Am nächsten Arbeitstag Bericht im Büro abgeben.

*Wer Bereitschaft hat, steht im Wochenplan im Büro.*$$),
('Welche Schutzausrüstung brauche ich auf der Baustelle?', 'PSA, Schutzkleidung, Sicherheitsschuhe, Schutzbrille, Gehörschutz, Atemschutz', 'Arbeitssicherheit',
$$- **Sicherheitsschuhe** (S3) – immer.
- **Schutzbrille** beim Bohren, Flexen, Stemmen und Löten.
- **Gehörschutz** bei lauten Maschinen.
- **Handschuhe** passend zur Arbeit (Schnittschutz, Chemikalien).
- **Atemschutz** (FFP2/FFP3) bei Staub.

**Asbest-Verdacht** (alte Platten, Kleber, Dichtungen): **Arbeit sofort stoppen** und den Chef informieren. Nicht weiterbohren oder -brechen.$$),
('Wie schreibe ich meinen Arbeitsbericht richtig?', 'Arbeitsbericht, Stundenzettel, Rapport, Zeiten, Material, Kundenunterschrift', 'Büro & Abläufe',
$$Auf jeden Bericht gehören:

- Datum, Kunde und Auftragsnummer
- Was gemacht wurde (kurz und verständlich)
- **Verbrauchtes Material** mit Menge
- Arbeitszeit **und** Fahrtzeit
- Namen aller Mitarbeiter vor Ort
- **Unterschrift des Kunden**

Berichte bitte **am selben Tag** abgeben – nur so kann das Büro schnell abrechnen.$$),
('Wie bestelle ich Material?', 'Material bestellen, Großhandel, Bestellung, Lager, Lieferschein', 'Werkstatt & Material',
$$- Material **über das Büro** bzw. die Bestellliste in der Werkstatt bestellen – mit Artikelnummer, Menge und Auftrag.
- Eilige Teile vorher telefonisch mit dem Büro absprechen.
- Bei Abholung beim Großhandel den **Lieferschein** immer mitnehmen und ins Auftragsfach legen.
- Was aus dem Lager genommen wird, auf der Lagerliste austragen.$$),
('Was mache ich, wenn ich krank bin?', 'krank, Krankmeldung, Arbeitsunfähigkeit, AU, Berufsschule, Azubi', 'Ausbildung',
$$1. **Vor Arbeitsbeginn** telefonisch im Büro melden (07633 93 43 40).
2. Ab dem **ersten Krankheitstag** zum Arzt – die Krankmeldung (eAU) kommt elektronisch, sag uns trotzdem Bescheid, wie lange du voraussichtlich fehlst.
3. Bist du an einem **Berufsschultag** krank, zusätzlich die Schule nach deren Regeln informieren.

Dein **Berichtsheft** führst du wöchentlich und legst es einmal im Monat dem Ausbilder vor.$$),
('Gas-Brennwerttherme geht auf Störung – wie gehe ich bei der Fehlersuche vor?', 'Gastherme Störung, Brennwertgerät Fehler, Therme geht aus, Störabschaltung, Verriegelung, zündet nicht, Flammenüberwachung, Gasterme, Heizung aus', 'Heizung',
$$Bei einer Störung arbeitest du dich systematisch von außen nach innen vor – erst das Einfache, dann das Gerät.

1. **Fehlercode** ablesen, notieren und mit Foto festhalten. Typenschild (Hersteller, Typ, Baujahr) fotografieren.
2. **Störhistorie** im Gerät auslesen – tritt der Fehler öfter auf?
3. **Grundversorgung** prüfen: Strom da (Sicherung, Notschalter), **Gashahn offen**, **Anlagendruck** im Sollbereich.
4. **Gasanschlussdruck** messen (Ruhe- und Fließdruck) – Sollwerte laut Herstellerangabe.
5. **Zündung und Flammenüberwachung**: Zünd- und Ionisationselektrode auf Verschmutzung, Abstand und Verschleiß prüfen, Ionisationsstrom messen.
6. **Abgas- und Zuluftweg**: Verstopfung, Vogelnest, Kondensat im Abgasrohr, Gebläse und Luftdruckwächter.
7. **Kondensatablauf und Siphon**: Ein verstopfter Siphon führt oft zu Störungen.
8. **Wasserseitig**: Pumpe läuft? Volumenstrom ausreichend? Temperaturfühler plausibel (Widerstand nach Tabelle messen)?

Nicht mehrfach hintereinander entstören – eine Verriegelung hat einen Grund. Hersteller-Servicehotline oder Service-App helfen bei unklaren Codes.

**Wichtig:** Bei Gasgeruch sofort das Notfallvorgehen anwenden. Arbeiten an gasführenden Teilen nur durch eingewiesene Fachkräfte.$$),
('Heizkurve einstellen – wie mache ich das richtig?', 'Heizkennlinie, Heizkurve, Steilheit, Neigung, Parallelverschiebung, Niveau, Fußpunkt, Wohnung zu kalt, zu warm, witterungsgeführt, Heizkurfe', 'Heizung',
$$Die Heizkurve legt fest, welche Vorlauftemperatur die Regelung bei welcher Außentemperatur fährt. Ziel: so niedrig wie möglich, so hoch wie nötig.

- **Steilheit (Neigung)** bestimmt, wie stark die Vorlauftemperatur bei sinkender Außentemperatur steigt. Fußbodenheizung braucht eine flache, Heizkörper eine steilere Kurve.
- **Niveau (Parallelverschiebung)** hebt oder senkt die ganze Kurve gleichmäßig.

So gehst du vor:
1. Thermostatventile im Referenzraum (meist Wohnzimmer) **ganz öffnen**.
2. **In der Übergangszeit** (ca. 5–15 °C außen) zu warm oder zu kalt? → **Niveau** anpassen.
3. **Bei Frost** zu kalt, in der Übergangszeit aber passend? → **Steilheit** erhöhen. Bei Frost zu warm → Steilheit senken.
4. Immer nur **in kleinen Schritten** ändern und **mindestens 1–2 Tage** abwarten – das Gebäude reagiert träge.
5. Außenfühler prüfen: Nordseite, keine direkte Sonne, nicht über Fenster oder Abluft.

Notiere alte und neue Werte im Arbeitsbericht oder Anlagenbuch, damit man später nachvollziehen kann, was geändert wurde.

**Wichtig:** Eine zu hohe Heizkurve kaschiert oft andere Probleme (fehlender hydraulischer Abgleich, Luft, zu kleine Heizflächen) – erst diese Ursachen prüfen.$$),
('Hydraulischer Abgleich – was ist das und wie läuft er ab?', 'hydraulischer Abgleich, Abgleich Heizung, voreinstellen, Thermostatventil Voreinstellung, Verfahren B, Verfahren A, VdZ Formular, Heizkörper wird nicht warm, Strömungsgeräusche, hydr. Abgleich', 'Heizung',
$$Beim hydraulischen Abgleich sorgst du dafür, dass jeder Heizkörper bzw. jeder Fußbodenheizkreis genau die Wassermenge bekommt, die er braucht. Ohne Abgleich werden pumpennahe Räume zu warm, entfernte zu kalt, und es gibt Strömungsgeräusche.

Ablauf grob:
1. **Daten aufnehmen**: Raumgrößen, Fenster, Dämmstandard, Heizkörpertyp und -größe, Ventilunterteile, Rohrnetz.
2. **Raumweise Heizlast** ermitteln. Für Förderungen wird in der Regel das **Verfahren B** (raumweise Heizlastberechnung) verlangt.
3. **Vorlauftemperatur und Spreizung** festlegen, daraus den **Volumenstrom je Heizfläche** berechnen.
4. **Voreinstellwerte** der Thermostatventile bzw. Durchflussmengen am Heizkreisverteiler ermitteln (Software oder Herstellertabellen).
5. Werte **einstellen**, ggf. Strangregulierventile setzen, **Pumpe** passend einstellen.
6. **Heizkurve** anpassen und Ergebnis dokumentieren – üblich ist das **Bestätigungsformular der VdZ**.

Alte Ventilunterteile ohne Voreinstellung müssen oft getauscht werden – das vorher mit dem Kunden klären.

**Wichtig:** Welche Software wir nutzen und wie der Abgleich abgerechnet wird, beim Chef nachfragen. Förderanforderungen ändern sich – vor Angebot den aktuellen Stand prüfen.$$),
('Heizungswasser nach VDI 2035 – was muss ich beim Befüllen beachten?', 'VDI 2035, Heizungswasser, Füllwasser, Kalk, Steinbildung, Korrosion, vollentsalzt, VE-Wasser, enthärten, Leitfähigkeit, pH-Wert, Anlagenbuch, Heizung befüllen', 'Heizung',
$$Falsches Füllwasser führt zu Kalk am Wärmetauscher, Korrosion und Schlamm. Die **VDI 2035** regelt, wie Heizungswasser beschaffen sein muss – zusätzlich gelten die **Herstellerangaben** des Wärmeerzeugers, die oft strenger sind.

Darauf achtest du:
1. **Anlagenvolumen und Leistung** ermitteln – davon hängt die zulässige Gesamthärte ab.
2. **Herstellervorgabe** lesen: Viele Hersteller verlangen heute **vollentsalztes Wasser** (salzarme Fahrweise).
3. Mit **Entsalzungs- oder Enthärtungspatrone** befüllen, Durchfluss und Kapazität der Patrone beachten.
4. **Messen**: Leitfähigkeit, Härte und nach einigen Wochen Betrieb den **pH-Wert**. Richtwert pH meist **8,2–10**, bei Aluminium-Wärmetauschern enger (oft max. **9,0**) – Herstellerangabe beachten.
5. Alles ins **Anlagenbuch** eintragen: Füllmenge, Härte, Leitfähigkeit, pH, Datum, Nachfüllungen.
6. Bei Altanlagen vorher **spülen** und Schlamm entfernen, ggf. Schlammabscheider mit Magnet einbauen.

Häufiges Nachfüllen ist ein Warnsignal: Undichtheit oder defektes Ausdehnungsgefäß suchen, denn jedes Nachfüllen bringt neuen Sauerstoff und Härte.

**Wichtig:** Befüllen nur über Systemtrenner bzw. Füllkombination nach DIN EN 1717 – nie den Schlauch dauerhaft angeschlossen lassen.$$),
('Heizungspumpe einstellen – welche Regelungsart und Stufe wähle ich?', 'Umwälzpumpe, Heizungspumpe, Hocheffizienzpumpe, Proportionaldruck, Konstantdruck, Pumpenstufe, Förderhöhe, Pumpe einstellen, Pumpe zu laut, Strömungsgeräusche', 'Heizung',
$$Eine richtig eingestellte Pumpe spart Strom, verhindert Geräusche und ist Voraussetzung für einen funktionierenden hydraulischen Abgleich.

Regelungsarten bei Hocheffizienzpumpen:
- **Proportionaldruck (Δp-v)**: Förderhöhe sinkt bei geringem Bedarf. Passt meist für **Heizkörperanlagen mit Thermostatventilen**.
- **Konstantdruck (Δp-c)**: Förderhöhe bleibt gleich. Passt meist für **Fußbodenheizung** und Anlagen mit geringem Druckverlust im Rohrnetz.
- **Konstantdrehzahl / feste Stufe**: z. B. bei Kesselkreisen oder wenn der Hersteller es fordert.
- Manche Pumpen haben eine **Auto-Funktion**, die sich selbst einregelt.

So gehst du vor:
1. Benötigten **Volumenstrom** und **Druckverlust** des ungünstigsten Kreises kennen (aus Abgleich/Berechnung).
2. Regelungsart wählen, dann die **kleinste Einstellung**, mit der alle Heizflächen versorgt werden.
3. Kontrolle: Rücklauftemperaturen, ungünstigster Heizkörper wird warm, keine Geräusche.

Bei Gas-Wandgeräten mit integrierter Pumpe die Einstellung im **Gerätemenü** vornehmen.

**Wichtig:** Vor Arbeiten an der Pumpe (z. B. Tausch, Deblockieren) Stromversorgung trennen und gegen Wiedereinschalten sichern.$$),
('Ausdehnungsgefäß prüfen – wie geht das und welcher Vordruck ist richtig?', 'MAG, Ausdehnungsgefäß, Membranausdehnungsgefäß, Vordruck, Druckausdehnungsgefäß, Druck schwankt, Druckverlust, Sicherheitsventil tropft, Kappenventil, Ausdehungsgefäß', 'Heizung',
$$Das Membran-Ausdehnungsgefäß (MAG) nimmt die Wasserausdehnung beim Aufheizen auf. Ist der Vordruck weg, schwankt der Anlagendruck stark, das Sicherheitsventil spricht an oder der Druck fällt im kalten Zustand ab.

Prüfung:
1. Gefäß **wasserseitig absperren** (Kappenventil) und **wasserseitig entleeren** – nur dann misst du den echten Vordruck.
2. Am Gasventil (Ventil wie beim Autoreifen) den **Vordruck messen**.
3. Kommt dort Wasser raus, ist die **Membran defekt** → Gefäß tauschen.
4. Vordruck mit **Stickstoff** (oder Luft, je nach Hersteller) einstellen, Kappenventil öffnen, Anlage auffüllen.

Richtwerte für die Einstellung:
- **Vordruck** ≥ statische Höhe der Anlage (in bar, 10 m ≈ 1 bar) **+ 0,2 bar**.
- **Fülldruck** im kalten Zustand etwa **0,3 bar über Vordruck** (Wasservorlage).
- Konkrete Werte immer mit Herstellerangabe und Gefäßauslegung abgleichen.

Das MAG sollte **jährlich** im Rahmen der Wartung geprüft werden.

**Wichtig:** Das MAG muss über ein **gesichertes Kappenventil** angeschlossen sein, das nicht versehentlich geschlossen bleiben darf. Nach der Prüfung Kappe wieder drauf.$$),
('Sicherheitsventil an der Heizung tropft – was tun?', 'Sicherheitsventil tropft, SV Heizung, Überdruck, 3 bar, Heizung verliert Wasser, Abblaseleitung, Druck steigt, Sicherheitsventil undicht, Sicherheitsventiel', 'Heizung',
$$Ein tropfendes Sicherheitsventil (bei Wandgeräten meist **3 bar**) ist ein Symptom – die Ursache liegt oft woanders.

Ursachen prüfen:
1. **Anlagendruck** kalt und warm ablesen. Steigt er beim Aufheizen bis zum Ansprechdruck, ist meist das **Ausdehnungsgefäß** defekt oder der Vordruck fehlt.
2. **Kombitherme oder Speicher mit Wärmetauscher**: Steigt der Druck auch ohne Heizbetrieb, kann ein **undichter Trinkwasser-Wärmetauscher** Trinkwasser ins Heizungswasser drücken. Ebenso ein **offener oder undichter Füllhahn**.
3. **Ventilsitz verschmutzt**: Ventil einmal kurz **anlüften** (Kappe drehen), damit Schmutz rausgespült wird.
4. Hilft das nicht oder ist das Ventil alt/verkalkt → **Sicherheitsventil tauschen**, gleicher Ansprechdruck und passende Leistung.

Kontrolle danach: Abblaseleitung muss **sichtbar und frei** in einen Ablauf (Trichtersiphon) münden.

**Wichtig:** Ein Sicherheitsventil **niemals verschließen, verstopfen oder durch einen Stopfen ersetzen** – es schützt die Anlage vor dem Bersten. Ist die Ursache nicht sofort zu finden, Anlage beobachten und Rückmeldung an den Chef bzw. Folgetermin vereinbaren.$$),
('Was gehört zur Wartung einer Gastherme?', 'Gastherme Wartung, Therme warten, Brennwertgerät Wartung, Heizungswartung, jährliche Wartung, Checkliste Wartung, Brenner reinigen, Wärmetauscher reinigen, Gasterme Wartung', 'Heizung',
$$Die jährliche Wartung hält das Gerät sicher und effizient und ist oft Bedingung für die Herstellergarantie. Arbeite immer nach der **Wartungsanleitung des Herstellers** – hier der typische Ablauf.

1. **Vorab**: Kunden nach Auffälligkeiten fragen, Störhistorie auslesen, Fehlercodes notieren.
2. **Abgasmessung** im warmen Zustand vor der Reinigung (Vergleichswert).
3. Gerät **strom- und gasseitig absperren**.
4. **Brenner und Wärmetauscher** prüfen und reinigen (nur zugelassene Mittel und Bürsten).
5. **Zünd- und Ionisationselektrode** prüfen, ggf. tauschen. **Dichtungen** der Brennkammer erneuern, wenn vom Hersteller vorgegeben.
6. **Siphon** reinigen und **mit Wasser füllen**, Kondensatablauf prüfen.
7. **Gasanschlussdruck** (Ruhe- und Fließdruck) messen.
8. **Inbetriebnahme**: **CO2/O2 nach Herstellerangabe** einstellen bzw. kontrollieren, CO messen.
9. **Dichtheit** gasseitig prüfen (Lecksuchspray/Gaslecksuchgerät).
10. **Ausdehnungsgefäß, Sicherheitsventil, Anlagendruck**, Abgasleitung und Zuluft kontrollieren.
11. Messwerte und Tauschteile im **Wartungsprotokoll** dokumentieren, Kunden kurz informieren.

**Wichtig:** Arbeiten an gasführenden Teilen nur durch eingewiesene Fachkräfte. Fehlen dir Ersatzteile, Gerät nicht provisorisch weiterlaufen lassen, wenn die Sicherheit betroffen ist.$$),
('Abgasmessung und CO-Wert – worauf muss ich achten?', 'Abgasmessung, CO Messung, Kohlenmonoxid, CO2 Wert, O2, Abgasverlust, Messgerät, Kernstrom, ppm, Schornsteinfeger, Verbrennung einstellen, Abgasanalyse', 'Heizung',
$$Die Abgasmessung zeigt dir, ob die Verbrennung sauber und sicher läuft. Die gesetzliche Messung macht der Schornsteinfeger, wir messen bei Wartung und Inbetriebnahme zur Einstellung und Kontrolle.

So misst du richtig:
1. Messgerät **an der frischen Luft** starten und **nullen** lassen (nicht im Heizraum).
2. Gerät in den **Schornsteinfeger- bzw. Messbetrieb** bringen (Volllast, ggf. auch Teillast).
3. Sonde im **Kernstrom** an der Abgasmessöffnung positionieren (Stelle mit höchster Temperatur).
4. Warten, bis die Werte **stabil** sind.
5. **CO2 bzw. O2** mit der **Herstellerangabe** vergleichen – die Sollwerte hängen von Gerät und Gasart ab.
6. **CO unverdünnt** ablesen. Orientierung aus der Praxis (DVGW-Regelwerk): unter **500 ppm** in Ordnung, darüber Ursache suchen und warten, ab **1000 ppm** Gerät außer Betrieb nehmen.
7. Messöffnung wieder **dicht verschließen**, Messprotokoll ausdrucken oder speichern.

Bei auffälligen Werten: Brenner, Wärmetauscher, Luft-Abgas-System und Gasdruck prüfen.

**Wichtig:** Hast du den Verdacht auf CO-Austritt im Aufstellraum, Raum lüften, Gerät abschalten, Personen rausbringen und den Chef informieren. Ein CO-Warner am Mann ist bei Arbeiten an Feuerstätten sinnvoll.$$),
('Kondensat bei Brennwertgerät – Ableitung, Siphon und Neutralisation?', 'Kondensat, Kondensatablauf, Siphon, Neutralisation, Neutralisationsbox, Brennwert Kondenswasser, Kondensatpumpe, DWA-A 251, Kondensatleitung, saures Kondensat', 'Heizung',
$$Brennwertgeräte erzeugen **saures Kondensat** (bei Gas meist pH etwa 3–5). Das muss sicher und dauerhaft abgeleitet werden.

Darauf achtest du:
1. **Siphon vor Inbetriebnahme mit Wasser füllen** – sonst kann Abgas über den Kondensatablauf in den Raum gelangen.
2. Kondensatleitung mit **Gefälle**, ohne Durchhänger, aus **säurebeständigem Material** (Kunststoff), frostfrei verlegen.
3. Einleitung mit **freiem Auslauf oder Geruchsverschluss** in die Entwässerung – nicht direkt in Leitungen aus Metall, die angegriffen werden können.
4. Liegt kein Ablauf tiefer: **Kondensatpumpe** einbauen, Störmeldekontakt am Gerät anschließen.
5. **Neutralisation**: Bei Gas-Brennwertgeräten im Einfamilienhaus ist sie meist nicht nötig, bei größeren Leistungen oder Öl-Brennwert oft schon. Maßgeblich sind **DWA-A 251** und die **kommunale Abwassersatzung**.
6. Neutralisationsgranulat bei der Wartung prüfen und nachfüllen.

Typische Störungen: verstopfter Siphon, eingefrorene Leitung, defekte Kondensatpumpe – oft mit Fehlercode oder Wasser am Boden.

**Wichtig:** Ob im konkreten Fall eine Neutralisation verlangt ist, im Zweifel vorab beim Chef bzw. bei der Gemeinde klären lassen.$$),
('Wärmepumpe taktet ständig – was prüfen?', 'Wärmepumpe taktet, takten, häufige Starts, Verdichter startet oft, Kompressor an aus, Taktung, WP taktet, Mindestlaufzeit, Volumenstrom, Wärmepumpe geht dauernd an und aus', 'Wärmepumpe',
$$Häufiges Takten verschleißt den Verdichter und senkt die Effizienz. Meist liegt es an zu wenig abnehmbarer Wärme im Heizsystem.

Prüfreihenfolge:
1. **Starts und Laufzeiten** im Menü auslesen (Verdichterstarts, Betriebsstunden). Zulässige Werte laut Herstellerangabe.
2. **Volumenstrom** prüfen: Sind viele **Einzelraumregler/Thermostatventile zu**? Bei Fußbodenheizung möglichst viele Kreise dauerhaft offen lassen, Referenzraum ohne Raumregler.
3. **Filter/Schmutzfänger** im Heizkreis verschmutzt? **Luft** in der Anlage?
4. **Heizkurve und Hysterese**: Zu hohe Vorlauftemperatur in der Übergangszeit lässt die WP schnell abschalten. Schaltdifferenz/Hysterese laut Hersteller prüfen.
5. **Dimensionierung**: Ist die WP zu groß für die Heizlast? Dann hilft ggf. ein **Pufferspeicher** oder Anpassung der Modulation.
6. **Fühlerposition**: Rücklauf- oder Pufferfühler richtig gesetzt und angezeigt?
7. **Warmwasserbereitung**: Taktet sie nur bei Warmwasser, Speicherfühler und Hysterese prüfen.

Ergebnisse und Änderungen dokumentieren und dem Kunden erklären.

**Wichtig:** Eingriffe in den Kältekreis nur mit Kältemittel-Sachkunde. Bei Monoblock-Geräten nichts am Kältekreis öffnen – Herstellerkundendienst einbeziehen.$$),
('Wärmepumpe vereist oder dampft – ist das normal? (Abtauung)', 'Abtauung, vereist, Eis am Verdampfer, Wärmepumpe dampft, Dampfwolke, Abtauen, Außengerät vereist, Luft-Wasser-Wärmepumpe Winter, Eisbildung, Kondensat friert', 'Wärmepumpe',
$$Bei Luft-Wasser-Wärmepumpen ist Eisbildung am Verdampfer bei Außentemperaturen um 0 °C und hoher Luftfeuchte **normal**. Die WP taut regelmäßig ab – dabei steigt oft eine **Dampfwolke** auf. Das ist kein Defekt und keine Rauchentwicklung.

Nicht normal ist es, wenn:
- sich ein **Eispanzer** aufbaut, der nicht mehr abtaut,
- der **Ventilator** am Eis schleift,
- **Eis am Boden** unter dem Gerät wächst.

Dann prüfen:
1. **Kondensatablauf** frei und frostfrei? Begleitheizung (falls vorhanden) funktioniert? Versickerung/Kiesbett in Ordnung?
2. **Luftkurzschluss**: Ausgeblasene kalte Luft wird wieder angesaugt (Ecke, Nische, Hecke, Wand zu nah).
3. **Verdampfer verschmutzt** (Laub, Pollen) oder Schnee vor dem Gerät?
4. **Abtauvorgang** im Menü verfolgen: Wird abgetaut, reicht die Abtauenergie? Ausreichend **Volumen im Heizkreis** bzw. Puffer?
5. **Fehlercodes** und Fühlerwerte (Verdampfer, Außenluft) prüfen.

Kunden beruhigen: Dampf und kurzzeitiges Vereisen gehören dazu. Eis **nicht mit Werkzeug abschlagen** – Lamellen werden schnell beschädigt.

**Wichtig:** Bei Eingriffen am Kältekreis Sachkunde erforderlich; bei R290-Geräten zusätzlich Zündquellen im Schutzbereich vermeiden.$$),
('Wo darf ich eine Luft-Wasser-Wärmepumpe aufstellen? (Schallschutz)', 'Aufstellung Wärmepumpe, Schallschutz, Lärm Nachbar, TA Lärm, Schallleistung, Abstand Grundstücksgrenze, Außengerät Standort, Wärmepumpe laut, Schallrechner, Aufstellort', 'Wärmepumpe',
$$Der Aufstellort entscheidet über Effizienz, Nachbarfrieden und Lebensdauer. Lärmbeschwerden sind einer der häufigsten Ärgerpunkte.

Darauf achtest du:
1. **Schall**: Maßgeblich ist die **TA Lärm** am Immissionsort (meist das Nachbarfenster). Richtwerte nachts z. B. **35 dB(A)** im reinen und **40 dB(A)** im allgemeinen Wohngebiet. Mit einem **Schallrechner** (z. B. vom Bundesverband Wärmepumpe) vorab prüfen.
2. **Reflexion**: Jede angrenzende Wand erhöht den Schallpegel – **Ecken und Nischen vermeiden**.
3. **Ausblasrichtung** nicht auf Nachbarfenster, Terrasse oder Gehweg richten.
4. **Luftkurzschluss vermeiden**: Ansaug- und Ausblasseite frei, Abstände laut Herstellerangabe.
5. **Fundament** tragfähig, Gerät **schwingungsentkoppelt**, Leitungen mit flexiblen Anschlüssen.
6. **Kondensat**: frostfreie Ableitung oder Kiesbett, kein Eis auf Wegen.
7. **Schnee und Laub**: Gerät erhöht aufstellen, Wartungszugang freihalten.
8. Bei **R290-Geräten** den **Schutzbereich** beachten (keine Fenster, Lichtschächte, Abläufe darin).

Fotos vom Aufstellort und Abstandsmaße in die Unterlagen.

**Wichtig:** Baurecht und Abstände zur Grundstücksgrenze sind nicht unsere Entscheidung im Feld – Klärung über Planung bzw. beim Chef nachfragen.$$),
('Heizstab der Wärmepumpe läuft dauernd – woran liegt das?', 'Heizstab, Elektroheizstab, Zusatzheizung, Stromverbrauch hoch, Wärmepumpe Stromrechnung, Bivalenzpunkt, Notbetrieb, Heizstab läuft, Heizpatrone, E-Heizstab', 'Wärmepumpe',
$$Der Heizstab ist ein reiner Stromheizer und sehr teuer im Betrieb. Läuft er häufig, ist meist etwas falsch eingestellt.

Prüfen:
1. **Energiezähler** im Menü auslesen: Wie viel Strom ging an den Heizstab, wie viel an den Verdichter?
2. **Bivalenzpunkt / Freigabetemperatur**: Ab welcher Außentemperatur darf der Heizstab zuschalten? Oft ist der Wert zu hoch eingestellt.
3. **Heizkurve zu hoch**: Erreicht die WP die geforderte Vorlauftemperatur nicht, hilft der Heizstab nach.
4. **Warmwasser**: Solltemperatur über dem, was die WP allein schafft? **Legionellenschaltung** zu oft eingestellt?
5. **Notbetrieb wegen Störung**: Liegt ein Fehler am Verdichter oder Kältekreis vor, heizt nur noch der Heizstab.
6. **Sperrzeiten des Netzbetreibers**: Nach langen Sperrzeiten kann die Regelung den Heizstab zur Nachheizung freigeben.
7. **Estrichtrocknungsprogramm** oder Ausheizfunktion noch aktiv?

Einstellungen dokumentieren und dem Kunden erklären, warum der Stromverbrauch sinken sollte.

**Wichtig:** Am Heizstab elektrisch nur nach den 5 Sicherheitsregeln arbeiten – Anschlussarbeiten macht eine Elektrofachkraft.$$),
('Brauchen wir bei der Wärmepumpe einen Pufferspeicher?', 'Pufferspeicher, Puffer, Trennspeicher, Reihenspeicher, Parallelspeicher, hydraulische Weiche, Abtauenergie, Mindestvolumenstrom, Wärmepumpe Speicher, Buffer', 'Wärmepumpe',
$$Ein Pufferspeicher ist **nicht immer nötig**. Er kostet Platz, Geld und durch Wärmeverluste und Mischung auch Effizienz. Entscheidend sind die **Herstellerangaben** und das Heizsystem.

Ein Puffer kann sinnvoll sein, wenn:
- der **Mindestvolumenstrom** der WP nicht sicher erreicht wird (viele Einzelraumregler),
- die **Abtauenergie** nicht aus dem Heizkreis kommen kann (zu kleines Anlagenvolumen),
- **mehrere Heizkreise** mit unterschiedlichen Temperaturen versorgt werden,
- die WP **zu groß** für die Heizlast ist und sonst taktet,
- Sperrzeiten des Netzbetreibers überbrückt werden müssen.

Varianten:
- **Reihenspeicher im Rücklauf**: erhöht Volumen, ohne Mischung von Temperaturen – oft effizienter.
- **Trennspeicher (parallel)**: entkoppelt Erzeuger- und Verbraucherkreis, braucht dann eine zweite Pumpe.

Gerade bei **Fußbodenheizung** mit großem Wasserinhalt und offenen Kreisen geht es oft ohne Puffer.

**Wichtig:** Die Hydraulik legt bei uns die Planung fest – Schema des Herstellers verwenden und Abweichungen nur nach Rücksprache mit dem Chef.$$),
('Was ist die JAZ und wie erreicht man eine gute?', 'JAZ, Jahresarbeitszahl, COP, Effizienz Wärmepumpe, Wärmepumpe effizient, Stromverbrauch, SCOP, Arbeitszahl, Wärmemengenzähler', 'Wärmepumpe',
$$Die **Jahresarbeitszahl (JAZ)** ist das Verhältnis von abgegebener Wärme zu eingesetztem Strom über ein ganzes Jahr. Eine JAZ von 3 heißt: aus 1 kWh Strom werden 3 kWh Wärme.

Nicht verwechseln:
- **COP**: Momentwert unter Prüfbedingungen (Labor).
- **SCOP**: rechnerischer Jahreswert nach Norm.
- **JAZ**: tatsächlicher Wert in der Anlage beim Kunden.

Als grobe Orientierung gilt für Luft-Wasser-WP im Bestand eine JAZ **ab etwa 3** als gut, Erdwärmepumpen liegen meist höher. Das hängt stark vom Gebäude ab.

So erreichst du eine gute JAZ:
1. **Vorlauftemperatur so niedrig wie möglich** – Faustregel: jedes Grad weniger bringt einige Prozent Effizienz.
2. **Hydraulischer Abgleich** und richtig eingestellte Pumpe.
3. **Takten vermeiden** (passende Dimensionierung, offene Heizkreise).
4. **Heizstab** nur wenn wirklich nötig freigeben.
5. **Warmwassertemperatur** nicht unnötig hoch, Zirkulation mit Zeitprogramm.
6. **Richtige Aufstellung** ohne Luftkurzschluss.

Die JAZ lässt sich nur mit **Wärmemengen- und Stromzähler** sauber ermitteln – bei vielen Geräten liefert das Menü Näherungswerte.

**Wichtig:** Gegenüber Kunden keine JAZ zusichern – Prognosen sind Rechenwerte, das echte Ergebnis hängt auch vom Nutzerverhalten ab.$$),
('Welche Vorlauftemperatur ist für eine Wärmepumpe sinnvoll?', 'Vorlauftemperatur, VL Temperatur, Wärmepumpe Heizkörper, Wärmepumpe Altbau, Niedertemperatur, 55 Grad, 35 Grad, Heizkörper tauschen, Fußbodenheizung Wärmepumpe', 'Wärmepumpe',
$$Je niedriger die Vorlauftemperatur, desto effizienter arbeitet die Wärmepumpe. Die nötige Temperatur hängt von **Heizlast** und **Heizflächen** ab.

Orientierung:
- **Fußbodenheizung**: oft **30–35 °C** bei Normaußentemperatur.
- **Größere Heizkörper / gut gedämmter Bestand**: oft **45–50 °C** machbar.
- **Über 55 °C** sinkt die Effizienz deutlich – dann Gebäude und Heizflächen genauer anschauen.

So findest du heraus, was im Bestand nötig ist:
1. **Test im Winter** mit der alten Heizung: Vorlauf schrittweise senken, bis einzelne Räume nicht mehr warm werden.
2. **Raumweise Heizlast** gegen die Leistung der vorhandenen Heizkörper prüfen (Heizkörperleistung bei niedriger Temperatur stark reduziert).
3. **Kritische Räume** identifizieren (oft Bad, Eckzimmer) und dort gezielt größere Heizkörper oder Niedertemperatur-Heizkörper einplanen.
4. **Hydraulischer Abgleich** durchführen.

Für die **Warmwasserbereitung** braucht die WP zeitweise höhere Temperaturen – das ist getrennt zu betrachten.

**Wichtig:** Aussagen zu Fördervoraussetzungen und Effizienzanforderungen nur nach aktuellem Stand machen – im Zweifel beim Chef nachfragen.$$),
('Wärmepumpe mit R290 (Propan) – was muss ich zur Sicherheit wissen?', 'R290, Propan, brennbares Kältemittel, A3, Schutzbereich, Sicherheitsbereich, Wärmepumpe Propan, Gaswarngerät, natürliches Kältemittel, Explosionsgefahr', 'Wärmepumpe',
$$R290 ist **Propan** – ein natürliches Kältemittel mit sehr geringem Treibhauspotenzial, aber **hoch entzündlich** (Sicherheitsgruppe **A3**) und **schwerer als Luft**. Austretendes Gas sammelt sich am Boden und in Vertiefungen.

Für die Praxis:
1. **Schutzbereich** um das Außengerät laut Herstellerangabe einhalten: darin **keine Zündquellen**, keine Fenster/Türen zu Kellern, **keine Lichtschächte, Bodenabläufe oder Kellerabgänge**.
2. Bei **Monoblock-Geräten** bleibt der Kältekreis draußen – im Haus nur Wasser. Den Kältekreis **nicht öffnen**.
3. Bei Arbeiten am oder nahe dem Kältekreis: **Gaswarngerät für Propan** mitführen, gut lüften, **funkenfreies Werkzeug** wo vorgeschrieben, nicht rauchen.
4. **Keine heißen Arbeiten** (Löten, Flex) am Gerät, solange es Kältemittel enthält.
5. Bei Geruch bzw. Alarm: Bereich räumen, Zündquellen vermeiden, **nicht elektrisch schalten** im Gefahrenbereich, Chef informieren.

Eingriffe in den Kältekreis brauchen die **Kältemittel-Sachkunde** und eine zusätzliche **Schulung für brennbare Kältemittel**.

**Wichtig:** Wenn du nicht geschult bist, arbeitest du nur am Wasserteil und an der Hydraulik. Wer bei uns R290-Kältekreisarbeiten machen darf, beim Chef nachfragen.$$),
('Inbetriebnahme einer Wärmepumpe – was gehört in den Check?', 'Inbetriebnahme Wärmepumpe, IBN, Checkliste Inbetriebnahme, Wärmepumpe starten, Übergabe, Inbetriebnahmeprotokoll, Erstinbetriebnahme, Wärmepumpe einschalten', 'Wärmepumpe',
$$Eine saubere Inbetriebnahme verhindert die meisten späteren Reklamationen. Arbeite mit der **Inbetriebnahme-Checkliste des Herstellers** – oft ist die Herstellergarantie daran gekoppelt.

Typische Punkte:
1. **Aufstellung**: Abstände, Fundament, Schwingungsentkopplung, Kondensatablauf, Schutzbereich (bei R290).
2. **Hydraulik**: Anlage nach VDI 2035 **befüllt, gespült und entlüftet**, Schmutzfänger sauber, Ausdehnungsgefäß und Sicherheitsventil passend.
3. **Elektrik**: Anschluss durch Elektrofachkraft abgeschlossen, Drehfeld/Spannung, Sperrsignal des Netzbetreibers, Fühler angeschlossen.
4. **Volumenstrom** prüfen und einstellen (Mindestvolumenstrom!).
5. **Regelung**: Uhrzeit, Heizkurve, Warmwasser-Sollwert, Legionellenschaltung, Heizstab-Freigabe, Sperrzeiten, Internet/App.
6. **Probebetrieb**: Verdichter läuft, Temperaturen plausibel, keine Fehlermeldungen, Geräusche ok.
7. **Estrichprogramm** bei Neubau berücksichtigen.
8. **Übergabe an den Kunden**: Bedienung erklären, Unterlagen übergeben, Inbetriebnahmeprotokoll unterschreiben lassen.

Fotos von Typenschild, Aufstellung und Einstellungen machen.

**Wichtig:** Ob die Inbetriebnahme durch uns oder durch den Herstellerkundendienst erfolgt, steht im Auftrag – im Zweifel beim Chef nachfragen.$$),
('Druckprüfung Trinkwasserinstallation – wie mache ich das richtig?', 'Druckprüfung, Dichtheitsprüfung, Belastungsprüfung, Trinkwasser abdrücken, abdrücken, Druckprobe, Prüfprotokoll, ZVSHK Merkblatt, DIN EN 806-4, Druckprobe Luft', 'Sanitär & Trinkwasser',
$$Jede neue oder geänderte Trinkwasserinstallation wird vor dem Verschließen geprüft und protokolliert. Grundlage sind **DIN EN 806-4** und das **ZVSHK-Merkblatt** zur Dichtheitsprüfung.

**Mit Luft oder Inertgas** (bevorzugt, wenn die Anlage nicht direkt danach in Betrieb geht – hygienisch besser):
1. Alle Leitungen sichtbar, Armaturen und Geräte (Speicher, Druckbehälter) abgesperrt oder abgeklemmt.
2. **Dichtheitsprüfung**: Richtwert **150 mbar**, Prüfzeit **mindestens 120 min** bis 100 l Leitungsvolumen, je weitere 100 l **+20 min**.
3. **Belastungsprüfung**: Richtwert **3 bar** bis DN 50 (größer: **1 bar**), **10 min**.
4. Alle Verbindungen auf Druckabfall bzw. mit Lecksuchmittel prüfen.

**Mit Wasser**: nur wenn die Anlage danach **gefüllt bleibt** und bald genutzt wird. Prüfdruck und Zeit nach Merkblatt bzw. Herstellerangabe des Rohrsystems.

Immer:
- **Prüfprotokoll** ausfüllen (Datum, Medium, Drücke, Zeiten, Ergebnis, Unterschrift).
- Bei Presssystemen die Herstellerangaben zur Erkennung unverpresster Verbindungen beachten.

**Wichtig:** Bei Prüfung mit Luft gilt: Druckluft speichert viel Energie – nie über den vorgegebenen Prüfdruck gehen und Prüfgerät mit Sicherheitsventil nutzen. Fehlt ein Protokollvordruck, beim Chef nachfragen.$$),
('Trinkwasseranlage spülen bei Inbetriebnahme – wie geht das?', 'spülen, Trinkwasser spülen, Inbetriebnahme Trinkwasser, Spülprotokoll, Wasser-Luft-Gemisch, Erstbefüllung, Stagnation, bestimmungsgemäßer Betrieb, VDI 6023, Neubau Wasser', 'Sanitär & Trinkwasser',
$$Vor der Inbetriebnahme wird die Trinkwasserinstallation gespült, damit Späne, Schmutz und Rückstände rauskommen. Maßgeblich sind **DIN EN 806-4**, das **ZVSHK-Merkblatt Spülen** und **VDI 6023** zur Hygiene.

Ablauf:
1. Anlage erst **kurz vor der Nutzung** füllen – ein gefülltes, ungenutztes Netz ist ein Hygienerisiko.
2. **Hauswasserfilter** einsetzen bzw. prüfen.
3. **Empfindliche Bauteile ausbauen oder überbrücken**: Perlatoren, Duschköpfe, Durchflussbegrenzer, Enthärtung, Durchlauferhitzer.
4. **Abschnittsweise spülen**: vom Hausanschluss beginnend, Strang für Strang, auf jeder Etage von der **nächstgelegenen zur entferntesten** Entnahmestelle.
5. Spülen mit **Wasser** oder **Wasser-Luft-Gemisch** – Verfahren und Mindestvolumenströme nach Merkblatt.
6. Bauteile wieder einbauen, **Spülprotokoll** ausfüllen.

Danach muss der **bestimmungsgemäße Betrieb** sichergestellt sein: regelmäßiger Wasseraustausch, Richtwert **spätestens alle 72 Stunden** (VDI 6023). Steht ein Gebäude länger leer, muss der Betreiber spülen oder es braucht ein Spülkonzept.

**Wichtig:** Kunde und Bauherr darauf hinweisen, wer nach der Übergabe für das regelmäßige Spülen zuständig ist. Bei Unklarheit beim Chef nachfragen.$$),
('Zirkulation einregulieren – welche Temperaturen müssen erreicht werden?', 'Zirkulation, Zirkulationsleitung, Zirkulationspumpe, Strangregulierventil, thermostatisches Regulierventil, Warmwasser dauert lange, 55 Grad, 60 Grad, DVGW W 551, Zirku', 'Sanitär & Trinkwasser',
$$Die Zirkulation hält das Warmwasser in den Leitungen warm und schützt vor Legionellenwachstum. Damit sie funktioniert, muss jeder Strang richtig einreguliert sein.

Sollwerte nach **DVGW W 551** (Großanlagen, gilt aber als Stand der Technik auch sonst):
- **Speicheraustritt**: mindestens **60 °C**.
- **Wiedereintritt Zirkulation** in den Speicher: mindestens **55 °C**.
- Temperaturdifferenz im Kreislauf: höchstens **5 K**.

Vorgehen:
1. Strangplan besorgen bzw. aufnehmen, Strangregulierventile finden.
2. Bei **thermostatischen Zirkulationsregulierventilen**: Temperatur einstellen (z. B. 57 °C), Ventile regeln selbst.
3. Bei **statischen Ventilen**: Voreinstellung nach Berechnung (Volumenstrom je Strang).
4. **Zirkulationspumpe** passend einstellen – nicht einfach auf Maximum.
5. Temperaturen an jedem Strang **messen** (Anlegethermometer am Rücklauf) und dokumentieren.
6. Rückflussverhinderer und Absperrungen im Zirkulationskreis prüfen.

Zeitschaltungen an der Zirkulation sind nur zulässig, wenn die Hygiene nicht leidet – bei Großanlagen höchstens **8 Stunden** am Tag Unterbrechung.

**Wichtig:** Kommt ein Strang nicht auf Temperatur, Ursache suchen (Luft, defektes Ventil, Pumpe zu klein) – nicht einfach die Speichertemperatur hochdrehen.$$),
('Welche Sicherungsarmatur nach DIN EN 1717 brauche ich?', 'DIN EN 1717, Rückflussverhinderer, Systemtrenner, Flüssigkeitskategorie, freier Auslauf, Rückfließen, Heizung befüllen, Gartenanschluss, Sicherungseinrichtung, BA, CA, EA', 'Sanitär & Trinkwasser',
$$Die **DIN EN 1717** schützt das Trinkwasser vor Rückfließen verschmutzter Flüssigkeiten. Welche Sicherungseinrichtung nötig ist, hängt von der **Flüssigkeitskategorie** ab.

Die Kategorien kurz:
- **Kat. 1**: Trinkwasser direkt aus der Leitung.
- **Kat. 2**: geschmacklich veränderte, aber ungefährliche Flüssigkeit (z. B. erwärmtes Trinkwasser).
- **Kat. 3**: gesundheitsgefährdend, geringe Giftigkeit – z. B. **Heizungswasser ohne Zusätze**.
- **Kat. 4**: gefährlicher, z. B. giftige Stoffe, Heizungswasser mit Inhibitoren.
- **Kat. 5**: krankheitserregend (Fäkalien, Gartenbewässerung mit Dünger, Regenwasser).

Typische Beispiele aus der Praxis:
1. **Heizungsbefüllung**: über **Systemtrenner Typ BA** bzw. Füllkombination – Schlauch nach dem Befüllen **abnehmen**.
2. **Wasserzähleranlage / Hausanschluss**: **Rückflussverhinderer Typ EA** (Kat. 2).
3. **Regenwassernachspeisung, Bewässerung**: **freier Auslauf (AA/AB)**.
4. **Außenzapfstelle**: mit integriertem Rückflussverhinderer und Rohrbelüfter.

Sicherungsarmaturen müssen **zugänglich** sein und regelmäßig geprüft bzw. gewartet werden.

**Wichtig:** Wenn du eine direkte Verbindung zwischen Trinkwasser und Nicht-Trinkwasser findest (z. B. fest angeschlossener Füllschlauch), Kunden darauf hinweisen und im Bericht vermerken.$$),
('Enthärtungsanlage – wann sinnvoll und was ist bei der Wartung zu tun?', 'Enthärtung, Enthärtungsanlage, Wasserenthärter, Kalk, Wasserhärte, Härtegrad, dH, Regeneriersalz, Salz nachfüllen, Ionenaustauscher, Verschneidung, Resthärte', 'Sanitär & Trinkwasser',
$$Hartes Wasser führt zu Kalk in Warmwasserbereitern, Armaturen und Duschköpfen. Eine Enthärtungsanlage (Ionenaustauscher) reduziert die Härte.

Wann sinnvoll?
- Härte beim **Wasserversorger** abfragen (Website oder Rechnung). Ab etwa **14 °dH** (Härtebereich hart) wird eine Enthärtung häufig empfohlen.
- Besonders bei **hoher Warmwassertemperatur**, Durchlauferhitzern oder Kunden mit Kalkproblemen.

Einbau-Grundsätze:
1. **Nach dem Hauswasserfilter** einbauen, Kaltwasser zur Küche (Trinkwasser) nach Kundenwunsch ggf. unbehandelt lassen.
2. **Verschneidung** einstellen, sodass eine **Resthärte** bleibt (Herstellerangabe, oft einige °dH) – ganz weiches Wasser kann Leitungen angreifen.
3. **Abwasseranschluss** mit **freiem Auslauf** für das Spülwasser.
4. Anlage muss **DIN- bzw. DVGW-geprüft** sein.

Wartung:
- Betreiber kontrolliert regelmäßig **Salzvorrat** (nur Regeneriersalz in Tablettenform).
- Fachbetrieb wartet nach **Herstellerangabe** bzw. **DIN EN 806-5** – je nach Nutzung halbjährlich bis jährlich: Härte messen, Regeneration prüfen, Dichtungen, Desinfektion.

**Wichtig:** Eine nicht gewartete Enthärtung kann verkeimen. Kunden auf Wartung hinweisen – ob wir dafür einen Wartungsvertrag anbieten, beim Chef nachfragen.$$),
('Verbrühschutz – wie stelle ich die Warmwassertemperatur sicher ein?', 'Verbrühschutz, Verbrühung, Thermostatmischer, Mischventil, Warmwasser zu heiß, Kindergarten, Pflegeheim, 38 Grad, Temperaturbegrenzung, Thermostatbatterie', 'Sanitär & Trinkwasser',
$$Warmwasser muss aus Hygienegründen heiß im System sein (Speicher **60 °C**), an der Zapfstelle darf aber niemand verbrüht werden. Lösung: **Verbrühschutz nahe der Entnahmestelle**.

Möglichkeiten:
1. **Thermostatarmaturen** (Dusche, Wanne) mit Sicherheitssperre bei z. B. 38 °C.
2. **Thermostatische Mischventile** unter dem Waschtisch oder für eine kleine Gruppe von Entnahmestellen.
3. **Elektronische Armaturen** mit Temperaturbegrenzung in öffentlichen Bereichen.

Orientierungswerte (DIN EN 806-2):
- **Kindergärten, Schulen**: max. etwa **38 °C** an Duschen und Waschtischen für Kinder.
- **Pflegeheime, Krankenhäuser**: max. etwa **43 °C** an Duschen.
- Konkrete Vorgaben des Betreibers bzw. der Planung haben Vorrang.

Worauf achten:
- **Zentrale Mischer** direkt hinter dem Speicher nicht so einsetzen, dass das ganze Netz kühler läuft – das widerspricht der Legionellenvorsorge.
- Thermische Desinfektion muss trotz Verbrühschutz möglich sein (ggf. Armatur mit Spülfunktion).
- Temperaturen nach Einbau **messen** und im Bericht vermerken.

**Wichtig:** Bei älteren Menschen und Kindern ist Verbrühung schnell gefährlich. Kunden mit diesen Gruppen im Haushalt aktiv auf Verbrühschutz ansprechen.$$),
('Pressverbindungen herstellen – worauf muss ich achten?', 'Pressen, Pressfitting, Pressverbindung, verpressen, Einstecktiefe, Mehrschichtverbundrohr, Pressbacke, Presskontur, unverpresst, entgraten, kalibrieren, Pressystem', 'Sanitär & Trinkwasser',
$$Pressverbindungen sind schnell und sicher – aber nur, wenn jeder Schritt sauber gemacht wird. Fehler sieht man oft erst Monate später.

Schritt für Schritt:
1. **Richtiges System**: Rohr, Fitting und Pressbacke müssen zusammenpassen (Hersteller, Kontur, Dimension). **Nicht mischen**, außer der Hersteller erlaubt es ausdrücklich.
2. **Rechtwinklig ablängen** mit Rohrabschneider oder Rohrschere – keine Säge.
3. **Entgraten** innen und außen, bei **Mehrschichtverbundrohr kalibrieren**.
4. **Einstecktiefe markieren** und Rohr bis zur Markierung einschieben.
5. **Dichtring** prüfen: vorhanden, unbeschädigt, richtiger Typ (z. B. EPDM für Wasser, gelber Fitting/HNBR für Gas).
6. **Pressen**: Backe rechtwinklig ansetzen, Presszyklus komplett durchlaufen lassen.
7. **Kontrolle**: Einstecktiefe noch sichtbar korrekt, Kontrollring/-etikett entfernt, Pressung sauber.

Gute Systeme haben eine **Unverpresst-undicht-Funktion** – nicht verpresste Fittings fallen bei der Druckprüfung auf.

**Wichtig:** Für **Gas** nur zugelassene, gelb gekennzeichnete Fittings mit passender Zulassung verwenden. Presswerkzeug regelmäßig warten lassen, sonst entstehen fehlerhafte Pressungen.$$),
('Wie dick muss ich Warm- und Kaltwasserleitungen dämmen?', 'Dämmung, Rohrdämmung, Isolierung, GEG Dämmung, Dämmstärke, Kaltwasser dämmen, Warmwasser dämmen, Schwitzwasser, Tauwasser, Heizungsrohre isolieren, Dämmschlauch', 'Sanitär & Trinkwasser',
$$Rohre werden aus zwei Gründen gedämmt: **Warme Leitungen** sollen keine Energie verlieren (**GEG**), **kalte Leitungen** sollen sich nicht erwärmen und nicht schwitzen (**DIN 1988-200**, Hygiene).

Warmgehende Leitungen (Heizung, Warmwasser, Zirkulation) nach **GEG**, bezogen auf Dämmstoff mit **λ = 0,035 W/(m·K)**:
- Innendurchmesser **bis 22 mm**: **20 mm** Dämmstärke.
- **Über 22 bis 35 mm**: **30 mm**.
- **Über 35 bis 100 mm**: Dämmstärke **gleich Innendurchmesser**.
- **Über 100 mm**: **100 mm**.
- In Wand- und Deckendurchbrüchen, an Kreuzungen und Verbindungsstellen: **halbe** Dämmstärke.
- Bei anderem λ-Wert umrechnen bzw. Herstellertabelle nutzen.

Kaltwasserleitungen:
- Ziel: Kaltwasser soll **nicht über 25 °C** warm werden.
- Dämmstärke je nach Einbausituation nach **Tabelle der DIN 1988-200** – besonders wichtig, wenn kalte neben warmen Leitungen im Schacht oder Vorwand laufen.
- Diffusionsdicht dämmen, damit kein **Tauwasser** entsteht.

Dämmung **lückenlos** an Armaturen und Formteilen, Stöße verkleben.

**Wichtig:** Brandschutz bei Durchführungen durch Brandwände und Decken beachten – nur zugelassene Abschottungen nach Verwendbarkeitsnachweis. Im Zweifel beim Chef bzw. Planer nachfragen.$$),
('Druckminderer – wann brauche ich einen und wie stelle ich ihn ein?', 'Druckminderer, Wasserdruck zu hoch, Druckregler, Hauswasserstation, Ruhedruck, Sicherheitsventil Speicher tropft, Wasserdruck einstellen, Druckminderventil', 'Sanitär & Trinkwasser',
$$Ein Druckminderer schützt die Trinkwasserinstallation vor zu hohem Versorgungsdruck, verringert Geräusche und Wasserverbrauch.

Wann nötig?
- Wenn der **Versorgungsdruck** dauerhaft höher ist als für Armaturen und Geräte zulässig.
- Typischer Fall: Der Ruhedruck liegt über **80 % des Ansprechdrucks** des Sicherheitsventils am Warmwasserspeicher (bei 6 bar also über **4,8 bar**) – sonst tropft das Speicher-Sicherheitsventil bei jedem Aufheizen.
- Viele Hersteller empfehlen ihn generell als Teil der **Hauswasserstation** (Filter + Druckminderer).

Einstellen:
1. Einbau **nach dem Wasserzähler** und Filter, Pfeilrichtung beachten.
2. Alle Entnahmestellen schließen.
3. Mit der Stellschraube den **Hinterdruck** einstellen – Richtwert im Einfamilienhaus oft **3–4 bar**, Herstellerangaben der Geräte beachten.
4. Manometer ablesen, einmal zapfen und Ruhedruck erneut kontrollieren.
5. Einstellwert im Bericht notieren.

Wartung: Siebeinsatz reinigen, Funktion prüfen – nach **Herstellerangabe** bzw. **DIN EN 806-5** regelmäßig, meist jährlich.

**Wichtig:** Steigt der Druck hinter dem Druckminderer bei geschlossenen Zapfstellen langsam an, ist der Druckminderer undicht und muss gewartet oder getauscht werden.$$),
('Bodengleiche Dusche – welches Gefälle und was ist beim Ablauf zu beachten?', 'bodengleiche Dusche, Gefälle Dusche, Duschrinne, Punktablauf, Bodenablauf, ebenerdige Dusche, Aufbauhöhe, walk-in, Sperrwasserhöhe, Gefälleestrich, barrierefreie Dusche', 'Bad',
$$Bei der bodengleichen Dusche entscheidet sich vieles schon im Rohbau: Aufbauhöhe, Ablaufposition und Gefälle müssen früh feststehen.

Gefälle:
- Üblich sind **1–2 %** zum Ablauf. Für **barrierefreie** Duschen nach DIN 18040-2 höchstens **2 %**.
- Das Gefälle muss **im Untergrund** (Estrich bzw. Duschelement) liegen, nicht erst im Fliesenkleber.

Ablauf:
1. **Aufbauhöhe** vorab klären: Ablauf, Gefälle, Abdichtung und Belag müssen in den vorhandenen Fußbodenaufbau passen.
2. **Ablaufleistung** passend zur Brause wählen – Regenbrausen bringen viel Wasser.
3. **Sperrwasserhöhe** des Geruchsverschlusses nach Herstellerangabe bzw. DIN EN 1253, Revisionsmöglichkeit einplanen.
4. **Rinne oder Punktablauf**: Rinne erlaubt Gefälle in nur eine Richtung (großformatige Fliesen), Punktablauf braucht Gefälle in mehrere Richtungen (Kehlschnitte).
5. **Abdichtung** mit passender **Dichtmanschette/Klebeflansch** an den Ablauf anschließen (DIN 18534).
6. Ablauf vor dem Estrich **befestigen, ausrichten und gegen Schmutz schützen**.

Abwasserleitung mit ausreichendem Gefälle und Belüftung.

**Wichtig:** Schallschutz beachten – Ablauf und Rohre körperschallgedämmt einbauen. Bei Gewerkeschnittstellen mit Estrichleger und Fliesenleger früh absprechen, wer was macht – im Zweifel beim Chef nachfragen.$$),
('Vorwand-Installation montieren – worauf muss ich achten?', 'Vorwand, Vorwandinstallation, Vorwandelement, Montageelement, WC-Element, Trockenbau Bad, Unterputzspülkasten, Montagehöhe, Installationswand, Geberit, Vorwandmodul', 'Bad',
$$Fehler in der Vorwand sind nach dem Fliesen teuer. Deshalb vor dem Beplanken alles prüfen und dokumentieren.

Montage:
1. **Maße und Lage** nach Plan: Achsmaße der Objekte, Fliesenraster und Fertigfußboden (Meterriss!) beachten.
2. Elemente **lotrecht und waagerecht** setzen, an **tragfähigem Untergrund** befestigen (Boden und Wand bzw. Ständerwerk).
3. **Montagehöhen** nach Herstellerangabe und Kundenwunsch: WC-Sitzhöhe Standard etwa **40–42 cm**, barrierefrei **46–48 cm**.
4. **Schallschutz**: Schallschutzsets und Körperschalldämmung verwenden, Rohre nicht starr an die Wand.
5. **Leitungen** sauber anschließen, Rohrenden mit Stopfen gegen Schmutz schützen.
6. **Druckprüfung** und **Funktionsprüfung** der Abläufe vor dem Schließen.
7. **Fotos** mit Zollstock von allen Leitungswegen machen – hilft später beim Bohren.

Beplankung:
- In Feuchträumen **imprägnierte Gipsplatten** (Typ H2) bzw. zementgebundene Platten, je nach Beanspruchung.
- Revisionsöffnung für Spülkasten bzw. Drückerplatte freihalten.
- Abdichtung im Spritzwasserbereich nach **DIN 18534**.

**Wichtig:** Bei schweren Objekten oder Stützklappgriffen (barrierefrei) Verstärkung bzw. passende Montageelemente vorsehen. Absprache mit Trockenbauer und Fliesenleger frühzeitig klären.$$),
('Barrierefreies Bad nach DIN 18040-2 – welche Maße muss ich kennen?', 'barrierefrei, DIN 18040-2, behindertengerecht, seniorengerecht, rollstuhlgerecht, Bewegungsfläche, Stützklappgriff, unterfahrbar, altersgerechtes Bad, bodengleich', 'Bad',
$$Die **DIN 18040-2** unterscheidet **barrierefrei** und **rollstuhlgerecht (R)**. Viele Kunden wollen „seniorengerecht" – dann klären, welcher Standard gemeint ist, besonders wenn eine Förderung beantragt wird.

Wichtige Maße (Auszug, barrierefrei / rollstuhlgerecht):
- **Bewegungsflächen** vor WC, Waschtisch und in der Dusche: **120 × 120 cm** / **150 × 150 cm**. Bewegungsflächen dürfen sich überlagern.
- **Dusche bodengleich**, Absenkung höchstens **2 cm**, Gefälle max. **2 %**.
- **WC-Sitzhöhe** inkl. Sitz: **46–48 cm**.
- Rollstuhlgerecht: WC seitlich anfahrbar, Abstand **90 cm** neben dem WC, **Stützklappgriffe** beidseitig.
- **Waschtisch unterfahrbar**, Oberkante max. **80 cm** (R), Unterputz- oder Flachaufputzsiphon.
- **Tür** lichte Breite mind. **80 cm** (barrierefrei) bzw. **90 cm** (R), nicht nach innen aufschlagend.
- Rutschhemmende Bodenbeläge, kontrastreiche Gestaltung.

Praxis:
1. Bestand genau aufmessen und mit Kunden die Bedürfnisse klären (Rollator, Rollstuhl, Pflegeperson).
2. **Wandverstärkungen** für spätere Haltegriffe mit einplanen.
3. Thermostatarmaturen als Verbrühschutz.

**Wichtig:** Maße bitte gegen die aktuelle Norm prüfen. Ob und welche Förderung (z. B. über KfW oder Pflegekasse) aktuell möglich ist, ändert sich – beim Chef nachfragen.$$),
('Silikonfuge erneuern – wie mache ich das sauber?', 'Silikon, Silikonfuge, Fuge erneuern, Wartungsfuge, Schimmel Fuge, Badewanne Fuge, Dusche Fuge, Silikon ziehen, Fugenschnur, Sanitärsilikon, Silicon', 'Bad',
$$Silikonfugen sind **Wartungsfugen** – sie altern und müssen regelmäßig erneuert werden. Gute Vorarbeit entscheidet über die Haltbarkeit.

So geht's:
1. **Alte Fuge komplett entfernen** (Cutter, Fugenmesser), Reste mit Silikonentferner restlos abnehmen. Altes Silikon nimmt kein neues an.
2. Fugenflanken **reinigen, entfetten und trocknen** lassen. Bei Schimmel gründlich behandeln und gut trocknen.
3. Bei tiefen Fugen **Rundschnur (Hinterfüllprofil)** einlegen – das Silikon soll nur an **zwei Flanken** haften, nicht am Fugengrund (sonst reißt es).
4. Bei Bedarf **Primer** nach Herstellerangabe.
5. **Badewanne oder Duschwanne mit Wasser füllen**, damit sie sich setzt – sonst reißt die Fuge später bei Belastung.
6. Ränder abkleben, **Sanitärsilikon mit Fungizid** einspritzen, mit Glättmittel und Fugenspachtel abziehen, Klebeband sofort abziehen.
7. **Aushärtezeit** nach Herstellerangabe einhalten (meist mindestens 24 Stunden), Wanne erst danach entleeren und nutzen.

Kunden darauf hinweisen: Gut lüften und Fugen trocken halten verlängert die Lebensdauer.

**Wichtig:** Die Silikonfuge ersetzt **keine Abdichtung**. Läuft Wasser hinter die Fuge, liegt das Problem tiefer – dann Untergrund prüfen und dem Chef melden.$$),
('WC-Spülkasten läuft nach oder spült nicht richtig – was prüfen?', 'Spülkasten läuft, WC läuft nach, Toilette läuft, Spülung defekt, Füllventil, Ablaufventil, Spülkasten füllt nicht, Unterputzspülkasten, Drückerplatte, Klo spült nicht, Spülkasten tropft', 'Bad',
$$Ein nachlaufender Spülkasten kostet den Kunden viel Wasser. Die Ursache findest du meist schnell.

Erst **Hersteller und Modell** bestimmen (Drückerplatte abnehmen, Typenschild im Spülkasten), damit du die richtigen Ersatzteile mitnimmst.

**Spülkasten läuft nach** (Wasser läuft ständig in die Schüssel):
1. **Wasserstand** prüfen: Läuft Wasser über den **Überlauf**? Dann schließt das **Füllventil** nicht → Füllventil reinigen, Dichtung tauschen oder Ventil ersetzen, Füllhöhe einstellen.
2. Wasserstand unter dem Überlauf, aber es läuft trotzdem? Dann ist die **Dichtung am Ablaufventil** verkalkt oder verschmutzt → Dichtung reinigen bzw. tauschen.
3. **Betätigung** klemmt (Seilzug, Stößel zu lang) → nachstellen.

**Spülkasten füllt nicht oder langsam**:
- **Eckventil** offen? **Sieb im Füllventil** verschmutzt? Füllventil defekt?

**Spülung zu schwach**:
- Spülmenge falsch eingestellt (große/kleine Spültaste), Wasserstand zu niedrig, Ablaufventil öffnet nicht voll.

Bei Unterputzspülkästen: Absperrung im Spülkasten nutzen, nach Arbeiten alles auf Dichtheit prüfen.

**Wichtig:** Teile vorher prüfen, ob sie vorrätig sind – welche Ersatzteile im Auto bzw. Lager vorgehalten werden, beim Chef nachfragen.$$),
('Klimaanlage tropft innen – Kondensat läuft nicht ab, was tun?', 'Klimaanlage tropft, Kondensat Klima, Kondenswasser, Innengerät tropft, Kondensatpumpe, Kondensatschlauch, Klima Wasser läuft raus, Kondensatwanne, Split Klima tropft', 'Klimaanlage',
$$Wenn das Innengerät tropft, kommt das Kondensat nicht richtig weg. Das kann Wände und Möbel schädigen – zügig handeln.

Prüfen:
1. **Gefälle** der Kondensatleitung: durchgehend fallend, ohne Durchhänger oder Steigungen? Ist das **Innengerät waagerecht** bzw. leicht zum Ablauf geneigt montiert?
2. **Kondensatwanne und Ablaufstutzen** verschmutzt (Staub, Biofilm, Schleim)? Reinigen und desinfizieren.
3. **Kondensatpumpe** (falls vorhanden): läuft sie, ist der Schwimmer frei, Sicherheitsabschaltung angeschlossen?
4. **Leitungsende**: frei, nicht eingefroren, nicht im Wasser oder abgeknickt? Geruchsverschluss vorhanden, wenn in die Entwässerung eingeleitet wird?
5. **Vereisung am Verdampfer**: Wenn das Eis abtaut, läuft mehr Wasser an als die Wanne fasst. Ursachen: **verschmutzte Filter**, zu niedrige Lüfterstufe, **Kältemittelmangel**.
6. **Isolierung** der Kältemittelleitungen am Innengerät dicht? Sonst tropft Kondensat außen an den Rohren.

Nach der Reinigung mit Wasser in der Wanne den Abfluss testen.

**Wichtig:** Bei Verdacht auf Kältemittelmangel nicht einfach nachfüllen – das ist ein Leck und muss von einer Person mit Kältemittel-Sachkunde gesucht und repariert werden.$$),
('Vakuum ziehen und Dichtheitsprüfung bei Split-Klima – wie geht das?', 'Vakuum ziehen, evakuieren, Vakuumpumpe, Dichtheitsprüfung Klima, Stickstoff abdrücken, Micron, Vakuummeter, Druckprobe Kältemittel, Split Klima Montage, Monteurhilfe', 'Klimaanlage',
$$Nach der Montage der Kältemittelleitungen muss der Kreis **dicht** und **trocken** sein. Feuchtigkeit und Luft im Kältekreis schädigen den Verdichter.

Ablauf (Richtwerte – Herstellerangabe hat Vorrang):
1. **Druckprobe mit trockenem Stickstoff**: Leitungen und Innengerät mit Stickstoff auf den vom Hersteller angegebenen Prüfdruck bringen. Mit Lecksuchspray alle Bördel- und Lötstellen prüfen. Druck über eine angemessene Zeit beobachten.
2. **Stickstoff ablassen**.
3. **Vakuum ziehen** mit geeigneter Vakuumpumpe und **elektronischem Vakuummeter** (Manometer reichen nicht). Ziel: Richtwert **unter etwa 1 mbar** (ca. 500–700 Micron).
4. **Haltetest**: Pumpe absperren und beobachten. Steigt der Druck deutlich an, ist noch Feuchtigkeit drin oder es gibt ein Leck.
5. Danach **Ventile am Außengerät öffnen** und das vorgefüllte Kältemittel freigeben.
6. Ventilkappen dicht aufsetzen, Werte im **Inbetriebnahmeprotokoll** eintragen.

Werkzeug: kurze, dicke Schläuche oder Vakuumschläuche, Kerneinsätze der Schraderventile ggf. ausbauen – das beschleunigt das Evakuieren.

**Wichtig:** Arbeiten am Kältekreis, auch Vakuum ziehen und Ventile öffnen, nur mit gültiger **F-Gase-Sachkunde** bzw. unter direkter Aufsicht einer zertifizierten Person.$$),
('Kältemittelleitung zu lang oder zu kurz – muss ich nachfüllen?', 'Leitungslänge, Kältemittelleitung, Nachfüllmenge, vorgefüllt, Klima Leitungslänge, Höhenunterschied, Kältemittel nachfüllen, Split Klima Rohrlänge, Mindestlänge, Ölhebebogen', 'Klimaanlage',
$$Split-Außengeräte sind ab Werk für eine bestimmte Leitungslänge **vorgefüllt**. Weicht die tatsächliche Länge ab, musst du die **Herstellerangaben** beachten.

Darauf achtest du:
1. **Vorgefüllte Länge** auf dem Typenschild bzw. in der Montageanleitung nachlesen (oft einige Meter).
2. **Längere Leitung**: Kältemittel nach Tabelle **in Gramm pro Meter** nachfüllen. Nur mit **Waage**, nie nach Gefühl oder nur nach Druck.
3. **Maximale Leitungslänge** und **maximaler Höhenunterschied** zwischen Innen- und Außengerät dürfen nicht überschritten werden.
4. **Mindestlänge** beachten – zu kurze Leitungen können Geräusche, Schwingungen und Probleme bei der Ölrückführung verursachen.
5. Bei großen Höhenunterschieden ggf. **Ölhebebögen** nach Herstellerangabe.
6. **Leitungsquerschnitt** passend zum Gerät, saubere Biegungen ohne Knicke.

Nachgefüllte Menge und Gesamtfüllmenge auf dem **Etikett am Gerät** und im **Protokoll** dokumentieren – das ist auch für die Berechnung der CO2-Äquivalente und eventuelle Dichtheitskontrollpflichten wichtig.

**Wichtig:** Kältemittel nachfüllen darf nur, wer die passende **F-Gase-Sachkunde** hat. Ohne Zertifikat nur vorbereiten, nicht am Kältekreis eingreifen.$$),
('Klimaanlage kühlt nicht richtig – was prüfe ich zuerst?', 'Klima kühlt nicht, Klimaanlage schwach, Split Klima Störung, Klimagerät kalt, Klima Fehler, Klimaanlage bringt nichts, Klimagerät warm, Klimaanlage defekt', 'Klimaanlage',
$$Bevor du am Kältekreis suchst, erst die einfachen Ursachen ausschließen – oft liegt es an Bedienung oder Verschmutzung.

1. **Bedienung**: Betriebsart wirklich **Kühlen** (nicht Lüften, Trocknen, Heizen)? Solltemperatur sinnvoll? Timer oder Eco-Modus aktiv? Batterien der Fernbedienung ok?
2. **Fehlercode** am Innengerät oder in der App ablesen.
3. **Filter am Innengerät** verschmutzt? Reinigen.
4. **Außengerät**: Wärmetauscher verdreckt (Pollen, Laub)? Ventilator läuft? Genug Abstand, kein Luftkurzschluss? Direkte Sonne und Hitzestau?
5. **Raum**: Zu groß für das Gerät? Fenster offen, viel Sonne, Wärmequellen?
6. **Temperaturen messen**: Ansaug- und Ausblastemperatur am Innengerät – eine sehr geringe Differenz deutet auf ein Problem im Kältekreis hin.
7. **Vereisung** an Innengerät oder Leitungen → oft Filter, Lüfter oder Kältemittelmangel.

Wenn alles Äußere in Ordnung ist: Termin mit Kältetechnik-Sachkundigem zur **Druck- und Leckprüfung**.

**Wichtig:** Kältemittel ohne Lecksuche nachzufüllen ist nicht erlaubt und bringt nichts. Arbeiten am Kältekreis nur mit gültiger F-Gase-Sachkunde.$$),
('F-Gase-Sachkunde – welche Kategorie brauche ich und wie komme ich dran?', 'F-Gase, Kälteschein, Sachkunde Kältemittel, Kategorie I, Kategorie II, Zertifikat Kältemittel, Chemikalien-Klimaschutzverordnung, Sachkundenachweis, Kältemittelschein, F Gase Zertifikat', 'Klimaanlage',
$$Wer an Kälte- und Klimaanlagen oder Wärmepumpen mit fluorierten Kältemitteln **installiert, wartet, repariert, Dichtheit prüft oder Kältemittel zurückgewinnt**, braucht ein **personenbezogenes Zertifikat**. Grundlage sind die **EU-F-Gase-Verordnung** und die deutsche **Chemikalien-Klimaschutzverordnung**.

Kategorien (vereinfacht):
- **Kategorie I**: alle Tätigkeiten an allen Anlagengrößen.
- **Kategorie II**: Installation, Wartung, Reparatur und Rückgewinnung an Anlagen mit **weniger als 3 kg** Kältemittel (hermetisch geschlossen: weniger als 6 kg) – deckt viele Split-Geräte im Wohnbereich ab.
- **Kategorie III**: nur Rückgewinnung an kleinen Anlagen.
- **Kategorie IV**: nur Dichtheitskontrolle ohne Eingriff in den Kältekreis.

So kommst du dran:
1. Lehrgang mit **Theorie- und Praxisprüfung** bei einer anerkannten Stelle (z. B. Handwerkskammer, Innung, Hersteller-Akademie).
2. Zertifikat gut aufbewahren, Kopie in die Firma.
3. Für **brennbare Kältemittel** (z. B. R290, R32) zusätzliche Schulung sinnvoll bzw. gefordert.

Zusätzlich braucht der **Betrieb** eine eigene Zertifizierung.

**Wichtig:** Die Vorgaben werden durch die neue F-Gase-Verordnung schrittweise angepasst. Ob und wann du den Lehrgang machst und wer die Kosten trägt, beim Chef nachfragen.$$),
('Kunde ruft wegen Störung an – welche Fragen stelle ich am Telefon?', 'Ersteinschätzung, Telefon Kunde, Störungsannahme, Anruf Kunde, Heizung kaputt Anruf, Fragen am Telefon, Dringlichkeit, Notfall erkennen, Telefonleitfaden, Kundenanruf', 'Kundendienst & Notdienst',
$$Mit den richtigen Fragen am Telefon erkennst du Notfälle, nimmst die passenden Teile mit und sparst Fahrten.

1. **Sicherheit zuerst**: Riecht es nach **Gas**? Läuft **Wasser** unkontrolliert? Riecht es verbrannt oder gibt es Rauch? → Dann sofort Notfallanweisungen geben (Gas: keine Schalter, Fenster auf, Haus verlassen, Notruf des Netzbetreibers; Wasser: Hauptabsperrung schließen).
2. **Kontakt**: Name, Adresse, Telefonnummer, ggf. abweichender Ansprechpartner vor Ort.
3. **Anlage**: Was für ein Gerät (Gastherme, Wärmepumpe, Öl, Klima)? **Hersteller, Typ** – am besten **Foto vom Typenschild** und vom Display per Handy schicken lassen.
4. **Problem**: Was genau passiert? **Fehlercode**? Seit wann? Kam es schon öfter vor?
5. **Einfache Checks mit dem Kunden**: Strom/Sicherung, Anlagendruck am Manometer, Raumthermostat, Gashahn offen. Ein **einmaliges Entstören** ist ok, mehrfaches nicht.
6. **Dringlichkeit**: Kein Heizung bei Frost, Kleinkinder, ältere oder kranke Menschen im Haushalt?
7. **Organisatorisches**: Kunde bekannt? Wartungsvertrag? Zugang, Parken, Haustiere, wann jemand zu Hause ist.

Alles direkt in den Auftrag eintragen.

**Wichtig:** Am Telefon **keine Preis- oder Terminzusagen** machen, die du nicht sicher halten kannst. Wie Notdiensteinsätze priorisiert und berechnet werden, beim Chef nachfragen.$$),
('Was gehört ins Kundendienstauto?', 'Kundendienstfahrzeug, Auto Ausstattung, Servicewagen, Werkzeug Auto, Bestückung, Kundendienstauto, Ersatzteile Auto, Packliste, Messgeräte, Firmenwagen', 'Kundendienst & Notdienst',
$$Ein gut bestücktes Auto spart Zweitfahrten und macht einen professionellen Eindruck. Prüfe deine Bestückung regelmäßig, am besten wöchentlich.

Grundausstattung (Beispiele):
- **Messgeräte**: Abgasmessgerät, Multimeter, Spannungsprüfer (zweipolig), Druckmessgerät/Manometer für Gas und Wasser, Gaslecksuchgerät oder Lecksuchspray, Anlegethermometer.
- **Werkzeug**: Grundwerkzeugkoffer, Entlüftungsschlüssel, Rohrzangen, Akkuschrauber, Inspektionslampe/Stirnlampe, Spiegel, Bürsten für Wartung.
- **Befüllen**: Füllschlauch mit **Systemtrenner**, Entsalzungspatrone (falls bei uns üblich), Eimer, Lappen, Nasssauger.
- **Verbrauchsmaterial**: Dichtungen, Hanf und Dichtpaste, Teflonband, Schläuche, Kabelbinder, Sicherungen, Kleinmaterial.
- **Häufige Ersatzteile**: z. B. Elektroden, Dichtungssätze, Füllventile, Entlüfter – abhängig von den Geräten unserer Kunden.
- **Kundenschutz**: Schuhüberzieher, Abdeckfolie, Malervlies, Handfeger.
- **Sicherheit**: PSA, **Feuerlöscher**, Erste-Hilfe-Kasten, Absperrband, CO-Warner.
- **Unterlagen**: Tablet/Handy mit Herstellerunterlagen, Auftragsformulare, Prüfprotokolle.

Verbrauchtes Material sofort notieren, damit es nachbestellt wird.

**Wichtig:** Welche Standardbestückung bei uns gilt und wie Nachschub läuft, beim Chef nachfragen. Ladung immer sichern – lose Teile werden beim Bremsen gefährlich.$$),
('Wie verhalte ich mich beim Kunden – vor allem bei Mehrkosten oder Beschwerden?', 'Kundenkommunikation, Kunde, Auftreten, Benehmen, Mehrkosten, Beschwerde, Reklamation, unzufriedener Kunde, Kundengespräch, Kundenumgang, Nachtrag', 'Kundendienst & Notdienst',
$$Der Kunde beurteilt uns nicht nur nach der Technik, sondern danach, wie wir auftreten. Ein paar Grundregeln machen viel aus.

Beim Ankommen:
1. **Pünktlich** sein oder rechtzeitig Bescheid geben, wenn es später wird.
2. **Vorstellen** (Name, Firma), **Schuhüberzieher** an, Arbeitsbereich **abdecken**.
3. Kurz zuhören: Was ist das Problem aus Sicht des Kunden?

Während der Arbeit:
- **Erklären, was du machst** – in einfachen Worten, ohne Fachchinesisch.
- **Mehrkosten** (zusätzliche Teile, mehr Zeit, anderer Schaden als gedacht) **vorher ansprechen** und das Okay des Kunden einholen. Im Bericht vermerken.
- Keine Aussagen über **Kollegen, andere Firmen oder Vorgänger-Handwerker**.
- Keine **Preise oder Garantien** zusagen, die nicht abgestimmt sind.

Am Ende:
- Arbeitsplatz **sauber** hinterlassen, Müll mitnehmen.
- Ergebnis erklären, auf Auffälligkeiten hinweisen (z. B. alte Teile, nächste Wartung).
- Arbeitsbericht **unterschreiben** lassen.

Bei **Beschwerden**: ruhig bleiben, zuhören, nicht diskutieren, wer schuld ist. Notieren und sagen, dass sich das Büro bzw. der Chef meldet.

**Wichtig:** Bei Streit über Kosten oder Gewährleistung nichts vor Ort entscheiden – das klärt der Chef.$$),
('Unbekannter Fehlercode – wie gehe ich allgemein vor?', 'Fehlercode, Störcode, Fehlermeldung, Error, Display blinkt, Störung Code, Fehlernummer, Diagnose, Herstellerhotline, Servicecode', 'Kundendienst & Notdienst',
$$Fehlercodes sind herstellerspezifisch – derselbe Code bedeutet bei zwei Marken etwas völlig anderes. Deshalb immer zuerst das Gerät genau identifizieren.

1. **Gerät bestimmen**: Hersteller, Typ, Baujahr, Softwarestand – **Typenschild fotografieren**.
2. **Code genau notieren** inkl. Zusatzinfos (Buchstabe, Unternummer, blinkend oder dauerhaft) und **Foto vom Display**.
3. **Störhistorie** auslesen: Wann trat der Fehler zuerst auf, wie oft?
4. **Unterlagen**: Service- oder Installationsanleitung, **Hersteller-App** bzw. Fachhandwerker-Portal, Hersteller-Servicehotline.
5. **Grundchecks**, egal welcher Code: Spannungsversorgung, Gas bzw. Brennstoff, Anlagendruck, Volumenstrom, Fühlerwerte, Steckverbindungen und Kabel sichtbar ok?
6. **Ursache beheben**, nicht nur quittieren. Wiederholtes Entstören ohne Ursache führt oft zu Folgeschäden.
7. **Dokumentieren**: Code, Ursache, Maßnahme, getauschte Teile – hilft beim nächsten Mal und den Kollegen.

Kommst du nicht weiter: Kollegen oder Chef anrufen, bevor du auf Verdacht teure Teile tauschst.

**Wichtig:** Sicherheitsrelevante Störungen (Flammenüberwachung, Abgas, Überhitzung) nie überbrücken. Wenn das Gerät nicht sicher läuft, außer Betrieb lassen und den Kunden darüber informieren.$$),
('Kein Warmwasser beim Kunden – Checkliste zur Fehlersuche', 'kein Warmwasser, Warmwasser kalt, Warmwasser geht nicht, Speicher wird nicht warm, Kombitherme Warmwasser, Durchlauferhitzer, Dreiwegeventil, Plattenwärmetauscher, WW kalt', 'Kundendienst & Notdienst',
$$Kein Warmwasser ist für Kunden sehr unangenehm. Erst klären, wie das Warmwasser bereitet wird – dann gezielt suchen.

**Speicher mit Heizgerät oder Wärmepumpe**:
1. **Speichertemperatur** und Solltemperatur in der Regelung prüfen, Zeitprogramm und Urlaubsmodus kontrollieren.
2. **Speicherfühler**: richtig gesteckt, Wert plausibel (Widerstand nach Tabelle)?
3. **Speicherladepumpe** bzw. **Umschaltventil** (3-Wege-Ventil) schaltet?
4. Liegt eine **Störung am Wärmeerzeuger** vor?

**Kombitherme (Durchlaufprinzip)**:
1. Springt das Gerät beim Zapfen an? **Durchflusssensor** bzw. Strömungsschalter prüfen.
2. **Plattenwärmetauscher verkalkt**? Typisch bei hartem Wasser.
3. **Umschaltventil** hängt?

**Elektro-Durchlauferhitzer**: **Sicherungen** (alle drei Phasen), Luft im Gerät nach Wasserabschaltung, Mindestdurchfluss.

**Nur an einer Zapfstelle kalt**: Armatur oder **Thermostatmischer** defekt bzw. verkalkt, Rückflussverhinderer in der Armatur.

**Lauwarm überall**: Zirkulation drückt kaltes Wasser in die Warmwasserleitung (defekter Rückflussverhinderer), falsch eingestellter zentraler Mischer.

**Wichtig:** Bei Arbeiten an Elektrogeräten Spannung freischalten. Wenn die Warmwassertemperatur für Hygiene dauerhaft zu niedrig ist, Kunden auf das Legionellenrisiko hinweisen.$$),
('Löten oder Flexen auf der Baustelle – was gilt für heiße Arbeiten und Brandwache?', 'heiße Arbeiten, Brandwache, Feuerarbeiten, Schweißerlaubnis, Erlaubnisschein, Löten Brandgefahr, Flex Funken, Brandschutz Baustelle, Feuerlöscher, Nachkontrolle', 'Arbeitssicherheit',
$$Beim Löten, Schweißen, Trennschleifen oder Abflammen entstehen Flammen, Funken und heiße Teile. Viele Brände auf Baustellen und in Bestandsgebäuden entstehen genau so – oft erst Stunden später.

Vor den Arbeiten:
1. Prüfen, ob es eine Alternative ohne Flamme gibt (z. B. **Pressen statt Löten**).
2. Bei erhöhter Brandgefahr einen **Erlaubnisschein für feuergefährliche Arbeiten** ausfüllen lassen.
3. **Brennbares entfernen** oder mit nicht brennbarem Material abdecken (Dämmung, Holz, Folien, Verpackung). Auch auf **Hohlräume**, Fugen und Durchbrüche achten – Funken fliegen weit.
4. **Feuerlöscher** griffbereit, ggf. Löschdecke und Wasser.
5. Rauchmelder und Brandmeldeanlagen nur nach Absprache mit dem Betreiber abdecken.

Während der Arbeiten:
- Hitzeschutzmatte hinter der Lötstelle, Flamme nie unbeaufsichtigt, Gasflaschen gesichert.
- Wenn gefordert: **Brandwache** mit Löscher daneben.

Danach:
- **Nachkontrolle** der Umgebung, auch angrenzende Räume und Hohlräume – über mehrere Stunden, Dauer laut Erlaubnisschein bzw. Gefährdungsbeurteilung.
- Auf Brandgeruch, Rauch und warme Stellen achten.

**Wichtig:** Im Zweifel nicht anfangen und den Chef fragen. Abdeckung und Löscher sind Pflicht, keine Kür.$$),
('Verdacht auf Asbest – was mache ich?', 'Asbest, Asbestverdacht, TRGS 519, Eternit, Floor-Flex, Nachtspeicher, Asbestzement, Dichtschnur, Fliesenkleber Asbest, Altbau Schadstoffe, Spachtelmasse', 'Arbeitssicherheit',
$$Asbest wurde in Deutschland bis zum Verbot **1993** in vielen Bauprodukten verwendet. Asbestfasern sind krebserzeugend – schon das Bohren, Schleifen oder Brechen kann Fasern freisetzen.

Typische Fundstellen bei uns:
- **Asbestzementrohre und -platten** (Lüftung, Abwasser, Schornsteinaufsätze)
- **Dichtschnüre und Dichtungen** an alten Kesseln und Abgasrohren
- **Floor-Flex-Platten** und schwarzer Kleber darunter
- **Fliesenkleber, Spachtelmassen und Putze** in Bädern und Küchen aus der Zeit vor 1993
- Rohrummantelungen, Brandschutzplatten, Nachtspeicheröfen

Wenn du etwas Verdächtiges findest:
1. **Sofort aufhören** – nicht weiter bohren, brechen oder schleifen.
2. **Nicht kehren oder blasen**, keinen Staub aufwirbeln.
3. **Bereich sichern**, Kunden und Kollegen fernhalten.
4. **Chef informieren** – er entscheidet über Probenahme und weiteres Vorgehen.

Arbeiten an asbesthaltigen Materialien sind nur nach **TRGS 519** erlaubt: mit **Sachkunde**, Anzeige bei der Behörde, passender Schutzausrüstung und emissionsarmen Verfahren.

**Wichtig:** Ohne Sachkunde und Freigabe arbeitest du **nicht** an asbestverdächtigem Material. Bei Altbau-Sanierungen vor Angebot und Arbeitsbeginn nach einer Schadstoffuntersuchung fragen.$$),
('Leiter oder Gerüst – was ist zu beachten?', 'Leiter, Anlegeleiter, Stehleiter, Gerüst, Absturz, Höhe, Arbeiten in der Höhe, Leiter Prüfung, Fahrgerüst, Absturzsicherung, Rollgerüst, Tritt', 'Arbeitssicherheit',
$$Stürze von Leitern gehören zu den häufigsten schweren Unfällen im Handwerk. Leitern sind nur für **kurze Arbeiten mit geringem Umfang** gedacht – sonst Gerüst oder Podest.

Leiter:
1. **Sichtprüfung vor jeder Benutzung**: Holme, Sprossen, Füße, Spreizsicherung. Beschädigte Leitern aussortieren und melden. Regelmäßige Prüfung laut Prüfplakette.
2. **Anlegeleiter**: Anstellwinkel **65–75°**, ca. **1 m Überstand** über die Austrittsstelle, sicher gegen Wegrutschen und Umfallen.
3. **Stehleiter**: Spreizsicherung gespannt, **nicht auf den obersten Stufen** stehen, nicht als Anlegeleiter verwenden.
4. **Nicht seitlich hinauslehnen**, Leiter lieber umstellen.
5. Werkzeug in der Gürteltasche, schwere Teile nicht auf der Leiter tragen.
6. Fester, ebener Untergrund – keine Kisten unterlegen.

Gerüst und Fahrgerüst:
- Gerüste nur betreten, wenn sie **freigegeben** und gekennzeichnet sind.
- **Nicht selbst umbauen** (Beläge, Geländer, Verankerungen).
- **Fahrgerüst**: Rollen feststellen, nicht verfahren, wenn jemand oben ist, Aufbau nach Aufbauanleitung.

**Wichtig:** Ab welcher Höhe welche Absturzsicherung bei uns verwendet wird, steht in der Gefährdungsbeurteilung – im Zweifel beim Chef nachfragen. Bei Arbeiten auf dem Dach immer Rücksprache.$$),
('Elektrisch freischalten – wie geht das nach den 5 Sicherheitsregeln?', '5 Sicherheitsregeln, freischalten, spannungsfrei, Stromschlag, Elektro, Sicherung raus, Spannungsprüfer, Elektrofachkraft, EFKffT, gegen Wiedereinschalten sichern', 'Arbeitssicherheit',
$$Bevor du an elektrischen Teilen arbeitest (Therme, Pumpe, Heizstab, Regelung, Klimagerät), muss die Anlage sicher spannungsfrei sein. Dafür gelten die **5 Sicherheitsregeln** – immer in dieser Reihenfolge:

1. **Freischalten**: Alle Pole trennen (Sicherung, Hauptschalter, Notschalter). Achtung: Manche Geräte haben **mehrere Einspeisungen** (z. B. Wärmepumpe mit Verdichter- und Steuerstrom, Sperrschütz).
2. **Gegen Wiedereinschalten sichern**: Sicherung mitnehmen oder Sperrelement anbringen, **Schild** „Nicht einschalten – es wird gearbeitet".
3. **Spannungsfreiheit feststellen**: mit **zweipoligem Spannungsprüfer** an allen Polen messen. Prüfer vorher und nachher an bekannter Spannung testen. Kein einpoliger Phasenprüfer!
4. **Erden und kurzschließen**: bei Niederspannung im Haushalt meist nicht erforderlich, bei höheren Spannungen bzw. nach Vorgabe der Elektrofachkraft.
5. **Benachbarte, unter Spannung stehende Teile abdecken oder abschranken**.

Achtung bei **Kondensatoren** (Wechselrichter von Wärmepumpen und Klimageräten): Auch nach dem Abschalten kann noch Spannung anliegen – Wartezeit laut Hersteller einhalten.

**Wichtig:** Arbeiten an elektrischen Anlagen dürfen nur **Elektrofachkräfte** oder **Elektrofachkräfte für festgelegte Tätigkeiten** im Rahmen ihrer Schulung ausführen. Was du darfst, beim Chef nachfragen.$$),
('Umgang mit Kältemittelflaschen – was muss ich beachten?', 'Kältemittelflasche, Kältemittel Transport, Recyclingflasche, Kältemittel lagern, Erfrierung, R32, R410A, R290 Flasche, Gasflasche Auto, Flaschen sichern', 'Arbeitssicherheit',
$$Kältemittelflaschen stehen unter Druck, enthalten teils brennbare Gase und können bei Kontakt mit flüssigem Kältemittel schwere **Erfrierungen** verursachen.

Grundregeln:
1. **PSA**: Schutzbrille und kältebeständige Handschuhe beim Anschließen und Umfüllen.
2. **Ventilschutzkappe** immer aufschrauben, wenn die Flasche nicht angeschlossen ist.
3. **Aufrecht und gegen Umfallen gesichert** lagern und transportieren.
4. **Nicht über ca. 50 °C** erwärmen – nicht in praller Sonne, nicht neben Heizungen, **nie mit offener Flamme** anwärmen.
5. **Recyclingflaschen** nicht überfüllen – nur bis zur zulässigen Füllmenge (meist max. **80 %**), Waage benutzen. Kältemittel **nicht mischen**, jede Sorte in eigene, beschriftete Flasche.
6. **Transport im Fahrzeug**: Ladung sichern, Fahrzeug belüften, nicht im Fahrgastraum lagern, nach Fahrt nicht im Auto lassen.
7. **Brennbare Kältemittel** (R290, R32): keine Zündquellen in der Nähe, gut lüften.

Bei Austritt: Bereich lüften, nicht einatmen (Erstickungsgefahr in tiefen Räumen und Gruben), bei Haut- oder Augenkontakt mit Wasser spülen und zum Arzt.

**Wichtig:** Transportvorschriften für Gefahrgut (Mengenbegrenzungen, Kennzeichnung) und wo Flaschen bei uns gelagert werden, beim Chef nachfragen.$$),
('Arbeiten an Gasleitungen – was muss ich beachten?', 'Gasleitung, TRGI, Gasinstallation, Gasarbeiten, Gas absperren, Gebrauchsfähigkeit, Dichtheitsprüfung Gas, Belastungsprüfung, Gasleitung trennen, Überbrückung, Gaszähler', 'Arbeitssicherheit',
$$Arbeiten an Gasinstallationen dürfen nur von Firmen ausgeführt werden, die im **Installateurverzeichnis des Netzbetreibers** eingetragen sind, und nur von fachkundigen, eingewiesenen Mitarbeitern. Grundlage ist die **DVGW-TRGI**.

Vor dem Öffnen der Leitung:
1. **Absperren** und gegen unbefugtes Öffnen **sichern**.
2. Leitung **drucklos** machen, Gas **gefahrlos ins Freie** ableiten.
3. **Zündquellen ausschließen**, gut lüften, nicht rauchen.
4. Bei metallenen Leitungen vor dem Trennen eine **elektrische Überbrückung** setzen.
5. Offene Leitungsenden sofort **dicht verschließen** (Stopfen, Kappe) – auch bei kurzen Pausen.

Prüfungen (Richtwerte nach TRGI, Neuanlagen bzw. neue Leitungsteile):
- **Belastungsprüfung**: **1 bar**, **10 min**.
- **Dichtheitsprüfung**: **150 mbar**, Prüfzeit abhängig vom Leitungsvolumen (bis 100 l: 10 min Anpassungszeit + 10 min Prüfzeit).
- Bestehende Leitungen: **Gebrauchsfähigkeitsprüfung** nach Leckmenge – unter **1 l/h** unbeschränkt, **1 bis unter 5 l/h** vermindert (Instandsetzung innerhalb von 4 Wochen), ab **5 l/h** nicht gebrauchsfähig, sofort außer Betrieb.

Alles im **Prüfprotokoll** dokumentieren, Geräte nach Arbeiten ordnungsgemäß in Betrieb nehmen.

**Wichtig:** Azubis und Helfer arbeiten an Gasleitungen nur unter direkter Aufsicht. Bei Gasgeruch gilt immer das Notfallvorgehen.$$),
('Pressen oder Löten – was nehme ich wann?', 'Pressen oder Löten, Kupfer löten, Weichlöten, Hartlöten, Lötverbindung, Flussmittel, Lot, Kupferrohr Trinkwasser, Gasleitung löten, Pressfitting Kupfer, Löterei', 'Werkstatt & Material',
$$Beide Verfahren sind anerkannt – die Wahl hängt von Medium, Baustelle und Vorgaben ab.

**Pressen** – Vorteile:
- **Keine Flamme**, keine Brandwache, ideal im Bestand und in Holzbauten.
- Schnell und gleichbleibende Qualität.
- Nachteil: teurere Fittings, Presswerkzeug muss gewartet werden.

**Löten** – Vorteile:
- Günstige Fittings, flexibel bei Sonderlösungen.
- Nachteil: **heiße Arbeiten**, mehr Zeitaufwand, Qualität hängt stark vom Monteur ab.

Regeln für **Kupfer** (DVGW-Regelwerk):
1. **Trinkwasser**: bis einschließlich **28 mm** nur **weichlöten**. Hartlöten erst bei größeren Dimensionen zulässig.
2. **Gas**: **hartlöten** (oder zugelassenes Presssystem).
3. **Heizung**: weich- oder hartlöten möglich.
4. Nur **zugelassene Lote und Flussmittel** verwenden (z. B. bleifreies Weichlot für Trinkwasser), Flussmittel **sparsam** und nur auf das Rohr.
5. **Flussmittelreste** entfernen und Leitung spülen – Reste können Korrosion verursachen.
6. Nicht überhitzen (Gefügeschäden, Lochfraß).

Für Edelstahl, C-Stahl und Mehrschichtverbundrohr wird in der Regel gepresst.

**Wichtig:** Welche Systeme wir standardmäßig verwenden, ist bei uns festgelegt – im Zweifel beim Chef nachfragen. Systeme verschiedener Hersteller nicht mischen.$$),
('Wie pflege ich Presswerkzeug und anderes Werkzeug richtig?', 'Werkzeugpflege, Presswerkzeug Wartung, Pressmaschine, Pressbacken, Akku, Werkzeug reinigen, Werkzeug defekt, Prüfung Elektrowerkzeug, Kalibrierung, DGUV V3', 'Werkstatt & Material',
$$Gepflegtes Werkzeug arbeitet sicher, hält länger und erspart Ärger auf der Baustelle.

**Presswerkzeug**:
1. **Pressbacken** nach Gebrauch von Schmutz, Sand und Mörtel befreien, Gelenke leicht ölen (nach Herstellerangabe).
2. Backen **nicht fallen lassen** – verzogene Backen erzeugen fehlerhafte Pressungen.
3. Maschine **zur Wartung** geben, wenn das Gerät es anzeigt (Servicezähler/Leuchte) bzw. im vorgegebenen Intervall.
4. Nur **passende Backen** für das System verwenden.

**Akkugeräte**:
- Akkus nicht tiefentladen, nicht im heißen oder eiskalten Auto lassen, beschädigte Akkus sofort aussortieren.

**Elektrowerkzeuge und Kabel**:
- Vor Gebrauch **Sichtprüfung**: Kabel, Stecker, Gehäuse.
- Regelmäßige **elektrische Prüfung** (Prüfplakette) – abgelaufene Geräte nicht benutzen.

**Messgeräte**:
- Abgasmessgerät und Gaswarngeräte regelmäßig **prüfen bzw. kalibrieren lassen**.

**Allgemein**:
- Werkzeug **zurück an seinen Platz**, Verluste und Schäden **sofort melden**.
- Defektes Werkzeug kennzeichnen („defekt"), damit es niemand versehentlich nutzt.

**Wichtig:** Wer bei uns Prüfungen und Wartung organisiert und wohin defektes Werkzeug kommt, beim Chef nachfragen.$$),
('Wie halte ich Ordnung im Lager?', 'Lager, Lagerordnung, Lagerplatz, Ordnung Werkstatt, Material einräumen, Bestand, Mindestbestand, Material entnehmen, Rücklieferung, Inventur, Lagerhaltung', 'Werkstatt & Material',
$$Ein ordentliches Lager spart jeden Tag Zeit – niemand sucht, und Material wird rechtzeitig nachbestellt.

Grundregeln:
1. **Fester Platz für jeden Artikel**, Fächer **beschriftet** (Artikel, Dimension, ggf. Artikelnummer).
2. **Entnahme dokumentieren** – auf Auftrag oder Liste notieren, damit Bestand und Abrechnung stimmen.
3. **Mindestbestand**: Wenn ein Fach unter die Markierung fällt, **melden** bzw. auf die Bestellliste setzen.
4. **First in – first out**: Neue Ware nach hinten, ältere nach vorne (wichtig bei Dichtmitteln, Silikon, Klebern mit Haltbarkeit).
5. **Rückläufer** von der Baustelle sofort zurück an den richtigen Platz oder in die Rückgabekiste – nicht im Auto herumfahren lassen.
6. **Trinkwasserbauteile** sauber und mit **Schutzkappen** lagern, Rohre mit Stopfen – Hygiene beginnt im Lager.
7. **Gefahrstoffe** (Gasflaschen, Lösemittel, Kältemittel) getrennt und nach Vorgabe lagern, Sicherheitsdatenblätter griffbereit.
8. **Schwere Teile unten**, Gänge und Fluchtwege frei.
9. Beschädigte oder falsche Ware **kennzeichnen** und melden.

Einmal pro Woche kurz aufräumen ist leichter als einmal im Jahr groß.

**Wichtig:** Wie Entnahmen bei uns gebucht werden und wer bestellt, beim Chef nachfragen.$$),
('Wie führe ich mein Berichtsheft richtig?', 'Berichtsheft, Ausbildungsnachweis, Wochenbericht, Azubi Bericht, Berichtsheft schreiben, digitales Berichtsheft, Zulassung Prüfung, Ausbilder unterschreiben, Bericht Azubi', 'Ausbildung',
$$Das Berichtsheft (Ausbildungsnachweis) ist **Pflicht**. Ohne vollständiges Berichtsheft wirst du zur Gesellenprüfung **nicht zugelassen**.

So machst du es richtig:
1. **Regelmäßig** schreiben – am besten **wöchentlich**, nicht kurz vor der Prüfung alles auf einmal.
2. Pro Woche festhalten: **Tätigkeiten im Betrieb**, Themen der **Berufsschule**, **überbetriebliche Lehrgänge**, Urlaub und Krankheit.
3. **Konkret** schreiben: nicht nur „Baustelle", sondern z. B. „Vorwandelement montiert, Trinkwasserleitung in Mehrschichtverbundrohr verpresst, Druckprüfung mit Luft durchgeführt".
4. Fachbegriffe richtig verwenden – das ist gleich Prüfungsvorbereitung.
5. Regelmäßig vom **Ausbilder abzeichnen** lassen, Unklarheiten direkt besprechen.
6. Ob **digital oder auf Papier**, regelt der Ausbildungsvertrag bzw. die Kammer.

Gut zu wissen: Das Berichtsheft darfst du während der **Arbeitszeit** führen – die Zeit dafür muss der Betrieb einräumen.

Tipp: Fotos von deinen Arbeiten (ohne Kundendaten) helfen dir, dich später an Details zu erinnern – und bei der Prüfungsvorbereitung.

**Wichtig:** Wann bei uns Zeit fürs Berichtsheft eingeplant ist und wer es abzeichnet, beim Chef bzw. Ausbilder nachfragen.$$),
('Gesellenprüfung Teil 1 Anlagenmechaniker SHK – wie bereite ich mich vor?', 'Gesellenprüfung Teil 1, Zwischenprüfung, Prüfung Anlagenmechaniker, AM SHK Prüfung, Prüfungsvorbereitung, Arbeitsauftrag, Baugruppe, Azubi Prüfung, GP1', 'Ausbildung',
$$Die Gesellenprüfung für Anlagenmechaniker SHK ist eine **gestreckte Prüfung**: **Teil 1** findet etwa in der **Mitte der Ausbildung** statt und zählt bereits zur Endnote. Es ist also keine reine Übungsprüfung.

Was dich erwartet (Überblick):
- Ein **praktischer Arbeitsauftrag**: typischerweise das Herstellen und Prüfen einer **Baugruppe** (z. B. Rohrinstallation mit verschiedenen Werkstoffen und Verbindungstechniken).
- **Schriftliche Aufgaben** zu den Inhalten der ersten Ausbildungshälfte.
- Genaue Inhalte, Zeiten und Gewichtung legen die **Ausbildungsordnung** und die **Innung bzw. Handwerkskammer** fest.

So bereitest du dich vor:
1. **Alte Prüfungsaufgaben** üben (über Innung, Berufsschule oder Prüfungsbücher).
2. **Grundfertigkeiten** sicher beherrschen: Messen, Anreißen, Biegen, Gewindeschneiden, Pressen, Löten, Druckprüfung.
3. **Sauber und maßhaltig** arbeiten – Maßtoleranzen und Ordnung am Arbeitsplatz werden bewertet.
4. **Technische Zeichnungen und Symbole** lesen können.
5. **Fachrechnen** üben: Rohrlängen, Volumen, Druck, Gefälle.
6. **Arbeitssicherheit** zeigen – PSA tragen, Werkzeug richtig nutzen.

Sprich früh mit deinem Ausbilder, an welchen Aufgaben du im Betrieb üben kannst.

**Wichtig:** Anmeldung, Termine und benötigtes Werkzeug zur Prüfung mit dem Ausbilder bzw. beim Chef klären.$$),
('Gesellenprüfung Teil 2 – was erwartet mich?', 'Gesellenprüfung Teil 2, Abschlussprüfung, Kundenauftrag, Fachgespräch, Prüfung Anlagenmechaniker, AM SHK Abschluss, WiSo, Prüfungsvorbereitung Teil 2, GP2', 'Ausbildung',
$$**Teil 2** ist der Abschluss deiner Ausbildung und zählt mit dem größeren Anteil zur Endnote. Hier geht es um die **ganze Breite** des Berufs.

Typische Bestandteile (Überblick):
- **Praktischer Kundenauftrag**: Planen, Montieren, Inbetriebnehmen oder Instandhalten einer Anlage – z. B. aus Heizung, Sanitär oder erneuerbaren Energien – mit **Dokumentation**.
- **Fachgespräch** zum Auftrag: Du erklärst, was du gemacht hast und warum.
- **Schriftliche Prüfungsbereiche**, z. B. Anlagenplanung, Instandhaltung sowie **Wirtschafts- und Sozialkunde**.
- Genaue Inhalte und Gewichtung: **Ausbildungsordnung** und Prüfungsausschuss.

So bereitest du dich vor:
1. **Lücken ehrlich ansehen**: In welchem Bereich warst du im Betrieb wenig? Gezielt beim Ausbilder nachfragen, ob du dort mitarbeiten kannst.
2. **Inbetriebnahme und Fehlersuche** üben – das kommt in der Praxis gern dran.
3. **Normen und Regeln** im Grundsatz kennen: TRGI, DIN 1988/EN 806, DIN EN 1717, VDI 2035, VDI 6023, GEG.
4. **Fachgespräch üben**: Arbeitsschritte laut erklären, Fachbegriffe sicher nutzen, Sicherheitsaspekte nennen.
5. **WiSo** nicht unterschätzen: Ausbildungsvertrag, Arbeitsrecht, Sozialversicherung.
6. Alte Prüfungen unter **Zeitdruck** durchrechnen.

**Wichtig:** Vorbereitungskurse bietet oft die Innung an – ob der Betrieb die Teilnahme unterstützt, beim Chef nachfragen.$$),
('Welche Lernthemen sind für Azubis im SHK besonders wichtig?', 'Lernthemen, Azubi lernen, Ausbildung Inhalte, Lernplan, Berufsschule, Prüfungsthemen, Anlagenmechaniker lernen, Lernfelder, Fachrechnen, Azubi Tipps', 'Ausbildung',
$$Die Ausbildung zum Anlagenmechaniker SHK ist breit. Diese Themen kommen in Betrieb und Prüfung immer wieder – hier lohnt sich regelmäßiges Lernen.

**Grundlagen**
- Werkstoffe und Verbindungstechniken (Pressen, Löten, Schweißen, Gewinde)
- Technisches Zeichnen, Symbole, Strangschemata
- **Fachrechnen**: Längen, Flächen, Volumen, Druck, Wärmemenge, Gefälle, Prozentrechnen

**Trinkwasser und Entwässerung**
- Aufbau einer Trinkwasserinstallation, **Hygiene** (Legionellen, Stagnation)
- Sicherungsarmaturen nach **DIN EN 1717**
- Entwässerung: Gefälle, Lüftung, Geruchsverschlüsse

**Heizung**
- Wärmeerzeuger (Gas-Brennwert, Wärmepumpe, Solar), Hydraulik, Pumpen, **hydraulischer Abgleich**
- Ausdehnungsgefäß, Sicherheitsventil, Heizungswasser

**Gas und Abgas**
- Grundlagen **TRGI**, Prüfungen, Abgasmessung

**Elektrotechnik**
- **5 Sicherheitsregeln**, Grundschaltungen, Messen mit dem Multimeter

**Kundenorientierung und Sicherheit**
- Kundenkommunikation, Dokumentation, Arbeitsschutz

Lerntipps:
1. Lieber **täglich 15 Minuten** als einmal im Monat stundenlang.
2. Was du im Betrieb machst, **nachlesen** und im Berichtsheft erklären.
3. Kollegen fragen – erfahrene Monteure erklären gern, wenn man ehrlich fragt.

**Wichtig:** Bei Schwierigkeiten in der Berufsschule früh Bescheid geben – es gibt Unterstützungsangebote (z. B. ausbildungsbegleitende Hilfen). Ansprechpartner beim Chef bzw. Ausbilder erfragen.$$),
('Kundendienstauftrag am Telefon aufnehmen – was muss im Büro notiert werden?', 'Auftragsaufnahme, Kundendienstauftrag, Auftrag anlegen, Büro Telefon, Termin Kundendienst, Auftragszettel, Kundendaten, Servicetermin, Auftrag erfassen', 'Büro & Abläufe',
$$Je vollständiger der Auftrag, desto besser kann der Monteur sich vorbereiten und desto seltener sind Zweitfahrten.

Das gehört in jeden Kundendienstauftrag:
1. **Kundendaten**: Name, Einsatzadresse (ggf. abweichende Rechnungsadresse), Telefonnummer, E-Mail. Bei Mietobjekten: **Wer ist Auftraggeber** (Mieter, Vermieter, Hausverwaltung)? Wer zahlt?
2. **Anlage**: Art (Gas, Öl, Wärmepumpe, Klima, Sanitär), **Hersteller, Typ, Baujahr** – Kunden bitten, ein **Foto vom Typenschild** und ggf. vom Display zu schicken.
3. **Fehlerbeschreibung**: Was passiert genau? **Fehlercode**? Seit wann?
4. **Dringlichkeit**: Notfall (Gasgeruch, Wasser läuft, keine Heizung bei Frost) oder planbar?
5. **Bestandskunde**? **Wartungsvertrag** vorhanden? Letzter Einsatz?
6. **Termin**: Verfügbarkeit des Kunden, Zugang (Schlüssel, Hausmeister), Parken, Haustiere.
7. **Hinweise für den Monteur**: benötigte Teile, Besonderheiten vor Ort.

Bei Gasgeruch: Kunden sofort auf das Notfallverhalten hinweisen und den Notdienst bzw. Netzbetreiber informieren – nicht erst den Auftrag fertig schreiben.

Am Ende: Termin und ungefähres Zeitfenster bestätigen.

**Wichtig:** Preisauskünfte, Anfahrtspauschalen und Notdienstzuschläge nur nach unseren internen Vorgaben nennen – beim Chef nachfragen.$$),
('Wie erkläre ich einem Kunden den Wartungsvertrag?', 'Wartungsvertrag, Wartung Vertrag, Heizungswartung Vertrag, Kunde überzeugen, Vorteile Wartung, Inspektion, jährliche Wartung, Garantie Hersteller, Servicevertrag', 'Büro & Abläufe',
$$Viele Kunden fragen sich, ob sich ein Wartungsvertrag lohnt. Erkläre die Vorteile ehrlich und verständlich – ohne Druck.

Gute Argumente:
1. **Sicherheit**: Gas- und Abgasanlagen werden regelmäßig geprüft, CO-Probleme frühzeitig erkannt.
2. **Effizienz**: Ein sauberes, richtig eingestelltes Gerät verbraucht weniger Energie.
3. **Lebensdauer**: Verschleißteile werden rechtzeitig getauscht, bevor größere Schäden entstehen.
4. **Herstellergarantie**: Viele Hersteller verlangen für Garantie bzw. erweiterte Garantie eine **regelmäßige Wartung durch einen Fachbetrieb** – Unterlagen des Herstellers prüfen.
5. **Bequemlichkeit**: Der Kunde muss nicht selbst an den Termin denken, wir melden uns.
6. **Dokumentation**: Lückenlose Wartungsnachweise sind auch beim Hausverkauf oder bei Versicherungsfragen hilfreich.

Begriffe einfach erklären:
- **Inspektion**: nachsehen und messen.
- **Wartung**: reinigen, einstellen, Verschleißteile tauschen.
- **Instandsetzung**: Reparatur bei Defekt – meist nicht im Pauschalpreis enthalten.

Was genau im Vertrag enthalten ist (Leistungsumfang, Intervall, Preis, Ersatzteile, Laufzeit, Kündigung), steht in **unseren Vertragsunterlagen**.

**Wichtig:** Keine eigenen Zusagen zu Preisen, Rabatten oder Vorrang im Notdienst machen – Konditionen beim Chef bzw. im Büro nachfragen.$$),
('Kunde fragt nach Förderung für die neue Heizung – was sage ich?', 'Förderung, Heizungsförderung, BEG, KfW, BAFA, Zuschuss, Wärmepumpe Förderung, Heizungstausch Förderung, Fördermittel, Antrag, Steuerbonus, Förderung beantragen', 'Büro & Abläufe',
$$Förderprogramme für Heizungen ändern sich häufig – Fördersätze, Boni, Bedingungen und zuständige Stellen. Deshalb gilt: **grob informieren, aber keine verbindlichen Zusagen**.

Was du allgemein sagen kannst:
1. Für den Einbau klimafreundlicher Heizungen (z. B. **Wärmepumpe**) gibt es in Deutschland in der Regel **staatliche Zuschüsse**, aktuell über die **Bundesförderung für effiziente Gebäude (BEG)**. Die Heizungsförderung lief zuletzt über die **KfW**, andere Einzelmaßnahmen (z. B. Heizungsoptimierung, Dämmung) über das **BAFA**.
2. Die Förderung setzt sich oft aus einer **Grundförderung** und möglichen **Boni** zusammen (z. B. für den Austausch alter fossiler Heizungen oder abhängig vom Einkommen).
3. **Der Antrag muss in der Regel vor Beginn der Maßnahme gestellt werden** – meist mit einem Liefer- und Leistungsvertrag mit aufschiebender bzw. auflösender Bedingung.
4. Häufig gibt es **technische Anforderungen**, z. B. hydraulischer Abgleich oder Effizienzwerte.
5. Alternativ kann eine **steuerliche Förderung** möglich sein – Förderungen sind meist **nicht kombinierbar**.

Empfehlung an den Kunden: aktuelle Infos auf den Seiten von **KfW und BAFA** oder bei einem **Energieberater** einholen.

**Wichtig:** Aktuelle Fördersätze und wie wir Kunden beim Antrag unterstützen, beim Chef nachfragen. Nie eine bestimmte Förderhöhe garantieren.$$),
('Kunde fragt nach dem Steuerbonus für Handwerkerleistungen – was gilt?', 'Handwerkerbonus, Steuerbonus, Paragraph 35a, Steuerermäßigung, Arbeitskosten Rechnung, Lohnkosten absetzen, Handwerkerleistung Steuer, Rechnung ausweisen, Steuererklärung', 'Büro & Abläufe',
$$Privatkunden können einen Teil der **Arbeitskosten** für Handwerkerleistungen in ihrem Haushalt von der Steuer abziehen (**§ 35a Einkommensteuergesetz**). Das ist ein gutes Argument, wenn Kunden zögern.

Grundsätze (Stand der bekannten Regelung, kann sich ändern):
1. Begünstigt sind **Renovierungs-, Erhaltungs- und Modernisierungsarbeiten** im eigenen Haushalt – auch Wartung, Reparatur und Kundendienst.
2. Abziehbar ist ein Anteil der **Arbeits-, Fahrt- und Maschinenkosten**, **nicht** das Material. Zuletzt galten **20 %** der Arbeitskosten, höchstens **1.200 € Steuerermäßigung pro Jahr**.
3. Voraussetzung: **Rechnung** mit getrennt ausgewiesenem Lohnanteil und **unbare Zahlung** (Überweisung) – Barzahlung wird nicht anerkannt.
4. Wird für dieselbe Maßnahme schon eine **öffentliche Förderung** (z. B. Zuschuss) oder die **steuerliche Förderung energetischer Sanierung** genutzt, ist der Handwerkerbonus dafür in der Regel ausgeschlossen.
5. Gilt auch für **Mieter** (z. B. über die Nebenkostenabrechnung).

Was du dem Kunden sagst: „Die Arbeitskosten weisen wir auf der Rechnung getrennt aus. Ob und wie viel Sie absetzen können, klären Sie bitte mit Ihrem Steuerberater."

**Wichtig:** Wir machen **keine Steuerberatung**. Fragen zur Rechnungsgestaltung beim Chef bzw. im Büro klären.$$),
('Welche Leistungen bieten wir als Firma insgesamt an?', 'Leistungen, Angebot, was machen wir, Leistungsspektrum, Haustechnik, Überblick, Portfolio', 'Firma & Team',
$$Wir sind ein **Meisterbetrieb für Haustechnik** in Bad Krozingen. Laut Website decken wir diese Bereiche ab:

- **Bad:** individuelle Badplanung, Komplett- und Teilsanierung, barrierefreie Bäder
- **Sanitär:** Trinkwasser-, Abwasser- und Gasleitungen, Hebeanlagen, Hauswasserstationen
- **Heizung:** Wärmepumpen, Gas-, Öl- und Hybridsysteme, Fußbodenheizung, Heizkörper, hydraulischer Abgleich, Solar für Warmwasser
- **Klimaanlagen:** Beratung, Planung, Installation, Wartung und Reparatur
- **Kundendienst:** Wartung und Reparatur von Heizung, Wärmepumpe und allen haustechnischen Anlagen
- **Notdienst** für Heizung und Sanitär

Dazu kommt die **Online-Bestandsaufnahme** auf der Website, mit der Kunden ihr Anliegen vorab beschreiben können.

Wichtig fürs Kundengespräch: Wir bieten eine **unverbindliche Beratung vor Ort** an. Auf den Seiten Heizung und Klimaanlagen steht ausdrücklich, dass sie **kostenlos** ist. Wir betonen außerdem „alles aus einer Hand“, also von der Beratung bis zur fertigen Umsetzung.$$),
('Seit wann gibt es uns und wie ist die Firma entstanden?', 'Geschichte, Firmengeschichte, Gründung, Lutz Reich, Jubiläum, 25 Jahre, Historie, GmbH, seit wann', 'Firma & Team',
$$Die wichtigsten Stationen laut „Über uns“:

- **2000:** Lutz Reich gründet den Betrieb in Bad Krozingen als kleinen Familienbetrieb, mit Unterstützung seiner Ehefrau.
- **2005:** Die ersten weiteren Monteure werden eingestellt.
- **2012:** Der Notdienst wird eingeführt.
- **2018:** Wir bauen die Badsanierung aus, mit Schwerpunkt auf barrierefreien und altersgerechten Bädern.
- **2023:** Generationswechsel: **Sohel Miah** übernimmt die Unternehmensleitung. Er setzt auf Digitalisierung und umweltfreundliche Technik.
- **Ende Januar 2025:** Wir feiern 25 Jahre. Auch der Oberbürgermeister von Bad Krozingen, Volker Kieber, gratuliert persönlich.
- **03.03.2025:** Die Firma firmiert offiziell als **Reich Haustechnik GmbH**.

Wenn Kunden fragen, kannst du kurz sagen: **„Seit 2000 in Bad Krozingen, über 25 Jahre Erfahrung, seit 2023 unter der Leitung von Sohel Miah.“**$$),
('Wer ist bei uns im Team und wer macht was?', 'Team, Mitarbeiter, Kollegen, wer ist wer, Ansprechpartner, Funktionen, Geschäftsführer, Büro, Monteure, Obermonteur', 'Firma & Team',
$$Laut „Über uns“ besteht das Team aus diesen Personen:

- **Sohel Miah**, Geschäftsführer
- **Sara Cannistra**, Büroassistentin
- **Annett Reich**, Büroassistentin
- **Bruno Vogeleisen**, Anlagenmechaniker / Obermonteur
- **Marko Vukovic**, Anlagenmechaniker / Kundendienstmonteur
- **Erhan Demir**, Kundendienstmonteur / Elektriker
- **Khokon Hossain**, Helfer im Bereich Sanitär & Heizung
- **Gino Reinhardt**, Anlagenmechaniker
- **Arian Saler**, Azubi Anlagenmechaniker

Auf der Website steht, dass wir **neun Fachkräfte und Auszubildende** sind.

Die Liste stammt von der Website und kann veraltet sein. Wer aktuell für welche Baustelle oder Tour zuständig ist und wer deine Ansprechperson ist: **Bitte beim Chef nachfragen.**$$),
('Wie lauten unsere Adresse, Telefonnummer, E-Mail und Firmendaten?', 'Adresse, Anschrift, Telefon, Telefonnummer, Fax, E-Mail, Mail, Impressum, Handelsregister, HRB, USt-ID, Umsatzsteuer, Firmendaten, Kirchstraße', 'Büro & Abläufe',
$$Die offiziellen Firmendaten laut Kontaktbereich und Impressum:

- **Reich Haustechnik GmbH**, Kirchstraße 2, 79189 Bad Krozingen
- **Telefon:** 07633 934340 (+49 7633 93 43 40)
- **Fax:** 07633 934341
- **E-Mail:** info@reich-haustechnik.de
- **Geschäftsführer:** Sohel Miah
- **Handelsregister:** Amtsgericht Freiburg i. Br., HRB 732718
- **USt-IdNr.:** DE453048247
- **Zuständige Kammer:** Handwerkskammer Freiburg, Bismarckallee 6, 79098 Freiburg im Breisgau

Für den **Notdienst** gibt es eine eigene Nummer. Die findest du im Eintrag zum Notdienst.

Auf der Website sind außerdem Instagram und Facebook verlinkt.$$),
('Wann ist das Büro besetzt? Wie sind unsere Öffnungszeiten?', 'Öffnungszeiten, Bürozeiten, Geschäftszeiten, wann erreichbar, Arbeitszeit, Freitag, Uhrzeit', 'Büro & Abläufe',
$$Auf der Notdienst-Seite stehen als **reguläre Öffnungszeiten**:

- **Montag bis Donnerstag: 7:30 – 17:15 Uhr**

Außerhalb dieser Zeiten ist laut Website der **Notdienst** zuständig.

Achtung, die Website ist hier nicht eindeutig:
- Für **Freitag** stehen keine regulären Öffnungszeiten, sondern nur Notdienstzeiten. Das passt zur 4-Tage-Woche aus den Stellenanzeigen („Freitag frei“).
- Ob das Telefon am Freitag trotzdem besetzt ist, steht nirgends.

Was du Kunden zu Freitagen und Brückentagen sagst und wer dann ans Telefon geht: **Bitte beim Chef nachfragen.**$$),
('Wie ist der Notdienst erreichbar und zu welchen Zeiten?', 'Notdienst, Notfall, Notruf, Notdienstnummer, Handy, Bereitschaft, nachts, Wochenende, Notdienstzeiten, 0171', 'Kundendienst & Notdienst',
$$Laut Website gilt für den Notdienst:

- **Notdienst-Telefonnummer:** +49 171 5408579
- **Montag bis Donnerstag:** 17:15 – 22:00 Uhr (also nach Büroschluss)
- **„Freitag und Sonntag“:** 07:30 – 22:00 Uhr

Auf der Website wird der Notdienst außerdem als **„7-Tage-Notdienst“** und als „rund um die Uhr“ beschrieben. In der Firmengeschichte heißt es für 2012 sogar „24-Stunden-Notdienst“.

Achtung, hier gibt es Widersprüche:
- **Samstag** fehlt in den Zeiten. Vermutlich ist „Freitag bis Sonntag“ gemeint.
- Die Zeiten enden um 22 Uhr, das passt nicht zu „rund um die Uhr“.

Ob nach 22 Uhr jemand rausfährt, wer gerade Bereitschaft hat und wie die Einteilung läuft: **Bitte beim Chef nachfragen.**$$),
('Welche Notdienst-Zuschläge gelten?', 'Notdienstzuschlag, Aufschlag, Notdienstkosten, Feiertag, Weihnachten, Silvester, Sonntag, Samstag, Stammkunde, Preise Notdienst', 'Kundendienst & Notdienst',
$$Auf der Website stehen diese **Notdienst-Aufschläge für Stammkunden**:

- **Montag bis Freitag:** 25 % Aufschlag
- **Samstag:** 50 % Aufschlag
- **Sonntag:** 100 % Aufschlag
- **Weihnachten und Silvester:** 200 % Aufschlag

Laut Website bieten wir **Stammkunden und Neukunden** „faire Konditionen“ und „transparente Preise“.

Was dort **nicht** steht:
- welche Aufschläge für **Neukunden** gelten,
- worauf sich die Prozente beziehen (zum Beispiel Stundensatz oder Anfahrt),
- wie die übrigen Feiertage abgerechnet werden.

Nenne Kunden deshalb keine eigenen Beträge. Grundpreise und die Konditionen für Neukunden: **Bitte beim Chef nachfragen.**$$),
('Wobei hilft unser Notdienst und was sage ich einem Kunden mit Wasserschaden?', 'Notdienst, Rohrbruch, Wasserschaden, Heizungsausfall, Heizung kaputt, Störung, dringend, Leck, Notfall Anruf', 'Kundendienst & Notdienst',
$$Laut Website hilft der Notdienst bei **dringenden Problemen an Heizung und Sanitär**, zum Beispiel:

- **Rohrbruch**
- **Heizungsstörung** oder Heizungsausfall im Winter
- **Wasserschaden**

Für Wasserschäden schreiben wir auf der Website: Sie sollten immer fachmännisch behoben werden, und wir schaffen professionelle Abhilfe. Im Kundendienst bieten wir außerdem **Leckortung und die Behebung von Wasserschäden** an.

Erste Hinweise auf einen Rohrbruch, die du am Telefon abfragen kannst:
- feuchte Stellen an Wänden oder Decken, Schimmel
- eine ungewöhnlich hohe Wasserrechnung
- ein plötzlicher Druckabfall in den Leitungen

Was du dem Kunden als **Sofortmaßnahme** sagst (zum Beispiel Hauptwasserhahn zudrehen) und wer den Einsatz übernimmt, steht nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Was macht unser Kundendienst genau?', 'Kundendienst, Service, Reparatur, Wartung, Leckortung, Gasleitung, Dichtheitsprüfung, Leitungsspülung, Werksschulung, Ersatzteile', 'Kundendienst & Notdienst',
$$Laut der Kundendienst-Seite gehören diese Leistungen dazu:

- Wartung und Reparatur von **Öl- und Gasheizungen**
- **Wartung von Wärmepumpen**
- Wartung und Reparatur **sämtlicher haustechnischer Anlagen**
- **Leckortung** und Behebung von Wasserschäden
- **Dichtheitsprüfung** und Reparatur von Gasleitungen
- **Spülung und Sanierung** von Brauchwasser- und Abwasserleitungen

Wie wir unseren Kundendienst nach außen beschreiben:
- Die Techniker nehmen regelmäßig an **Werksschulungen** teil.
- Wir haben **Spezialwerkzeug** und ein breites **Ersatzteilsortiment** dabei.
- Wir helfen auch **außerhalb der üblichen Arbeitszeiten**.

Laut Stellenanzeige dokumentieren die Techniker ihre Einsätze **digital mit iPad und Service-App**. Wie die Termine vergeben werden und welche Teile im Auto sein müssen, steht nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Wie erkläre ich einem Kunden, warum sich Wartung lohnt?', 'Wartung, Heizungswartung, Sanitärwartung, Wartungsvertrag, Argumente, Energie sparen, Ablagerungen, Wirkungsgrad, warum warten', 'Kundendienst & Notdienst',
$$Diese Argumente stehen auf unserer Kundendienst-Seite.

**Heizung:**
- Regelmäßige Wartung von Brenner und Kessel sorgt für einen **optimalen Wirkungsgrad** und senkt den Energieverbrauch.
- Schon **1 mm Ablagerung** im Heizkessel kann bis zu **6 % Energieverlust** verursachen.
- Die Anlage hält länger, und teuren Ausfällen wird vorgebeugt.

**Sanitär:**
- Wir prüfen Installationen in Bad und Küche auf **Dichtheit, Funktion und Schäden**.
- Das hilft, **Wasserschäden zu vermeiden** und die **Hygiene** bei Leitungen und Armaturen zu sichern.

**Klimaanlagen:**
- Regelmäßige Wartung sorgt dafür, dass die Anlage effizient arbeitet und lange hält.
- Auf Wunsch schließen wir **Wartungsverträge** ab.

Was ein Wartungsvertrag kostet, wie oft gewartet wird und was genau enthalten ist, steht nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Welche Heizsysteme bieten wir an?', 'Heizung, Heizsysteme, Gasheizung, Ölheizung, Wärmepumpe, Hybrid, Fußbodenheizung, Heizkörper, Solar, Modernisierung, Heizungstausch', 'Heizung',
$$Laut der Heizungs-Seite bieten wir an:

- **Wärmepumpen**, also Heizen mit erneuerbaren Energien
- **Gasheizungsanlagen**, inklusive regelmäßiger Wartung
- **Ölheizungsanlagen**, besonders für Gebäude ohne Gasanschluss
- **Hybridsysteme**
- **Solaranlagen**, die im Sommer die komplette Warmwasserbereitung übernehmen können
- Verlegung und Einrichtung von **Fußbodenheizungen**
- **Austausch oder Einbau von Heizkörpern** und Erweiterung bestehender Systeme
- **Hydraulischer Abgleich** und Optimierung

Bestehende **Gas- und Ölheizungen modernisieren** wir ebenfalls, damit sie effizienter laufen.

Wir bauen für **Einfamilienhäuser, Mehrfamilienhäuser und Gewerbeobjekte**. Laut Website entsprechen alle unsere Anlagen den Anforderungen des **Gebäudeenergiegesetzes (GEG)**.

Mit welchen Herstellern wir bei Heizungen arbeiten, findest du im Eintrag zu unseren Marken und Partnern.$$),
('Wie läuft ein Heizungsprojekt bei uns ab und wie lange dauert der Einbau?', 'Ablauf, Heizungstausch, neue Heizung, Projektablauf, Schritte, Vor-Ort-Termin, Angebot, Inbetriebnahme, Übergabe, Dauer, wie lange, GEG', 'Heizung',
$$Laut Website hat ein Heizungsprojekt diese Schritte:

1. **Kontaktaufnahme:** Der Kunde meldet sich unverbindlich.
2. **Vor-Ort-Termin:** Wir schauen uns die Gegebenheiten beim Kunden an.
3. **Bestandsaufnahme und Analyse:** Im Bestand prüfen wir die Lage vor Ort und die gesetzlichen Vorgaben, bei Neubauten die Baupläne.
4. **Individuelles Angebot**
5. **Auftragsvergabe:** Danach legen wir Ablauf und Termine gemeinsam fest.
6. **Installation und Montage** durch unsere Fachkräfte
7. **Inbetriebnahme und Übergabe:** Wir erklären dem Kunden alle Funktionen im Detail.

**Dauer:** Laut FAQ dauert der Einbau einer neuen Anlage in der Regel **wenige Tage bis maximal zwei Wochen**, je nach Umfang.

**GEG:** Unsere Anlagen erfüllen die aktuellen Vorgaben des Gebäudeenergiegesetzes.

Für den Einstieg können Kunden vorab die **Online-Bestandsaufnahme Heizung** ausfüllen.$$),
('Was ist ein hydraulischer Abgleich und warum ist er für die Förderung wichtig?', 'hydraulischer Abgleich, Förderung, Zuschuss, BAFA, KfW, Wärmeverteilung, Effizienz, Heizkörper ungleich warm', 'Heizung',
$$Laut Website sorgt ein **hydraulischer Abgleich** dafür, dass sich die Wärme **gleichmäßig im Gebäude verteilt**. Er steigert die Effizienz der Heizung und senkt den Heizenergieverbrauch. Wir führen den Abgleich selbst durch und optimieren dabei die Anlage.

Der wichtigste Satz für Kunden steht in der Heizungs-FAQ:
**„Die Durchführung des hydraulischen Abgleichs ist zwingend erforderlich, um die Förderung zu erhalten.“**

Bei der Online-Bestandsaufnahme Heizung werben wir außerdem damit, mit den Angaben des Kunden „die passende Anlage und die **maximale Förderung**“ zu planen.

Was nicht auf der Website steht:
- welche Förderprogramme genau gemeint sind,
- wie hoch die Förderung ist,
- wer den Förderantrag stellt.

Gib dazu keine eigenen Auskünfte, sondern **bitte beim Chef nachfragen.**$$),
('Was sagen wir Kunden zur Wärmepumpe?', 'Wärmepumpe, WP, Luftwärmepumpe, erneuerbare Energie, Photovoltaik, PV, Wärmepumpe Wartung, nachhaltig heizen, Heizungstausch', 'Wärmepumpe',
$$Diese Aussagen zur Wärmepumpe stehen auf der Website:

- Mit Wärmepumpen nutzt der Kunde **erneuerbare Energiequellen**. Wir **beraten zu passenden Modellen** und übernehmen den **fachgerechten Einbau**.
- In Kombination mit **Photovoltaik** kann eine Wärmepumpe **vollständig mit erneuerbarer Energie** betrieben werden.
- Wir bieten auch **Hybridsysteme** an.
- Im Kundendienst gehört die **Wartung von Wärmepumpen** fest dazu.
- Den **hydraulischen Abgleich**, der für die Förderung zwingend ist, machen wir selbst.
- In der Online-Bestandsaufnahme Heizung können Kunden „Wärmepumpe, Pellets oder Heizungstausch“ auswählen.

Eine eigene Wärmepumpen-Seite mit Details gibt es in der vorliegenden Website-Kopie nicht. Wärmepumpen-Hersteller nennt die Website nicht ausdrücklich, als Partner-Logos sind aber unter anderem **Viessmann, Buderus und Bosch** abgebildet.

Fragen zu Typen (Luft, Sole), Preisen, Förderhöhe oder Schallschutz: **Bitte beim Chef nachfragen.**$$),
('Was bieten wir bei Klimaanlagen an und welche Marken führen wir?', 'Klimaanlage, Klima, Split, Kühlen, Remko, Bosch, Daikin, Marken, Hersteller, Klimagerät, Büro kühlen', 'Klimaanlage',
$$Bei Klimaanlagen bieten wir laut Website:

- **Beratung und Planung:** eine ausführliche Analyse und ein Konzept, das auf die Räume abgestimmt ist
- **Professionelle Installation**
- **Wartung und Reparatur**, auf Wunsch mit **Wartungsvertrag**

Wir klimatisieren **Eigenheime, Büros und gewerbliche Räume**, also einzelne oder mehrere Räume.

**Marken:** Laut FAQ führen wir Klimaanlagen **namhafter Hersteller wie Remko, Bosch oder Daikin**.

So erklärst du das Vorgehen:
1. Gemeinsam mit dem Kunden klären wir **Budget und Anforderungen**.
2. Danach empfehlen wir ein passendes Modell.
3. Der Kunde bekommt ein **individuelles Angebot**.

Die **Beratung vor Ort ist kostenlos und unverbindlich**. Als Einstieg gibt es die **Online-Bestandsaufnahme Klimaanlage**. Dort fragen wir Räume, Gerätestandorte und Leitungswege ab.$$),
('Wie läuft die Installation einer Klimaanlage ab, und wer macht den Stromanschluss?', 'Klimaanlage Montage, Installation, Elektroanschluss, Strom, Elektriker, bauseits, Termin, Ablauf Klima', 'Klimaanlage',
$$Laut FAQ auf der Klimaanlagen-Seite:

1. Wir **analysieren die Anforderungen vor Ort** und planen die passende Anlage für die Räume.
2. Nach der **Beauftragung** legen wir gemeinsam mit dem Kunden einen **Termin** fest.
3. Unser Team installiert die Anlage fachgerecht und effizient.

**Elektroanschluss:** Dafür gibt es laut Website zwei Wege:
- **bauseits**, also durch den Elektriker des Kunden, oder
- über **unser Partner-Elektrounternehmen**.

Kläre das mit dem Kunden schon beim Angebot, damit es am Montagetag keine Überraschungen gibt.

Wer unser Partner-Elektrobetrieb ist und wie die Abstimmung läuft, steht nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Welche Vorteile hat eine Klimaanlage das ganze Jahr über?', 'Klimaanlage Vorteile, heizen mit Klimaanlage, Luftfeuchtigkeit, Winter, Sommer, Argumente Klima, Verkaufsargumente', 'Klimaanlage',
$$Diese Argumente stehen in der Klimaanlagen-FAQ der Website:

- Die Anlage **kühlt im Sommer und heizt im Winter**.
- Sie **reguliert die Luftfeuchtigkeit** und liefert frische Luft.
- **Fällt die Heizung einmal aus**, kann man mit der Klimaanlage an kühleren Tagen trotzdem heizen.
- Wegen der **steigenden Temperaturen** durch den Klimawandel wird eine Klimaanlage in Deutschland immer attraktiver.
- Moderne Geräte erfüllen **aktuelle Effizienzstandards** und helfen, Energiekosten zu senken.

Damit die Anlage lange effizient läuft, empfehlen wir **regelmäßige Wartung**, auf Wunsch über einen **Wartungsvertrag**.

Konkrete Zahlen zu Verbrauch oder Ersparnis stehen nicht auf der Website. Nenn dem Kunden deshalb keine eigenen Werte.$$),
('Wie erkläre ich einem Kunden unser Angebot zur Badsanierung?', 'Bad, Badsanierung, Badplanung, Badrenovierung, Komplettsanierung, Teilsanierung, Traumbad, Dusche, Duschabtrennung, Budget', 'Bad',
$$So beschreiben wir unser Bad-Angebot auf der Website:

- **Komplett- und Teilrenovierungen**, termingerecht und sauber ausgeführt
- **Austausch von Sanitäranlagen**, also alte Installationen und undichte Armaturen
- **Barrierefreie Bäder**, zum Beispiel mit bodengleicher Dusche, Haltegriffen und rutschfesten Böden
- Auch kleine Aufträge wie eine **neue Duschabtrennung** übernehmen wir.

Unsere Kernaussagen:
- **Alles aus einer Hand:** Wir übernehmen die komplette Planung, beraten bei der Materialauswahl und setzen alles fachgerecht um.
- **Lösungen für jedes Budget**, von der einfachen Modernisierung bis zur luxuriösen Neugestaltung
- **Hochwertige Materialien** von renommierten Markenherstellern

Der Ablauf: Zuerst gibt es eine **unverbindliche Beratung vor Ort**, dann eine individuelle Planung. Danach begleiten wir den Kunden von der Materialauswahl bis zur Umsetzung. Zur Inspiration empfehlen wir einen Besuch in der **Ausstellung unserer Großhändler**.$$),
('Bieten wir barrierefreie oder altersgerechte Bäder an?', 'barrierefrei, altersgerecht, seniorengerecht, bodengleiche Dusche, ebenerdige Dusche, Haltegriffe, rutschfest, Pflege, Umbau', 'Bad',
$$Ja. **Barrierefreie und altersgerechte Bäder** sind laut Website ein Schwerpunkt von uns. Seit **2018** haben wir diesen Bereich gezielt ausgebaut.

Laut der Bad-Seite gehören dazu:
- **bodengleiche Duschen**
- **Haltegriffe**
- **rutschfeste Böden**
- weitere Anpassungen für mehr **Sicherheit und Komfort** im Alltag

In der Online-Bestandsaufnahme Bad gibt es dafür eine eigene Auswahl: **„barrierefreier Umbau“**.

So kannst du es Kunden erklären: Wir gestalten das Bad so, dass es zu den Bedürfnissen der Bewohner passt. Dafür beraten wir **vor Ort** und erstellen eine individuelle Planung.

Ob wir bei Zuschüssen für einen barrierefreien Umbau helfen (zum Beispiel über die Pflegekasse), steht nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Wie lange dauert eine Badsanierung und wer kümmert sich um Fliesenleger und Elektriker?', 'Dauer Badsanierung, wie lange, Fliesenleger, Elektriker, Gewerke, Koordination, Bauzeit, Teilrenovierung', 'Bad',
$$Laut Bad-FAQ hängt die Dauer **vom Umfang der Arbeiten** ab:

- Eine **Teilrenovierung** ist oft in **wenigen Tagen** erledigt.
- Eine umfangreiche **Komplettsanierung** kann **mehrere Wochen** dauern.

**Andere Gewerke:** Laut Website **koordinieren wir die beteiligten Gewerke wie Fliesenleger und Elektriker** für den Kunden. So läuft die Sanierung möglichst effizient und schnell. Für den Kunden heißt das: Er hat **einen Ansprechpartner** und alles kommt aus einer Hand.

Auf der Website betonen wir außerdem eine **termingerechte Fertigstellung** und eine **saubere Ausführung**.

Mit welchen Fliesenlegern und Elektrikern wir zusammenarbeiten und wie die Termine abgestimmt werden: **Bitte beim Chef nachfragen.**$$),
('Wo sind die Ausstellungen und wie läuft ein Ausstellungsbesuch für den Kunden ab?', 'Ausstellung, Badausstellung, Showroom, Pfeiffer & May, Reisser, Elements, Freiburg, Großhändler, Materialliste, Termin Ausstellung, Inspiration', 'Bad',
$$Wir haben **keine eigene Ausstellung**. Wir schicken Kunden in die Ausstellungen **unserer Großhändler in Freiburg**. Der Kunde vereinbart dort selbst einen Termin, der Besuch ist unverbindlich.

Die Partner laut Website:
- **Pfeiffer & May Freiburg**, St. Georgener-Str. 6, 79111 Freiburg, Tel. 0761 4508233, info.freiburg@pum.de
- **Reisser**, Jechtinger Straße 7, 79111 Freiburg, Tel. 0761 4546190, ausstellung.fr@reisser.de
- **Elements Freiburg**, Tullastraße 53, 79108 Freiburg, Tel. 0761 55940190, freiburg@elements-show.de

Tipps für den Kunden:
- In der Ausstellung **viele Fotos machen**.
- Am besten einen **Plan oder eine Skizze mit Maßen** mitbringen.

**Ablauf danach:** Wir bekommen von der Ausstellung die **Materialliste** mit allem, was der Kunde ausgesucht hat. Daraus erstellen wir das **Angebot**.

Öffnungszeiten der Ausstellungen stehen nicht auf unserer Website. Die erfährt der Kunde direkt bei der jeweiligen Ausstellung.$$),
('Was machen wir im Bereich Sanitär?', 'Sanitär, Trinkwasser, Abwasser, Gasleitung, Hebeanlage, Hauswasserstation, Leitungen, Feuerlöschleitung, Armaturen, Abfluss', 'Sanitär & Trinkwasser',
$$Laut der Sanitär-Seite umfasst unser Angebot:

- **Trinkwasserschutz und Leitungsinstallation:** Leitungsnetze für **Trinkwasser, Abwasser, Gas und Feuerlöschsysteme** nach den gesetzlichen Standards
- **Hebeanlagen:** Installation und regelmäßige Wartung, damit Abwasser aus dem Keller zuverlässig abfließt
- **Hauswasserstationen:** Planung, Installation, Wartung und Reparatur. Eine Hauswasserstation kombiniert zum Beispiel Rückspülfilter, Druckminderer und oft auch eine Enthärtung.
- **Installation, Wartung und Reparatur** von Sanitäranlagen, Wasserleitungen, Abflüssen und Armaturen
- die **komplette Badsanierung**

Im Kundendienst kommen dazu:
- **Leckortung**
- **Dichtheitsprüfung von Gasleitungen**
- **Spülung und Sanierung** von Brauchwasser- und Abwasserleitungen

Auch hier bieten wir eine **unverbindliche Beratung vor Ort** an. Kunden können vorab die **Online-Bestandsaufnahme Sanitär** ausfüllen.$$),
('Welche Warmwassertemperatur empfehlen wir wegen Legionellen?', 'Legionellen, Warmwasser, Temperatur, 60 Grad, 55 Grad, Speicher, Trinkwasserhygiene, Keime, Boiler', 'Sanitär & Trinkwasser',
$$Diese Werte stehen auf unserer Sanitär-Seite und kannst du so an Kunden weitergeben:

- **Warmwasserspeicher:** dauerhaft **mindestens 60 °C**
- **An den Entnahmestellen** (Zapfstellen): **mindestens 55 °C**
- Legionellen vermehren sich besonders gut in **lauwarmem Wasser zwischen 25 °C und 50 °C**.

Außerdem wichtig:
- **Regelmäßige Wartung und Spülung** der Warmwasserleitungen, damit kein Wasser stehen bleibt.
- Auch die **Beschaffenheit der Leitungen** und die **Nutzungsgewohnheiten** spielen eine Rolle.

Wenn ein Kunde einen **Legionellenbefund** hat oder eine Trinkwasseruntersuchung braucht, steht das Vorgehen nicht auf der Website: **Bitte beim Chef nachfragen.**$$),
('Woran erkennt man einen Wasserrohrbruch?', 'Rohrbruch, Wasserrohrbruch, Leck, Lecksuche, Leckortung, feuchte Wand, Schimmel, Wasserrechnung, Druckabfall, Anzeichen', 'Sanitär & Trinkwasser',
$$Laut Sanitär-Seite deuten diese Anzeichen auf einen Wasserrohrbruch hin:

- **feuchte Stellen** an Wänden oder Decken
- **Schimmelbildung**
- eine **ungewöhnlich hohe** oder stark steigende **Wasserrechnung**
- ein **plötzlicher Druckabfall** in den Leitungen

Was wir Kunden raten:
- Wer eines dieser Anzeichen bemerkt, sollte **schnell handeln** und uns **sofort kontaktieren**.
- Eine **professionelle Lecksuche** findet den Schaden genau und verhindert größere Folgeschäden.

**Leckortung und die Behebung von Wasserschäden** gehören zu unserem Kundendienst. In dringenden Fällen außerhalb der Bürozeiten ist der **Notdienst** zuständig.$$),
('Was sagen wir zu Enthärtungsanlage, Rückstausicherung und Wasserfilter?', 'Enthärtungsanlage, Entkalkung, Kalk, hartes Wasser, Rückstausicherung, Rückstauklappe, Starkregen, Wasserfilter spülen, Filter, Versicherung', 'Sanitär & Trinkwasser',
$$Diese Antworten stehen in der Sanitär-FAQ der Website.

**Enthärtungsanlage**
- Sie reduziert den **Kalkgehalt** im Wasser und ist vor allem bei **hartem Wasser** sinnvoll.
- Sie beugt Kalkablagerungen in Leitungen und Haushaltsgeräten vor. Die Geräte halten länger, und Reparaturkosten können sinken.

**Rückstausicherung**
- Sie verhindert, dass bei **Starkregen oder Verstopfung** Abwasser aus dem Kanal ins Gebäude zurückfließt.
- Wichtig ist sie vor allem in Überschwemmungsgebieten oder bei hohem Rückstaurisiko.
- Sie kann auch für den **Versicherungsschutz** eine Rolle spielen.

**Wasserfilter**
- Spülen nach Herstellervorgabe, häufig wird **alle sechs Monate** empfohlen.
- Zusätzlich sollten Wasserleitungen regelmäßig auf Lecks und Korrosion geprüft werden.

Wie hart das Wasser in Bad Krozingen und Umgebung ist, steht nicht auf der Website.$$),
('Was ist die Online-Bestandsaufnahme und wann schicke ich Kunden dorthin?', 'Bestandsaufnahme, Online-Bestandsaufnahme, Fragebogen, Formular, Anfrage, Angebot vorbereiten, Kunde vorab, Website-Formular', 'Büro & Abläufe',
$$Die **Online-Bestandsaufnahme** auf unserer Website hilft uns, ein **genaues und realistisches Angebot** zu erstellen. Der Kunde macht darin Angaben zu seinem Gebäude und seinen Wünschen.

Es gibt vier Themen:
- **Heizung:** Wärmepumpe, Pellets oder Heizungstausch. Wir planen damit die passende Anlage und die maximale Förderung.
- **Bad:** Komplettsanierung, Teilsanierung oder barrierefreier Umbau
- **Klimaanlage:** ein oder mehrere Räume. Wir planen Geräte, Standorte und Leitungswege.
- **Sanitär:** Trinkwasser, Leitungen, Hebeanlage oder Hauswasserstation

Gut zu wissen: Der **Fortschritt wird automatisch auf dem Gerät des Kunden gespeichert**. Er kann also unterbrechen und später weitermachen. Die Bestandsaufnahme ist auch direkt auf den Seiten Heizung, Bad, Klimaanlagen und Sanitär verlinkt.

Schick Kunden dorthin, wenn sie ein **Angebot** möchten und vorab Infos liefern können. Wie die Antworten bei uns ankommen und wer sie bearbeitet: **Bitte beim Chef nachfragen.**$$),
('Welche Angaben fragt unser Kontaktformular ab?', 'Kontaktformular, Kontakt, Anfrage, Rückruf, Formular, Kundennummer, Objektart, Eigentümer, Datei hochladen, Website Anfrage', 'Büro & Abläufe',
$$Laut Kontaktseite fragt das Formular diese Angaben ab:

- **Kundennummer** (falls vorhanden), Anrede, Vor- und Nachname
- **Telefon, E-Mail, Adresse** (PLZ, Ort, Straße, Hausnummer)
- **Objektart:** Einfamilienhaus, Mehrfamilienhaus, Hotel/Ferienwohnung, Gewerbe, Sonstiges
- **Gebäudeart:** Neubau, Altbau, in Planung
- **Schon Kunde?** und **Eigentümer?** (jeweils ja/nein)
- **Bereich des Anliegens:** Bäder, Wartung, Sonstiges
- **Nachricht** und **Datei-Upload**, zum Beispiel Fotos
- Option **„Ich bitte um einen Rückruf“**

Auf der Website versprechen wir, uns **so schnell wie möglich** zu melden.

Für dich im Büro heißt das: Kreuzt jemand „Rückruf“ an, ruf zeitnah zurück. Ob es dafür eine feste Frist gibt und wer die Anfragen verteilt: **Bitte beim Chef nachfragen.**$$),
('In welcher Region sind wir unterwegs?', 'Einzugsgebiet, Region, Umkreis, Bad Krozingen, Freiburg, Breisach, Müllheim, Merzhausen, Anfahrt, wo arbeiten wir, Gebiet', 'Firma & Team',
$$Unser Büro liegt in **Bad Krozingen** (Große Kreisstadt), laut Website **nur 20 Autominuten von Freiburg** entfernt.

Laut „Über uns“ haben wir neben **Bad Krozingen und Freiburg** schon viele Projekte in diesen Nachbarstädten umgesetzt:
- **Breisach**
- **Müllheim**
- **Merzhausen**

Als lokaler Handwerksbetrieb betreuen wir Kunden **in der gesamten Region**. Wegen der zentralen Lage können wir laut Website schnell und flexibel reagieren und persönlich vor Ort betreuen.

Ein festes Einzugsgebiet mit Kilometergrenze und Anfahrtspauschalen nennt die Website nicht. Bei Anfragen von weiter weg: **Bitte beim Chef nachfragen.**$$),
('Mit welchen Marken, Herstellern und Großhändlern arbeiten wir?', 'Marken, Hersteller, Partner, Großhändler, Viessmann, Buderus, Bosch, Geberit, Hansgrohe, Remko, Daikin, Reisser, Pfeiffer & May, GC-Gruppe, Lieferanten', 'Werkstatt & Material',
$$Was die Website zu Marken und Partnern sagt:

**Als Geschäftspartner (Logos auf der Startseite):**
- **Viessmann, Buderus, Bosch**
- **Geberit, Hansgrohe**
- **Reisser, Pfeiffer & May, Bucher (GC-Gruppe)**

**Klimaanlagen:** Laut FAQ führen wir Geräte von **Remko, Bosch oder Daikin**.

**Ausstellungen der Großhändler:** Pfeiffer & May, Reisser und Elements in Freiburg

**Bad:** Wir arbeiten mit „renommierten Markenherstellern“, ohne Namen.

In der Stellenanzeige für die kaufmännische Fachkraft werden außerdem diese SHK-Großhändler genannt: **Reisser, Pfeiffer & May, Richter+Frenzel und die GC-Gruppe**.

Bei welchem Großhändler du was bestellst, wie Kundenkonten und Abholung laufen und welche Marken bevorzugt verbaut werden: **Bitte beim Chef nachfragen.**$$),
('Welche Stellen sind bei uns gerade offen?', 'offene Stellen, Stellenanzeige, Job, Jobs, wir suchen, Kundendiensttechniker, Büromanagement, Buchhaltung, Bewerber, Personal', 'Firma & Team',
$$Auf der Karriereseite stehen drei offene Stellen:

1. **Kundendiensttechniker (m/w/d):** Installation, Wartung und Reparatur von Heizung, Sanitär und Klima, Störungssuche, Beratung beim Kunden, digitale Doku per iPad/Service-App. Voraussetzung ist eine **abgeschlossene SHK-Ausbildung** oder Vergleichbares und **Führerschein Klasse B**. Auch Monteure, die in den Kundendienst wollen, sind willkommen.
2. **Kauffrau/Kaufmann für Büromanagement im SHK-Handwerk:** zentrale Rolle im Innendienst mit Telefon, Termin- und Auftragsorganisation, Wartungsverträgen, Rechnungen und Mahnwesen. Gewünscht sind **mindestens 2 Jahre Büroerfahrung**.
3. **Kaufmännische Fachkraft (m/w/d) für Buchhaltung, Digitalisierung und Prozessoptimierung:** Finanzbuchhaltung mit DATEV Unternehmen Online, Zusammenarbeit mit dem Steuerberater, digitale Zeiterfassung und Dokumentenmanagement.

Laut Karriereseite suchen wir außerdem allgemein **Fachkräfte und Auszubildende**.

Ob die Stellen noch offen sind: **Bitte beim Chef nachfragen.**$$),
('Was bieten wir unseren Mitarbeitern?', 'Benefits, Vorteile, 4-Tage-Woche, 36-Stunden-Woche, Freitag frei, Hansefit, Altersvorsorge, Firmenwagen, Firmenhandy, iPad, Zuschläge, Weiterbildung', 'Firma & Team',
$$Laut Karriereseite und Stellenanzeigen bieten wir:

- **4-Tage-Woche**, laut Anzeige für die kaufmännische Fachkraft mit **freiem Freitag**. Auf der Karriereseite steht außerdem **„36 Stunden Woche“**.
- **Unbefristete Festanstellung**
- **Leistungsgerechte Bezahlung** und **attraktive Zuschläge für Notdiensteinsätze**
- **Betriebliche Altersvorsorge**
- **Hansefit-Mitgliedschaft**
- Regelmäßige **Schulungen und Weiterbildungen** sowie Aufstiegsmöglichkeiten
- **Moderner Fuhrpark und Werkzeug**. Für Kundendiensttechniker steht in der Anzeige: iPad, Firmenhandy, hochwertiges Werkzeug und ein **Arbeitsauto auch für den Arbeitsweg**.
- **Familiäres Arbeitsklima**, kurze Wege und direkte Zusammenarbeit mit der Geschäftsführung

Wie genau das bei dir geregelt ist (Arbeitszeiten, Notdienst-Zuschläge, Urlaub, Hansefit-Anmeldung), steht in deinem Arbeitsvertrag. Ansonsten: **Bitte beim Chef nachfragen.**$$),
('Wohin schicken Bewerber ihre Unterlagen?', 'Bewerbung, bewerben, Bewerbungsunterlagen, Lebenslauf, Anschreiben, E-Mail Bewerbung, Bewerber anrufen, Vorstellungsgespräch', 'Büro & Abläufe',
$$Was die Website zur Bewerbung sagt:

- **Karriereseite und Kundendiensttechniker-Anzeige:** Bewerbung mit **Lebenslauf und Anschreiben** an **info@reich-haustechnik.de**, oder einfach anrufen.
- **Kaufmännische Fachkraft:** Bewerbung an **miah@reich-haustechnik.de**. Ein **Lebenslauf genügt**, ein Anschreiben ist nicht nötig. Dazu eine kurze Info, wann und unter welcher Nummer man den Bewerber erreicht. Telefon: **07633 934340**.
- **Büromanagement:** Im Text steht miah@reich-haustechnik.de, der Link führt aber zu info@. Auch hier gilt: kein langes Anschreiben nötig.

Bei passendem Profil **meldet sich die Geschäftsführung persönlich**. Danach folgt ein kurzes Gespräch.

Wenn ein Bewerber im Büro anruft oder eine Bewerbung an info@ kommt: Weiterleiten an die Geschäftsführung. Ob das so gewünscht ist: **Bitte beim Chef nachfragen.**$$),
('Bilden wir aus und was sage ich Interessenten für eine Ausbildung?', 'Ausbildung, Azubi, Auszubildende, Lehrstelle, Anlagenmechaniker, SHK, Praktikum, Schüler, Ausbildungsplatz', 'Ausbildung',
$$Ja, wir bilden aus. Laut „Über uns“ ist mit **Arian Saler** aktuell ein **Azubi zum Anlagenmechaniker** im Team. Auf der Karriereseite steht, dass wir **motivierte Auszubildende** suchen, „die gemeinsam mit uns die Zukunft gestalten möchten“.

Was Interessenten bei uns erwartet, laut Karriereseite:
- **Abwechslungsreiche Aufgaben:** Installation moderner Heizungsanlagen, Badsanierung, Kundendienst
- **Familiäres Arbeitsklima** mit offener Kommunikation
- **Schulungen und Weiterbildung** sowie Aufstiegsmöglichkeiten

Bewerbungen gehen an **info@reich-haustechnik.de**.

Eine eigene Stellenanzeige für einen Ausbildungsplatz gibt es auf der Website derzeit nicht. Ausbildungsbeginn, freie Plätze, Praktika, Vergütung und Berufsschule: **Bitte beim Chef nachfragen.**$$),
('Sind wir Innungsbetrieb und welche Zertifizierungen haben wir?', 'Innung, Innungsbetrieb, Fachbetrieb, Meisterbetrieb, ZVSHK, Zentralverband, Handwerkskammer, Zertifizierung, Gewerbeverband', 'Firma & Team',
$$Laut Website gilt:

- Wir sind ein **Meisterbetrieb** für moderne Haustechnik.
- Wir sind **Mitglied im Zentralverband Sanitär Heizung Klima (ZVSHK)** und damit ein **zertifizierter Fachbetrieb der Innung**. Als Teil der Innung stehen wir für fachgerechte Ausführung in Heizung, Sanitär und Wartung.
- Auf „Über uns“ steht außerdem **„Gewerbeverband Mitglied“**.
- **Zuständige Kammer:** Handwerkskammer Freiburg, Bismarckallee 6, 79098 Freiburg

Auf der Startseite verlinken wir unseren Eintrag in der **Handwerkersuche von wasserwaermeluft.de**. Er läuft noch unter dem Namen „Lutz Reich“.

Weitere Zertifikate, zum Beispiel einen Kälteschein für Klimaanlagen oder Herstellerzertifikate, nennt die Website nicht. Ob wir die haben: **Bitte beim Chef nachfragen.**$$),
('Mit welchen digitalen Werkzeugen arbeiten wir?', 'iPad, Service-App, App, DATEV, Unternehmen Online, Zeiterfassung, digital, Dokumentation, Software, ERP, PDS, Büro-Software', 'Büro & Abläufe',
$$Was die Stellenanzeigen dazu verraten:

**Monteure und Kundendienst:**
- **Digitale Dokumentation** und Koordination der Arbeiten mit **iPad und Service-App**
- Die Ausstattung umfasst **iPad, Firmenhandy** und hochwertiges Werkzeug.

**Büro und Buchhaltung:**
- **DATEV Unternehmen Online**, auch für die Zusammenarbeit mit dem Steuerberater
- **Digitale Dokumentenverwaltung**
- **Digitale Zeiterfassung**, die gerade eingeführt bzw. betreut wird
- **MS Office**
- In der Anzeige wird **Erfahrung mit dem ERP-System PDS** als Plus genannt.

Unser Ziel laut Anzeige: Buchhaltung und Verwaltung **Schritt für Schritt vollständig digitalisieren**. Seit der Übernahme durch Sohel Miah setzen wir bewusst auf Digitalisierung.

Logins, welche App genau genutzt wird und wie du Zeiten und Berichte erfasst: **Bitte beim Chef nachfragen.**$$)
) as v(title, keywords, category, answer)
left join public.categories c on c.name = v.category
where not exists (select 1 from public.entries x where lower(x.title) = lower(v.title));
