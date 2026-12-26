'use strict';
/* Oddech — ćwiczenia oddechowe. Dane tylko w tym urządzeniu (IndexedDB). */

// ---------- pamięć (IndexedDB) ----------
const DB_NAME = 'oddech', STORE = 'kv';
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function dbGet(key) {
  const db = await idb();
  return new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function dbSet(key, val) {
  const db = await idb();
  return new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(val, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}

const DEF_SETTINGS = () => ({ pace: 1, rounds: 3, breaths: 30, voice: true, breathSnd: true, snd: 'ocean', voiceWho: 'm', gong: true, safetyOk: false, lastBackup: null });
const EMPTY = () => ({ sessions: [], cold: [], settings: DEF_SETTINGS() });
let D = EMPTY();
let saveQ = Promise.resolve();
function persist() { const copy = JSON.parse(JSON.stringify(D)); saveQ = saveQ.then(() => dbSet('data', copy)).catch((e) => toast('Błąd zapisu: ' + e.message)); }

// ---------- pomocnicze ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayIso = () => iso(new Date());
const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const mmss = (s) => { s = Math.max(0, Math.round(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
const fmtDur = (sec) => { const m = Math.round(sec / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
const MON = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
const MON_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const WD = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const PACES = ['Wolne', 'Standard', 'Szybkie'];
const PACE_T = [[2.4, 2.2], [1.8, 1.5], [1.25, 1.05]]; // wdech, wydech w sekundach
const COLD = { shower: 'Zimny prysznic', ice: 'Morsowanie' };
const plural = (n, one, few, many) => (n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? few : many);
const dateLabel = (s) => { const d = parseIso(s); return d.getDate() + ' ' + MON_GEN[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }

const IC = {
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2DD4BF" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  fwd: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  edit: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  del: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>',
  warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F5B971" stroke-width="2" style="flex:none;margin-top:1px" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  tabHome: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>',
  tabRes: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>'
};

// ---------- stan interfejsu ----------
const now0 = new Date();
const ui = { screen: 'home', sheet: '', f: {}, calY: now0.getFullYear(), calM: now0.getMonth() };
let S = null; // trwająca sesja

// ---------- statystyki ----------
const whDays = () => new Set(D.sessions.map((s) => s.date));
function streak() {
  const set = whDays(); const d = new Date();
  if (!set.has(iso(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (set.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const bestOf = (s) => (s.rounds && s.rounds.length ? Math.max(...s.rounds) : 0);
const whOnly = () => D.sessions.filter((s) => s.type === 'wh');
const bestEver = () => whOnly().reduce((m, s) => Math.max(m, bestOf(s)), 0);
function sessDetail(s) {
  if (s.type === 'wh') return (s.rounds || []).map(mmss).join(' · ');
  if (s.type === 'bolt') return 'wynik ' + s.score + ' s';
  const t = techById(s.type);
  if (t.kind === 'tap') return (s.cycles || 0) + ' ' + plural(s.cycles || 0, 'ziewnięcie', 'ziewnięcia', 'ziewnięć') + ' · ' + mmss(s.durSec || 0);
  return mmss(s.durSec || 0) + (s.cycles ? ' · ' + s.cycles + ' ' + plural(s.cycles, 'cykl', 'cykle', 'cykli') : '');
}
const sessValue = (s) => (s.type === 'wh' ? mmss(bestOf(s)) : s.type === 'bolt' ? s.score + ' s' : mmss(s.durSec || 0));
const sortedSessions = () => D.sessions.slice().sort((a, b) => (a.at || 0) - (b.at || 0));

// ---------- dźwięk ----------
const AU = {
  ctx() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    if (!this.ac || this.ac.state === 'closed') {
      this.ac = new AC(); this.nb = null;
      // iOS zawiesza dźwięk po każdej wypowiedzi lektora; od razu go wznawiamy
      this.ac.onstatechange = () => { if (this.ac.state !== 'running' && this.ac.state !== 'closed') this.ac.resume().catch(() => {}); };
    }
    if (this.ac.state !== 'running') this.ac.resume().catch(() => {});
    return this.ac;
  },
  // każdy dźwięk czeka, aż kontekst naprawdę gra, i dopiero wtedy ustawia czasy
  play(fn) {
    const ac = this.ctx(); if (!ac) return;
    if (ac.state === 'running') return fn(ac);
    ac.resume().then(() => fn(ac)).catch(() => {});
  },
  keep(on) {
    // cicha pętla trzyma sesję audio iPhone'a otwartą przez całą sesję oddechową
    if (!this.el) {
      const n = 8000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, (i % 2) ? 1 : -1, true);
      this.el = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); this.el.loop = true; this.el.setAttribute('playsinline', ''); this.el.volume = 0.01;
    }
    if (on) this.el.play().catch(() => {}); else this.el.pause();
  },
  unlock() {
    // iOS: dźwięk także przy przełączniku wyciszenia, odblokowanie w geście użytkownika
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    this.keep(true);
    const ac = this.ctx(); if (ac) { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); }
    this.loadVoice();
  },
  noiseBuf(ac) {
    if (this.nb) return this.nb;
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return (this.nb = b);
  },
  breath(dur, up) {
    if (!D.settings.breathSnd) return;
    let kind = D.settings.snd || 'ocean'; if (kind === 'fala') kind = 'ocean';
    this.play((ac) => {
      const t = ac.currentTime, end = t + dur, out = ac.createGain();
      // szybkie narastanie: dźwięk jest słyszalny od pierwszej chwili wdechu
      out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(1, t + Math.min(0.18, dur * 0.2));
      out.gain.setValueAtTime(1, Math.max(t + 0.2, end - Math.min(0.6, dur * 0.35))); out.gain.exponentialRampToValueAtTime(0.0001, end);
      out.connect(ac.destination);
      if (kind === 'szum') {
        const src = ac.createBufferSource(); src.buffer = this.noiseBuf(ac);
        const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
        f.frequency.setValueAtTime(up ? 350 : 900, t); f.frequency.linearRampToValueAtTime(up ? 900 : 300, end);
        const g = ac.createGain(); g.gain.value = up ? 0.5 : 0.4;
        src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(end + 0.05); return;
      }
      if (kind === 'ocean' && this.ocean) {
        // prawdziwe nagranie fal (CC0): przy wdechu fala narasta i jaśnieje, przy wydechu cichnie i odpływa
        const src = ac.createBufferSource(); src.buffer = this.ocean; src.loop = true;
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5;
        f.frequency.setValueAtTime(up ? 700 : 5000, t); f.frequency.exponentialRampToValueAtTime(up ? 5000 : 600, end);
        const g = ac.createGain(); g.gain.setValueAtTime(up ? 0.55 : 0.9, t); g.gain.linearRampToValueAtTime(up ? 0.9 : 0.5, end);
        src.connect(f); f.connect(g); g.connect(out); src.start(t, Math.random() * (this.ocean.duration - 1)); src.stop(end + 0.05); return;
      }
      if (kind === 'ocean') {
        // miękka fala: ciemny szum jak morze, bez syczenia
        const src = ac.createBufferSource(); src.buffer = this.noiseBuf(ac); src.loop = true;
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3;
        f.frequency.setValueAtTime(up ? 260 : 700, t); f.frequency.exponentialRampToValueAtTime(up ? 700 : 220, end);
        const g = ac.createGain(); g.gain.value = 0.9;
        src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(end + 0.05);
      }
      // ton: ciepły akord, wznosi się przy wdechu i opada przy wydechu
      const lvl = kind === 'ton' ? 0.07 : 0.025;
      [[196, 1], [294, 0.6], [392, 0.25]].forEach(([fr, a]) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(up ? fr : fr * 1.12, t); o.frequency.exponentialRampToValueAtTime(up ? fr * 1.12 : fr, end);
        g.gain.value = lvl * a; o.connect(g); g.connect(out); o.start(t); o.stop(end + 0.05);
      });
    });
  },
  ping() {
    if (!D.settings.gong) return; this.play((ac) => { const t = ac.currentTime;
    [[1320, 0.2], [1980, 0.05]].forEach(([fr, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = fr; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1); });
    });
  },
  tone() {
    if (!D.settings.gong) return; this.play((ac) => { const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 660; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.8);
    });
  },
  gong(vol) {
    if (!D.settings.gong) return; const k = vol || 1; this.play((ac) => { const t = ac.currentTime;
    [[98, .35, 5], [196, .2, 4], [262, .12, 3.5], [371, .1, 3], [523, .06, 2.2], [741, .04, 1.6]].forEach(([fr, a, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(fr * 1.01, t); o.frequency.exponentialRampToValueAtTime(fr, t + 1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a * k, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.1);
    });
    });
  },
  voice() {
    if (this.v !== undefined && this.v) return this.v;
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    this.v = vs.find((x) => /^en[-_]US/i.test(x.lang) && /Samantha|Alex|Ava|Allison|Nicky/i.test(x.name)) || vs.find((x) => /^en[-_](US|GB)/i.test(x.lang)) || vs.find((x) => /^en/i.test(x.lang)) || null;
    return this.v;
  },
  // nagrany lektor: gra przez ten sam kanał co szum, więc działa w trybie cichym i nie przerywa oddechu
  clips: {"Let's begin. Breathe in fully, and let go.": "v00.mp3", "Let's begin.": "v01.mp3", "Exhale completely.": "v02.mp3", "Breathe in, and hold": "v03.mp3", "Breathe in, and out, normally.": "v04.mp3", "Breathe": "v05.mp3", "Done": "v06.mp3", "Five more": "v07.mp3", "Hold": "v08.mp3", "Last one": "v09.mp3", "Let go": "v10.mp3", "Let go, and hold": "v11.mp3", "Yawn": "v12.mp3", "Again": "v13.mp3", "In": "v14.mp3", "Out": "v15.mp3", "Left in": "v16.mp3", "Left out": "v17.mp3", "Right in": "v18.mp3", "Right out": "v19.mp3", "poof": "v20.mp3", "sip": "v21.mp3", "Just notice your breath.": "v22.mp3", "Round 1": "v23.mp3", "Round 2": "v24.mp3", "Round 3": "v25.mp3", "Round 4": "v26.mp3", "Round 5": "v27.mp3", "Round 6": "v28.mp3"},
  loadOcean() {
    const ac = this.ctx(); if (!ac || this.ocLoading) return; this.ocLoading = true;
    fetch('audio/ocean.mp3').then((r) => r.arrayBuffer()).then((ab) => new Promise((ok, no) => ac.decodeAudioData(ab, ok, no))).then((b) => { this.ocean = b; }).catch(() => { this.ocLoading = false; });
  },
  loadVoice() {
    this.loadOcean();
    const ac = this.ctx(), who = D.settings.voiceWho || 'm'; if (!ac) return;
    if (this.vbWho === who) return; this.vbWho = who; this.vb = {};
    Object.entries(this.clips).forEach(([txt, f]) => {
      fetch('audio/' + who + '/' + f).then((r) => r.arrayBuffer()).then((ab) => new Promise((ok, no) => ac.decodeAudioData(ab, ok, no)))
        .then((buf) => { if (this.vbWho === who) this.vb[txt] = buf; }).catch(() => {});
    });
  },
  lead() { return this.vb && Object.keys(this.vb).length ? 0.06 : 0.3; },
  say(text) {
    if (!D.settings.voice) return;
    const buf = this.vb && this.vb[text];
    if (buf) {
      this.hush();
      this.play((ac) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = 1.15; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime); this.vs = s; });
      return;
    }
    if (!window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.88; u.pitch = 0.95; const v = this.voice(); if (v) u.voice = v;
      u.onend = u.onerror = () => this.ctx(); this.u = u;
      const go = () => { try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) {} };
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 80); } else go();
    } catch (e) {}
  },
  hush() { if (this.vs) { try { this.vs.stop(); } catch (e) {} this.vs = null; } if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }
};
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { AU.v = undefined; };

// ---------- ekran nie gaśnie w trakcie sesji ----------
let wake = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    if (!on) AU.keep(false);
    if (!on && wake) { await wake.release(); wake = null; }
  } catch (e) { wake = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S) { keepAwake(true); AU.ctx(); } });
