/*!
 * Reich Wiki – internes Wissen für das Team der Reich Haustechnik GmbH
 * Daten: Supabase (Anmeldung, Datenbank, Anhänge) · KI: Claude über die Funktion "frage"
 */
(function () {
  'use strict';

  var CFG = window.REICH_WIKI_CONFIG || {};
  var DOMAIN = CFG.usernameDomain || 'wiki.reich-haustechnik.de';
  var MAX_UPLOAD_MB = 15;
  var MIN_PASSWORD = 7;
  var MAX_QUESTION_PHOTOS = 3;
  var app = document.getElementById('app');

  /* ============================== Hilfen ============================== */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function fmtDate(iso) { return iso ? new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–'; }
  function fmtDateTime(iso) {
    return iso ? new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr' : '–';
  }
  function initials(name) {
    var p = String(name || '?').trim().split(/\s+/);
    return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  }
  function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  function snippet(text, n) {
    var s = String(text || '').replace(/[*#`>]/g, '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + ' …' : s;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function errText(e) {
    var map = {
      'Invalid login credentials': 'Benutzername oder Passwort stimmt nicht.',
      nicht_angemeldet: 'Bitte melde dich erneut an.',
      zugang_gesperrt: 'Dein Zugang ist gesperrt. Bitte wende dich an den Chef.',
      nur_chef: 'Das darf nur ' + chefNom() + '.',
      frage_zu_kurz: 'Bitte formuliere deine Frage etwas ausführlicher.',
      benutzername_ungueltig: 'Benutzername: 3–32 Zeichen, nur Kleinbuchstaben, Zahlen, Punkt, Minus oder Unterstrich.',
      benutzername_vergeben: 'Dieser Benutzername ist schon vergeben.',
      passwort_zu_kurz: 'Das Passwort muss mindestens ' + MIN_PASSWORD + ' Zeichen lang sein.',
      passwort_zu_lang: 'Das Passwort darf höchstens 72 Zeichen lang sein.',
      passwort_gleich: 'Bitte wähle ein neues Passwort – nicht das Startpasswort.',
      passwort_aendern: 'Bitte lege zuerst ein eigenes Passwort fest.',
      letzter_chef: 'Es muss mindestens ein aktiver Chef-Zugang bleiben.',
      nicht_selbst_sperren: 'Du kannst deinen eigenen Zugang nicht sperren.',
      foto_format: 'Dieses Bild konnte nicht gelesen werden. Bitte ein normales Foto (JPG oder PNG) wählen.',
      'Failed to fetch':'Keine Verbindung. Bitte prüfe das Internet und versuche es noch einmal.'
    };
    var code = (e && (e.code || e.message)) || '';
    return map[code] || (e && e.message) || 'Da ist etwas schiefgelaufen. Bitte versuche es noch einmal.';
  }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10.5V20H4.5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1zM7 10.5l3.6-6.8c.4-.8 1.4-1.1 2.2-.6.7.4 1 1.2.8 2L12.8 9H18a2 2 0 0 1 2 2.3l-1.1 6.9A2.2 2.2 0 0 1 16.7 20H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 13.5V4h2.5a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1zM17 13.5l-3.6 6.8c-.4.8-1.4 1.1-2.2.6-.7-.4-1-1.2-.8-2l.8-3.9H6a2 2 0 0 1-2-2.3l1.1-6.9A2.2 2.2 0 0 1 7.3 4H17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l2.2-7.2A1.5 1.5 0 0 1 7.6 4.7h8.8a1.5 1.5 0 0 1 1.4 1.1L20 13v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 13h4.5l1.5 2.5h4l1.5-2.5H20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    history: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4M12 8v4.5l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    logout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l-4-4 4-4M6 12h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.4-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5.1-7.5-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8v4.5M12 15.8v.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.5M12 7.8v.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    reply: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tool: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5zM14.5 6.5l3-3a4 4 0 0 0-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  };

  /* Einfaches, sicheres Markdown: Absätze, Listen, **fett**, *kursiv*, `code`, Links */
  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
  }
  function md(src) {
    var lines = esc(src).replace(/\r/g, '').split('\n');
    var out = [], list = null, para = [];
    function flushPara() { if (para.length) { out.push('<p>' + inline(para.join('<br>')) + '</p>'); para = []; } }
    function flushList() {
      if (list) { out.push('<' + list.type + '>' + list.items.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</' + list.type + '>'); list = null; }
    }
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+$/, ''), m;
      if (!line.trim()) { flushPara(); flushList(); return; }
      if ((m = line.match(/^\s*#{1,4}\s+(.*)$/))) { flushPara(); flushList(); out.push('<h4>' + inline(m[1]) + '</h4>'); return; }
      if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) { flushPara(); if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; } list.items.push(m[1]); return; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; } list.items.push(m[1]); return; }
      if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ' ' + line.trim(); return; }
      flushList(); para.push(line);
    });
    flushPara(); flushList();
    return out.join('');
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

  /* Dialog: resolves mit dem "value" des gedrückten Buttons (oder null) */
  function dialog(opts) {
    return new Promise(function (resolve) {
      var back = document.createElement('div');
      back.className = 'dialog-backdrop';
      back.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title"><h2 id="dlg-title">' + esc(opts.title) + '</h2>' +
        '<div class="dialog__body">' + (opts.html || '') + '</div><p class="alert alert--error" data-err hidden></p><div class="form-actions">' +
        (opts.actions || [{ label: 'OK', value: true }]).map(function (a, i) {
          return '<button type="button" class="btn ' + (a.kind === 'ghost' ? 'btn--ghost' : a.kind === 'danger' ? 'btn--danger' : '') + '" data-i="' + i + '">' + esc(a.label) + '</button>';
        }).join('') + '</div></div>';
      document.body.appendChild(back);
      var dlg = $('.dialog', back);
      var actions = opts.actions || [{ label: 'OK', value: true }];
      function close(v) { back.remove(); document.removeEventListener('keydown', onKey); resolve(v); }
      function onKey(e) { if (e.key === 'Escape') close(null); }
      document.addEventListener('keydown', onKey);
      back.addEventListener('click', function (e) { if (e.target === back) close(null); });
      $$('[data-i]', dlg).forEach(function (b) {
        b.addEventListener('click', async function () {
          var a = actions[+b.getAttribute('data-i')];
          if (a.validate) {
            var problem = await a.validate(dlg);
            if (problem) { var p = $('[data-err]', dlg); p.textContent = problem; p.hidden = false; return; }
          }
          close(typeof a.value === 'function' ? a.value(dlg) : a.value);
        });
      });
      if (opts.onOpen) opts.onOpen(dlg);
      var first = $('input, select, textarea', dlg) || $('.btn:last-child', dlg);
      if (first) first.focus();
    });
  }
  function confirmDlg(title, text, okLabel, danger) {
    return dialog({ title: title, html: '<p>' + esc(text) + '</p>', actions: [{ label: 'Abbrechen', kind: 'ghost', value: false }, { label: okLabel || 'OK', kind: danger ? 'danger' : '', value: true }] });
  }

  var WORDS = ['Kessel', 'Rohr', 'Ventil', 'Pumpe', 'Speicher', 'Flansch', 'Muffe', 'Brenner', 'Fitting', 'Zange', 'Messer', 'Lot', 'Bogen', 'Hahn', 'Filter', 'Dichtung', 'Schelle', 'Wanne', 'Sockel', 'Fliese'];
  function genPassword() {
    var r = new Uint32Array(4);
    crypto.getRandomValues(r);
    var w1 = WORDS[r[0] % WORDS.length], w2 = WORDS[r[1] % WORDS.length];
    if (w2 === w1) w2 = WORDS[(r[1] + 7) % WORDS.length];
    return w1 + '-' + String(1000 + (r[2] % 9000)) + '-' + w2 + String(10 + (r[3] % 90));
  }
  function shrinkImage(file) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) return resolve(file);
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = 2000, w = img.naturalWidth, hh = img.naturalHeight, s = Math.min(1, max / Math.max(w, hh));
        if (s === 1 && file.size < 1.5 * 1048576) { URL.revokeObjectURL(url); return resolve(file); }
        var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(hh * s);
        var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (!b || b.size >= file.size) return resolve(file);
          resolve(new File([b], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  /* Foto zur Frage: immer als JPEG, längste Seite max. 1600 px (spart Speicher und KI-Kosten) */
  function photoForQuestion(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = 1600, w = img.naturalWidth, hh = img.naturalHeight, s = Math.min(1, max / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(hh * s);
        var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (!b) return reject(new Error('foto_format'));
          resolve(new File([b], 'foto.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('foto_format')); };
      img.src = url;
    });
  }

  /* ============================== Daten (Supabase) ============================== */
  function createApi() {
    var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'reich-wiki-auth' }
    });
    function toEmail(u) { return String(u || '').trim().toLowerCase() + '@' + DOMAIN; }
    function unwrap(res) { if (res.error) throw res.error; return res.data; }
    function safeName(n) { return String(n || 'datei').normalize('NFKD').replace(/[^\w.\-]+/g, '_').slice(-80); }
    async function fn(name, body) {
      var res = await sb.functions.invoke(name, { body: body });
      if (res.error) {
        var detail = null;
        try { detail = await res.error.context.json(); } catch (x) { /* keine Details */ }
        var e = new Error((detail && detail.error) || res.error.message);
        e.code = detail && detail.error;
        throw e;
      }
      return res.data;
    }
    return {
      session: async function () { return (await sb.auth.getSession()).data.session; },
      onAuth: function (cb) { sb.auth.onAuthStateChange(function (ev, s) { cb(ev, s); }); },
      signIn: async function (u, p) { var r = await sb.auth.signInWithPassword({ email: toEmail(u), password: p }); if (r.error) throw r.error; return r.data.session; },
      signOut: async function () { await sb.auth.signOut(); },
      changePassword: async function (pw) { var r = await sb.auth.updateUser({ password: pw }); if (r.error) throw r.error; },
      me: async function (uid) { return unwrap(await sb.from('profiles').select('*').eq('id', uid).maybeSingle()); },
      profiles: async function () { return unwrap(await sb.from('profiles').select('id, username, display_name, role, active')); },
      /* eigenes Passwort ändern läuft über die Funktion "zugaenge" (hebt die Passwort-Pflicht auf) */
      categories: async function () { return unwrap(await sb.from('categories').select('*').order('sort').order('name')); },
      addCategory: async function (name) { return unwrap(await sb.from('categories').insert({ name: name }).select().single()); },
      search: async function (q, n) { return unwrap(await sb.rpc('search_entries', { q: q, max_results: n || 6 })); },
      entries: async function () {
        return unwrap(await sb.from('entries').select('id, title, answer, category_id, keywords, attachments, is_example, updated_at, created_at').order('updated_at', { ascending: false }));
      },
      entry: async function (id) { return unwrap(await sb.from('entries').select('*').eq('id', id).maybeSingle()); },
      saveEntry: async function (e, uid) {
        var row = { title: e.title, answer: e.answer, category_id: e.category_id || null, keywords: e.keywords || '', attachments: e.attachments || [], is_example: !!e.is_example, updated_by: uid };
        if (e.id) return unwrap(await sb.from('entries').update(row).eq('id', e.id).select().single());
        row.created_by = uid;
        return unwrap(await sb.from('entries').insert(row).select().single());
      },
      deleteEntry: async function (id) { return unwrap(await sb.from('entries').delete().eq('id', id)); },
      upload: async function (file) {
        var path = 'eintraege/' + crypto.randomUUID() + '-' + safeName(file.name);
        unwrap(await sb.storage.from('anhaenge').upload(path, file, { contentType: file.type, upsert: false }));
        return { path: path, name: file.name, type: file.type, size: file.size };
      },
      removeFiles: async function (paths) { if (paths && paths.length) await sb.storage.from('anhaenge').remove(paths); },
      signedUrls: async function (paths) {
        if (!paths.length) return {};
        var data = unwrap(await sb.storage.from('anhaenge').createSignedUrls(paths, 3600)), map = {};
        (data || []).forEach(function (d) { if (d.signedUrl) map[d.path] = d.signedUrl; });
        return map;
      },
      ask: function (q, photos, opts) {
        opts = opts || {};
        return fn('frage', { question: q, photos: photos || [], detail: opts.detail, funktion: opts.funktion, verlauf: opts.verlauf || [] });
      },
      kiHinweise: async function () {
        return unwrap(await sb.from('ki_hinweise').select('id, hinweis, created_at, entry_id, question_id, entries(title)')
          .eq('erledigt', false).order('created_at', { ascending: false }).limit(20));
      },
      kiHinweisErledigt: async function (id) { return unwrap(await sb.from('ki_hinweise').update({ erledigt: true }).eq('id', id)); },
      changeOwnPassword: function (pw) { return fn('zugaenge', { action: 'change_own_password', password: pw }); },
      rate: async function (o) {
        var r = await sb.rpc('bewerten', { p_entry: o.entry_id || null, p_question: o.question_id || null, p_helpful: !!o.helpful, p_comment: o.comment || null });
        if (r.error) throw r.error;
      },
      stats: async function (days) { return unwrap(await sb.rpc('wiki_statistik', { p_days: days })); },
      uploadQuestionPhoto: async function (file, uid) {
        var path = uid + '/' + crypto.randomUUID() + '.jpg';
        unwrap(await sb.storage.from('fragen-fotos').upload(path, file, { contentType: 'image/jpeg', upsert: false }));
        return path;
      },
      removeQuestionPhotos: async function (paths) { if (paths && paths.length) await sb.storage.from('fragen-fotos').remove(paths); },
      questionPhotoUrls: async function (paths) {
        if (!paths.length) return {};
        var data = unwrap(await sb.storage.from('fragen-fotos').createSignedUrls(paths, 3600)), map = {};
        (data || []).forEach(function (d) { if (d.signedUrl) map[d.path] = d.signedUrl; });
        return map;
      },
      questionPhotoBlob: async function (path) { return unwrap(await sb.storage.from('fragen-fotos').download(path)); },
      myQuestions: async function (uid) { return unwrap(await sb.from('questions').select('*').eq('asked_by', uid).order('created_at', { ascending: false }).limit(100)); },
      question: async function (id) { return unwrap(await sb.from('questions').select('*').eq('id', id).maybeSingle()); },
      questions: async function (status) { return unwrap(await sb.from('questions').select('*').eq('status', status).order('created_at', { ascending: status === 'offen' }).limit(200)); },
      openCount: async function () {
        var r = await sb.from('questions').select('id', { count: 'exact', head: true }).eq('status', 'offen');
        if (r.error) throw r.error; return r.count || 0;
      },
      setQuestion: async function (id, patch) { return unwrap(await sb.from('questions').update(patch).eq('id', id)); },
      users: function (action, payload) { return fn('zugaenge', Object.assign({ action: action }, payload || {})); }
    };
  }

  /* ============================== Zustand ============================== */
  var api = null;
  var S = { session: null, me: null, people: {}, categories: [], openCount: 0 };
  function isChef() { return S.me && S.me.role === 'chef'; }
  function catName(id) { var c = S.categories.filter(function (x) { return x.id === id; })[0]; return c ? c.name : 'Ohne Kategorie'; }
  /* Foto und Funktion aus assets/team.js (nach Benutzername); ohne Foto: Initialen */
  function teamInfo(p) { var t = window.REICH_TEAM || {}; return (p && t[p.username]) || {}; }
  function avatarHtml(p, cls) {
    var t = teamInfo(p), c = 'avatar' + (cls ? ' ' + cls : '');
    if (t.photo) return '<span class="' + c + ' avatar--photo" aria-hidden="true"><img src="' + esc(t.photo) + '" alt="" width="96" height="96"></span>';
    return '<span class="' + c + '" aria-hidden="true">' + esc(initials(p && p.display_name)) + '</span>';
  }
  function roleLabel(p) { return teamInfo(p).title || (p && p.role === 'chef' ? 'Chef' : 'Mitarbeiter'); }
  function personName(id) { var p = S.people[id]; return p ? p.display_name : 'Ehemaliger Zugang'; }
  /* Namen statt „Chef“: Wer hat die Antwort geschrieben? Sonst der (erste aktive) Chef-Zugang. */
  function firstName(p) {
    var n = String((p && p.display_name) || '').trim().split(/\s+/)[0];
    return n && !/^(chef|mitarbeiter\d*)$/i.test(n) ? n : '';
  }
  function chefPerson(e) {
    var p = e && (S.people[e.updated_by] || S.people[e.created_by]);
    if (p && p.role === 'chef') return p;
    var all = Object.keys(S.people).map(function (k) { return S.people[k]; });
    return all.filter(function (x) { return x.role === 'chef' && x.active !== false; })[0] || null;
  }
  function chefVon(e) { var n = firstName(chefPerson(e)); return n ? 'von ' + n : 'vom Chef'; }
  function chefBei(e) { var n = firstName(chefPerson(e)); return n ? 'bei ' + n : 'beim Chef'; }
  function chefAkk(e) { return firstName(chefPerson(e)) || 'den Chef'; }
  function chefNom(cap, e) { return firstName(chefPerson(e)) || (cap ? 'Der Chef' : 'der Chef'); }
  function myFirst() { return firstName(S.me) || 'Du'; }
  async function loadPeople() { try { (await api.profiles()).forEach(function (p) { S.people[p.id] = p; }); } catch (e) { /* optional */ } }
  async function loadCategories() { S.categories = await api.categories(); }
  async function refreshOpenCount() {
    if (!isChef()) return;
    try { S.openCount = await api.openCount(); renderNavBadge(); } catch (e) { /* egal */ }
  }

  /* ============================== Grundgerüst ============================== */
  function navItems() {
    var items = [['#/fragen', 'Fragen', ICON.chat], ['#/wissen', 'Wissen', ICON.book], ['#/meine-fragen', 'Meine Fragen', ICON.history]];
    if (isChef()) items.push(['sep', 'Verwaltung'], ['#/offene-fragen', 'Offene Fragen', ICON.inbox], ['#/pflegen', 'Einträge pflegen', ICON.edit],
      ['#/statistik', 'Statistik', ICON.chart], ['#/zugaenge', 'Zugänge', ICON.users]);
    return items;
  }
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  function renderShell() {
    var me = S.me;
    app.innerHTML =
      '<div class="shell">' +
      '<aside class="sidebar" id="sidebar" aria-label="Seitenleiste">' +
      '<div class="sidebar__head"><a class="brand" href="#/fragen" aria-label="Reich Wiki Startseite"><img src="assets/img/reich-logo.png" alt="Reich" width="92" height="27"><span class="brand__tag">Wiki</span></a>' +
      '<button type="button" class="iconbtn sidebar__close" data-close-nav aria-label="Menü schließen">' + ICON.close + '</button></div>' +
      '<button type="button" class="searchbtn" data-cmdk>' + ICON.search + '<span>Suchen …</span><kbd>' + (isMac ? '⌘' : 'Strg') + ' K</kbd></button>' +
      '<a class="newq" href="#/fragen?neu=1">' + ICON.plus + 'Neue Frage</a>' +
      '<nav class="sidenav" aria-label="Hauptmenü">' + navItems().map(function (i) {
        if (i[0] === 'sep') return '<p class="sidenav__label">' + esc(i[1]) + '</p>';
        return '<a href="' + i[0] + '" data-nav="' + i[0] + '">' + i[2] + '<span>' + esc(i[1]) + '</span>' +
          (i[0] === '#/offene-fragen' ? '<span class="badge-count" data-open-count hidden></span>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<div class="sidebar__foot"><div class="usermenu"><button type="button" class="usermenu__btn" aria-expanded="false" aria-haspopup="true">' +
      avatarHtml(me) + '<span class="usermenu__name">' + esc(me.display_name) + '<small>' + esc(roleLabel(me)) + '</small></span>' +
      '<svg class="usermenu__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4-4 4 4M8 14l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div class="usermenu__panel" hidden><a href="#/konto">' + ICON.lock + 'Passwort ändern</a><button type="button" data-logout>' + ICON.logout + 'Abmelden</button></div></div></div>' +
      '</aside><div class="scrim" data-close-nav hidden></div>' +
      '<div class="shell__body"><header class="mobilebar"><button type="button" class="iconbtn menu-toggle" aria-label="Menü öffnen" aria-controls="sidebar" aria-expanded="false">' + ICON.menu + '</button>' +
      '<a class="brand" href="#/fragen" aria-label="Reich Wiki Startseite"><img src="assets/img/reich-logo.png" alt="Reich" width="80" height="23"><span class="brand__tag">Wiki</span></a>' +
      '<button type="button" class="iconbtn" data-cmdk aria-label="Suchen">' + ICON.search + '</button></header>' +
      '<main class="main" id="main" tabindex="-1"></main></div>' +
      // Handy: Tab-Leiste unten für die Daumen-Bedienung
      '<nav class="tabbar" aria-label="Schnellnavigation">' +
      '<a href="#/fragen" data-nav="#/fragen">' + ICON.chat + '<span>Fragen</span></a>' +
      '<a href="#/wissen" data-nav="#/wissen">' + ICON.book + '<span>Wissen</span></a>' +
      (isChef()
        ? '<a href="#/offene-fragen" data-nav="#/offene-fragen">' + ICON.inbox + '<span>Offen</span><span class="badge-count tabbar__badge" data-open-count hidden></span></a>'
        : '<a href="#/meine-fragen" data-nav="#/meine-fragen">' + ICON.history + '<span>Meine</span></a>') +
      '<button type="button" class="tabbar__more" data-open-nav aria-controls="sidebar" aria-expanded="false">' + ICON.menu + '<span>Mehr</span></button>' +
      '</nav></div>';

    var toggle = $('.menu-toggle'), ubtn = $('.usermenu__btn'), panel = $('.usermenu__panel');
    toggle.addEventListener('click', function () { setNavOpen(true); });
    $$('[data-open-nav]').forEach(function (b) { b.addEventListener('click', function () { setNavOpen(true); }); });
    $$('[data-close-nav]').forEach(function (b) { b.addEventListener('click', function () { setNavOpen(false); }); });
    ubtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.hidden; panel.hidden = !open; ubtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function () { panel.hidden = true; ubtn.setAttribute('aria-expanded', 'false'); });
    $('[data-logout]').addEventListener('click', logout);
    $$('[data-cmdk]').forEach(function (b) { b.addEventListener('click', openPalette); });
    var newq = $('.newq');
    newq.addEventListener('click', function (e) { if (location.hash === newq.getAttribute('href')) { e.preventDefault(); route(); } });
    renderNavBadge();
  }
  document.addEventListener('keydown', function (e) {
    var sh = document.querySelector('.shell.is-nav-open');
    if (e.key === 'Escape' && sh) { setNavOpen(false); var t = document.querySelector('.menu-toggle'); if (t) t.focus(); }
  });
  function setNavOpen(open) {
    var shell = $('.shell'); if (!shell) return;
    shell.classList.toggle('is-nav-open', open);
    $('.scrim').hidden = !open;
    $$('.menu-toggle, [data-open-nav]').forEach(function (t) { t.setAttribute('aria-expanded', String(open)); });
    if (open) { var a = $('.sidenav a'); if (a) a.focus(); }
  }

  /* Schnellsuche (Strg+K): Wiki-Einträge finden oder direkt fragen */
  function openPalette() {
    if (!S.me || S.me.must_change_password || $('.palette')) return;
    setNavOpen(false);
    var back = document.createElement('div');
    back.className = 'dialog-backdrop palette-backdrop';
    back.innerHTML = '<div class="palette" role="dialog" aria-modal="true" aria-label="Suchen oder fragen">' +
      '<div class="palette__bar">' + ICON.search + '<input class="palette__input" type="text" placeholder="Wiki durchsuchen oder Frage stellen …" aria-label="Suchbegriff" autocomplete="off"><kbd>Esc</kbd></div>' +
      '<div class="palette__list" role="listbox" data-plist></div>' +
      '<div class="palette__foot"><span><kbd>↑</kbd><kbd>↓</kbd> auswählen</span><span><kbd>Enter</kbd> öffnen</span></div></div>';
    document.body.appendChild(back);
    var input = $('.palette__input', back), list = $('[data-plist]', back), items = [], sel = 0, prev = document.activeElement;
    function close() { back.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); }
    function go(i) {
      var it = items[i]; if (!it) return; close();
      location.hash = it.href;
    }
    function draw() {
      list.innerHTML = items.map(function (it, i) {
        return '<a class="palette__item" role="option" href="' + esc(it.href) + '" aria-selected="' + (i === sel) + '" data-i="' + i + '">' +
          '<span class="palette__icon">' + it.icon + '</span><span class="palette__text"><strong>' + esc(it.title) + '</strong>' +
          (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span>' + (i === sel ? '<span class="palette__enter">↵</span>' : '') + '</a>';
      }).join('');
      $$('[data-i]', list).forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); go(+a.getAttribute('data-i')); });
        a.addEventListener('mousemove', function () { var i = +a.getAttribute('data-i'); if (i !== sel) { sel = i; draw(); } });
      });
    }
    function base(q) {
      var out = [];
      if (q) out.push({ href: '#/fragen?frage=' + encodeURIComponent(q), title: 'Fragen: „' + q + '“', sub: 'Antwort ' + chefVon() + ' oder von der KI', icon: ICON.chat });
      return out;
    }
    function startItems() {
      return navItems().filter(function (i) { return i[0] !== 'sep'; }).map(function (i) { return { href: i[0], title: i[1], sub: 'Gehe zu', icon: i[2] }; });
    }
    var search = debounce(async function (q) {
      if (!q) { items = startItems(); sel = 0; draw(); return; }
      var hits = [];
      try { hits = await api.search(q, 6); } catch (e) { hits = []; }
      if (input.value.trim() !== q) return;
      items = base(q).concat(hits.map(function (h) { return { href: '#/wissen/' + h.id, title: h.title, sub: h.category || 'Wiki-Eintrag', icon: ICON.book }; }));
      sel = 0; draw();
    }, 180);
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); var q = input.value.trim(); if (items.length) go(sel); else if (q) { close(); location.hash = '#/fragen?frage=' + encodeURIComponent(q); } }
    }
    document.addEventListener('keydown', onKey, true);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    input.addEventListener('input', function () { var q = input.value.trim(); items = base(q).concat(items.filter(function (x) { return x.icon === ICON.book; })); sel = 0; draw(); search(q); });
    items = startItems(); draw();
    input.focus();
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openPalette(); }
  });
  function renderNavBadge() {
    $$('[data-open-count]').forEach(function (b) {
      b.textContent = S.openCount > 99 ? '99+' : String(S.openCount);
      b.hidden = !S.openCount;
    });
  }
  function setActiveNav(hash) {
    $$('[data-nav]').forEach(function (a) {
      var target = a.getAttribute('data-nav');
      var on = hash === target || hash.indexOf(target + '/') === 0 || hash.indexOf(target + '?') === 0;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    setNavOpen(false);
  }
  async function logout() {
    await api.signOut();
    S.session = null; S.me = null;
    location.hash = '#/fragen';
    renderLogin();
  }

  /* ============================== Anmeldung ============================== */
  function renderLogin(message) {
    document.title = 'Anmelden – Reich Wiki';
    app.innerHTML =
      '<div class="login"><form class="card login__card" novalidate>' +
      '<img class="login__logo" src="assets/img/reich-logo.png" alt="Reich Haustechnik" width="170" height="49">' +
      '<h1>Reich Wiki</h1><p class="login__sub">Internes Wissen für das Reich-Team</p>' +
      (message ? '<p class="alert alert--info">' + esc(message) + '</p>' : '') +
      '<label class="field"><span class="field__label">Benutzername</span><input class="input" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>' +
      '<label class="field"><span class="field__label">Passwort</span><input class="input" name="p" type="password" autocomplete="current-password" required></label>' +
      '<p class="alert alert--error" data-err hidden style="margin-top:16px"></p>' +
      '<button class="btn" type="submit">Anmelden</button>' +
      '<p class="login__foot">Zugang vergessen? Bitte beim Chef melden.</p></form></div>';
    var form = $('form', app), err = $('[data-err]', app);
    form.u.focus();
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      err.hidden = true;
      var u = form.u.value.trim(), p = form.p.value;
      if (!u || !p) { err.textContent = 'Bitte Benutzername und Passwort eingeben.'; err.hidden = false; return; }
      var btn = $('button', form); btn.disabled = true; btn.textContent = 'Anmelden …';
      try {
        var s = await api.signIn(u, p);
        await startSession(s);
      } catch (x) {
        err.textContent = errText(x); err.hidden = false;
        btn.disabled = false; btn.textContent = 'Anmelden';
      }
    });
  }

  async function startSession(session) {
    S.session = session;
    var me = null;
    try { me = await api.me(session.user.id); } catch (e) { me = null; }
    if (!me || !me.active) {
      await api.signOut();
      renderLogin('Dein Zugang ist gesperrt oder noch nicht eingerichtet. Bitte wende dich an den Chef.');
      return;
    }
    S.me = me;
    S.people[me.id] = me;
    if (me.must_change_password) { renderFirstPassword(); return; }
    await Promise.all([loadCategories(), loadPeople()]);
    renderShell();
    refreshOpenCount();
    route();
  }

  /* Passwort-Felder mit „Anzeigen“-Knopf (am Handy tippt man sich leicht vertippt) */
  function pwFieldHtml(name, label, hint) {
    return '<label class="field"><span class="field__label">' + esc(label) + '</span><span class="pw">' +
      '<input class="input" type="password" name="' + name + '" autocomplete="new-password" autocapitalize="none" spellcheck="false">' +
      '<button type="button" class="pw__toggle" data-pw-toggle aria-label="Passwort anzeigen" aria-pressed="false">' + ICON.eye + '</button></span>' +
      (hint ? '<span class="field__hint">' + esc(hint) + '</span>' : '') + '</label>';
  }
  function bindPwToggles(root) {
    $$('[data-pw-toggle]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = b.parentNode.querySelector('input'), show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Passwort verbergen' : 'Passwort anzeigen');
      });
    });
  }
  function checkNewPassword(p1, p2) {
    if (p1.length < MIN_PASSWORD) return 'Das Passwort muss mindestens ' + MIN_PASSWORD + ' Zeichen lang sein.';
    if (p1 !== p2) return 'Die beiden Passwörter stimmen nicht überein.';
    return null;
  }

  /* Erstes Anmelden: eigenes Passwort festlegen, vorher geht nichts */
  function renderFirstPassword() {
    var me = S.me;
    var first = String(me.display_name || '').trim().split(/\s+/)[0];
    document.title = 'Eigenes Passwort festlegen – Reich Wiki';
    app.innerHTML =
      '<div class="login"><form class="card login__card" novalidate>' +
      '<img class="login__logo" src="assets/img/reich-logo.png" alt="Reich Haustechnik" width="170" height="49">' +
      '<div class="welcome">' + avatarHtml(me, 'avatar--lg') + '<div><h1>Willkommen' + (first && !/^(chef|mitarbeiter)/i.test(first) ? ', ' + esc(first) : '') + '!</h1>' +
      '<p class="login__sub">Bitte lege jetzt dein eigenes Passwort fest. Das Startpasswort gilt danach nicht mehr.</p></div></div>' +
      pwFieldHtml('p1', 'Neues Passwort', 'Mindestens ' + MIN_PASSWORD + ' Zeichen. Tipp: ein kurzer Satz oder zwei Wörter mit Zahl.') +
      pwFieldHtml('p2', 'Neues Passwort wiederholen') +
      '<p class="alert alert--error" data-err hidden style="margin-top:16px"></p>' +
      '<button class="btn" type="submit">Passwort speichern</button>' +
      '<p class="login__foot"><button type="button" class="linkbtn" data-logout>Abmelden</button></p></form></div>';
    var form = $('form', app), err = $('[data-err]', app);
    bindPwToggles(app);
    form.p1.focus();
    $('[data-logout]', app).addEventListener('click', logout);
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); err.hidden = true;
      var problem = checkNewPassword(form.p1.value, form.p2.value);
      if (problem) { err.textContent = problem; err.hidden = false; return; }
      var btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = 'Speichert …';
      try {
        await api.changeOwnPassword(form.p1.value);
        toast('Passwort gespeichert – viel Spaß mit dem Wiki!');
        await startSession(S.session);
      } catch (x) {
        err.textContent = errText(x); err.hidden = false; btn.disabled = false; btn.textContent = 'Passwort speichern';
      }
    });
  }

  /* ============================== Router ============================== */
  var ROUTES = [
    [/^#\/fragen$/, viewAsk],
    [/^#\/wissen$/, viewKnowledge],
    [/^#\/wissen\/(\d+)$/, viewEntry],
    [/^#\/meine-fragen$/, viewMine],
    [/^#\/offene-fragen$/, viewOpen, true],
    [/^#\/pflegen$/, viewManage, true],
    [/^#\/pflegen\/neu$/, viewEditor, true],
    [/^#\/pflegen\/(\d+)$/, viewEditor, true],
    [/^#\/zugaenge$/, viewUsers, true],
    [/^#\/statistik$/, viewStats, true],
    [/^#\/konto$/, viewAccount]
  ];
  var renderToken = 0;
  function query() {
    var q = (location.hash.split('?')[1] || ''), o = {};
    q.split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); o[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); } });
    return o;
  }
  function route() {
    if (!S.me) return;
    var full = location.hash || '#/fragen';
    if (full === '#/abmelden') { logout(); return; }
    var path = full.split('?')[0];
    var main = $('#main');
    if (!main) return;
    var hit = null;
    ROUTES.some(function (r) { var m = path.match(r[0]); if (m) { hit = { view: r[1], chef: r[2], args: m.slice(1) }; } return !!m; });
    if (!hit) { location.replace('#/fragen'); return; }
    if (hit.chef && !isChef()) { location.replace('#/fragen'); return; }
    setActiveNav(path);
    var token = ++renderToken;
    main.innerHTML = '<div class="thinking"><span class="spinner" aria-hidden="true"></span><span>Lädt …</span></div>';
    window.scrollTo(0, 0);
    Promise.resolve(hit.view.apply(null, [main, token].concat(hit.args))).catch(function (e) {
      if (token !== renderToken) return;
      console.error(e);
      main.innerHTML = '<div class="alert alert--error">' + esc(errText(e)) + '</div>';
    });
  }
  window.addEventListener('hashchange', route);

  /* ============================== Bausteine ============================== */
  function filesHtml(list, editable) {
    if (!list || !list.length) return '';
    return '<div class="files">' + list.map(function (f, i) {
      var isImg = /^image\//.test(f.type || '');
      return '<a class="file" href="#" data-file="' + esc(f.path) + '" target="_blank" rel="noopener">' +
        (isImg ? '<img alt="" data-thumb="' + esc(f.path) + '">' : '<span class="file__pdf">PDF</span>') +
        '<span class="file__name" title="' + esc(f.name) + '">' + esc(f.name) + '</span>' +
        (editable ? '<button type="button" class="file__rm" data-rm="' + i + '" aria-label="' + esc(f.name) + ' entfernen">×</button>' : '') + '</a>';
    }).join('') + '</div>';
  }
  async function hydrateFiles(root) {
    var paths = $$('[data-file]', root).map(function (a) { return a.getAttribute('data-file'); });
    if (!paths.length) return;
    try {
      var urls = await api.signedUrls(paths);
      $$('[data-file]', root).forEach(function (a) {
        var u = urls[a.getAttribute('data-file')];
        if (u) a.href = u;
        var img = $('img[data-thumb]', a);
        if (img && u) img.src = u;
      });
    } catch (e) { /* Vorschau nicht verfügbar */ }
  }
  function entryMeta(e) {
    return '<p class="answer__meta">' + esc(e.category || catName(e.category_id)) + ' · aktualisiert am ' + fmtDate(e.updated_at) +
      (e.is_example ? ' · <span class="tag tag--example">Beispiel</span>' : '') + '</p>';
  }
  function relatedHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="related"><h3>Passt vielleicht auch:</h3>' + list.map(function (e) {
      return '<a href="#/wissen/' + e.id + '">' + esc(e.title) + '</a>';
    }).join('') + '</div>';
  }
  function plainText(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim(); }
  function entryCard(e, opts) {
    opts = opts || {};
    var askedOther = opts.question && plainText(opts.question) !== plainText(e.title);
    return '<article class="card answer">' +
      '<span class="answer__badge answer__badge--chef">' + (chefPerson(e) ? avatarHtml(chefPerson(e), 'avatar--xs') : ICON.check) + 'Antwort ' + chefVon(e) + '</span>' +
      (askedOther ? '<p class="answer__q answer__q--tight">Deine Frage: <strong>' + esc(opts.question) + '</strong></p>' : '') +
      (opts.h1 ? '<h1 class="answer__title">' + esc(e.title) + '</h1>' : '<h2 class="answer__title">' + esc(e.title) + '</h2>') + entryMeta(e) +
      '<div class="prose">' + md(e.answer) + '</div>' + filesHtml(e.attachments) +
      (opts.edit && isChef() ? '<div class="item__actions"><a class="btn btn--ghost btn--small" href="#/pflegen/' + e.id + '">Bearbeiten</a></div>' : '') +
      (opts.feedback ? feedbackHtml('entry', e.id) : '') +
      relatedHtml(opts.related) + '</article>';
  }

  /* Ergänzung der KI unter der Chef-Antwort (nur wenn sie etwas hinzuzufügen hat) */
  function supplementHtml(r, thumbs) {
    if (r.supplement) {
      return '<article class="card answer answer--extra"><span class="answer__badge answer__badge--ai">' + ICON.spark +
        (r.supplement_demo ? 'Ergänzung der Demo-KI · nicht ' + chefVon() + ' geprüft' : 'Ergänzung der KI · nicht ' + chefVon() + ' geprüft') + '</span>' +
        (thumbs || '') + '<div class="prose answer__extra-text">' + md(r.supplement) + '</div>' +
        '<p class="muted small answer__extra-foot">Die Antwort ' + chefVon() + ' oben hat Vorrang. Im Zweifel den Meister fragen.</p></article>';
    }
    var note = {
      ki_demo: 'Im Demo-Betrieb ergänzt die KI nur ausgewählte Themen. Im echten Betrieb steht hier ein Hinweis der KI, wenn sie zur Antwort ' + chefVon() + ' etwas zu ergänzen hat.',
      fotos_demo: 'Deine Fotos wertet die KI erst im echten Betrieb aus. Bis dahin gilt die Antwort ' + chefVon() + '.',
      tageslimit: 'Die KI pausiert für heute – es gilt die Antwort ' + chefVon() + '.',
      ki_fehler: 'Die KI ist gerade nicht erreichbar – es gilt die Antwort ' + chefVon() + '.'
    }[r.note];
    return note ? '<p class="answer-note">' + ICON.spark + '<span>' + esc(note) + '</span></p>' : '';
  }

  /* „War das hilfreich?“ – Ja speichert sofort; Nein speichert sofort und bietet ein Hinweisfeld an */
  function feedbackHtml(kind, id) {
    if (!id) return '';
    var fid = 'fb-' + kind + '-' + id;
    return '<div class="feedback" data-fb-kind="' + kind + '" data-fb-id="' + id + '"><span class="feedback__q">War das hilfreich?</span>' +
      '<span class="feedback__btns"><button type="button" class="fbtn" data-fb="1" aria-pressed="false">' + ICON.up + 'Ja</button>' +
      '<button type="button" class="fbtn" data-fb="0" aria-pressed="false">' + ICON.down + 'Nein</button></span>' +
      '<form class="feedback__more" hidden><label class="field__label" for="' + fid + '">Was hat gefehlt oder stimmt nicht? <span class="muted">(freiwillig)</span></label>' +
      '<textarea id="' + fid + '" class="input" rows="2" maxlength="500"></textarea>' +
      '<button class="btn btn--small" type="submit">Hinweis senden</button></form></div>';
  }
  function bindFeedback(root) {
    $$('.feedback', root).forEach(function (box) {
      var kind = box.getAttribute('data-fb-kind'), id = +box.getAttribute('data-fb-id'), more = $('.feedback__more', box);
      function thanks(text) { box.innerHTML = '<p class="feedback__thanks">' + ICON.check + esc(text) + '</p>'; }
      async function send(helpful, comment) {
        var o = { helpful: helpful, comment: comment || null };
        o[kind === 'entry' ? 'entry_id' : 'question_id'] = id;
        await api.rate(o);
      }
      $$('[data-fb]', box).forEach(function (b) {
        b.addEventListener('click', async function () {
          var yes = b.getAttribute('data-fb') === '1';
          $$('[data-fb]', box).forEach(function (x) { x.disabled = true; });
          try {
            await send(yes, null);
            if (yes) { thanks('Danke! Schön, dass es geholfen hat.'); return; }
            $$('[data-fb]', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            more.hidden = false; $('textarea', more).focus();
          } catch (x) { toast(errText(x)); $$('[data-fb]', box).forEach(function (y) { y.disabled = false; }); }
        });
      });
      more.addEventListener('submit', async function (e) {
        e.preventDefault();
        var text = $('textarea', more).value.trim(), btn = $('button', more);
        if (!text) { thanks('Danke für deine Rückmeldung!'); return; }
        btn.disabled = true;
        try { await send(false, text); thanks('Danke! ' + chefNom(true) + ' sieht deinen Hinweis.'); }
        catch (x) { toast(errText(x)); btn.disabled = false; }
      });
    });
  }

  /* Fotos, die zu einer Frage geschickt wurden (privater Speicher, nur Fragesteller und Chef) */
  function qPhotosHtml(paths) {
    if (!paths || !paths.length) return '';
    return '<div class="qphotos">' + paths.map(function (p, i) {
      return '<a href="#" class="qphoto" data-qphoto="' + esc(p) + '" target="_blank" rel="noopener"><img alt="Foto ' + (i + 1) + ' zur Frage" data-qthumb="' + esc(p) + '"></a>';
    }).join('') + '</div>';
  }
  async function hydrateQPhotos(root) {
    var paths = $$('[data-qthumb]', root).map(function (el) { return el.getAttribute('data-qthumb'); });
    if (!paths.length) return;
    try {
      var urls = await api.questionPhotoUrls(paths);
      $$('[data-qthumb]', root).forEach(function (img) { var u = urls[img.getAttribute('data-qthumb')]; if (u) img.src = u; });
      $$('[data-qphoto]', root).forEach(function (a) { var u = urls[a.getAttribute('data-qphoto')]; if (u) a.href = u; });
    } catch (e) { /* Vorschau nicht verfügbar */ }
  }
  function itemHtml(e) {
    return '<a class="item" href="#/wissen/' + e.id + '"><div class="item__top"><h3 class="item__title">' + esc(e.title) + '</h3>' +
      (e.is_example ? '<span class="tag tag--example">Beispiel</span>' : '') + '</div>' +
      '<p class="item__snippet">' + esc(snippet(e.answer, 180)) + '</p>' +
      '<div class="item__meta"><span>' + esc(e.category || catName(e.category_id)) + '</span><span>' + fmtDate(e.updated_at) + '</span>' +
      ((e.attachments || []).length ? '<span>' + plural(e.attachments.length, 'Anhang', 'Anhänge') + '</span>' : '') + '</div></a>';
  }

  /* ============================== Ansicht: Fragen ============================== */
  var SAMPLE_QUESTIONS = ['Wie entlüfte ich einen Heizkörper?', 'Was tun bei Gasgeruch?', 'Welcher Heizungsdruck ist normal?', 'Wer darf eine Klimaanlage befüllen?'];
  var DETAIL_KEY = 'reichwiki.detail';
  // Ohne eigene Wahl: am Handy „Kurz“ (schnell, passt auf den Bildschirm), am PC „Ausführlich“
  function getDetail() {
    var fallback = window.innerWidth < 720 ? 'kurz' : 'ausfuehrlich';
    try { var v = localStorage.getItem(DETAIL_KEY); return v === 'kurz' || v === 'ausfuehrlich' ? v : fallback; } catch (e) { return fallback; }
  }
  function setDetail(v) { try { localStorage.setItem(DETAIL_KEY, v); } catch (e) { /* egal */ } }

  async function viewAsk(main, token) {
    document.title = 'Fragen – Reich Wiki';
    var entries = [];
    try { entries = await api.entries(); } catch (e) { entries = []; }
    if (token !== renderToken) return;
    var dn = String(S.me.display_name || '').trim();
    var generic = /^(chef|mitarbeiter\s*\d*)$/i.test(dn) || !dn;
    var greeting = generic ? 'Was möchtest du wissen?' : 'Hallo ' + dn.split(/\s+/)[0] + ', was möchtest du wissen?';
    var latest = entries.slice(0, 6);
    var detail = getDetail();

    main.innerHTML =
      '<div class="askpage">' +
      '<section class="hero" data-hero><h1>' + esc(greeting) + '</h1>' +
      '<p class="hero__sub">Frag wie einen Kollegen – die <strong>Antwort ' + chefVon() + '</strong> erscheint schon beim Tippen.</p></section>' +
      '<div class="thread-head" data-thread-head hidden><h2 class="thread-head__title">Gespräch</h2><a class="btn btn--ghost btn--small" href="#/fragen?neu=1" data-new-thread>' + ICON.plus + 'Neue Frage</a></div>' +
      '<div class="thread" data-thread aria-live="polite"></div>' +
      '<form class="composer" novalidate><label class="sr-only" for="ask-q">Deine Frage</label>' +
      '<textarea id="ask-q" class="composer__input" rows="1" maxlength="1000" placeholder="z. B. Heizkörper gluckert und wird oben nicht warm – was tun?"></textarea>' +
      '<div class="ask__photos" data-photos></div>' +
      '<div class="composer__bar"><div class="composer__tools">' +
      '<label class="tool" data-photo-label title="Bis zu ' + MAX_QUESTION_PHOTOS + ' Fotos – die KI schaut sie sich mit an">' + ICON.camera + '<span>Foto</span>' +
      '<input type="file" class="sr-only" accept="image/*" multiple data-photo-input></label>' +
      '<button type="button" class="tool" data-mic hidden title="Frage einsprechen – die Erkennung übernimmt der Browser">' + ICON.mic + '<span>Sprechen</span></button>' +
      '<div class="seg" role="radiogroup" aria-label="Antwort-Länge">' +
      '<button type="button" role="radio" data-detail="kurz" aria-checked="' + (detail === 'kurz') + '" title="Nur das Nötigste – für die Baustelle">Kurz</button>' +
      '<button type="button" role="radio" data-detail="ausfuehrlich" aria-checked="' + (detail === 'ausfuehrlich') + '" title="Mit Ursachen, Schritten und Praxistipps">Ausführlich</button></div>' +
      '<span class="ask__hint" data-tool-hint aria-live="polite"></span></div>' +
      '<button class="sendbtn" type="submit" aria-label="Frage stellen" title="Frage stellen (Enter)">' + ICON.send + '</button></div>' +
      '<div data-suggest></div></form>' +
      '<p class="composer__foot muted small" data-foot>Enter = senden · Umschalt+Enter = neue Zeile · KI-Antworten sind als „nicht ' + chefVon() + ' geprüft“ markiert</p>' +
      '<div class="start" data-start>' +
      '<div class="chips chips--center" aria-label="Beispielfragen">' + SAMPLE_QUESTIONS.map(function (c) { return '<button type="button" class="chip" data-chip>' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<div class="start__grid"><section><h2 class="section-h">Neu im Wiki</h2><div class="minilist">' +
      (latest.length ? latest.map(function (e) {
        return '<a class="minilist__item" href="#/wissen/' + e.id + '">' + ICON.book + '<span><strong>' + esc(e.title) + '</strong><small>' + esc(catName(e.category_id)) + ' · ' + fmtDate(e.updated_at) + '</small></span></a>';
      }).join('') : '<p class="muted">Noch keine Einträge.</p>') + '</div></section>' +
      '<section><h2 class="section-h">Themen</h2><div class="topics">' +
      S.categories.map(function (c) {
        var n = entries.filter(function (e) { return e.category_id === c.id; }).length;
        return '<a class="topic" href="#/wissen?kat=' + c.id + '"><span>' + esc(c.name) + '</span><small>' + n + '</small></a>';
      }).join('') + '</div></section></div></div></div>';

    var form = $('form', main), input = $('#ask-q', main), suggest = $('[data-suggest]', main), thread = $('[data-thread]', main);
    var sendBtn = $('button[type=submit]', form);
    var history = []; // [{frage, antwort}] für Nachfragen
    function autosize() {
      input.style.height = 'auto';
      var needed = input.scrollHeight + 2;
      input.style.height = Math.min(200, needed) + 'px';
      input.style.overflowY = needed > 200 ? 'auto' : 'hidden';
    }
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });

    $$('[data-detail]', main).forEach(function (b) {
      b.addEventListener('click', function () {
        detail = b.getAttribute('data-detail'); setDetail(detail);
        $$('[data-detail]', main).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      });
    });
    var nt = $('[data-new-thread]', main);
    nt.addEventListener('click', function (e) { if (location.hash === nt.getAttribute('href')) { e.preventDefault(); route(); } });

    var asked = false; // nach dem Absenden keine Vorschläge mehr einblenden, bis neu getippt wird
    var instantHit = null;
    /* Sofort-Antwort: schon beim Tippen die beste Chef-Antwort zeigen – ein Klick, keine Wartezeit auf die KI */
    var lookup = debounce(async function (q) {
      if (asked || history.length || q.length < 4) { suggest.innerHTML = ''; instantHit = null; return; }
      try {
        var hits = (await api.search(q, 4)).filter(function (h) { return (h.relevanz || 0) >= 0.5 || h.score > 0.1; });
        if (asked || input.value.trim() !== q) return;
        if (!hits.length) { suggest.innerHTML = ''; instantHit = null; return; }
        var top = hits[0], rest = hits.slice(1);
        instantHit = top;
        suggest.innerHTML = '<div class="instant" aria-live="polite"><p class="instant__who">' + ICON.check + 'Steht im Wiki – Antwort ' + chefVon(top) + '</p>' +
          '<p class="instant__title">' + esc(top.title) + '</p><p class="instant__text">' + esc(snippet(top.answer, 260)) + '</p>' +
          '<div class="instant__actions"><button type="button" class="btn btn--small" data-instant-open>Antwort anzeigen</button>' +
          '<button type="button" class="btn btn--ghost btn--small" data-instant-ask>' + ICON.spark + 'Meine Frage trotzdem stellen</button></div>' +
          (rest.length ? '<div class="instant__more">' + rest.map(function (h) { return '<a href="#/wissen/' + h.id + '">' + esc(h.title) + '</a>'; }).join('') + '</div>' : '') + '</div>';
        $('[data-instant-open]', suggest).addEventListener('click', function () { showInstant(top); });
        $('[data-instant-ask]', suggest).addEventListener('click', function () { form.requestSubmit(); });
      } catch (e) { suggest.innerHTML = ''; }
    }, 220);
    // Chef-Antwort direkt ins Gespräch übernehmen – ohne Umweg über den Server
    function showInstant(hit) {
      var q = input.value.trim().replace(/\s+/g, ' ') || hit.title;
      asked = true; suggest.innerHTML = ''; input.value = ''; autosize();
      enterThreadMode();
      var turn = document.createElement('div');
      turn.className = 'turn';
      turn.innerHTML = '<div class="bubble"><div class="bubble__who">' + avatarHtml(S.me, 'avatar--xs') + '<span>' + esc(myFirst()) + '</span></div><p class="bubble__text">' + esc(q) + '</p></div>' +
        '<div class="turn__answer">' + entryCard(hit, { edit: true, feedback: true, question: q }) + '</div>';
      thread.appendChild(turn);
      hydrateFiles(turn); bindFeedback(turn);
      history.push({ frage: q, antwort: historyText({ type: 'entry', entry: hit }) });
      turn.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.innerWidth > 720) input.focus();
    }
    input.addEventListener('input', function (e) { if (e.isTrusted !== false) asked = false; lookup(input.value.trim()); });

    function ask(text) { input.value = text; autosize(); form.requestSubmit(); }
    $$('[data-chip]', main).forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });

    /* Fotos zur Frage (max. 3) */
    var photos = [];
    var photoBox = $('[data-photos]', main), photoInput = $('[data-photo-input]', main), photoLabel = $('[data-photo-label]', main), hint = $('[data-tool-hint]', main);
    function renderPhotos() {
      photoBox.innerHTML = photos.map(function (p, i) {
        return '<span class="ask__thumb"><img src="' + p.url + '" alt="Foto ' + (i + 1) + '"><button type="button" data-rm-photo="' + i + '" aria-label="Foto ' + (i + 1) + ' entfernen">×</button></span>';
      }).join('');
      photoLabel.hidden = photos.length >= MAX_QUESTION_PHOTOS;
      $$('[data-rm-photo]', photoBox).forEach(function (b) {
        b.addEventListener('click', function () { photos.splice(+b.getAttribute('data-rm-photo'), 1); renderPhotos(); });
      });
    }
    photoInput.addEventListener('change', async function () {
      var list = Array.prototype.slice.call(photoInput.files || []);
      photoInput.value = '';
      if (photos.length + list.length > MAX_QUESTION_PHOTOS) toast('Höchstens ' + MAX_QUESTION_PHOTOS + ' Fotos pro Frage.');
      hint.textContent = list.length ? 'Foto wird vorbereitet …' : '';
      for (var i = 0; i < list.length && photos.length < MAX_QUESTION_PHOTOS; i++) {
        try { var f = await photoForQuestion(list[i]); photos.push({ file: f, url: URL.createObjectURL(f) }); }
        catch (x) { toast(errText(x)); }
      }
      hint.textContent = '';
      renderPhotos();
    });

    /* Spracheingabe – nur wenn der Browser sie anbietet (sonst bleibt das Tastatur-Mikrofon) */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, micBtn = $('[data-mic]', main), rec = null;
    function micOff() { rec = null; micBtn.classList.remove('is-on'); micBtn.setAttribute('aria-pressed', 'false'); $('span', micBtn).textContent = 'Sprechen'; hint.textContent = ''; }
    if (SR) {
      micBtn.hidden = false; micBtn.setAttribute('aria-pressed', 'false');
      micBtn.addEventListener('click', function () {
        if (rec) { rec.stop(); return; }
        try { rec = new SR(); } catch (x) { micOff(); toast('Spracheingabe geht hier leider nicht – nutze das Mikrofon auf der Tastatur.'); return; }
        var base = input.value.trim() ? input.value.trim() + ' ' : '';
        rec.lang = 'de-DE'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
        rec.onresult = function (ev) {
          var t = ''; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
          input.value = (base + t).slice(0, 1000); autosize();
        };
        rec.onerror = function (ev) {
          var m = {
            'not-allowed': 'Bitte erlaube den Zugriff aufs Mikrofon.',
            'service-not-allowed': 'Spracheingabe geht hier leider nicht – nutze das Mikrofon auf der Tastatur.',
            'no-speech': 'Nichts gehört – bitte noch einmal versuchen.',
            'audio-capture': 'Kein Mikrofon gefunden.',
            'network': 'Für die Spracheingabe braucht es Internet.'
          }[ev.error];
          if (m) toast(m);
        };
        rec.onend = function () { micOff(); asked = false; lookup(input.value.trim()); };
        try {
          rec.start(); asked = true;
          micBtn.classList.add('is-on'); micBtn.setAttribute('aria-pressed', 'true'); $('span', micBtn).textContent = 'Stopp'; hint.textContent = 'Ich höre zu …';
        } catch (x) { micOff(); toast('Spracheingabe geht hier leider nicht – nutze das Mikrofon auf der Tastatur.'); }
      });
    }

    function enterThreadMode() {
      if (main.querySelector('.askpage.is-thread')) return;
      $('.askpage', main).classList.add('is-thread');
      $('[data-hero]', main).hidden = true;
      $('[data-start]', main).hidden = true;
      $('[data-thread-head]', main).hidden = false;
      input.placeholder = 'Nachfrage stellen …';
      watchComposer();
    }

    /* Gespräch lesen: Runterscrollen blendet die Eingabeleiste aus (auch am Ende), Hochscrollen holt sie zurück.
       Das „Gummiband“ am iPhone (Scrollen über das Ende hinaus) zählt nicht als Hochscrollen. */
    var composerHidden = false;
    function setComposerHidden(h) { if (h !== composerHidden) { composerHidden = h; form.classList.toggle('is-hidden', h); } }
    function watchComposer() {
      var lastY = window.scrollY, ticking = false;
      var setHidden = setComposerHidden;
      function update() {
        ticking = false;
        if (!document.body.contains(form)) { window.removeEventListener('scroll', onScroll); return; }
        var y = window.scrollY, maxY = document.documentElement.scrollHeight - window.innerHeight;
        if (y < 0 || y > maxY + 1) return; // Gummiband: ignorieren
        var dy = y - lastY;
        if (Math.abs(dy) < 8) return; // kleine Zitterbewegungen ignorieren
        lastY = y;
        if (sendBtn.disabled) return; // während die Antwort lädt, bleibt die Leiste weg
        if (document.activeElement === input) { setHidden(false); return; }
        if (dy > 0 && y > 80) setHidden(true);
        else if (dy < 0) setHidden(false);
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
      window.addEventListener('scroll', onScroll, { passive: true });
      input.addEventListener('focus', function () { setHidden(false); });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (sendBtn.disabled) return; // läuft schon – nicht doppelt fragen
      if (rec) rec.stop();
      var q = input.value.trim().replace(/\s+/g, ' ');
      if (q.length < 3) { input.focus(); if (photos.length) toast('Bitte schreib kurz dazu, was du zum Foto wissen möchtest.'); return; }
      asked = true;
      suggest.innerHTML = '';
      var sent = photos.slice(); photos = []; renderPhotos();
      input.value = ''; autosize();
      enterThreadMode();
      // Frage ist raus: Tastatur zu, Eingabeleiste weg – Platz für die Antwort
      input.blur();
      setComposerHidden(true);
      var turn = document.createElement('div');
      turn.className = 'turn';
      thread.appendChild(turn);
      var res = await runAsk(q, turn, sendBtn, sent, { detail: detail, verlauf: history.slice(-3) });
      if (res) history.push(res);
      $$('[data-followup]', turn).forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-followup')); }); });
      // Am PC (Maus, kein Wischen) kommt die Leiste nach der Antwort zurück; am Handy holt man sie mit Hochwischen
      if (window.innerWidth > 720) { setComposerHidden(false); input.focus(); }
      else if (!res) setComposerHidden(false); // Fehler: gleich wieder fragen können
    });
    var pre = query().frage;
    if (pre) ask(pre); else input.focus();
  }

  /* Verlauf für Nachfragen: knapper Text der letzten Antwort */
  function historyText(r) {
    if (r.type === 'entry') return ('Antwort ' + chefVon() + ' („' + r.entry.title + '“): ' + r.entry.answer + (r.supplement ? '\nErgänzung der KI: ' + r.supplement : '')).slice(0, 2500);
    if (r.type === 'ai') return ((r.kurz ? r.kurz + '\n' : '') + r.answer).slice(0, 2500);
    return 'Keine Antwort im Wiki.';
  }

  function safetyHtml(list, meister) {
    var out = '';
    if (meister) out += '<p class="pill pill--warn">' + ICON.tool + 'Nur für Fachkräfte mit Berechtigung – im Zweifel den Meister fragen</p>';
    if (list && list.length) {
      out += '<aside class="safety" aria-label="Sicherheitshinweise"><p class="safety__title">' + ICON.shield + 'Sicherheit</p><ul>' +
        list.map(function (s) { return '<li>' + inline(esc(s)) + '</li>'; }).join('') + '</ul></aside>';
    }
    return out;
  }
  function followupsHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="followups"><p class="followups__label">Weiterfragen</p>' + list.map(function (f) {
      return '<button type="button" class="followup" data-followup="' + esc(f) + '">' + ICON.reply + '<span>' + esc(f) + '</span></button>';
    }).join('') + '</div>';
  }
  function sourcesHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="sources"><span class="sources__label">Grundlage aus dem Wiki</span>' + list.map(function (s, i) {
      return '<a class="source" href="#/wissen/' + s.id + '"><span class="source__n">' + (i + 1) + '</span>' + esc(s.title) + '</a>';
    }).join('') + '</div>';
  }
  var CONF_TEXT = { hoch: 'gesichertes Fachwissen', mittel: 'abhängig von Gerät/Hersteller', niedrig: 'unsicher – bitte prüfen' };

  function aiAnswerHtml(r, thumbs) {
    var conf = CONF_TEXT[r.vertrauen] ? '<span class="conf conf--' + r.vertrauen + '" title="Wie sicher sich die KI ist">' + esc(CONF_TEXT[r.vertrauen]) + '</span>' : '';
    return '<article class="card answer answer--ai"><header class="answer__head"><span class="answer__badge answer__badge--ai">' + ICON.spark +
      (r.demo ? 'Demo-KI · vorbereitet, nicht ' + chefVon() + ' geprüft' : 'KI-Antwort · nicht ' + chefVon() + ' geprüft') + '</span>' + conf + '</header>' +
      (thumbs || '') +
      (r.kurz ? '<div class="tldr"><p class="tldr__label">Kurz gesagt</p><p class="tldr__text">' + inline(esc(r.kurz)) + '</p></div>' : '') +
      '<div class="prose">' + md(r.answer) + '</div>' +
      safetyHtml(r.sicherheit, r.meister_noetig) +
      (r.fehlende_angaben ? '<p class="missing">' + ICON.info + '<span><strong>Für eine genauere Antwort fehlt:</strong> ' + esc(r.fehlende_angaben) + '</span></p>' : '') +
      sourcesHtml(r.quellen) +
      (isChef() ? '' : '<p class="forwarded">' + ICON.inbox + '<span>Die Frage ist ' + chefBei() + ' gelandet. Die Antwort findest du später unter <a href="#/meine-fragen">Meine Fragen</a>.</span></p>') +
      feedbackHtml('question', r.question_id) +
      followupsHtml(r.rueckfragen) +
      relatedHtml((r.related || []).filter(function (e) { return !(r.quellen || []).some(function (s) { return s.id === e.id; }); })) + '</article>';
  }

  async function runAsk(q, turn, btn, photos, opts) {
    photos = photos || [];
    btn.disabled = true;
    var localThumbs = photos.length ? '<div class="qphotos">' + photos.map(function (p, i) { return '<span class="qphoto"><img src="' + p.url + '" alt="Foto ' + (i + 1) + ' zu deiner Frage"></span>'; }).join('') + '</div>' : '';
    turn.innerHTML = '<div class="bubble"><div class="bubble__who">' + avatarHtml(S.me, 'avatar--xs') + '<span>' + esc(myFirst()) + '</span>' +
      (opts.verlauf && opts.verlauf.length ? '<span class="tag">Nachfrage</span>' : '') + '</div><p class="bubble__text">' + esc(q) + '</p>' + localThumbs + '</div>' +
      '<div class="turn__answer"><div class="card thinking"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><div><strong data-step>' +
      (photos.length ? 'Fotos werden hochgeladen …' : 'Ich suche im Wiki …') + '</strong><div class="muted small">Das dauert meist nur ein paar Sekunden.</div></div></div></div>';
    turn.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var result = $('.turn__answer', turn);
    var stepTimer = null, paths = [];
    function step(text) { var s = $('[data-step]', result); if (s) s.textContent = text; }
    try {
      for (var i = 0; i < photos.length; i++) paths.push(await api.uploadQuestionPhoto(photos[i].file, S.me.id));
      if (photos.length) step('Die KI schaut sich die Fotos an …');
      stepTimer = setTimeout(function () { step(photos.length ? 'Die KI wertet die Fotos aus und formuliert eine Antwort …' : 'Die KI prüft das Wiki und formuliert eine Antwort …'); }, 1600);
      var r = await api.ask(q, paths, { detail: opts.detail, funktion: teamInfo(S.me).title || '', verlauf: opts.verlauf });
      clearTimeout(stepTimer);
      if (r.type === 'entry') {
        // Chef-Antwort zuerst, die KI ergänzt nur darunter
        result.innerHTML = entryCard(r.entry, { related: r.related, edit: true, feedback: true, question: q }) + supplementHtml(r, '') +
          (safetyHtml(r.sicherheit, r.meister_noetig) || r.rueckfragen && r.rueckfragen.length ? '<div class="answer-after">' + safetyHtml(r.sicherheit, r.meister_noetig) + followupsHtml(r.rueckfragen) + '</div>' : '');
      } else if (r.type === 'ai') {
        result.innerHTML = aiAnswerHtml(r, '');
        refreshOpenCount();
      } else {
        var why = {
          ki_nicht_eingerichtet: 'Die KI ist noch nicht eingerichtet.',
          ki_demo: 'In dieser Demo antwortet die KI nur auf ausgewählte Fragen – im echten Betrieb beantwortet sie jede Frage.',
          tageslimit: 'Du hast heute schon sehr viele Fragen gestellt – die KI pausiert bis morgen.',
          ki_fehler: 'Die KI ist gerade nicht erreichbar.',
          ki_abgelehnt: 'Die KI kann diese Frage nicht beantworten.'
        }[r.reason] || '';
        result.innerHTML = '<article class="card answer"><header class="answer__head"><span class="answer__badge answer__badge--none">' + ICON.inbox + 'An ' + chefAkk() + ' weitergeleitet</span></header>' +
          '<p>Dazu steht noch nichts im Wiki. ' + esc(why) + ' <strong>Deine Frage ist ' + chefBei() + ' gelandet.</strong> Die Antwort findest du später unter <a href="#/meine-fragen">Meine Fragen</a>.</p>' +
          relatedHtml(r.related) + '</article>';
        refreshOpenCount();
      }
      hydrateFiles(result);
      bindFeedback(result);
      result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return { frage: q, antwort: historyText(r) };
    } catch (e) {
      clearTimeout(stepTimer);
      if (paths.length) api.removeQuestionPhotos(paths).catch(function () { /* egal */ });
      if (e && e.code === 'passwort_aendern' && S.me) { S.me.must_change_password = true; renderFirstPassword(); return null; }
      result.innerHTML = '<div class="alert alert--error">' + esc(errText(e)) + '</div>';
      return null;
    } finally {
      btn.disabled = false;
    }
  }

  /* ============================== Ansicht: Wissen ============================== */
  async function viewKnowledge(main, token) {
    document.title = 'Wissen – Reich Wiki';
    var entries = await api.entries();
    if (token !== renderToken) return;
    var q = query(), cat = q.kat ? +q.kat : 0;
    main.innerHTML =
      '<div class="page-head"><div><p class="eyebrow">Wissen</p><h1>Alles im Wiki</h1><p>' + plural(entries.length, 'Eintrag', 'Einträge') + ' ' + chefVon() + '</p></div>' +
      (isChef() ? '<a class="btn" href="#/pflegen/neu">' + ICON.plus + 'Neuer Eintrag</a>' : '') + '</div>' +
      '<div class="toolbar"><label class="sr-only" for="k-q">Im Wiki suchen</label><input id="k-q" class="input" type="search" placeholder="Im Wiki suchen …"></div>' +
      '<div class="chips" style="margin:0 0 20px" data-cats><button type="button" class="chip" data-cat="0">Alle</button>' +
      S.categories.map(function (c) { return '<button type="button" class="chip" data-cat="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
      '<div class="list" data-list></div>';
    var list = $('[data-list]', main), input = $('#k-q', main);
    function render() {
      var term = input.value.trim().toLowerCase();
      var shown = entries.filter(function (e) {
        if (cat && e.category_id !== cat) return false;
        if (!term) return true;
        return (e.title + ' ' + e.keywords + ' ' + e.answer).toLowerCase().indexOf(term) >= 0;
      });
      $$('[data-cat]', main).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-cat') === cat)); });
      list.innerHTML = shown.length ? shown.map(itemHtml).join('') :
        '<div class="empty">Nichts gefunden. ' + (term ? 'Stell die Frage doch direkt unter <a href="#/fragen?frage=' + encodeURIComponent(input.value.trim()) + '">Fragen</a>.' : '') + '</div>';
    }
    $$('[data-cat]', main).forEach(function (b) { b.addEventListener('click', function () { cat = +b.getAttribute('data-cat'); render(); }); });
    input.addEventListener('input', debounce(render, 150));
    render();
  }

  async function viewEntry(main, token, id) {
    var e = await api.entry(+id);
    if (token !== renderToken) return;
    if (!e) { main.innerHTML = '<div class="empty">Dieser Eintrag existiert nicht mehr. <a href="#/wissen">Zurück zum Wiki</a></div>'; return; }
    document.title = e.title + ' – Reich Wiki';
    var related = [];
    try { related = (await api.search(e.title + ' ' + e.keywords, 5)).filter(function (x) { return x.id !== e.id; }).slice(0, 3); } catch (x) { /* egal */ }
    if (token !== renderToken) return;
    main.innerHTML = '<p style="margin:0 0 16px"><a href="#/wissen">← Zurück zum Wiki</a></p>' + entryCard(e, { edit: true, related: related, feedback: true, h1: true });
    hydrateFiles(main);
    bindFeedback(main);
  }

  /* ============================== Ansicht: Meine Fragen ============================== */
  async function viewMine(main, token) {
    document.title = 'Meine Fragen – Reich Wiki';
    var list = await api.myQuestions(S.me.id);
    if (token !== renderToken) return;
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Meine Fragen</p><h1>Fragen, die noch nicht im Wiki standen</h1>' +
      '<p>Hier siehst du, ob ' + chefNom() + ' deine Frage schon beantwortet hat.</p></div><a class="btn" href="#/fragen">Neue Frage</a></div>' +
      '<div class="list">' + (list.length ? list.map(function (q) {
        var st = q.status;
        return '<div class="item"><div class="item__top"><h3 class="item__title">' + esc(q.question) + '</h3>' +
          '<span class="status status--' + st + '">' + (st === 'offen' ? 'Wartet auf ' + chefAkk() + '' : st === 'erledigt' ? 'Beantwortet ' + chefVon() + '' : 'Geschlossen') + '</span></div>' +
          '<div class="item__meta"><span>Gefragt am ' + fmtDateTime(q.created_at) + '</span></div>' + qPhotosHtml(q.photos) +
          (st === 'erledigt' && q.entry_id ? '<div class="item__actions"><a class="btn btn--small" href="#/wissen/' + q.entry_id + '">Antwort ' + chefVon() + ' ansehen</a></div>' : '') +
          (q.ai_answer && st !== 'erledigt' ? '<details class="ai"><summary>KI-Antwort (noch nicht geprüft) anzeigen</summary><div class="prose">' + md(q.ai_answer) + '</div></details>' : '') +
          '</div>';
      }).join('') : '<div class="empty">Du hast noch keine offenen Fragen. Alles, was du gefragt hast, stand schon im Wiki.</div>') + '</div>';
    hydrateQPhotos(main);
  }

  /* ============================== Ansicht: Offene Fragen (Chef) ============================== */
  async function viewOpen(main, token) {
    document.title = 'Offene Fragen – Reich Wiki';
    var tab = query().status || 'offen';
    if (['offen', 'erledigt', 'verworfen'].indexOf(tab) < 0) tab = 'offen';
    var list = await api.questions(tab);
    if (token !== renderToken) return;
    var tabs = [['offen', 'Offen'], ['erledigt', 'Beantwortet'], ['verworfen', 'Verworfen']];
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Für den Chef</p><h1>Offene Fragen</h1>' +
      '<p>Fragen aus dem Team, die das Wiki noch nicht beantworten konnte. Übernimm sie als Eintrag – dann bekommt das Team künftig deine Antwort.</p></div></div>' +
      '<div class="chips" style="margin:0 0 20px">' + tabs.map(function (t) {
        return '<a class="chip" href="#/offene-fragen?status=' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</a>';
      }).join('') + '</div><div class="list">' +
      (list.length ? list.map(function (q) {
        return '<div class="item" data-q="' + q.id + '"><div class="item__top"><h3 class="item__title">' + esc(q.question) + '</h3>' +
          '<span class="status status--' + q.status + '">' + (q.status === 'offen' ? 'Offen' : q.status === 'erledigt' ? 'Beantwortet' : 'Verworfen') + '</span></div>' +
          '<div class="item__meta"><span class="person">' + avatarHtml(S.people[q.asked_by] || null, 'avatar--xs') + esc(personName(q.asked_by)) + '</span><span>' + fmtDateTime(q.created_at) + '</span></div>' + qPhotosHtml(q.photos) +
          (q.ai_answer ? '<details class="ai"' + (tab === 'offen' ? ' open' : '') + '><summary>Antwort der KI</summary><div class="prose">' + md(q.ai_answer) + '</div></details>' : '<p class="muted small" style="margin:10px 0 0">Die KI hat keine Antwort geliefert.</p>') +
          '<div class="item__actions">' +
          (q.status === 'offen' ? '<a class="btn btn--small" href="#/pflegen/neu?frage=' + q.id + '">Beantworten &amp; ins Wiki</a><button type="button" class="btn btn--ghost btn--small" data-discard>Verwerfen</button>' : '') +
          (q.status === 'erledigt' && q.entry_id ? '<a class="btn btn--ghost btn--small" href="#/wissen/' + q.entry_id + '">Eintrag ansehen</a>' : '') +
          (q.status === 'verworfen' ? '<button type="button" class="btn btn--ghost btn--small" data-reopen>Wieder öffnen</button>' : '') +
          '</div></div>';
      }).join('') : '<div class="empty">' + (tab === 'offen' ? 'Keine offenen Fragen – das Wiki hat auf alles eine Antwort.' : 'Hier ist noch nichts.') + '</div>') + '</div>';
    hydrateQPhotos(main);

    $$('[data-discard]', main).forEach(function (b) {
      b.addEventListener('click', async function () {
        var id = +b.closest('[data-q]').getAttribute('data-q');
        if (!(await confirmDlg('Frage verwerfen?', 'Die Frage verschwindet aus der Liste „Offen“. Du kannst sie später wieder öffnen.', 'Verwerfen'))) return;
        await api.setQuestion(id, { status: 'verworfen', resolved_at: new Date().toISOString(), resolved_by: S.me.id });
        toast('Frage verworfen'); refreshOpenCount(); route();
      });
    });
    $$('[data-reopen]', main).forEach(function (b) {
      b.addEventListener('click', async function () {
        var id = +b.closest('[data-q]').getAttribute('data-q');
        await api.setQuestion(id, { status: 'offen', resolved_at: null, resolved_by: null });
        toast('Frage wieder geöffnet'); refreshOpenCount(); route();
      });
    });
  }

  /* ============================== Ansicht: Einträge pflegen (Chef) ============================== */
  async function viewManage(main, token) {
    document.title = 'Einträge pflegen – Reich Wiki';
    var entries = await api.entries();
    if (token !== renderToken) return;
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Für den Chef</p><h1>Einträge pflegen</h1><p>' + plural(entries.length, 'Eintrag', 'Einträge') + ' im Wiki</p></div>' +
      '<a class="btn" href="#/pflegen/neu">' + ICON.plus + 'Neuer Eintrag</a></div>' +
      '<div class="toolbar"><label class="sr-only" for="m-q">Einträge filtern</label><input id="m-q" class="input" type="search" placeholder="Einträge filtern …">' +
      '<label class="sr-only" for="m-c">Kategorie</label><select id="m-c" class="select" style="max-width:260px"><option value="0">Alle Kategorien</option>' +
      S.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></div><div class="list" data-list></div>';
    var list = $('[data-list]', main), input = $('#m-q', main), sel = $('#m-c', main);
    function render() {
      var term = input.value.trim().toLowerCase(), cat = +sel.value;
      var shown = entries.filter(function (e) {
        return (!cat || e.category_id === cat) && (!term || (e.title + ' ' + e.keywords + ' ' + e.answer).toLowerCase().indexOf(term) >= 0);
      });
      list.innerHTML = shown.length ? shown.map(function (e) {
        return '<div class="item" data-id="' + e.id + '"><div class="item__top"><h3 class="item__title">' + esc(e.title) + '</h3>' +
          (e.is_example ? '<span class="tag tag--example">Beispiel</span>' : '') + '</div>' +
          '<div class="item__meta"><span>' + esc(catName(e.category_id)) + '</span><span>aktualisiert ' + fmtDate(e.updated_at) + '</span>' +
          ((e.attachments || []).length ? '<span>' + plural(e.attachments.length, 'Anhang', 'Anhänge') + '</span>' : '') + '</div>' +
          '<div class="item__actions"><a class="btn btn--small" href="#/pflegen/' + e.id + '">Bearbeiten</a><a class="btn btn--ghost btn--small" href="#/wissen/' + e.id + '">Ansehen</a>' +
          '<button type="button" class="btn btn--danger btn--small" data-del>Löschen</button></div></div>';
      }).join('') : '<div class="empty">Keine Einträge gefunden.</div>';
      $$('[data-del]', list).forEach(function (b) {
        b.addEventListener('click', async function () {
          var id = +b.closest('[data-id]').getAttribute('data-id');
          var e = entries.filter(function (x) { return x.id === id; })[0];
          if (!(await confirmDlg('Eintrag löschen?', '„' + e.title + '“ wird mit allen Anhängen endgültig gelöscht.', 'Endgültig löschen', true))) return;
          await api.deleteEntry(id);
          await api.removeFiles((e.attachments || []).map(function (a) { return a.path; }));
          entries = entries.filter(function (x) { return x.id !== id; });
          toast('Eintrag gelöscht'); render();
        });
      });
    }
    input.addEventListener('input', debounce(render, 150));
    sel.addEventListener('change', render);
    render();
  }

  async function viewEditor(main, token, id) {
    var q = query();
    var entry = { id: null, title: '', answer: '', category_id: null, keywords: '', attachments: [], is_example: false };
    var fromQuestion = null;
    if (id) {
      var loaded = await api.entry(+id);
      if (!loaded) { main.innerHTML = '<div class="empty">Eintrag nicht gefunden.</div>'; return; }
      entry = loaded;
    } else if (q.frage) {
      fromQuestion = await api.question(+q.frage);
      if (fromQuestion) { entry.title = fromQuestion.question; entry.answer = fromQuestion.ai_answer || ''; }
    }
    if (token !== renderToken) return;
    document.title = (entry.id ? 'Eintrag bearbeiten' : 'Neuer Eintrag') + ' – Reich Wiki';
    var attachments = (entry.attachments || []).slice();
    var uploadedNow = [], removedExisting = [];

    main.innerHTML = '<p style="margin:0 0 16px"><a href="' + (fromQuestion ? '#/offene-fragen' : '#/pflegen') + '">← Zurück</a></p>' +
      '<form class="card" novalidate><p class="eyebrow">' + (entry.id ? 'Eintrag bearbeiten' : fromQuestion ? 'Frage aus dem Team beantworten' : 'Neuer Eintrag') + '</p>' +
      (fromQuestion ? '<p class="alert alert--warn">Gefragt von <strong>' + esc(personName(fromQuestion.asked_by)) + '</strong> am ' + fmtDateTime(fromQuestion.created_at) +
        '. Die Antwort unten ist der Vorschlag der KI – bitte prüfen und anpassen. Nach dem Speichern bekommt das Team deine Antwort.</p>' : '') +
      '<label class="field"><span class="field__label">Frage / Thema *</span><input class="input" name="title" maxlength="300" required value="' + esc(entry.title) + '"><span class="field__hint">So, wie ein Mitarbeiter fragen würde – z. B. „Wie entlüfte ich einen Heizkörper?“</span></label>' +
      '<label class="field"><span class="field__label">Kategorie</span><select class="select" name="cat"><option value="">Ohne Kategorie</option>' +
      S.categories.map(function (c) { return '<option value="' + c.id + '"' + (c.id === entry.category_id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') +
      '<option value="__new">+ Neue Kategorie …</option></select></label>' +
      '<label class="field"><span class="field__label">Stichworte</span><input class="input" name="keywords" value="' + esc(entry.keywords) + '" placeholder="z. B. entlüften, gluckert, wird nicht warm"><span class="field__hint">Andere Wörter, mit denen jemand danach suchen könnte. Hilft der Suche sehr.</span></label>' +
      '<div class="field"><span class="field__label" id="ans-l">Antwort *</span><div class="editor-toolbar" role="toolbar" aria-label="Formatierung">' +
      '<button type="button" data-fmt="bold" title="Fett"><strong>F</strong></button><button type="button" data-fmt="ul" title="Liste">• Liste</button>' +
      '<button type="button" data-fmt="ol" title="Nummerierte Liste">1. Schritte</button><button type="button" data-fmt="preview" aria-pressed="false">Vorschau</button></div>' +
      '<textarea class="textarea" name="answer" aria-labelledby="ans-l" maxlength="20000" required>' + esc(entry.answer) + '</textarea>' +
      '<div class="preview prose" data-preview hidden></div><span class="field__hint">Absatz = Leerzeile · Liste = Zeile mit „- “ · Schritte = „1. “ · **fett** mit zwei Sternchen</span></div>' +
      (fromQuestion && (fromQuestion.photos || []).length ? '<div class="field"><span class="field__label">Fotos aus der Frage</span><div class="qphotos">' +
        fromQuestion.photos.map(function (p, i) {
          return '<span class="qpick"><span class="qphoto"><img alt="Foto ' + (i + 1) + ' zur Frage" data-qthumb="' + esc(p) + '"></span>' +
            '<button type="button" class="btn btn--ghost btn--small" data-take="' + esc(p) + '">Übernehmen</button></span>';
        }).join('') + '</div><span class="field__hint">Übernommene Fotos sieht danach das ganze Team im Eintrag. Achte auf Kundendaten (Adressen, Gesichter).</span></div>' : '') +
      '<div class="field"><span class="field__label">Fotos &amp; PDFs</span><label class="dropzone" data-drop>' + ICON.upload +
      '<span><strong>Dateien auswählen</strong> oder hierher ziehen<br><span class="muted small">Fotos (JPG, PNG) und PDFs bis ' + MAX_UPLOAD_MB + ' MB – Fotos werden automatisch verkleinert</span></span>' +
      '<input type="file" class="sr-only" multiple accept="image/jpeg,image/png,image/webp,application/pdf"></label><div data-files></div><p class="muted small" data-upl hidden>Wird hochgeladen …</p></div>' +
      '<label class="check" style="margin-top:18px"><input type="checkbox" name="example"' + (entry.is_example ? ' checked' : '') + '> Als „Beispiel“ kennzeichnen</label>' +
      '<p class="alert alert--error" data-err hidden style="margin-top:18px"></p>' +
      '<div class="form-actions"><button class="btn" type="submit">Speichern</button><a class="btn btn--ghost" href="' + (fromQuestion ? '#/offene-fragen' : '#/pflegen') + '" data-cancel>Abbrechen</a>' +
      (entry.id ? '<button type="button" class="btn btn--danger" data-delete style="margin-left:auto">Löschen</button>' : '') + '</div></form>';

    var form = $('form', main), err = $('[data-err]', main), ta = form.answer, preview = $('[data-preview]', main);
    var filesBox = $('[data-files]', main), fileInput = $('input[type=file]', main), drop = $('[data-drop]', main), upl = $('[data-upl]', main);

    function renderFiles() {
      filesBox.innerHTML = filesHtml(attachments, true);
      $$('[data-rm]', filesBox).forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          var f = attachments.splice(+b.getAttribute('data-rm'), 1)[0];
          if (uploadedNow.indexOf(f.path) >= 0) { api.removeFiles([f.path]); uploadedNow = uploadedNow.filter(function (p) { return p !== f.path; }); }
          else removedExisting.push(f.path);
          renderFiles();
        });
      });
      hydrateFiles(filesBox);
    }
    renderFiles();

    async function addFiles(list) {
      var files = Array.prototype.slice.call(list || []);
      if (!files.length) return;
      upl.hidden = false; err.hidden = true;
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) { err.textContent = '„' + f.name + '“: nur Fotos (JPG, PNG, WEBP) und PDFs.'; err.hidden = false; continue; }
        f = await shrinkImage(f);
        if (f.size > MAX_UPLOAD_MB * 1048576) { err.textContent = '„' + f.name + '“ ist größer als ' + MAX_UPLOAD_MB + ' MB.'; err.hidden = false; continue; }
        try { var meta = await api.upload(f); attachments.push(meta); uploadedNow.push(meta.path); renderFiles(); }
        catch (x) { err.textContent = 'Hochladen fehlgeschlagen: ' + errText(x); err.hidden = false; }
      }
      upl.hidden = true; fileInput.value = '';
    }
    fileInput.addEventListener('change', function () { addFiles(fileInput.files); });
    hydrateQPhotos(main);
    $$('[data-take]', main).forEach(function (b, i) {
      b.addEventListener('click', async function () {
        b.disabled = true; b.textContent = 'Wird übernommen …';
        try {
          var blob = await api.questionPhotoBlob(b.getAttribute('data-take'));
          await addFiles([new File([blob], 'Foto-zur-Frage-' + (i + 1) + '.jpg', { type: 'image/jpeg' })]);
          b.textContent = 'Übernommen';
        } catch (x) { b.disabled = false; b.textContent = 'Übernehmen'; toast(errText(x)); }
      });
    });
    ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer && e.dataTransfer.files); });

    form.cat.addEventListener('change', async function () {
      if (form.cat.value !== '__new') return;
      var name = await dialog({
        title: 'Neue Kategorie', html: '<label class="field"><span class="field__label">Name</span><input class="input" name="n" maxlength="60"></label>',
        actions: [{ label: 'Abbrechen', kind: 'ghost', value: null }, {
          label: 'Anlegen', value: function (d) { return $('input', d).value.trim(); },
          validate: function (d) { return $('input', d).value.trim().length < 2 ? 'Bitte einen Namen eingeben.' : null; }
        }]
      });
      if (!name) { form.cat.value = entry.category_id || ''; return; }
      try {
        var c = await api.addCategory(name);
        await loadCategories();
        var opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name;
        form.cat.insertBefore(opt, form.cat.querySelector('option[value="__new"]'));
        form.cat.value = c.id;
      } catch (x) { form.cat.value = entry.category_id || ''; toast('Kategorie gibt es schon oder konnte nicht angelegt werden.'); }
    });

    $$('[data-fmt]', main).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-fmt');
        if (f === 'preview') {
          var on = preview.hidden; preview.hidden = !on; ta.hidden = on; b.setAttribute('aria-pressed', String(on));
          preview.innerHTML = md(ta.value) || '<p class="muted">Noch kein Text.</p>'; return;
        }
        var s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e), rep;
        if (f === 'bold') rep = '**' + (sel || 'wichtig') + '**';
        else {
          var linesSel = (sel || 'Punkt').split('\n');
          rep = linesSel.map(function (l, i) { return (f === 'ul' ? '- ' : (i + 1) + '. ') + l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''); }).join('\n');
          if (s > 0 && ta.value[s - 1] !== '\n') rep = '\n' + rep;
        }
        ta.setRangeText(rep, s, e, 'end'); ta.focus();
      });
    });

    var saved = false;
    $('[data-cancel]', main).addEventListener('click', function () { if (!saved && uploadedNow.length) api.removeFiles(uploadedNow); });
    var del = $('[data-delete]', main);
    if (del) del.addEventListener('click', async function () {
      if (!(await confirmDlg('Eintrag löschen?', '„' + entry.title + '“ wird mit allen Anhängen endgültig gelöscht.', 'Endgültig löschen', true))) return;
      await api.deleteEntry(entry.id);
      await api.removeFiles((entry.attachments || []).map(function (a) { return a.path; }).concat(uploadedNow));
      saved = true; toast('Eintrag gelöscht'); location.hash = '#/pflegen';
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault(); err.hidden = true;
      var titleInput = form.elements.namedItem('title'), title = titleInput.value.trim(), answer = ta.value.trim();
      if (title.length < 3) { err.textContent = 'Bitte eine Frage bzw. ein Thema eingeben.'; err.hidden = false; titleInput.focus(); return; }
      if (!answer) { err.textContent = 'Bitte eine Antwort eingeben.'; err.hidden = false; ta.hidden = false; preview.hidden = true; ta.focus(); return; }
      var btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = 'Speichert …';
      try {
        var catVal = form.cat.value && form.cat.value !== '__new' ? +form.cat.value : null;
        var savedEntry = await api.saveEntry({
          id: entry.id, title: title, answer: answer, category_id: catVal, keywords: form.keywords.value.trim(),
          attachments: attachments, is_example: form.example.checked
        }, S.me.id);
        saved = true;
        if (removedExisting.length) api.removeFiles(removedExisting);
        if (fromQuestion) {
          await api.setQuestion(fromQuestion.id, { status: 'erledigt', entry_id: savedEntry.id, resolved_at: new Date().toISOString(), resolved_by: S.me.id });
          refreshOpenCount();
        }
        toast('Gespeichert – das Team sieht jetzt deine Antwort.');
        location.hash = '#/wissen/' + savedEntry.id;
      } catch (x) {
        err.textContent = errText(x); err.hidden = false; btn.disabled = false; btn.textContent = 'Speichern';
      }
    });
  }

  /* ============================== Ansicht: Zugänge (Chef) ============================== */
  async function viewUsers(main, token) {
    document.title = 'Zugänge – Reich Wiki';
    var res = await api.users('list');
    if (token !== renderToken) return;
    var users = res.users || [];
    users.forEach(function (u) { S.people[u.id] = u; });
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Für den Chef</p><h1>Zugänge</h1><p>' + plural(users.filter(function (u) { return u.active; }).length, 'aktiver Zugang', 'aktive Zugänge') + '</p></div>' +
      '<button type="button" class="btn" data-new>' + ICON.plus + 'Neuer Zugang</button></div>' +
      '<div class="table-wrap table-wrap--cards"><table><thead><tr><th>Benutzername</th><th>Name</th><th>Rolle</th><th>Status</th><th>Letzte Anmeldung</th><th><span class="sr-only">Aktionen</span></th></tr></thead><tbody>' +
      users.map(function (u) {
        return '<tr data-id="' + u.id + '"><td data-label="Benutzername"><strong>' + esc(u.username) + '</strong>' + (u.id === S.me.id ? ' <span class="tag">du</span>' : '') + '</td><td><span class="person">' + avatarHtml(u, 'avatar--sm') + '<span>' + esc(u.display_name) + '<small>' + esc(teamInfo(u).title || '') + '</small></span></span></td>' +
          '<td data-label="Rolle">' + (u.role === 'chef' ? '<span class="tag tag--chef">Chef</span>' : 'Mitarbeiter') + '</td>' +
          '<td data-label="Status">' + (!u.active ? '<span class="status status--verworfen">Gesperrt</span>' : u.must_change_password ? '<span class="status status--offen" title="Muss beim nächsten Anmelden ein eigenes Passwort wählen">Startpasswort</span>' : '<span class="status status--erledigt">Aktiv</span>') + '</td>' +
          '<td data-label="Letzte Anmeldung">' + (u.last_sign_in_at ? fmtDateTime(u.last_sign_in_at) : '<span class="muted">noch nie</span>') + '</td>' +
          '<td class="td-actions"><button type="button" class="btn btn--ghost btn--small" data-edit>Bearbeiten</button><button type="button" class="btn btn--ghost btn--small" data-pw>Passwort</button>' +
          (u.id !== S.me.id ? '<button type="button" class="btn ' + (u.active ? 'btn--danger' : '') + ' btn--small" data-lock>' + (u.active ? 'Sperren' : 'Entsperren') + '</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="muted small" style="margin-top:14px">Passwörter werden verschlüsselt gespeichert – niemand kann sie nachsehen. Wer seins vergessen hat, bekommt hier ein neues. ' +
      '„Startpasswort“ heißt: Beim nächsten Anmelden wird ein eigenes Passwort festgelegt.</p>';

    function byId(id) { return users.filter(function (u) { return u.id === id; })[0]; }
    function rowUser(b) { return byId(b.closest('[data-id]').getAttribute('data-id')); }
    async function showPassword(title, username, pw) {
      await dialog({
        title: title, html: '<p>Bitte notieren und persönlich weitergeben. Das Passwort wird nur jetzt angezeigt. Beim ersten Anmelden wird ein eigenes Passwort festgelegt.</p>' +
          '<p style="margin:14px 0 4px"><strong>Benutzername:</strong> ' + esc(username) + '</p><div class="secret"><span style="flex:1" data-secret>' + esc(pw) + '</span>' +
          '<button type="button" class="btn btn--ghost btn--small" data-copy>Kopieren</button></div>',
        actions: [{ label: 'Fertig', value: true }],
        onOpen: function (d) {
          $('[data-copy]', d).addEventListener('click', function () {
            if (navigator.clipboard) navigator.clipboard.writeText(pw).then(function () { toast('Kopiert'); });
          });
        }
      });
    }

    $('[data-new]', main).addEventListener('click', async function () {
      var pw = genPassword();
      var data = await dialog({
        title: 'Neuer Zugang',
        html: '<label class="field"><span class="field__label">Benutzername</span><input class="input" name="u" autocapitalize="none" spellcheck="false" placeholder="z. B. max.muster"></label>' +
          '<label class="field"><span class="field__label">Name</span><input class="input" name="n" placeholder="z. B. Max Muster"></label>' +
          '<label class="field"><span class="field__label">Rolle</span><select class="select" name="r"><option value="mitarbeiter">Mitarbeiter (fragen &amp; lesen)</option><option value="chef">Chef (alles pflegen)</option></select></label>' +
          '<label class="field"><span class="field__label">Passwort</span><input class="input" name="p" value="' + esc(pw) + '"><span class="field__hint">Startpasswort – du kannst es ändern (mind. ' + MIN_PASSWORD + ' Zeichen). Beim ersten Anmelden wählt die Person ein eigenes.</span></label>',
        actions: [{ label: 'Abbrechen', kind: 'ghost', value: null }, {
          label: 'Anlegen',
          validate: async function (d) {
            try {
              await api.users('create', { username: $('[name=u]', d).value.trim().toLowerCase(), display_name: $('[name=n]', d).value.trim(), role: $('[name=r]', d).value, password: $('[name=p]', d).value });
              return null;
            } catch (x) { return errText(x); }
          },
          value: function (d) { return { u: $('[name=u]', d).value.trim().toLowerCase(), p: $('[name=p]', d).value }; }
        }]
      });
      if (!data) return;
      await showPassword('Zugang angelegt', data.u, data.p);
      route();
    });

    $$('[data-edit]', main).forEach(function (b) {
      b.addEventListener('click', async function () {
        var u = rowUser(b);
        var ok = await dialog({
          title: 'Zugang bearbeiten',
          html: '<label class="field"><span class="field__label">Benutzername</span><input class="input" name="u" value="' + esc(u.username) + '" autocapitalize="none" spellcheck="false"></label>' +
            '<label class="field"><span class="field__label">Name</span><input class="input" name="n" value="' + esc(u.display_name) + '"></label>' +
            '<label class="field"><span class="field__label">Rolle</span><select class="select" name="r"><option value="mitarbeiter"' + (u.role !== 'chef' ? ' selected' : '') + '>Mitarbeiter</option><option value="chef"' + (u.role === 'chef' ? ' selected' : '') + '>Chef</option></select></label>',
          actions: [{ label: 'Abbrechen', kind: 'ghost', value: false }, {
            label: 'Speichern', value: true,
            validate: async function (d) {
              try {
                var nu = $('[name=u]', d).value.trim().toLowerCase();
                if (nu !== u.username) await api.users('rename', { id: u.id, username: nu });
                await api.users('update', { id: u.id, display_name: $('[name=n]', d).value.trim(), role: $('[name=r]', d).value });
                return null;
              } catch (x) { return errText(x); }
            }
          }]
        });
        if (ok) { toast('Gespeichert'); if (u.id === S.me.id) { S.me = await api.me(S.me.id); renderShell(); } route(); }
      });
    });

    $$('[data-pw]', main).forEach(function (b) {
      b.addEventListener('click', async function () {
        var u = rowUser(b), pw = genPassword();
        if (!(await confirmDlg('Neues Passwort?', 'Für „' + u.username + '“ wird ein neues Passwort erzeugt. Das alte gilt dann nicht mehr.', 'Neues Passwort erzeugen'))) return;
        try { await api.users('reset_password', { id: u.id, password: pw }); await showPassword('Neues Passwort', u.username, pw); }
        catch (x) { toast(errText(x)); }
      });
    });

    $$('[data-lock]', main).forEach(function (b) {
      b.addEventListener('click', async function () {
        var u = rowUser(b), lock = u.active;
        if (!(await confirmDlg(lock ? 'Zugang sperren?' : 'Zugang entsperren?', lock ? '„' + u.username + '“ kann sich dann nicht mehr anmelden. Einträge und Fragen bleiben erhalten.' : '„' + u.username + '“ kann sich wieder anmelden.', lock ? 'Sperren' : 'Entsperren', lock))) return;
        try { await api.users('update', { id: u.id, active: !lock }); toast(lock ? 'Zugang gesperrt' : 'Zugang entsperrt'); route(); }
        catch (x) { toast(errText(x)); }
      });
    });
  }

  /* ============================== Ansicht: Statistik (Chef, nur Gesamtzahlen) ============================== */
  async function viewStats(main, token) {
    document.title = 'Statistik – Reich Wiki';
    var days = +(query().tage || 30);
    if ([7, 30, 90, 365].indexOf(days) < 0) days = 30;
    var s = await api.stats(days);
    if (token !== renderToken) return;
    function pct(a, b) { return b ? Math.round(100 * a / b) + ' %' : '–'; }
    function n(x) { return Number(x || 0).toLocaleString('de-DE'); }
    var weeks = s.pro_woche || [], maxW = Math.max.apply(null, weeks.map(function (w) { return (w.wiki || 0) + (w.andere || 0); }).concat([1]));
    function wkLabel(iso) { var d = new Date(iso + 'T00:00:00'); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); }
    var tiles = [
      [n(s.fragen), 'Fragen gestellt', 'in den letzten ' + s.tage + ' Tagen'],
      [pct(s.wiki, s.fragen), 'direkt aus dem Wiki', n(s.wiki) + ' Antworten ' + chefVon() + ''],
      [n(s.ki), 'von der KI beantwortet', n(s.keine) + ' ohne Antwort' + (s.mit_fotos ? ' · ' + n(s.mit_fotos) + ' mit Foto' : '')],
      [n(s.offen), 'offene Fragen', 'warten auf deine Antwort'],
      [n(s.eintraege), 'Einträge im Wiki', n(s.neue_eintraege) + ' neu im Zeitraum'],
      [n(s.aktive_nutzer) + ' / ' + n(s.zugaenge), 'haben das Wiki genutzt', 'angemeldet im Zeitraum']
    ];
    var votes = (s.hilfreich || 0) + (s.nicht_hilfreich || 0);
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Für den Chef</p><h1>Statistik</h1>' +
      '<p>Wie das Wiki genutzt wird – nur Gesamtzahlen, ohne Namen.</p></div>' +
      '<div class="chips" style="margin:0" role="group" aria-label="Zeitraum">' + [[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage'], [365, '1 Jahr']].map(function (t) {
        return '<a class="chip" href="#/statistik?tage=' + t[0] + '" aria-pressed="' + (t[0] === days) + '">' + t[1] + '</a>';
      }).join('') + '</div></div>' +
      '<div class="kpis">' + tiles.map(function (t) {
        return '<div class="kpi"><div class="kpi__value">' + esc(t[0]) + '</div><div class="kpi__label">' + esc(t[1]) + '</div><div class="kpi__sub">' + esc(t[2]) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="grid-2 stats-grid"><section class="card"><h2 class="stats-h">Fragen pro Woche</h2>' +
      '<p class="muted small" style="margin:-4px 0 14px">Letzte 8 Wochen · Datum = Wochenbeginn</p>' +
      '<div class="wchart" role="img" aria-label="Fragen pro Woche, letzte 8 Wochen">' + weeks.map(function (w) {
        var tot = (w.wiki || 0) + (w.andere || 0), h = tot ? Math.max(4, Math.round(100 * tot / maxW)) : 0;
        return '<div class="wchart__col" tabindex="0" aria-label="Woche ab ' + wkLabel(w.woche) + ': ' + tot + ' Fragen, davon ' + (w.wiki || 0) + ' direkt aus dem Wiki">' +
          '<span class="wchart__bar" style="height:' + h + '%"><span class="wchart__tip">' + tot + ' Fragen<br>' + (w.wiki || 0) + ' aus dem Wiki</span></span>' +
          '<span class="wchart__x">' + wkLabel(w.woche) + '</span></div>';
      }).join('') + '</div>' +
      '<details class="stats-table"><summary>Zahlen als Tabelle</summary><table><thead><tr><th>Woche ab</th><th>Fragen</th><th>davon aus dem Wiki</th></tr></thead><tbody>' +
      weeks.map(function (w) { return '<tr><td>' + wkLabel(w.woche) + '</td><td>' + ((w.wiki || 0) + (w.andere || 0)) + '</td><td>' + (w.wiki || 0) + '</td></tr>'; }).join('') +
      '</tbody></table></details></section>' +
      '<section class="card"><h2 class="stats-h">Meistgenutzte Einträge</h2>' +
      ((s.top_eintraege || []).length ? '<ol class="rank">' + s.top_eintraege.map(function (e) {
        return '<li><a href="#/wissen/' + e.id + '">' + esc(e.title) + '</a><span class="rank__n">' + n(e.n) + '×</span></li>';
      }).join('') + '</ol>' : '<p class="muted">Noch keine Daten – sobald das Team fragt, erscheinen hier die meistgenutzten Einträge.</p>') +
      ((s.kategorien || []).length ? '<h3 class="stats-h3">Häufigste Themen</h3><div class="cat-list">' + s.kategorien.map(function (c) {
        return '<span class="chip chip--static">' + esc(c.name) + ' · ' + n(c.n) + '</span>';
      }).join('') + '</div>' : '') + '</section></div>' +
      '<section class="card" style="margin-top:24px"><h2 class="stats-h">Rückmeldungen aus dem Team</h2>' +
      (votes ? '<p class="fbsum"><span class="fbsum__item">' + ICON.up + '<strong>' + n(s.hilfreich) + '</strong> hilfreich</span><span class="fbsum__item">' + ICON.down + '<strong>' + n(s.nicht_hilfreich) + '</strong> nicht hilfreich</span>' +
        '<span class="muted small">' + pct(s.hilfreich, votes) + ' positiv</span></p>' : '<p class="muted">Noch keine Bewertungen. Unter jeder Antwort fragt das Wiki: „War das hilfreich?“</p>') +
      ((s.verbessern || []).length ? '<h3 class="stats-h3">Diese Einträge solltest du dir ansehen</h3><div class="list">' + s.verbessern.map(function (e) {
        return '<div class="item"><div class="item__top"><h4 class="item__title">' + esc(e.title) + '</h4><span class="status status--offen">' + n(e.nein) + '× nicht hilfreich</span></div>' +
          '<div class="item__actions"><a class="btn btn--small" href="#/pflegen/' + e.id + '">Bearbeiten</a><a class="btn btn--ghost btn--small" href="#/wissen/' + e.id + '">Ansehen</a></div></div>';
      }).join('') + '</div>' : '') +
      ((s.hinweise || []).length ? '<h3 class="stats-h3">Neueste Hinweise</h3><ul class="hints">' + s.hinweise.map(function (h) {
        return '<li><p class="hints__text">„' + esc(h.comment) + '“</p><p class="muted small">zu: ' + (h.entry_id ? '<a href="#/wissen/' + h.entry_id + '">' + esc(h.titel) + '</a>' : esc(h.titel)) + ' · ' + fmtDate(h.updated_at) + '</p></li>';
      }).join('') + '</ul>' : '') + '</section><div data-ki-hints></div>';

    // Hinweise der KI zu Einträgen (z. B. veraltet) – nur sichtbar, wenn es welche gibt
    var hints = [];
    try { hints = await api.kiHinweise(); } catch (e) { hints = []; }
    if (token !== renderToken || !hints.length) return;
    var box = $('[data-ki-hints]', main);
    box.innerHTML = '<section class="card" style="margin-top:24px"><h2 class="stats-h">' + ICON.spark + ' Hinweise der KI zu deinen Einträgen</h2>' +
      '<p class="muted small" style="margin:-4px 0 14px">Die KI hat beim Antworten etwas bemerkt, das du prüfen solltest. Das Team sieht diese Hinweise nicht.</p><ul class="hints">' +
      hints.map(function (h) {
        var t = h.entries && h.entries.title;
        return '<li data-hint="' + h.id + '"><p class="hints__text">' + esc(h.hinweis) + '</p><p class="muted small">' +
          (h.entry_id ? 'zu: <a href="#/pflegen/' + h.entry_id + '">' + esc(t || 'Eintrag') + '</a> · ' : '') + fmtDate(h.created_at) +
          ' · <button type="button" class="linkbtn" data-hint-done>Erledigt</button></p></li>';
      }).join('') + '</ul></section>';
    $$('[data-hint-done]', box).forEach(function (b) {
      b.addEventListener('click', async function () {
        var li = b.closest('[data-hint]');
        try { await api.kiHinweisErledigt(+li.getAttribute('data-hint')); li.remove(); toast('Als erledigt markiert'); } catch (x) { toast(errText(x)); }
      });
    });
  }

  /* ============================== Ansicht: Konto ============================== */
  function viewAccount(main) {
    document.title = 'Passwort ändern – Reich Wiki';
    main.innerHTML = '<div class="page-head"><div><p class="eyebrow">Mein Zugang</p><h1>Passwort ändern</h1><p>Angemeldet als <strong>' + esc(S.me.username) + '</strong></p></div></div>' +
      '<form class="card" style="max-width:520px" novalidate>' +
      pwFieldHtml('p1', 'Neues Passwort', 'Mindestens ' + MIN_PASSWORD + ' Zeichen.') +
      pwFieldHtml('p2', 'Neues Passwort wiederholen') +
      '<p class="alert" data-msg hidden style="margin-top:18px"></p><div class="form-actions"><button class="btn" type="submit">Passwort speichern</button></div></form>';
    var form = $('form', main), msg = $('[data-msg]', main);
    bindPwToggles(main);
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      function show(kind, text) { msg.className = 'alert alert--' + kind; msg.textContent = text; msg.hidden = false; }
      var problem = checkNewPassword(form.p1.value, form.p2.value);
      if (problem) return show('error', problem);
      var btn = $('button[type=submit]', form); btn.disabled = true;
      try { await api.changeOwnPassword(form.p1.value); form.reset(); show('ok', 'Dein Passwort wurde geändert.'); }
      catch (x) { show('error', errText(x)); }
      btn.disabled = false;
    });
  }

  /* ============================== Start ============================== */
  async function boot() {
    if (window.ReichWikiMockApi) api = window.ReichWikiMockApi;
    else if (CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase) api = createApi();
    else {
      app.innerHTML = '<div class="login"><div class="card login__card"><img class="login__logo" src="assets/img/reich-logo.png" alt="Reich" width="170" height="49">' +
        '<h1>Reich Wiki</h1><p class="login__sub">Das Wiki ist noch nicht mit der Datenbank verbunden.</p>' +
        '<p class="alert alert--info">Bitte in <code>assets/config.js</code> die Supabase-Adresse und den öffentlichen Schlüssel eintragen.</p></div></div>';
      return;
    }
    api.onAuth(function (ev) {
      if (ev === 'SIGNED_OUT' && S.me) { S.me = null; renderLogin('Du wurdest abgemeldet.'); }
    });
    var session = null;
    try { session = await api.session(); } catch (e) { session = null; }
    if (session) await startSession(session); else renderLogin();
  }
  boot();
})();
