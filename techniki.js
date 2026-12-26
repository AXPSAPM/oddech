'use strict';
/* Oddech — techniki z fazami (wszystko poza Wim Hofem). Ładowane przed app.js. */

const ph = (k, s, o) => Object.assign({ k, s }, o || {});
const PH_DEF = {
  in: { tag: 'Wdech', title: 'Wdech nosem', say: 'In', sc: 1.18, up: true },
  hold: { tag: 'Zatrzymaj', title: 'Zatrzymaj powietrze', say: 'Hold', sc: 1.18 },
  out: { tag: 'Wydech', title: 'Powolny wydech', say: 'Out', sc: 0.72, up: false },
  hold2: { tag: 'Zatrzymaj', title: 'Pauza po wydechu', say: 'Hold', sc: 0.72 }
};
const TECH = [
  { id: 'wh', name: 'Wim Hof', goal: 'Energia i odporność. Oddechy, zatrzymanie, regeneracja.' },
  { id: 'obs', n: 1, name: 'Obserwacja oddechu', src: 'Brulé', goal: 'Uważność. Oddychasz naturalnie i tylko zauważasz oddech.', kind: 'free', opts: { min: [2, 3, 5] }, def: { min: 3 }, intro: 'Just notice your breath.', title: 'Oddychaj naturalnie i obserwuj' },
  { id: 'sip', n: 2, name: 'Sip-Sip-Sip-Poof', src: 'Brulé', goal: 'Szybki zastrzyk energii: trzy krótkie wdechy nosem i mocny wydech ustami.', kind: 'pattern', opts: { cycles: [5, 8, 10] }, def: { cycles: 5 }, sayAll: true,
    phases: () => [ph('in', 1, { sc: 0.86, say: 'sip', t: 'Sip' }), ph('in', 1, { sc: 1.02, say: 'sip', t: 'Sip' }), ph('in', 1, { sc: 1.18, say: 'sip', t: 'Sip' }), ph('out', 1.6, { say: 'poof', t: 'Poof! Wydech ustami' })] },
  { id: 'ciag', n: 3, name: 'Oddech ciągły', src: 'Brulé', goal: 'Głębokie odprężenie. Płynny wdech i luźny wydech bez przerw.', kind: 'pattern', opts: { min: [5, 7, 10] }, def: { min: 5 }, warn: true,
    phases: () => [ph('in', 3, { t: 'Płynny wdech' }), ph('out', 3, { t: 'Luźny wydech, bez przerwy' })] },
  { id: 'r5', hidden: true, name: 'Rytm pięciosekundowy', src: 'Brulé', goal: 'Spójność serca i umysłu, mniej stresu, łatwiejsze zasypianie.', kind: 'pattern', opts: { min: [3, 5, 10] }, def: { min: 5 },
    phases: () => [ph('in', 5), ph('out', 5)] },
  { id: 'yawn', n: 5, name: 'Ziewanie', src: 'Brulé', goal: 'Reset energii w ciągu dnia. Udawaj ziewnięcie, aż przyjdzie prawdziwe.', kind: 'tap', opts: { count: [3, 5, 7] }, def: { count: 5 } },
  { id: 'let', n: 6, name: 'Oddech odpuszczania', src: 'Brulé', goal: 'Z napięcia w rozluźnienie, po stresie lub przed snem.', kind: 'pattern', opts: { cycles: [5, 8, 10] }, def: { cycles: 5 }, sayAll: true,
    phases: () => [ph('in', 4, { t: 'Naturalny wdech nosem' }), ph('out', 7, { say: 'Let go', t: 'Westchnij „haaa”, opuść ramiona' })] },
  { id: 'diaf', n: 7, name: 'Oddech przeponowy', src: 'Brulé', goal: 'Baza każdej praktyki. Oddychasz brzuchem, nie klatką.', kind: 'pattern', opts: { min: [3, 4, 5] }, def: { min: 3 },
    phases: () => [ph('in', 4, { t: 'Wdech nosem do brzucha' }), ph('out', 6, { t: 'Powolny wydech, brzuch opada' })] },
  { id: 'box', n: 8, name: 'Oddech pudełkowy', src: 'propozycja', goal: 'Spokój i skupienie pod presją. Cztery równe boki.', kind: 'pattern', opts: { min: [4, 5, 'own'], tempo: [4, 5, 'own'] }, def: { min: 4, tempo: 4 }, sayAll: true,
    phases: (o) => [ph('in', o.tempo), ph('hold', o.tempo), ph('out', o.tempo), ph('hold2', o.tempo)] },
  { id: '478', n: 9, name: 'Oddech 4-7-8', src: 'propozycja', goal: 'Szybkie uspokojenie i zasypianie.', kind: 'pattern', opts: { cycles: [4, 6, 8] }, def: { cycles: 4 }, sayAll: true,
    phases: () => [ph('in', 4, { t: 'Wdech nosem' }), ph('hold', 7), ph('out', 8, { t: 'Wydech ustami z szumem' })] },
  { id: 'rez', n: 10, name: 'Oddech rezonansowy', src: 'propozycja', goal: 'Równowaga układu nerwowego i wyższe HRV. Tempo 5 s to rytm pięciosekundowy Brulé.', kind: 'pattern', opts: { min: [5, 10, 15, 20], tempo: [5, 5.5, 6] }, def: { min: 10, tempo: 5.5 },
    phases: (o) => [ph('in', o.tempo), ph('out', o.tempo)] },
  { id: 'sigh', n: 11, name: 'Westchnienie fizjologiczne', src: 'propozycja', goal: 'Najszybszy spadek stresu: dwa wdechy nosem i długi wydech.', kind: 'pattern', opts: { cycles: [3, 10, 30] }, def: { cycles: 3 }, sayAll: true,
    phases: () => [ph('in', 2, { sc: 1.0, t: 'Długi wdech nosem' }), ph('in', 1, { sc: 1.2, say: 'Again', t: 'Dopełnij krótkim wdechem' }), ph('out', 6, { t: 'Długi wydech ustami' })] },
  { id: 'nadi', n: 12, name: 'Oddech naprzemienny', src: 'propozycja', goal: 'Równowaga i skupienie przed pracą lub medytacją.', kind: 'pattern', opts: { cycles: [5, 10, 15] }, def: { cycles: 10 }, sayAll: true,
    phases: () => [ph('in', 4, { say: 'Left in', t: 'Wdech lewą dziurką', side: 'L' }), ph('out', 6, { say: 'Right out', t: 'Wydech prawą dziurką', side: 'P' }), ph('in', 4, { say: 'Right in', t: 'Wdech prawą dziurką', side: 'P' }), ph('out', 6, { say: 'Left out', t: 'Wydech lewą dziurką', side: 'L' })] },
  { id: 'bolt', n: 13, name: 'Test BOLT', src: 'propozycja', goal: 'Pomiar tolerancji CO₂. Najlepiej rano, raz dziennie.', kind: 'bolt' }
];
// w każdej technice ostatnia opcja w wierszu to „Własne” z polem do wpisania
TECH.forEach((t) => Object.keys(t.opts || {}).forEach((k) => { const L = t.opts[k]; if (!L.includes('own')) L[L.length - 1] = 'own'; }));
// krótkie notatki: kto stworzył, co daje, na co najlepsze
const NOTES = {
  wh: { by: 'Wim Hof', for: ['energia', 'odporność', 'zimno'], txt: 'Holenderski „Iceman”. Seria głębokich oddechów, potem zatrzymanie po wydechu i krótki wdech z wstrzymaniem. Daje zastrzyk energii i czujności, uczy spokoju w stresie i zimnie. W badaniu Radboud (2014) osoby trenujące tę metodę słabiej reagowały na wywołany stan zapalny. Najlepiej rano, na czczo. Nigdy w wodzie ani za kierownicą.' },
  obs: { by: 'Dan Brulé', for: ['uważność', 'relaks'], txt: 'Punkt wyjścia w szkole Brulé: niczego nie zmieniasz, tylko zauważasz wdech, wydech i pauzy. Wycisza myśli i uczy rozpoznawać własny rytm. Dobre na start dnia, przed medytacją lub gdy głowa pracuje za szybko.' },
  sip: { by: 'Dan Brulé', for: ['energia', 'pobudzenie'], txt: 'Trzy krótkie wdechy nosem „na raty” i mocny wydech ustami. Szybko rozbudza, poprawia czujność, pomaga przy popołudniowym spadku energii. Wystarczy kilka cykli.' },
  ciag: { by: 'Dan Brulé (oddech połączony, rebirthing Leonarda Orra)', for: ['głęboki relaks', 'emocje'], txt: 'Wdech i wydech płyną bez przerw, jak koło. Pozwala puścić napięcie i stłumione emocje, prowadzi w głębokie odprężenie. Może dawać mrowienie i zawroty głowy, więc ćwicz siedząc lub leżąc.' },
  r5: { by: 'Dan Brulé', for: ['równowaga', 'sen'], txt: 'Pięć sekund wdechu i pięć wydechu. Synchronizuje serce i oddech.' },
  yawn: { by: 'Dan Brulé', for: ['reset', 'zmęczenie', 'sen'], txt: 'Udawane ziewnięcie szybko zamienia się w prawdziwe. Rozluźnia szczękę i gardło, dotlenia i chłodzi mózg. Świetny reset przy biurku i przed snem.' },
  let: { by: 'Dan Brulé', for: ['stres', 'sen'], txt: 'Naturalny wdech i długi wydech z westchnieniem „haaa”, z opuszczeniem ramion. Przełącza ciało z napięcia w rozluźnienie. Dobre po stresującej rozmowie, po pracy, przed snem.' },
  diaf: { by: 'klasyka jogi i fizjoterapii', for: ['baza', 'relaks', 'sen'], txt: 'Oddech brzuchem, przeponą, a nie górą klatki. Spowalnia oddech i tętno, rozluźnia kark i ramiona. To fundament wszystkich innych technik, warto ćwiczyć codziennie.' },
  box: { by: 'Mark Divine, były Navy SEAL', for: ['skupienie', 'presja', 'panika'], txt: 'Cztery równe boki: wdech, zatrzymanie, wydech, zatrzymanie. Używany przez żołnierzy sił specjalnych, sportowców i ratowników. Uspokaja w kilka minut, ale zostawia jasną głowę. Dobre przed wystąpieniem, egzaminem, ważną rozmową.' },
  '478': { by: 'dr Andrew Weil, na bazie pranajamy', for: ['sen', 'lęk'], txt: 'Wdech 4, zatrzymanie 7, wydech 8. Długi wydech mocno włącza układ przywspółczulny. Najczęściej polecana technika na zasypianie i nocne wybudzenia. Zacznij od 4 cykli.' },
  rez: { by: 'badania HRV, Paul Lehrer i Evgeny Vaschillo', for: ['równowaga', 'HRV', 'stres'], txt: 'Około sześciu oddechów na minutę to rytm, przy którym serce i oddech wchodzą w rezonans. Podnosi zmienność rytmu serca (HRV), obniża ciśnienie i poziom stresu. Najlepiej 10–20 minut codziennie, o stałej porze.' },
  sigh: { by: 'badania Stanford, Andrew Huberman i David Spiegel', for: ['panika', 'stres na już'], txt: 'Dwa wdechy nosem i długi wydech ustami. Najszybszy znany sposób na zbicie stresu w czasie rzeczywistym. W badaniu z 2023 roku 5 minut dziennie poprawiało nastrój bardziej niż medytacja uważności.' },
  nadi: { by: 'joga, Nadi Shodhana', for: ['równowaga', 'skupienie'], txt: 'Oddech naprzemienny przez lewą i prawą dziurkę nosa, z zatykaniem kciukiem i palcem serdecznym. Wycisza, wyrównuje rytm, poprawia koncentrację. Dobre przed pracą wymagającą skupienia i przed medytacją.' },
  bolt: { by: 'Konstantin Butejko, rozwinięty przez Patricka McKeowna', for: ['pomiar', 'postępy'], txt: 'Mierzy, jak długo wytrzymujesz bez oddechu po spokojnym wydechu, do pierwszej chęci wdechu. To miara tolerancji CO₂. Poniżej 20 s jest dużo do poprawy, 25–40 s to dobry poziom, powyżej 40 s świetny. Rób rano, zawsze tak samo.' }
};
function vNote(id) {
  const n = NOTES[id]; if (!n) return '';
  ui.noteOpen = ui.noteOpen || {}; const open = !!ui.noteOpen[id];
  return `<div class="note"><div class="nfor">${n.for.map((f) => `<span>${f}</span>`).join('')}</div>
    <p class="ntxt ${open ? '' : 'clamp'}"><b>${n.by}.</b> ${n.txt}</p>
    <button class="nmore" data-a="note" data-x="${id}">${open ? 'mniej' : 'więcej'}</button></div>`;
}
const techById = (id) => TECH.find((t) => t.id === id) || { id, name: id };
const OWN_LIM = { min: [1, 60], tempo: [2, 15], cycles: [1, 100], count: [1, 20], breaths: [10, 60] };
const OWN_TXT = { min: ['czas w minutach', 'min'], tempo: ['tempo w sekundach', 's'], cycles: ['liczbę powtórzeń', '×'], count: ['liczbę ziewnięć', '×'], breaths: ['liczbę oddechów', '×'] };
const SNDS = [['ocean', 'Ocean'], ['ton', 'Ton'], ['szum', 'Szum']];
function whoRow() {
  if (!D.settings.voice) return '';
  const cur = D.settings.voiceWho || 'm';
  return `<div class="sndrow"><div class="sh">Głos · stuknij, żeby posłuchać</div><div class="chips" style="grid-template-columns:repeat(2,minmax(0,1fr))">${[['m', 'Męski'], ['f', 'Kobiecy']].map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" data-a="who" data-x="${k}" style="font-family:var(--txt);font-size:15px">${n}</button>`).join('')}</div></div>`;
}
function sndRow() {
  if (!D.settings.breathSnd) return '';
  const cur = D.settings.snd === 'fala' || !D.settings.snd ? 'ocean' : D.settings.snd;
  return `<div class="sndrow"><div class="sh">Brzmienie · stuknij, żeby posłuchać</div><div class="chips" style="grid-template-columns:repeat(3,minmax(0,1fr))">${SNDS.map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" data-a="snd" data-x="${k}" style="font-family:var(--txt);font-size:15px">${n}</button>`).join('')}</div></div>`;
}
const OPT_LBL = { min: 'Czas', cycles: 'Powtórzenia', tempo: 'Tempo', count: 'Ziewnięcia' };
const optVal = (k, v) => (k === 'min' ? v + ' min' : k === 'tempo' ? String(v).replace('.', ',') + ' s' : String(v));
function techOpts(t) { D.settings.tech = D.settings.tech || {}; return Object.assign({}, t.def || {}, D.settings.tech[t.id] || {}); }
function techSummary(t) {
  if (t.id === 'wh') { const st = D.settings; return PACES[st.pace] + ' · ' + st.rounds + ' ' + plural(st.rounds, 'runda', 'rundy', 'rund') + ' · ' + st.breaths + ' oddechów'; }
  if (t.kind === 'bolt') { const b = D.sessions.filter((s) => s.type === 'bolt').sort((a, z) => a.at - z.at).pop(); return b ? 'ostatni wynik ' + b.score + ' s' : 'jeszcze bez wyniku'; }
  const o = techOpts(t);
  if (t.kind === 'pattern') { const p = t.phases(o).map((x) => String(x.s).replace('.', ',')).join('-'); return p + ' s · ' + (o.min ? o.min + ' min' : o.cycles + ' ' + plural(o.cycles, 'raz', 'razy', 'razy')); }
  if (t.kind === 'free') return o.min + ' min';
  return o.count + ' ' + plural(o.count, 'ziewnięcie', 'ziewnięcia', 'ziewnięć');
}