// każdy dotyk ekranu ponownie budzi dźwięk, gdyby iPhone go wyciszył
document.addEventListener('pointerdown', () => { AU.ctx(); AU.loadVoice(); }, true);

// ---------- przebieg sesji Wim Hof ----------
const timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };
let tick = null;
const stopTick = () => { if (tick) { clearInterval(tick); tick = null; } };

const W = {
  start() {
    AU.unlock(); clearTimers(); stopTick();
    S = { phase: 'breath', round: 1, count: 0, inhale: false, results: [], startedAt: Date.now(), editIdx: -1, note: '' };
    ui.screen = 'session'; render(); keepAwake(true);
    AU.say("Let's begin. Breathe in fully, and let go.");
    later(() => W.breathe(), 2800);
  },
  startRound(r) {
    clearTimers();
    Object.assign(S, { phase: 'breath', round: r, count: 0, inhale: false }); render();
    AU.say('Round ' + r); later(() => W.breathe(), 1800);
  },
  breathe() {
    const [tin, tout] = PACE_T[D.settings.pace];
    S.count += 1; S.inhale = true; paint(); AU.breath(tin, true);
    if (S.count === D.settings.breaths) AU.say('Last one');
    later(() => {
      S.inhale = false; paint(); AU.breath(tout, false);
      const left = D.settings.breaths - S.count;
      if (left === 5) AU.say('Five more');
      later(() => { if (left <= 0) W.toHold(); else W.breathe(); }, tout * 1000);
    }, tin * 1000);
  },
  toHold() {
    clearTimers(); AU.ping(); AU.say('Let go, and hold');
    Object.assign(S, { phase: 'hold', holdStart: Date.now(), inhale: false, holdMin: 0 }); render(); W.runTick();
  },
  toRecover() {
    stopTick();
    S.results.push(Math.round((Date.now() - S.holdStart) / 1000));
    AU.ping(); AU.say('Breathe in, and hold');
    Object.assign(S, { phase: 'recover', recStart: Date.now(), inhale: true }); render(); W.runTick();
  },
  endRecover() {
    stopTick(); clearTimers(); AU.say('Let go'); S.inhale = false; S.phase = 'release'; paint();
    if (S.round >= D.settings.rounds) later(() => W.finish(), 1600);
    else later(() => W.startRound(S.round + 1), 2200);
  },
  runTick() {
    stopTick();
    tick = setInterval(() => {
      if (!S) return stopTick();
      if (S.phase === 'recover' && Date.now() - S.recStart >= 15000) return W.endRecover();
      if (S.phase === 'hold') { const m = Math.floor((Date.now() - S.holdStart) / 60000); if (m > S.holdMin) { S.holdMin = m; AU.gong(0.5); } }
      paint();
    }, 200);
  },
  advance() {
    if (!S) return;
    if (S.phase === 'breath') W.toHold();
    else if (S.phase === 'hold') W.toRecover();
    else if (S.phase === 'recover') W.endRecover();
  },
  finish() {
    clearTimers(); stopTick(); keepAwake(false);
    if (!S.results.length) { S = null; ui.screen = 'settings'; render(); return; }
    AU.gong(); S.phase = 'summary'; S.durSec = Math.round((Date.now() - S.startedAt) / 1000); ui.screen = 'summary'; render();
  },
  finishEarly() {
    clearTimers(); stopTick(); AU.hush();
    if (S.phase === 'hold') S.results.push(Math.round((Date.now() - S.holdStart) / 1000));
    W.finish();
  }
};

