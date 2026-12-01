/* Reich Wiki – Vorschau ohne Datenbank (nur für vorschau.html)
   Ersetzt die Supabase-Verbindung durch Beispieldaten im Browser. Nichts wird gespeichert oder verschickt.
   Die Wiki-Einträge kommen aus supabase/seed_beispiele.sql; die KI-Antworten sind vorbereitete Beispiele
   im neuen Antwortformat (Kurzfassung, Schritte, Sicherheit, Folgefragen). */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var ROLE = params.get('rolle') === 'mitarbeiter' ? 'mitarbeiter' : 'chef';
  var ME = ROLE === 'chef'
    ? { id: 'u-chef', username: 'sohel.miah', display_name: 'Sohel Miah', role: 'chef', active: true, must_change_password: false }
    : { id: 'u-azubi', username: 'arian.saler', display_name: 'Arian Saler', role: 'mitarbeiter', active: true, must_change_password: false };
  var PEOPLE = [
    { id: 'u-chef', username: 'sohel.miah', display_name: 'Sohel Miah', role: 'chef', active: true },
    { id: 'u-azubi', username: 'arian.saler', display_name: 'Arian Saler', role: 'mitarbeiter', active: true },
    { id: 'u-marko', username: 'marko.vukovic', display_name: 'Marko Vukovic', role: 'mitarbeiter', active: true },
    { id: 'u-bruno', username: 'bruno.vogeleisen', display_name: 'Bruno Vogeleisen', role: 'mitarbeiter', active: true }
  ];
  var CATS = [], ENTRIES = [], QUESTIONS = [], seq = 100;
  var ready = fetch('supabase/seed_beispiele.sql').then(function (r) { return r.text(); }).then(function (sql) {
    var names = ['Firma & Team', 'Heizung', 'Wärmepumpe', 'Sanitär & Trinkwasser', 'Bad', 'Klimaanlage', 'Kundendienst & Notdienst', 'Arbeitssicherheit', 'Werkstatt & Material', 'Büro & Abläufe', 'Ausbildung'];
    CATS = names.map(function (n, i) { return { id: i + 1, name: n, sort: (i + 1) * 10 }; });
    var re = /\('((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*\$\$([\s\S]*?)\$\$\)/g, m, i = 0;
    while ((m = re.exec(sql))) {
      i++;
      var cat = CATS.filter(function (c) { return c.name === m[3]; })[0];
      ENTRIES.push({
        id: i, title: m[1].replace(/''/g, "'"), keywords: m[2].replace(/''/g, "'"), category_id: cat ? cat.id : null,
        answer: m[4].trim(), attachments: [], is_example: true, updated_at: new Date(Date.now() - i * 86400000 * 2).toISOString()
      });
    }
    // weitere Beispiel-Einträge aus assets/vorschau-daten.js (Firmen-Website + Fachwissen)
    var have = {};
    ENTRIES.forEach(function (e) { have[e.title.toLowerCase()] = true; });
    (window.REICH_VORSCHAU_EINTRAEGE || []).forEach(function (x, j) {
      if (have[x.title.toLowerCase()]) return;
      var c = CATS.filter(function (k) { return k.name === x.category; })[0];
      ENTRIES.push({
        id: 1000 + j, title: x.title, keywords: x.keywords, category_id: c ? c.id : null, answer: x.answer,
        attachments: [], is_example: true, updated_at: new Date(Date.now() - (j % 40) * 3600000 * 7).toISOString()
      });
    });
    QUESTIONS.push({
      id: 1, question: 'Wärmepumpe taktet ständig, was kann ich prüfen?', asked_by: 'u-marko', status: 'offen', photos: [],
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(), ai_answer: AI.takt.answer
    }, {
      id: 2, question: 'Kunde fragt, ob seine 25 Jahre alte Ölheizung raus muss', asked_by: 'u-azubi', status: 'offen', photos: [],
      created_at: new Date(Date.now() - 3600000 * 26).toISOString(), ai_answer: AI.oel.answer
    });
  });

  function words(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').split(' ').filter(function (w) {
      return w.length > 3 && ['wie', 'was', 'muss', 'kann', 'beim', 'einer', 'einem', 'eine', 'ich', 'bei', 'der', 'die', 'das', 'und', 'wird', 'nicht', 'wenn', 'welche', 'welcher'].indexOf(w) < 0;
    });
  }
  function rank(q) {
    var qw = words(q);
    return ENTRIES.map(function (e) {
      var hay = (e.title + ' ' + e.keywords).toLowerCase(), all = (hay + ' ' + e.answer).toLowerCase(), hit = 0, hitT = 0;
      qw.forEach(function (w) { var p = w.slice(0, Math.max(4, w.length - 3)); if (all.indexOf(p) >= 0) hit++; if (hay.indexOf(p) >= 0) hitT++; });
      var cat = CATS.filter(function (c) { return c.id === e.category_id; })[0];
      return Object.assign({}, e, { category: cat ? cat.name : null, relevanz: qw.length ? (0.6 * hitT + 0.4 * hit) / qw.length : 0, score: hitT, title_sim: 0, gewicht: hitT });
    }).filter(function (e) { return e.relevanz > 0; }).sort(function (a, b) { return b.relevanz - a.relevanz; });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* Vorbereitete KI-Antworten im neuen Format */
  var AI = {
    takt: {
      keys: ['takt', 'wärmepumpe geht', 'schaltet ständig'],
      kurz: 'Häufigste Ursache: zu wenig Wasser- bzw. Wärmeabnahme. Prüfe zuerst Heizkurve, Mindestvolumenstrom und ob Ventile/Thermostate zu sind.',
      answer: '### Wahrscheinliche Ursachen (häufigste zuerst)\n1. **Zu wenig Abnahme:** viele Thermostatventile zu, Fußbodenheizung-Kreise abgesperrt → die WP erreicht sofort die Solltemperatur.\n2. **Heizkurve zu hoch / Hysterese zu klein** eingestellt.\n3. **Mindestvolumenstrom unterschritten** – Pumpe zu klein eingestellt, Filter/Schmutzfänger zu.\n4. **Kein oder zu kleiner Pufferspeicher** bei Anlagen mit wenig Wasserinhalt.\n5. **Wärmepumpe überdimensioniert** für das Gebäude.\n\n### So prüfst du\n- Im Regler die **Takte pro Stunde** und Laufzeiten ansehen (Fehler-/Betriebsstatistik).\n- **Vorlauf/Rücklauf-Spreizung** messen: unter ca. 3 K heißt viel Volumenstrom, über 8 K zu wenig.\n- Schmutzfänger und Filter vor der WP kontrollieren.\n- Prüfen, ob mindestens ein großer Heizkreis **dauerhaft offen** ist.\n\n**Praxistipp:** Oft reicht es, die Heizkurve um 2–3 K abzusenken und die Schalthysterese laut Herstellerangabe zu vergrößern.',
      sicherheit: ['Vor Arbeiten an der Hydraulik Anlage drucklos machen; Kältekreis nicht öffnen – das ist nur mit F-Gase-Sachkunde erlaubt.'],
      rueckfragen: ['Wie stelle ich die Heizkurve richtig ein?', 'Brauche ich einen Pufferspeicher?', 'Wie mache ich den hydraulischen Abgleich?'],
      meister_noetig: false, vertrauen: 'mittel', fehlende_angaben: 'Hersteller/Modell der Wärmepumpe und ob ein Pufferspeicher verbaut ist.', quellen: [4]
    },
    oel: {
      keys: ['ölheizung', 'oelheizung', 'öl', 'austausch', 'raus muss'],
      kurz: 'Nicht automatisch: Die Austauschpflicht nach GEG gilt nur für Konstanttemperaturkessel über 30 Jahre – Brennwert- und Niedertemperaturkessel sind ausgenommen.',
      answer: 'Für das Kundengespräch reicht dir Folgendes:\n\n- **Austauschpflicht (GEG):** gilt für **Konstanttemperaturkessel**, die **älter als 30 Jahre** sind. Mit 25 Jahren besteht also noch keine Pflicht.\n- **Ausnahmen:** Niedertemperatur- und Brennwertkessel sowie Eigentümer, die seit vor 2002 selbst im Haus wohnen.\n- **Wenn sie kaputtgeht:** Eine neue Heizung muss in den meisten Fällen zu **65 % erneuerbar** betrieben werden – es gibt Übergangsfristen.\n- **Förderung:** Für Wärmepumpen gibt es Zuschüsse – die Sätze ändern sich, daher nur grob nennen.\n\n**Was du den Kunden fragen solltest:** Baujahr und Typ des Kessels (Typenschild), Größe des Hauses, ob schon über Wärmepumpe nachgedacht wurde. Dann einen **Beratungstermin** mit dem Chef vereinbaren.',
      sicherheit: [], rueckfragen: ['Was muss ich bei der Wärmepumpen-Beratung aufnehmen?', 'Welche Förderung gibt es aktuell?'],
      meister_noetig: true, vertrauen: 'mittel', fehlende_angaben: 'Kesseltyp vom Typenschild (Konstanttemperatur, Niedertemperatur oder Brennwert).', quellen: [4]
    },
    druck: {
      keys: ['unter 1 bar', 'druck zu niedrig', 'druck fällt', 'nachfüllen'],
      kurz: 'Unter 1 bar: Wasser bis zum Solldruck (meist 1,5–2 bar) nachfüllen – fällt er immer wieder ab, ist irgendwo eine Undichtigkeit oder das Ausdehnungsgefäß defekt.',
      answer: '1. **Nachfüllen:** Füllschlauch mit Wasser entlüften, an den KFE-Hahn anschließen und langsam auf den Solldruck füllen (bei Einfamilienhäusern meist **1,5–2 bar** im kalten Zustand).\n2. **Notieren**, wie viel nachgefüllt wurde.\n3. **Fällt der Druck wieder:** Sichtprüfung an Heizkörperventilen, Verschraubungen und am Sicherheitsventil (tropft es?).\n4. **Ausdehnungsgefäß prüfen** – ein defektes Gefäß führt zu starken Druckschwankungen.\n\nDas Nachfüllen ist schnell erledigt. Fällt der Druck immer wieder, gehört die Fehlersuche in einen Kundendienst-Auftrag.',
      sicherheit: ['Nur aufbereitetes Heizungswasser nach VDI 2035 nachfüllen, wenn die Anlage das verlangt – sonst drohen Kalk- und Korrosionsschäden.'],
      rueckfragen: ['Wie prüfe ich das Ausdehnungsgefäß?', 'Warum tropft das Sicherheitsventil?'],
      meister_noetig: false, vertrauen: 'hoch', fehlende_angaben: '', quellen: [2, 1]
    }
  };
  AI.foerder = {
    keys: ['förderung', 'foerderung', 'zuschuss', 'bafa', 'kfw'],
    kurz: 'Für Wärmepumpen gibt es Zuschüsse über die Bundesförderung (BEG) – die Sätze ändern sich regelmäßig, deshalb nennen wir Kunden nie feste Prozente, sondern prüfen das im Beratungstermin.',
    answer: 'So gehst du im Kundengespräch vor:\n\n- **Grundsätzlich:** Der Tausch einer alten Öl- oder Gasheizung gegen eine Wärmepumpe wird über die BEG bezuschusst. Je nach Einkommen, Alter der alten Heizung und Effizienz der Wärmepumpe gibt es Boni.\n- **Wichtig für den Kunden:** Der Antrag muss in der Regel **vor** der Beauftragung gestellt werden – mit einem Vertrag mit aufschiebender Bedingung.\n- **Was wir brauchen:** Typenschild der alten Heizung, Wohnfläche, Baujahr des Hauses, Heizkosten der letzten Jahre.\n- **Alternative:** Für Teilarbeiten kann der Steuerbonus für Handwerkerleistungen gelten – nicht beides für dieselbe Maßnahme.\n\nKonkrete Prozente und Höchstbeträge sagst du dem Kunden nicht zu – das klärt Sohel im Beratungstermin mit dem aktuellen Stand.',
    sicherheit: [], rueckfragen: ['Was muss ich bei der Wärmepumpen-Beratung aufnehmen?', 'Welche Unterlagen braucht der Kunde für den Antrag?'],
    meister_noetig: true, vertrauen: 'mittel', fehlende_angaben: '', quellen: [4]
  };
  function findAi(q) {
    q = q.toLowerCase();
    var keys = Object.keys(AI);
    for (var i = 0; i < keys.length; i++) if (AI[keys[i]].keys.some(function (k) { return q.indexOf(k) >= 0; })) return AI[keys[i]];
    return null;
  }

  var api = {
    session: async function () { await ready; return { user: { id: ME.id } }; },
    onAuth: function () {},
    signIn: async function () { return { user: { id: ME.id } }; },
    signOut: async function () { location.reload(); },
    changePassword: async function () {},
    me: async function () { return ME; },
    profiles: async function () { return PEOPLE; },
    categories: async function () { await ready; return CATS; },
    addCategory: async function (name) { var c = { id: ++seq, name: name, sort: 999 }; CATS.push(c); return c; },
    search: async function (q, n) { await ready; return rank(q).slice(0, n || 6); },
    entries: async function () { await ready; return ENTRIES.slice().sort(function (a, b) { return b.updated_at.localeCompare(a.updated_at); }); },
    entry: async function (id) { await ready; return ENTRIES.filter(function (e) { return e.id === id; })[0] || null; },
    saveEntry: async function (e) {
      var x = Object.assign({}, e, { updated_at: new Date().toISOString() });
      if (!x.id) { x.id = ++seq; ENTRIES.push(x); } else ENTRIES = ENTRIES.map(function (o) { return o.id === x.id ? x : o; });
      return x;
    },
    deleteEntry: async function (id) { ENTRIES = ENTRIES.filter(function (e) { return e.id !== id; }); },
    upload: async function (f) { return { path: 'vorschau/' + f.name, name: f.name, type: f.type, size: f.size }; },
    removeFiles: async function () {},
    signedUrls: async function () { return {}; },
    ask: async function (q, photos, opts) {
      await ready; await wait(1400);
      var follow = opts && opts.verlauf && opts.verlauf.length;
      var hitsQ = rank(q), hits = follow ? rank(opts.verlauf[opts.verlauf.length - 1].frage + ' ' + q) : hitsQ;
      var ai = findAi(q);
      var top = hitsQ[0];
      function entry(t, list) { return { type: 'entry', entry: t, related: list.filter(function (x) { return x.id !== t.id; }).slice(0, 3), via: 'suche', supplement: null, note: null, sicherheit: [], rueckfragen: [] }; }
      if (top && top.relevanz >= (ai ? 0.75 : 0.5)) return entry(top, hitsQ);
      if (!ai && hits[0] && hits[0].relevanz >= 0.4) return entry(hits[0], hits);
      if (ai) {
        if (opts && opts.detail === 'kurz') ai = Object.assign({}, ai, { answer: ai.answer.split('\n').filter(function (l) { return /^\d\.|^- /.test(l); }).slice(0, 4).join('\n') });
        QUESTIONS.unshift({ id: ++seq, question: q, asked_by: ME.id, status: 'offen', photos: [], created_at: new Date().toISOString(), ai_answer: ai.answer });
        return Object.assign({ type: 'ai', question_id: seq, related: hits.slice(0, 3) }, ai, {
          quellen: ai.quellen.map(function (id) { var e = ENTRIES.filter(function (x) { return x.id === id; })[0]; return e && { id: e.id, title: e.title }; }).filter(Boolean)
        });
      }
      QUESTIONS.unshift({ id: ++seq, question: q, asked_by: ME.id, status: 'offen', photos: [], created_at: new Date().toISOString(), ai_answer: null });
      return { type: 'none', question_id: seq, related: hits.slice(0, 3), reason: 'ki_demo' };
    },
    changeOwnPassword: async function () {},
    rate: async function () {},
    stats: async function () {
      var weeks = [];
      for (var i = 7; i >= 0; i--) { var d = new Date(Date.now() - i * 7 * 86400000); weeks.push({ woche: d.toISOString().slice(0, 10), wiki: 8 + (i * 7) % 11, andere: 2 + i % 4 }); }
      return {
        tage: 30, fragen: 112, wiki: 81, ki: 26, keine: 5, mit_fotos: 9, offen: QUESTIONS.filter(function (q) { return q.status === 'offen'; }).length,
        eintraege: ENTRIES.length, neue_eintraege: 3, aktive_nutzer: 8, zugaenge: 9, pro_woche: weeks,
        top_eintraege: ENTRIES.slice(0, 5).map(function (e, i) { return { id: e.id, title: e.title, n: 18 - i * 3 }; }),
        kategorien: CATS.slice(0, 5).map(function (c, i) { return { name: c.name, n: 30 - i * 5 }; }),
        hilfreich: 41, nicht_hilfreich: 4, verbessern: [], hinweise: []
      };
    },
    uploadQuestionPhoto: async function (f) { return 'u/' + f.name; },
    removeQuestionPhotos: async function () {},
    questionPhotoUrls: async function () { return {}; },
    questionPhotoBlob: async function () { return new Blob(); },
    myQuestions: async function (uid) { return QUESTIONS.filter(function (q) { return q.asked_by === uid; }); },
    question: async function (id) { return QUESTIONS.filter(function (q) { return q.id === id; })[0] || null; },
    questions: async function (status) { await ready; return QUESTIONS.filter(function (q) { return q.status === status; }); },
    openCount: async function () { await ready; return QUESTIONS.filter(function (q) { return q.status === 'offen'; }).length; },
    setQuestion: async function (id, patch) { QUESTIONS.forEach(function (q) { if (q.id === id) Object.assign(q, patch); }); },
    users: async function (action) { if (action === 'list') return { users: PEOPLE.map(function (p) { return Object.assign({ last_sign_in_at: new Date().toISOString() }, p); }) }; return {}; },
    kiHinweise: async function () {
      return [{ id: 1, hinweis: 'Im Eintrag zur Klimaanlagen-Wartung fehlt der Hinweis auf die Dichtheitsprüfung nach F-Gase-Verordnung ab 5 t CO₂-Äquivalent.', created_at: new Date().toISOString(), entry_id: 10, entries: { title: 'Wie oft muss eine Klimaanlage gewartet werden?' } }];
    },
    kiHinweisErledigt: async function () {}
  };
  window.ReichWikiMockApi = api;
})();