// ---------- przebieg techniki ----------
let G = null;
const GT = [];
const gLater = (fn, ms) => GT.push(setTimeout(fn, ms));
const gClear = () => { while (GT.length) clearTimeout(GT.pop()); };
let gTick = null;
const gStopTick = () => { if (gTick) { clearInterval(gTick); gTick = null; } };

const GR = {
  start(id) {
    const t = techById(id), o = techOpts(t);
    AU.unlock(); gClear(); gStopTick();
    G = { t, o, startedAt: Date.now(), cycle: 0, i: -1, count: 0, note: '', state: 'run' };
    if (t.kind === 'pattern') { G.phases = t.phases(o); G.total = o.cycles || 0; G.endAt = o.min ? Date.now() + o.min * 60000 + 3000 : 0; }
    if (t.kind === 'free') G.endAt = Date.now() + o.min * 60000 + 2500;
    if (t.kind === 'bolt') G.state = 'ready';
    ui.screen = 'run'; render(); keepAwake(true);
    if (t.kind === 'pattern') { AU.say(t.id === '478' ? 'Exhale completely.' : "Let's begin."); gLater(() => GR.next(), t.id === '478' ? 3500 : 2200); }
    if (t.kind === 'free') { AU.say(t.intro); GR.tick(); }
    if (t.kind === 'tap') AU.say('Yawn');
    if (t.kind === 'bolt') AU.say('Breathe in, and out, normally.');
  },
  tick() { gStopTick(); gTick = setInterval(() => { if (!G) return gStopTick(); if (G.t.kind === 'free' && Date.now() >= G.endAt) return GR.finish(); paintG(); }, 200); },
  next() {
    if (!G) return;
    G.i += 1;
    if (G.i >= G.phases.length) G.i = 0;
    if (G.i === 0) {
      // nowy cykl: czy kończymy?
      if ((G.total && G.cycle >= G.total) || (G.endAt && Date.now() >= G.endAt - 1500)) return GR.finish();
      G.cycle += 1;
    }
    const p = G.phases[G.i], d = PH_DEF[p.k];
    G.phaseEnd = Date.now() + p.s * 1000;
    const speak = G.t.sayAll || G.cycle <= 3 || (G.total && G.total <= 10);
    const left = G.total ? G.total - G.cycle : 0;
    if (G.i === 0 && G.total >= 8 && left === 4) AU.say('Five more');
    else if (speak && D.settings.voice) { if (G.said !== G.i + ':' + G.cycle) AU.say(p.say || d.say); }
    else AU.tone();
    if (d.up !== undefined) AU.breath(p.s, d.up);
    paintG(); if (!gTick) GR.tick();
    // lektor startuje z opóźnieniem, więc następną komendę podajemy 0,3 s wcześniej
    const ni = (G.i + 1) % G.phases.length, nc = ni === 0 ? G.cycle + 1 : G.cycle, np = G.phases[ni];
    const nextSpoken = D.settings.voice && (G.t.sayAll || nc <= 3 || (G.total && G.total <= 10)) && !(ni === 0 && ((G.total && nc > G.total) || (G.total >= 8 && G.total - nc === 4)));
    if (nextSpoken && p.s > 0.9) gLater(() => { if (!G || (G.endAt && ni === 0 && Date.now() >= G.endAt - 1800)) return; G.said = ni + ':' + nc; AU.say(np.say || PH_DEF[np.k].say); }, p.s * 1000 - AU.lead() * 1000);
    gLater(() => GR.next(), p.s * 1000);
  },
  tap() {
    if (!G) return;
    const k = G.t.kind;
    if (k === 'tap') { G.count += 1; AU.tone(); if (G.count >= G.o.count) return GR.finish(); AU.say('Yawn'); paintG(); }
    if (k === 'bolt') {
      if (G.state === 'ready') { G.state = 'hold'; G.boltStart = Date.now(); AU.ping(); AU.say('Hold'); render(); GR.tick(); }
      else if (G.state === 'hold') { gStopTick(); G.score = Math.round((Date.now() - G.boltStart) / 1000); AU.say('Breathe'); GR.finish(); }
    }
  },
  finish() {
    gClear(); gStopTick(); keepAwake(false);
    if (!G) return;
    G.durSec = Math.round((Date.now() - G.startedAt) / 1000);
    if (G.t.kind !== 'bolt') { AU.say('Done'); AU.gong(); }
    G.state = 'done'; ui.screen = 'done'; render();
  },
  stop() {
    gClear(); gStopTick(); AU.hush(); keepAwake(false);
    if (!G) return;
    const enough = G.t.kind === 'bolt' ? false : (Date.now() - G.startedAt) > 20000 || G.count > 0;
    if (enough) { G.durSec = Math.round((Date.now() - G.startedAt) / 1000); G.state = 'done'; ui.screen = 'done'; }
    else { ui.screen = 'tech'; G = null; }
    render();
  },
  save() {
    if (!G) return;
    const base = { id: uid(), date: iso(new Date(G.startedAt)), at: G.startedAt, type: G.t.id, durSec: G.durSec || 0, note: (G.note || '').trim() };
    if (G.t.kind === 'pattern') Object.assign(base, { cycles: G.cycle, opts: G.o });
    if (G.t.kind === 'tap') base.cycles = G.count;
    if (G.t.kind === 'bolt') Object.assign(base, { score: G.score, durSec: 0 });
    D.sessions.push(base); persist(); G = null; ui.screen = 'results'; ui.calY = new Date().getFullYear(); ui.calM = new Date().getMonth(); toast('Zapisano.');
  }
};