// lekkie odświeżanie w trakcie sesji (bez przebudowy ekranu, żeby animacja koła była płynna)
function paint() {
  if (!S || ui.screen !== 'session') return;
  const big = $('#big'), orb = $('#orb'), ring = $('#ring'), ti = $('#ti');
  if (!big) return;
  const [tin, tout] = PACE_T[D.settings.pace];
  let scale = 1, dur = 0.6, txt = '';
  if (S.phase === 'breath') { txt = S.count ? String(S.count) : '·'; scale = S.inhale ? 1.18 : 0.72; dur = S.inhale ? tin : tout; ti.textContent = S.count ? 'Weź ' + D.settings.breaths + ' głębokich oddechów' : 'Przygotuj się'; }
  else if (S.phase === 'hold') { txt = mmss((Date.now() - S.holdStart) / 1000); scale = 1.1; dur = 1.2; }
  else if (S.phase === 'recover') { txt = String(Math.max(0, Math.ceil(15 - (Date.now() - S.recStart) / 1000))); scale = 1.15; dur = 1.4; }
  else if (S.phase === 'release') { txt = '·'; scale = 0.75; dur = 1.4; ti.textContent = 'Wydech'; }
  big.textContent = txt;
  [orb, ring].forEach((el) => { el.style.transitionDuration = dur + 's'; el.style.transform = 'scale(' + scale + ')'; });
}

// ---------- widoki ----------
function vHome() {
  const d = new Date(), st = D.settings;
  const coldN = D.cold.length;
  return `<div class="pad">
    <div>
      <div class="eyebrow">${WD[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}</div>
      <h1 class="big">Oddech.<br><span>${streak() ? 'Dzień ' + streak() + '.' : 'Zaczynamy.'}</span></h1>
    </div>
    <div class="tiles t3">
      <div class="tile"><div class="v">${streak()}</div><div class="k">dni z rzędu</div></div>
      <div class="tile"><div class="v">${mmss(bestEver())}</div><div class="k">rekord</div></div>
      <div class="tile"><div class="v">${coldN}</div><div class="k">razy zimno</div></div>
    </div>
    <div class="eyebrow" style="margin-top:4px">Wybierz technikę</div>
    ${vTechList()}
  </div>`;
}

function vSettings() {
  const st = D.settings;
  const tog = (k, label, hint) => `<button class="tog" data-a="toggle" data-x="${k}" role="switch" aria-checked="${st[k]}"><div><div class="lbl" style="font-size:15px">${label}</div><div class="h">${hint}</div></div><div class="sw ${st[k] ? 'on' : ''}"></div></button>`;
  return `<div class="top"><button class="iconbtn" data-a="go" data-x="home" aria-label="Wstecz">${IC.back}</button><div class="ttl">Wim Hof</div></div>
  <div class="pad" style="padding-top:8px;flex:1">
    ${vNote('wh')}
    <div class="eyebrow">Tempo</div>
    <div class="seg">${PACES.map((p, i) => `<button class="${st.pace === i ? 'on' : ''}" data-a="set" data-x="pace:${i}">${p}</button>`).join('')}</div>
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div><div class="lbl">Rundy</div><div class="sub">ile razy powtarzasz cykl</div></div>
      <div class="stepper"><button data-a="rounds" data-x="-1" aria-label="Mniej rund">−</button><div class="v">${st.rounds}</div><button data-a="rounds" data-x="1" aria-label="Więcej rund">+</button></div>
    </div>
    <div><div class="lbl">Oddechy przed zatrzymaniem</div>
      ${(() => { const L = [20, 25, 30, 35], own = st.breathsOwn || !L.includes(st.breaths);
        return `<div class="chips">${L.map((n) => `<button class="${!own && st.breaths === n ? 'on' : ''}" data-a="set" data-x="breaths:${n}">${n}</button>`).join('')}<button class="${own ? 'on' : ''}" data-a="ownBreaths" style="${own ? '' : 'font-family:var(--txt);font-size:13px'}">${own ? st.breaths : 'Własne'}</button></div>`
        + (own ? `<label class="ownin"><span>Wpisz ${OWN_TXT.breaths[0]}</span><input type="text" inputmode="numeric" data-own="breaths" value="${st.breaths}" aria-label="Oddechy"><em>×</em></label>` : ''); })()}
    </div>
    <div class="group">
      ${tog('voice', 'Lektor (angielski)', '„Five more”, „Let go and hold”')}
      ${whoRow()}
      ${tog('breathSnd', 'Dźwięk oddechu', 'wdech i wydech')}
      ${sndRow()}
      ${tog('gong', 'Ping i gong', 'zmiana fazy i koniec sesji')}
    </div>
    <button class="outline" data-a="testSound">Posłuchaj dźwięków i lektora</button>
    <div class="warn">${IC.warn}<span>Ćwicz siedząc lub leżąc. Nigdy w wodzie, w wannie ani za kierownicą.</span></div>
  </div>
  <div class="foot"><button class="cta" data-a="start">Start</button></div>`;
}

function vSession() {
  const rounds = D.settings.rounds;
  const dots = Array.from({ length: rounds }, (_, i) => `<i class="${i + 1 < S.round ? 'done' : i + 1 === S.round ? 'cur' : ''}"></i>`).join('');
  const P = {
    breath: { cls: 'ph-breath', tag: 'Faza 1 · oddechy', ti: 'Przygotuj się', hint: 'Stuknij dwa razy, aby przejść do zatrzymania.', fill: 'radial-gradient(circle at 40% 35%,#5EEAD4 0%,#14B8A6 45%,#0F5E6B 100%)', ring: '#2DD4BF', halo: 'rgba(45,212,191,.35)', ink: '#062A2E', size: '92px' },
    hold: { cls: 'ph-hold', tag: 'Faza 2 · zatrzymanie', ti: 'Wypuść powietrze i trzymaj', hint: 'Stuknij dwa razy, gdy musisz zaczerpnąć powietrza.', fill: 'radial-gradient(circle at 40% 35%,#2B4A6E 0%,#1A3556 60%,#12294A 100%)', ring: '#3B6A96', halo: 'rgba(59,106,150,.35)', ink: '#F4FBFD', size: '56px' },
    recover: { cls: 'ph-rec', tag: 'Faza 3 · oddech regeneracyjny', ti: 'Wdech i trzymaj', hint: 'Stuknij dwa razy, aby skrócić.', fill: 'radial-gradient(circle at 40% 35%,#FDE68A 0%,#F5B971 45%,#B7793A 100%)', ring: '#F5B971', halo: 'rgba(245,185,113,.3)', ink: '#3A2205', size: '84px' }
  };
  const p = P[S.phase === 'release' ? 'recover' : S.phase];
  return `<div class="sess ${p.cls}">
    <div class="shead"><div style="width:88px"></div><div class="r">Runda ${S.round} / ${rounds}</div><button class="endbtn" data-a="finishEarly">Zakończ</button></div>
    <div class="dots">${dots}</div>
    <div class="phase"><div class="tag">${p.tag}</div><div class="ti" id="ti">${p.ti}</div></div>
    <button class="stage" id="stage" aria-label="Stuknij dwa razy, aby przejść dalej">
      <div class="halo" style="background:radial-gradient(circle,${p.halo} 0%,rgba(11,30,51,0) 70%)"></div>
      <div class="ring" id="ring" style="border-color:${p.ring}"></div>
      <div class="orb" id="orb" style="background:${p.fill}"></div>
      <div class="bignum ${S.phase === 'hold' ? 'tab' : ''}" id="big" style="color:${p.ink};font-size:${p.size}"></div>
    </button>
    <div class="hint">${p.hint}</div>
  </div>`;
}