function paintG() {
  if (!G || ui.screen !== 'run') return;
  const big = $('#big'), orb = $('#orb'), ring = $('#ring'), ti = $('#ti'), tag = $('#tag'), meta = $('#meta');
  if (!big) return;
  const k = G.t.kind;
  let sc = 1, dur = 1, txt = '';
  if (k === 'pattern') {
    if (G.i < 0) { txt = '·'; ti.textContent = 'Przygotuj się'; tag.textContent = 'Start'; sc = 0.85; }
    else {
      const p = G.phases[G.i], d = PH_DEF[p.k];
      txt = String(Math.max(1, Math.ceil((G.phaseEnd - Date.now()) / 1000)));
      tag.textContent = d.tag + (p.side ? ' · ' + (p.side === 'L' ? 'lewa' : 'prawa') : '');
      ti.textContent = p.t || d.title; sc = p.sc || d.sc; dur = p.s;
    }
    meta.textContent = G.total ? 'Cykl ' + Math.max(1, G.cycle) + ' / ' + G.total : 'Zostało ' + mmss(Math.max(0, (G.endAt - Date.now()) / 1000));
  } else if (k === 'free') {
    txt = mmss(Math.max(0, (G.endAt - 2500 - Date.now()) / 1000)); sc = 1; meta.textContent = 'Obserwacja';
  } else if (k === 'tap') {
    txt = G.count + '/' + G.o.count; sc = G.count % 2 ? 1.12 : 0.9; dur = 0.8; meta.textContent = 'Ziewanie';
  } else if (k === 'bolt') {
    txt = G.state === 'hold' ? String(Math.round((Date.now() - G.boltStart) / 1000)) : 'Start';
    sc = G.state === 'hold' ? 0.85 : 1; meta.textContent = 'Test BOLT';
  }
  big.textContent = txt;
  [orb, ring].forEach((el) => { el.style.transitionDuration = dur + 's'; el.style.transform = 'scale(' + sc + ')'; });
}