function vSummary() {
  const r = S.results, max = r.length ? Math.max(...r) : 1;
  const avg = r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0;
  return `<div class="pad" style="padding-top:calc(40px + var(--safe-t));flex:1">
    <div class="center">
      <div class="eyebrow" style="color:var(--acc)">Wim Hof · ${r.length} ${plural(r.length, 'runda', 'rundy', 'rund')}</div>
      <h2 class="done">Dobra robota.</h2>
      <div class="sub" style="margin-top:6px">Odpocznij i wróć do zwykłego oddechu.</div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><div class="sub">Średnio</div><div class="num" style="font-size:30px;font-weight:700">${mmss(avg)}</div></div>
      <div class="bars" style="height:130px;margin-top:12px">${r.map((v) => `<div class="b"><i class="${v === max ? 'top' : ''}" style="height:${Math.max(8, Math.round(96 * v / max))}px"></i><span>${mmss(v)}</span></div>`).join('')}</div>
    </div>
    <div class="rows">${r.map((v, i) => `<div class="rrow">
      <div class="n">Runda ${i + 1}${v === max && r.length > 1 ? '<span class="badge">REKORD</span>' : ''}</div>
      ${S.editIdx === i ? `<button class="mini" data-a="adj" data-x="${i}:-5" aria-label="Minus 5 sekund">−5s</button>` : ''}
      <div class="t">${mmss(v)}</div>
      ${S.editIdx === i ? `<button class="mini" data-a="adj" data-x="${i}:5" aria-label="Plus 5 sekund">+5s</button>` : ''}
      <button class="ib ${S.editIdx === i ? 'on' : ''}" data-a="editRound" data-x="${i}" aria-label="Popraw czas rundy">${IC.edit}</button>
      <button class="ib" data-a="delRound" data-x="${i}" aria-label="Usuń rundę">${IC.del}</button>
    </div>`).join('') || '<div class="empty">Brak rund.</div>'}</div>
    <label class="field">Notatka<input id="note" type="text" value="${esc(S.note)}" placeholder="np. rano, po kawie, przed zimnym prysznicem" maxlength="140"></label>
  </div>
  <div class="foot"><button class="ghost" data-a="again">Jeszcze raz</button><button class="cta" data-a="save">Zapisz</button></div>`;
}

function vResults() {
  const all = sortedSessions(), ss = all.filter((s) => s.type === 'wh'), bolts = all.filter((s) => s.type === 'bolt');
  const total = all.reduce((a, s) => a + (s.durSec || 0), 0);
  const lastBolt = bolts.length ? bolts[bolts.length - 1].score + ' s' : '—';
  const monthN = all.filter((s) => s.date.slice(0, 7) === todayIso().slice(0, 7)).length;
  const showers = D.cold.filter((c) => c.type === 'shower').length, ice = D.cold.filter((c) => c.type === 'ice').length;
  // kalendarz
  const y = ui.calY, m = ui.calM, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7, wh = whDays(), cold = new Set(D.cold.map((c) => c.date)), tIso = todayIso();
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div></div>';
  for (let d = 1; d <= days; d++) {
    const k = y + '-' + pad(m + 1) + '-' + pad(d);
    cells += `<button class="d ${wh.has(k) ? 'wh' : ''} ${k === tIso ? 'today' : ''}" style="border:0" data-a="day" data-x="${k}" aria-label="${dateLabel(k)}">${d}<i class="${cold.has(k) ? 'c' : ''}"></i></button>`;
  }
  const last = ss.slice(-10), maxH = last.length ? Math.max(...last.map(bestOf)) || 1 : 1;
  const recent = all.slice(-20).reverse();
  return `<div class="pad">
    <h1 class="big">Wyniki.<br><span>${all.length} ${plural(all.length, 'sesja', 'sesje', 'sesji')}.</span></h1>
    <div class="tiles t2">
      <div class="tile"><div class="k">Łączny czas</div><div class="v" style="font-size:26px">${fmtDur(total)}</div></div>
      <div class="tile"><div class="k">Najdłuższe zatrzymanie</div><div class="v" style="font-size:26px">${mmss(bestEver())}</div></div>
      <div class="tile"><div class="k">Ostatni BOLT</div><div class="v" style="font-size:26px">${lastBolt}</div></div>
      <div class="tile"><div class="k">W tym miesiącu</div><div class="v" style="font-size:26px">${monthN}</div></div>
      <div class="tile"><div class="k">Zimne prysznice</div><div class="v" style="font-size:26px">${showers}</div></div>
      <div class="tile"><div class="k">Morsowanie</div><div class="v" style="font-size:26px">${ice}</div></div>
    </div>
    <div style="display:flex;gap:10px"><button class="btn2" data-a="addCold" data-x="shower">+ Zimny prysznic</button><button class="btn2" data-a="addCold" data-x="ice">+ Morsowanie</button></div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <button class="navbtn" data-a="cal" data-x="-1" aria-label="Poprzedni miesiąc">${IC.prev}</button>
        <div class="ctitle">${MON[m]} ${y}</div>
        <button class="navbtn" data-a="cal" data-x="1" aria-label="Następny miesiąc">${IC.fwd}</button>
      </div>
      <div class="cal" style="margin-top:10px"><div class="wd">Pn</div><div class="wd">Wt</div><div class="wd">Śr</div><div class="wd">Cz</div><div class="wd">Pt</div><div class="wd">So</div><div class="wd">Nd</div></div>
      <div class="cal" style="margin-top:6px">${cells}</div>
      <div class="legend"><span><span style="width:10px;height:10px;border-radius:3px;background:#1F6F78"></span>oddech</span><span><span style="width:6px;height:6px;border-radius:3px;background:#7DD3FC"></span>zimno</span><span style="margin-left:auto">seria ${streak()} ${plural(streak(), 'dzień', 'dni', 'dni')}</span></div>
      <div class="small" style="margin-top:8px;text-align:left">Stuknij dzień, aby dodać lub usunąć wpis.</div>
    </div>
    <div class="card">
      <div class="ctitle">Wim Hof, zatrzymanie</div>
      <div class="sub" style="font-size:12px;margin-top:2px">najlepsza runda w sesji</div>
      ${last.length ? `<div class="hist">${last.map((s, i) => `<div class="b"><span>${mmss(bestOf(s))}</span><i class="${i === last.length - 1 ? 'last' : ''}" style="height:${Math.max(6, Math.round(80 * bestOf(s) / maxH))}px"></i><em>${parseIso(s.date).getDate()}.${pad(parseIso(s.date).getMonth() + 1)}</em></div>`).join('')}</div>` : '<div class="empty">Po pierwszej sesji Wim Hofa zobaczysz tu wykres.</div>'}
    </div>
    ${bolts.length ? (() => { const lb = bolts.slice(-10), mb = Math.max(...lb.map((b) => b.score)) || 1; return `<div class="card"><div class="ctitle">Test BOLT</div><div class="sub" style="font-size:12px;margin-top:2px">sekundy do pierwszej chęci oddechu, cel 40 s</div><div class="hist">${lb.map((b, i) => `<div class="b"><span>${b.score}</span><i class="${i === lb.length - 1 ? 'last' : ''}" style="height:${Math.max(6, Math.round(80 * b.score / mb))}px"></i><em>${parseIso(b.date).getDate()}.${pad(parseIso(b.date).getMonth() + 1)}</em></div>`).join('')}</div></div>`; })() : ''}
    <div class="eyebrow" style="margin-top:4px">Historia</div>
    <div class="list">${recent.map((s) => `<button class="li" style="width:100%;border:0;background:transparent;text-align:left;color:inherit" data-a="openSession" data-x="${s.id}">
      <div class="m"><b>${dateLabel(s.date)} · ${techById(s.type).name}</b><span>${sessDetail(s)}${s.note ? ' — ' + esc(s.note) : ''}</span></div><div class="v">${sessValue(s)}</div></button>`).join('') || '<div class="empty">Jeszcze nic tu nie ma.</div>'}</div>
    <div class="eyebrow" style="margin-top:4px">Kopia danych</div>
    <div style="display:flex;gap:10px"><button class="btn2" data-a="export">Zapisz kopię</button><button class="btn2" data-a="import">Wczytaj kopię</button></div>
    <div class="small">${D.settings.lastBackup ? 'Ostatnia kopia: ' + dateLabel(iso(new Date(D.settings.lastBackup))) + '.' : 'Dane są tylko w tym telefonie. Zrób kopię do iCloud Drive raz na jakiś czas.'}</div>
  </div>`;
}