// ---------- widoki technik ----------
const TOP4 = [['wh', 'energia'], ['sigh', 'szybko na stres'], ['box', 'skupienie'], ['478', 'sen']];
const GROUPS = [
  { id: 'energia', name: 'Energia', items: ['sip', 'ciag'] },
  { id: 'relaks', name: 'Relaks', items: ['let', 'yawn', 'diaf'] },
  { id: 'rownowaga', name: 'Równowaga', items: ['rez', 'nadi', 'obs'] }
];
function vTechList() {
  ui.groups = ui.groups || {};
  const tiles = TOP4.map(([id, why]) => { const t = techById(id); return `<button class="t4 ${id === 'wh' ? 'main' : ''}" data-a="openTech" data-x="${id}">
    <div class="orbi"></div><div class="why">${why}</div><b>${t.name}</b><span>${techSummary(t)}</span></button>`; }).join('');
  const groups = GROUPS.map((g) => { const open = !!ui.groups[g.id]; return `<div class="grp">
    <button class="gh" data-a="grp" data-x="${g.id}" aria-expanded="${open}"><b>${g.name}</b><span>${g.items.map((i) => techById(i).name).join(' · ')}</span><svg class="chev ${open ? 'up' : ''}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2DD4BF" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    ${open ? g.items.map((i) => { const t = techById(i); return `<button class="tli" data-a="openTech" data-x="${i}"><div class="m"><b>${t.name}</b><span>${techSummary(t)}</span></div>${IC.next}</button>`; }).join('') : ''}</div>`; }).join('');
  const bolt = techById('bolt');
  return `<div class="t4grid">${tiles}</div>
    <div class="eyebrow" style="margin-top:6px">Więcej technik</div>
    <div class="grps">${groups}</div>
    <button class="boltbtn" data-a="openTech" data-x="bolt"><div class="m"><b>Test BOLT</b><span>${techSummary(bolt)}</span></div>${IC.next}</button>`;
}