// ---------- arkusze ----------
function vSheet() {
  if (ui.sheet === 'safety') return `<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-label="Bezpieczeństwo">
    <h3>Zanim zaczniesz</h3>
    <p>Wim Hof i oddech ciągły celowo zmieniają oddech. Mogą powodować zawroty głowy, mrowienie, a nawet krótką utratę przytomności.</p>
    <p><b>Ćwicz siedząc lub leżąc, na pustym żołądku.</b> Nigdy w wodzie, w wannie, pod prysznicem ani prowadząc auto. Przy chorobach serca, ciśnienia, padaczce lub w ciąży zapytaj najpierw lekarza.</p>
    <button class="cta" data-a="safetyOk">Rozumiem, zaczynam</button>
    <button class="ghost" data-a="close">Anuluj</button></div></div>`;
  if (ui.sheet === 'day') {
    const k = ui.f.day, ss = D.sessions.filter((s) => s.date === k), cc = D.cold.filter((c) => c.date === k);
    return `<div class="overlay" data-a="closeBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${dateLabel(k)}">
      <h3>${dateLabel(k)}</h3>
      <div class="list" style="background:var(--card)">
        ${ss.map((s) => `<div class="li"><div class="m"><b>${techById(s.type).name}</b><span>${sessDetail(s)}</span></div><button class="ib" data-a="delSession" data-x="${s.id}" aria-label="Usuń sesję">${IC.del}</button></div>`).join('')}
        ${cc.map((c) => `<div class="li"><div class="m"><b>${COLD[c.type]}</b></div><button class="ib" data-a="delCold" data-x="${c.id}" aria-label="Usuń wpis">${IC.del}</button></div>`).join('')}
        ${ss.length || cc.length ? '' : '<div class="empty">Brak wpisów tego dnia.</div>'}
      </div>
      <div style="display:flex;gap:10px"><button class="btn2" data-a="addColdDay" data-x="shower">+ Zimny prysznic</button><button class="btn2" data-a="addColdDay" data-x="ice">+ Morsowanie</button></div>
      <button class="ghost" data-a="close">Zamknij</button></div></div>`;
  }
  if (ui.sheet === 'session') {
    const s = D.sessions.find((x) => x.id === ui.f.id); if (!s) return '';
    return `<div class="overlay" data-a="closeBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Sesja">
      <h3>${dateLabel(s.date)} · ${techById(s.type).name}</h3>
      ${s.type === 'wh' ? `<p>${PACES[s.pace] || ''} tempo · ${s.breaths || ''} oddechów${s.durSec ? ' · ' + fmtDur(s.durSec) : ''}</p>` : `<p>${sessDetail(s)}</p>`}
      <div class="rows" style="background:var(--card);${(s.rounds || []).length ? '' : 'display:none'}">${(s.rounds || []).map((v, i) => `<div class="rrow"><div class="n">Runda ${i + 1}</div>
        <button class="mini" data-a="adjSaved" data-x="${i}:-5" aria-label="Minus 5 sekund">−5s</button><div class="t">${mmss(v)}</div><button class="mini" data-a="adjSaved" data-x="${i}:5" aria-label="Plus 5 sekund">+5s</button></div>`).join('')}</div>
      ${s.note ? `<p>${esc(s.note)}</p>` : ''}
      <button class="ghost" data-a="delSession" data-x="${s.id}" style="color:var(--red)">Usuń sesję</button>
      <button class="cta" data-a="close">Gotowe</button></div></div>`;
  }
  return '';
}

// ---------- render ----------
function render() {
  const scr = ui.screen;
  const html = scr === 'home' ? vHome() : scr === 'settings' ? vSettings() : scr === 'session' ? vSession() : scr === 'summary' ? vSummary() : scr === 'tech' ? vTech() : scr === 'run' ? vRun() : scr === 'done' ? vDone() : vResults();
  const main = $('#screen'); const keepScroll = main.dataset.scr === scr ? main.scrollTop : 0;
  main.innerHTML = html; main.dataset.scr = scr; main.scrollTop = keepScroll;
  const tabs = scr === 'home' || scr === 'results';
  $('#tabbar').innerHTML = tabs ? `<button class="${scr === 'home' ? 'on' : ''}" data-a="go" data-x="home">${IC.tabHome}Ćwicz</button><button class="${scr === 'results' ? 'on' : ''}" data-a="go" data-x="results">${IC.tabRes}Wyniki</button>` : '';
  $('#sheet').innerHTML = vSheet();
  if (scr === 'session') requestAnimationFrame(() => requestAnimationFrame(paint));
  if (scr === 'run') requestAnimationFrame(() => requestAnimationFrame(paintG));
}

// ---------- akcje ----------
function addCold(type, date) { D.cold.push({ id: uid(), date, type }); persist(); toast('Dodano: ' + COLD[type].toLowerCase() + ', ' + dateLabel(date) + '.'); }
const A = {
  go: (x) => { ui.screen = x; ui.sheet = ''; },
  set: (x) => { const [k, v] = x.split(':'); D.settings[k] = +v; if (k === 'breaths') D.settings.breathsOwn = false; persist(); },
  ownBreaths: () => { D.settings.breathsOwn = true; D.settings.breaths = D.settings.breathsC || D.settings.breaths; persist(); },
  rounds: (x) => { D.settings.rounds = Math.min(6, Math.max(1, D.settings.rounds + +x)); persist(); },
  toggle: (x) => { D.settings[x] = !D.settings[x]; persist(); },
  testSound: () => { AU.unlock(); AU.breath(1.8, true); setTimeout(() => AU.breath(1.5, false), 1800); setTimeout(() => AU.say('Five more'), 3400); setTimeout(() => AU.ping(), 5200); setTimeout(() => AU.gong(), 6200); return false; },
  start: () => { if (!D.settings.safetyOk) { ui.f = { after: 'wh' }; ui.sheet = 'safety'; return; } W.start(); return false; },
  grp: (x) => { ui.groups = ui.groups || {}; ui.groups[x] = !ui.groups[x]; },
  openTech: (x) => { ui.tech = x; ui.screen = x === 'wh' ? 'settings' : 'tech'; },
  topt: (x) => { const [k, v] = x.split(':'); D.settings.tech = D.settings.tech || {}; const cur = D.settings.tech[ui.tech] = Object.assign({}, D.settings.tech[ui.tech] || {});
    if (v === 'own') { cur[k + 'Own'] = true; cur[k] = cur[k + 'C'] || techOpts(techById(ui.tech))[k]; } else { cur[k] = +v; cur[k + 'Own'] = false; } persist(); },
  who: (x) => { D.settings.voiceWho = x; persist(); AU.unlock(); setTimeout(() => AU.say('Breathe in, and hold'), 700); },
  note: (x) => { ui.noteOpen = ui.noteOpen || {}; ui.noteOpen[x] = !ui.noteOpen[x]; },
  snd: (x) => { D.settings.snd = x; persist(); AU.unlock(); AU.breath(2.2, true); setTimeout(() => AU.breath(2.2, false), 2300); },
  techStart: (x) => { if (techById(x).warn && !D.settings.safetyOk) { ui.f = { after: x }; ui.sheet = 'safety'; return; } GR.start(x); return false; },
  techStop: () => { GR.stop(); return false; },
  techAgain: () => { const id = G.t.id; GR.start(id); return false; },
  techSave: () => { GR.save(); },
  safetyOk: () => { D.settings.safetyOk = true; persist(); ui.sheet = ''; const a = (ui.f && ui.f.after) || 'wh'; if (a === 'wh') W.start(); else GR.start(a); return false; },
  close: () => { ui.sheet = ''; },
  closeBg: (x, el, ev) => { if (ev.target !== el) return false; ui.sheet = ''; },
  finishEarly: () => { W.finishEarly(); return false; },
  editRound: (x) => { S.editIdx = S.editIdx === +x ? -1 : +x; },
  adj: (x) => { const [i, d] = x.split(':').map(Number); S.results[i] = Math.max(0, S.results[i] + d); },
  delRound: (x) => { S.results.splice(+x, 1); S.editIdx = -1; },
  again: () => { if (S && S.results.length && !confirm('Zacząć od nowa bez zapisywania tej sesji?')) return false; W.start(); return false; },
  save: () => {
    if (!S.results.length) { S = null; ui.screen = 'home'; return; }
    D.sessions.push({ id: uid(), date: iso(new Date(S.startedAt)), at: S.startedAt, type: 'wh', rounds: S.results.slice(), pace: D.settings.pace, breaths: D.settings.breaths, durSec: S.durSec, note: (S.note || '').trim() });
    persist(); S = null; ui.screen = 'results'; ui.calY = now0.getFullYear(); ui.calM = new Date().getMonth(); toast('Sesja zapisana.');
  },
  addCold: (x) => addCold(x, todayIso()),
  addColdDay: (x) => addCold(x, ui.f.day),
  cal: (x) => { let m = ui.calM + +x, y = ui.calY; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } ui.calM = m; ui.calY = y; },
  day: (x) => { ui.f = { day: x }; ui.sheet = 'day'; },
  delCold: (x) => { D.cold = D.cold.filter((c) => c.id !== x); persist(); },
  delSession: (x) => { if (!confirm('Usunąć tę sesję?')) return false; D.sessions = D.sessions.filter((s) => s.id !== x); persist(); if (ui.sheet === 'session') ui.sheet = ''; },
  openSession: (x) => { ui.f = { id: x }; ui.sheet = 'session'; },
  adjSaved: (x) => { const s = D.sessions.find((z) => z.id === ui.f.id); const [i, d] = x.split(':').map(Number); s.rounds[i] = Math.max(0, s.rounds[i] + d); persist(); },
  export: async () => {
    const name = 'oddech-' + todayIso() + '.json';
    const data = { app: 'oddech', version: 1, exportedAt: new Date().toISOString(), sessions: D.sessions, cold: D.cold, settings: D.settings };
    const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
    let ok = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); ok = true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    if (!ok) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
    D.settings.lastBackup = Date.now(); persist(); toast('Kopia gotowa: ' + name);
  },
  import: () => { $('#fileImport').click(); return false; }
};

document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  const r = await fn(el.dataset.x, el, ev);
  if (r !== false) render();
});
document.addEventListener('change', (ev) => {
  const el = ev.target; if (!el.dataset || !el.dataset.own) return;
  const k = el.dataset.own, lim = OWN_LIM[k], raw = parseFloat(String(el.value).replace(',', '.'));
  if (!isFinite(raw)) { render(); return; }
  const v = Math.min(lim[1], Math.max(lim[0], k === 'tempo' ? Math.round(raw * 2) / 2 : Math.round(raw)));
  if (k === 'breaths') { Object.assign(D.settings, { breaths: v, breathsC: v, breathsOwn: true }); persist(); render(); return; }
  D.settings.tech = D.settings.tech || {}; const cur = D.settings.tech[ui.tech] = Object.assign({}, D.settings.tech[ui.tech] || {});
  Object.assign(cur, { [k]: v, [k + 'C']: v, [k + 'Own']: true }); persist(); render();
});
document.addEventListener('input', (ev) => { if (ev.target.id === 'note' && S) S.note = ev.target.value; if (ev.target.id === 'gnote' && G) G.note = ev.target.value; });

// podwójne stuknięcie w koło = następna faza
let lastTap = 0;
document.addEventListener('pointerup', (ev) => {
  if (!ev.target.closest('#stage')) return;
  if (ui.screen === 'run') { GR.tap(); return; }
  const t = Date.now();
  if (t - lastTap < 450) { lastTap = 0; W.advance(); } else lastTap = t;
});
document.addEventListener('dblclick', (ev) => { if (ev.target.closest('#stage')) ev.preventDefault(); });

$('#fileImport').addEventListener('change', async (ev) => {
  const file = ev.target.files[0]; ev.target.value = ''; if (!file) return;
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'oddech' || !Array.isArray(j.sessions)) throw new Error('To nie jest plik kopii Oddechu.');
    if (!confirm('Wczytać kopię? ' + j.sessions.length + ' sesji zastąpi dane w telefonie.')) return;
    D = { sessions: j.sessions, cold: Array.isArray(j.cold) ? j.cold : [], settings: Object.assign(DEF_SETTINGS(), j.settings || {}) };
    persist(); render(); toast('Kopia wczytana.');
  } catch (e) { toast(e.message || 'Nie udało się wczytać pliku.'); }
});

// ---------- start ----------
(async function boot() {
  try { const d = await dbGet('data'); if (d) D = { sessions: d.sessions || [], cold: d.cold || [], settings: Object.assign(DEF_SETTINGS(), d.settings || {}) }; } catch (e) { toast('Brak dostępu do pamięci telefonu.'); }
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
})();