function vTech() {
  const t = techById(ui.tech), o = techOpts(t), st = D.settings;
  const tog = (key, label, hint) => `<button class="tog" data-a="toggle" data-x="${key}" role="switch" aria-checked="${st[key]}"><div><div class="lbl" style="font-size:15px">${label}</div><div class="h">${hint}</div></div><div class="sw ${st[key] ? 'on' : ''}"></div></button>`;
  const optRows = Object.keys(t.opts || {}).map((k) => {
    const L = t.opts[k], hasOwn = L.includes('own'), own = hasOwn && (o[k + 'Own'] || !L.includes(o[k]));
    const chip = (v) => v === 'own'
      ? `<button class="${own ? 'on' : ''}" data-a="topt" data-x="${k}:own" style="${own ? '' : 'font-family:var(--txt);font-size:15px'}">${own ? optVal(k, o[k]) : 'Własne'}</button>`
      : `<button class="${!own && o[k] === v ? 'on' : ''}" data-a="topt" data-x="${k}:${v}">${optVal(k, v)}</button>`;
    const input = own ? `<label class="ownin"><span>Wpisz ${OWN_TXT[k][0]}</span><input type="text" inputmode="${k === 'tempo' ? 'decimal' : 'numeric'}" data-own="${k}" value="${String(o[k]).replace('.', ',')}" aria-label="${OPT_LBL[k]}"><em>${OWN_TXT[k][1]}</em></label>` : '';
    return `<div><div class="lbl">${OPT_LBL[k]}</div><div class="chips" style="grid-template-columns:repeat(${L.length},minmax(0,1fr))">${L.map(chip).join('')}</div>${input}</div>`;
  }).join('');
  let how = '';
  if (t.kind === 'pattern') how = t.phases(o).map((p) => `<div class="step"><span class="num">${String(p.s).replace('.', ',')} s</span>${esc(p.t || PH_DEF[p.k].title)}</div>`).join('');
  if (t.kind === 'free') how = '<div class="step"><span class="num">∞</span>Oddychaj naturalnie. Zauważaj wdech, wydech i pauzy, niczego nie zmieniaj.</div>';
  if (t.kind === 'tap') how = '<div class="step"><span class="num">1</span>Otwórz szeroko usta i udawaj ziewnięcie, aż przyjdzie prawdziwe.</div><div class="step"><span class="num">2</span>Po każdym ziewnięciu stuknij w koło.</div>';
  if (t.kind === 'bolt') how = '<div class="step"><span class="num">1</span>Usiądź spokojnie. Normalny wdech i normalny wydech nosem.</div><div class="step"><span class="num">2</span>Zatkaj nos palcami i stuknij w koło, żeby włączyć stoper.</div><div class="step"><span class="num">3</span>Stuknij ponownie przy pierwszej wyraźnej chęci oddechu. To nie test wytrzymałości.</div>';
  return `<div class="top"><button class="iconbtn" data-a="go" data-x="home" aria-label="Wstecz">${IC.back}</button><div class="ttl">${t.name}</div></div>
  <div class="pad" style="padding-top:8px;flex:1">
    <div class="sub" style="font-size:15px;line-height:1.5;color:var(--ink2)">${t.goal}</div>
    ${vNote(t.id)}
    <div class="card" style="padding:6px 16px"><div class="eyebrow" style="margin:10px 0 4px">Przebieg</div>${how}</div>
    ${optRows}
    <div class="group">
      ${tog('voice', 'Lektor (angielski)', t.kind === 'pattern' ? '„In”, „Hold”, „Out”' : 'krótkie komendy')}${whoRow()}
      ${t.kind === 'pattern' ? tog('breathSnd', 'Dźwięk oddechu', 'wdech i wydech') + sndRow() : ''}
      ${tog('gong', 'Ton i gong', 'zmiana fazy i koniec')}
    </div>
    ${t.warn ? `<div class="warn">${IC.warn}<span>Może dawać mrowienie i zawroty głowy. Ćwicz siedząc lub leżąc, nigdy w wodzie ani za kierownicą.</span></div>` : ''}
  </div>
  <div class="foot"><button class="cta" data-a="techStart" data-x="${t.id}">Start</button></div>`;
}

function vRun() {
  const t = G.t;
  const bolt = t.kind === 'bolt';
  const P = bolt ? { fill: 'radial-gradient(circle at 40% 35%,#2B4A6E 0%,#1A3556 60%,#12294A 100%)', ring: '#7DD3FC', halo: 'rgba(125,211,252,.25)', ink: '#F4FBFD', size: G.state === 'hold' ? '92px' : '40px' }
    : { fill: 'radial-gradient(circle at 40% 35%,#5EEAD4 0%,#14B8A6 45%,#0F5E6B 100%)', ring: '#2DD4BF', halo: 'rgba(45,212,191,.35)', ink: '#062A2E', size: t.kind === 'free' ? '56px' : '84px' };
  const tag = bolt ? (G.state === 'hold' ? 'Trzymaj' : 'Przygotuj się') : t.kind === 'tap' ? 'Ziewaj' : t.kind === 'free' ? 'Obserwuj' : 'Start';
  const title = bolt ? (G.state === 'hold' ? 'Stuknij przy pierwszej chęci oddechu' : 'Wydech nosem, zatkaj nos i stuknij') : t.kind === 'tap' ? 'Udawaj ziewnięcie, aż przyjdzie prawdziwe' : t.title || 'Przygotuj się';
  const hint = bolt ? 'Jedno stuknięcie w koło.' : t.kind === 'tap' ? 'Stuknij w koło po każdym ziewnięciu.' : 'Możesz zamknąć oczy i słuchać lektora.';
  return `<div class="sess">
    <div class="shead"><div style="width:88px"></div><div class="r" id="meta">${t.name}</div><button class="endbtn" data-a="techStop">Zakończ</button></div>
    <div class="phase"><div class="tag" id="tag" style="color:${P.ring}">${tag}</div><div class="ti" id="ti">${title}</div></div>
    <button class="stage" id="stage" aria-label="${esc(hint)}">
      <div class="halo" style="background:radial-gradient(circle,${P.halo} 0%,rgba(11,30,51,0) 70%)"></div>
      <div class="ring" id="ring" style="border-color:${P.ring}"></div>
      <div class="orb" id="orb" style="background:${P.fill}"></div>
      <div class="bignum ${t.kind === 'free' || (bolt && G.state === 'hold') ? 'tab' : ''}" id="big" style="color:${P.ink};font-size:${P.size}"></div>
    </button>
    <div class="hint">${hint}</div>
  </div>`;
}

function boltLabel(s) { return s < 10 ? 'słabo, dużo do zyskania' : s < 20 ? 'poniżej przeciętnej' : s < 30 ? 'przeciętnie' : s < 40 ? 'dobrze' : 'cel osiągnięty'; }

function vDone() {
  const t = G.t, bolt = t.kind === 'bolt';
  const prev = D.sessions.filter((s) => s.type === 'bolt').sort((a, z) => a.at - z.at).pop();
  const stats = bolt
    ? `<div class="card center"><div class="num" style="font-size:84px;font-weight:700;line-height:1">${G.score}<span style="font-size:28px"> s</span></div><div class="eyebrow" style="margin-top:8px;color:var(--acc)">${boltLabel(G.score)}</div>${prev ? `<div class="sub" style="margin-top:10px">Poprzednio ${prev.score} s, ${dateLabel(prev.date)}</div>` : ''}<div class="small" style="margin-top:10px">Poniżej 10 s słabo, 20 s przeciętnie, 40 s cel.</div></div>`
    : `<div class="tiles t2"><div class="tile"><div class="k">Czas</div><div class="v">${mmss(G.durSec || 0)}</div></div><div class="tile"><div class="k">${t.kind === 'tap' ? 'Ziewnięcia' : t.kind === 'free' ? 'Technika' : 'Cykle'}</div><div class="v" style="${t.kind === 'free' ? 'font-size:18px;padding-top:8px' : ''}">${t.kind === 'tap' ? G.count : t.kind === 'free' ? 'obserwacja' : G.cycle}</div></div></div>`;
  return `<div class="pad" style="padding-top:calc(40px + var(--safe-t));flex:1">
    <div class="center"><div class="eyebrow" style="color:var(--acc)">${t.name}</div><h2 class="done">${bolt ? 'Twój wynik.' : 'Dobra robota.'}</h2></div>
    ${stats}
    <label class="field">Notatka<input id="gnote" type="text" value="${esc(G.note)}" placeholder="np. rano, przed pracą" maxlength="140"></label>
  </div>
  <div class="foot"><button class="ghost" data-a="techAgain">Jeszcze raz</button><button class="cta" data-a="techSave">Zapisz</button></div>`;
}
