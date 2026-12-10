/* TMUA Prep — single page app. Works straight from the folder (file://). */
(() => {
'use strict';
const META = window.TMUA_META || {questions:[],sources:[],topics:[],chunks:0,scores:{}};
const NOTES = window.TMUA_NOTES || [];
const LIB = window.TMUA_LIBRARY || [];
const LET = 'ABCDEFGHIJ';
const Q = META.questions, QBY = {}; Q.forEach(q => QBY[q.id] = q);
const SRC = META.sources;
const TOPIC = Object.fromEntries(META.topics);
const TOPIC_KEYS = META.topics.map(t => t[0]);
const TOPIC_GLYPH = {logic:'⇒',proof:'∎',integration:'∫',differentiation:'d/dx',trig:'θ',explog:'log',sequences:'Σ',coord:'(x,y)',graphs:'f(x)',algebra:'x²',counting:'ⁿCᵣ'};
const TOPIC_ICON = Object.fromEntries(Object.entries(TOPIC_GLYPH).map(([k, g]) => [k, `<i class="glyph">${g}</i>`]));
const DIFF = {1:'Early',2:'Middle',3:'Late'};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), x = s % 60; return `${m}:${String(x).padStart(2, '0')}`; };
const today = () => new Date().toISOString().slice(0, 10);
const nopts = q => q.o >= 3 ? q.o : (q.a && LET.indexOf(q.a) >= 8 ? LET.indexOf(q.a) + 1 : 8);
const srcName = q => SRC[q.s] ? SRC[q.s].name : 'Unknown';
const srcGroup = q => SRC[q.s] ? SRC[q.s].group : '';

/* ---------------- storage ---------------- */
const Store = {
  key: 'tmua-prep-v1', d: null,
  load() {
    try { this.d = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.d = {}; }
    const d = this.d;
    d.att ||= {}; d.mocks ||= []; d.flags ||= {}; d.days ||= {}; d.reports ||= {};
    d.settings ||= {examDate: '2027-01-08', name: ''};
    return d;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { toast('Could not save progress in this browser.'); } }
};
const S = Store.load();
function recordAttempt(qid, choice, secs, mode) {
  const q = QBY[qid]; if (!q || !q.a) return;
  (S.att[qid] ||= []).push({c: choice || '', ok: choice === q.a ? 1 : 0, t: Math.round(secs || 0), ts: Date.now(), m: mode});
  S.days[today()] = (S.days[today()] || 0) + 1;
}
const lastAtt = id => { const a = S.att[id]; return a && a[a.length - 1]; };
const statusOf = id => { const l = lastAtt(id); return !l ? 'new' : (l.ok ? 'ok' : 'bad'); };
const usable = q => q.a && !S.reports[q.id];

/* ---------------- image chunks ---------------- */
const IMG = {}; const CH = {};
window.TMUA_CHUNK = (i, obj) => { Object.assign(IMG, obj); if (CH[i]) CH[i].res(); };
function loadChunk(i) {
  if (CH[i]) return CH[i].p;
  let res; const p = new Promise(r => res = r); CH[i] = {p, res};
  const s = document.createElement('script');
  s.src = `bank/chunk${String(i).padStart(3, '0')}.js`;
  s.onerror = () => { res(); toast('Could not load question images. Keep the "bank" folder next to index.html.'); };
  document.head.appendChild(s);
  return p;
}
async function imgFor(q) { await loadChunk(q.c); return IMG[q.id]; }
function prefetch(ids) { [...new Set(ids.map(id => QBY[id] && QBY[id].c).filter(c => c !== undefined))].forEach(loadChunk); }
async function fillImg(el, q) {
  el.innerHTML = '<div class="skeleton"></div>';
  const src = await imgFor(q);
  if (!el.isConnected) return;
  el.innerHTML = src ? `<img alt="Question" src="${src}" width="${q.w}" style="max-width:min(100%,${Math.round(q.w / 1.25)}px)">` : '<div class="empty">Image missing</div>';
}

/* ---------------- ui helpers ---------------- */
function toast(msg, ms = 2600) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s,transform .3s'; t.style.opacity = 0; t.style.transform = 'translateY(8px)'; setTimeout(() => t.remove(), 300); }, ms);
}
function modal(title, body, onMount) {
  const b = document.createElement('div'); b.className = 'modal-back';
  b.innerHTML = `<div class="modal"><div class="modal-h"><h3 style="margin:0;flex:1">${title}</h3><button class="btn sm ghost" data-x>Close</button></div><div class="modal-b">${body}</div></div>`;
  const close = () => { b.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(b); onMount && onMount(b, close); return close;
}
function confirmBox(title, html, yes = 'Confirm') {
  return new Promise(res => {
    const close = modal(title, `${html}<div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-no>Cancel</button><button class="btn primary" data-yes>${yes}</button></div>`, b => {
      $('[data-yes]', b).onclick = () => { close(); res(true); };
      $('[data-no]', b).onclick = () => { close(); res(false); };
    });
  });
}
function countUp(root = document) {
  $$('[data-count]', root).forEach(el => {
    const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), dur = 900, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (target * e).toFixed(dec) + (el.dataset.suf || ''); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  requestAnimationFrame(() => setTimeout(() => { $$('[data-w]', root).forEach(el => el.style.width = el.dataset.w + '%'); $$('[data-p]', root).forEach(el => animRing(el, +el.dataset.p)); }, 60));
}
function animRing(el, p) { const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); el.style.setProperty('--p', (p * e).toFixed(1)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#5b5bf6', '#8b5cf6', '#13b5a3', '#f59e0b', '#ef4466', '#12a26f'];
  const P = Array.from({length: 160}, () => ({x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: rnd(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3}));
  let f = 0; const tick = () => { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 170) requestAnimationFrame(tick); else c.remove(); };
  tick();
}
function estScore(raw, total, conv) {
  const tabs = META.scores || {}; const t = tabs[conv] || tabs.avg; if (!t) return null;
  if (total === 40) return t.ov[raw];
  if (total === 20) return t[conv && conv.p ? conv.p : 'p1'] ? t.p1[raw] : t.p1[raw];
  const r = Math.round(raw / total * 20); return t.p1[Math.max(0, Math.min(20, r))];
}
function estFor(paperKey, raw, total, year) {
  const tabs = META.scores || {}; const t = tabs[year] || tabs.avg; if (!t || !total) return null;
  if (total === 40 && paperKey === 'full') return t.ov[raw];
  const tab = paperKey === 'p2' ? t.p2 : t.p1;
  return tab[Math.max(0, Math.min(20, Math.round(raw / total * 20)))];
}

/* ---------------- stats helpers ---------------- */
function overall() {
  let n = 0, ok = 0, t = 0; const topic = {}; const seen = new Set();
  for (const [id, arr] of Object.entries(S.att)) {
    const q = QBY[id]; if (!q) continue; seen.add(id);
    for (const a of arr) { n++; ok += a.ok; t += a.t; const k = q.t; (topic[k] ||= {n: 0, ok: 0}); topic[k].n++; topic[k].ok += a.ok; }
  }
  const streak = (() => { let s = 0; const d = new Date(); for (;;) { const k = d.toISOString().slice(0, 10); if (S.days[k]) { s++; d.setDate(d.getDate() - 1); } else if (s === 0 && k === today()) { d.setDate(d.getDate() - 1); } else break; } return s; })();
  return {n, ok, acc: n ? ok / n : 0, avgT: n ? t / n : 0, topic, seen: seen.size, streak};
}
const usableQ = Q.filter(q => q.a);

/* ---------------- router ---------------- */
const routes = {};
let cleanup = null;
function go(h) { location.hash = h; }
function render() {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  const [, page = 'home', ...rest] = (location.hash || '#/home').split('/');
  const fn = routes[page] || routes.home;
  $$('.nav-links a').forEach(a => a.classList.toggle('on', a.dataset.r === page || (page === 'exam' && a.dataset.r === 'mock') || (page === 'results' && a.dataset.r === 'mock')));
  $('.nav-links').classList.remove('open');
  const main = $('main'); main.innerHTML = ''; const pg = document.createElement('div'); pg.className = 'page'; main.appendChild(pg);
  window.scrollTo({top: 0, behavior: 'instant' in window ? 'instant' : 'auto'});
  fn(pg, rest);
  countUp(pg);
}
window.addEventListener('hashchange', render);

/* ================================================================ HOME */
const TIPS = [
  'No negative marking: never leave a TMUA answer blank.',
  'Paper 1 averages 3 min 45 s per question. If you are past 5 minutes, flag it and move on.',
  'Check options by substitution: plugging x = 0, 1 or −1 into the choices kills wrong answers fast.',
  '"A is necessary for B" means B ⇒ A. Write the arrow before you think.',
  'For "which must be true" questions, one counterexample removes an option.',
  'The contrapositive of P ⇒ Q is ¬Q ⇒ ¬P, and it is always equivalent.',
  'Sketch every graph question. A 10-second sketch beats a minute of algebra.',
  'Sum of a GP to infinity needs |r| < 1. Examiners love to test that condition.',
  'In "error in the proof" questions, look for division by something that might be zero.',
  'Discriminant: b² − 4ac > 0 two roots, = 0 one repeated root, < 0 none.',
  'log rules only work for positive arguments. Check the domain at the end.',
  'Before integrating a modulus or piecewise function, split the interval at the turning points.'
];
routes.home = (el) => {
  const o = overall();
  const last = S.mocks.slice(-1)[0];
  const ex = new Date(S.settings.examDate + 'T09:00:00');
  const days = Math.max(0, Math.ceil((ex - Date.now()) / 864e5));
  const nSrc = new Set(usableQ.map(q => q.s)).size;
  const nOff = usableQ.filter(q => srcGroup(q) === 'Official').length;
  const weakest = Object.entries(o.topic).filter(([, v]) => v.n >= 3).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0];
  const demo = [[1, 2], [2, 0], [3, 4], [4, 1], [5, 6], [6, 3], [7, 2], [8, 5], [9, 0], [10, 7]];
  el.innerHTML = `
  <section class="hero">
    <div>
      <h1>Twenty questions. Seventy-five minutes. No calculator.</h1>
      <p class="lead">Practise for the TMUA with ${usableQ.length.toLocaleString()} marked questions from ${nSrc} papers, including all ${Math.round(nOff / 20)} official papers. Sit timed mocks on a real answer sheet, drill single topics, and see your score on the 1.0 to 9.0 scale.</p>
      <div class="hero-actions">
        <a class="btn primary lg" href="#/mock">Start a mock</a>
        <button class="btn lg" id="daily">Do today's 10 questions</button>
        <a class="btn ghost lg" href="#/notes">Read the notes</a>
      </div>
      <p class="when">${days > 0 ? `Your TMUA is on ${ex.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}, <b>${days}</b> day${days === 1 ? '' : 's'} away.` : 'Set your test date to see a countdown.'} <a href="#/settings">Change date</a></p>
    </div>
    <div class="sheet-demo" aria-hidden="true">
      <div class="hd"><span>Paper 1 answer sheet</span><span>${last ? `Last mock ${last.raw}/${last.total}` : 'Use a soft pencil'}</span></div>
      ${demo.map(([n, f], i) => `<div class="as-line"><span class="n">${n}</span>${'ABCDEFGH'.split('').map((L, j) => `<span class="loz ${j === f ? 'fill' : ''}" style="--d:${(0.35 + i * 0.16).toFixed(2)}s">${L}</span>`).join('')}</div>`).join('')}
    </div>
  </section>
  <div class="figures">
    <div><div class="v" data-count="${o.n}">0</div><div class="k">questions answered</div></div>
    <div><div class="v"><span data-count="${Math.round(o.acc * 100)}" data-suf="%">0</span></div><div class="k">answered correctly</div></div>
    <div><div class="v" data-count="${S.mocks.length}">0</div><div class="k">mocks completed</div></div>
    <div><div class="v" data-count="${o.streak}">0</div><div class="k">day${o.streak === 1 ? '' : 's'} in a row</div></div>
  </div>
  <div class="section-head"><h2>Ways to practise</h2></div>
  <div class="contents cols2">
    ${modeCard('#/mock', '75′', 'Full mock exam', 'Paper 1 then Paper 2, 20 questions and 75 minutes each, with the real difficulty curve.', '2 × 75 min')}
    ${modeCard('#/mock/official', '2017', 'Official past papers', 'Every official paper from 2017 to 2023 plus the specimen, with the real answer keys.', `${Math.round(nOff / 20)} papers`)}
    ${modeCard('#/practice', 'Σ', 'Topic drills', 'Choose topics and difficulty. You see the right answer straight after each question.', `${TOPIC_KEYS.length} topics`)}
    ${modeCard('#/practice/mistakes', '✗', 'Mistakes', 'Questions you got wrong come back here until you get them right.', `${Object.keys(S.att).filter(id => statusOf(id) === 'bad').length} waiting`)}
    ${modeCard('#/bank', 'Q', 'Question bank', `Search all ${Q.length.toLocaleString()} questions by text, topic or source.`, '')}
    ${modeCard('#/notes', '∫', 'Notes and formulas', 'Short notes for every Paper 1 topic, logic and proof for Paper 2, and exam strategy.', `${NOTES.length} sections`)}
  </div>
  <div class="grid g2" style="margin-top:34px">
    <div class="card"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">Topics</h3><a href="#/stats" class="small">See all progress</a></div><div id="mastery" style="margin-top:12px"></div></div>
    <div class="card"><h3>Suggested next</h3>${nextSteps(o, weakest)}</div>
  </div>`;
  const m = $('#mastery', el);
  m.innerHTML = TOPIC_KEYS.map(k => { const v = o.topic[k]; const pct = v ? Math.round(v.ok / v.n * 100) : 0; return `<div class="hbar"><span>${TOPIC_ICON[k]} ${TOPIC[k]}</span><div class="bar"><i data-w="${pct}"></i></div><span class="small muted">${v ? pct + '%' : 'none yet'}</span></div>`; }).join('');
  $('#daily', el).onclick = () => startPractice({daily: true});
};
function statCard(_i, _b, v, k, suf = '') { return `<div><div class="v"><span data-count="${v}" data-suf="${suf}">0</span></div><div class="k">${k}</div></div>`; }
function modeCard(href, gl, t, d, meta) { return `<a href="${href}"><span class="gl">${gl}</span><span><h3>${t}</h3><p>${d}</p></span><span class="meta">${meta || ''}</span></a>`; }
function nextSteps(o, weakest) {
  const items = [];
  if (!S.mocks.length) items.push(['Sit a baseline mock', 'One timed paper shows where you stand.', '#/mock']);
  if (weakest) items.push([`Drill ${TOPIC[weakest[0]]}`, `Your weakest topic so far, at ${Math.round(weakest[1].ok / weakest[1].n * 100)}%.`, `#/practice/topic/${weakest[0]}`]);
  const wrong = Object.keys(S.att).filter(id => statusOf(id) === 'bad').length;
  if (wrong) items.push([`Redo ${wrong} mistake${wrong === 1 ? '' : 's'}`, 'Try the questions you got wrong again.', '#/practice/mistakes']);
  items.push(['Read the logic notes', 'Paper 2 rewards precise reasoning about statements.', '#/notes/logic']);
  items.push(['Sit an official paper', 'Real papers show the true difficulty curve.', '#/mock/official']);
  return '<div class="contents" style="border:0">' + items.slice(0, 4).map(([t, d, h]) => `<a href="${h}" style="grid-template-columns:28px minmax(0,1fr);padding:12px 0"><span class="gl" style="font-size:1rem">○</span><span><h3 style="font-size:1.02rem">${t}</h3><p>${d}</p></span></a>`).join('') + '</div>';
}

/* ================================================================ MOCK SETUP */
const officialPapers = () => {
  const out = {};
  SRC.forEach((s, i) => { if (s.group !== 'Official') return; const m = s.name.match(/TMUA (.+) Paper (\d)/); if (!m) return; (out[m[1]] ||= {})[m[2]] = i; });
  return out;
};
const qsOfSource = (si, paper) => Q.filter(q => q.s === si && (!paper || q.p === paper)).sort((a, b) => a.n - b.n);
routes.mock = (el, rest) => {
  const tab = rest[0] || 'smart';
  const resumable = S.session && S.session.papers ? S.session : null;
  el.innerHTML = `
  <div class="section-head" style="margin-top:0"><div><h2>Mock exams</h2><p class="muted" style="margin:0">Each paper is 75 minutes with no calculator. Wrong answers lose no marks, so answer every question.</p></div>
  <div class="seg" id="tabs">${[['smart', 'Built for you'], ['official', 'Official papers'], ['community', 'Community papers'], ['custom', 'Custom set']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  ${resumable ? `<div class="card" style="margin-bottom:16px;display:flex;align-items:center;gap:14px;border-color:#c9c8ff"><div style="flex:1"><b>Unfinished mock: ${esc(resumable.label)}</b><div class="small muted">Paper ${resumable.cur + 1} of ${resumable.papers.length}, ${fmt(resumable.papers[resumable.cur].mins * 60 - resumable.papers[resumable.cur].elapsed)} left</div></div><button class="btn" id="discard">Discard</button><button class="btn primary" onclick="location.hash='#/exam'">Resume</button></div>` : ''}
  <div id="pane"></div>`;
  $$('#tabs button', el).forEach(b => b.onclick = () => go('#/mock/' + b.dataset.t));
  if (resumable) $('#discard', el).onclick = async () => { if (await confirmBox('Discard this mock?', '<p>Your answers so far will be lost.</p>', 'Discard')) { delete S.session; Store.save(); render(); } };
  const pane = $('#pane', el);
  if (tab === 'smart') smartPane(pane);
  else if (tab === 'official') officialPane(pane);
  else if (tab === 'community') communityPane(pane);
  else customPane(pane);
};
function smartPane(pane) {
  const st = {which: 'full', pool: 'community', unseen: true};
  pane.innerHTML = `
  <div class="grid g3" id="which">
    ${[['full', '1 + 2', 'Full TMUA', 'Paper 1 then Paper 2 with a break between them. 40 questions, 2 × 75 min.'], ['p1', '1', 'Paper 1 only', 'Applications of mathematical knowledge. 20 questions, 75 min.'], ['p2', '2', 'Paper 2 only', 'Mathematical reasoning. 20 questions, 75 min.']].map(([k, i, t, d]) => `<div class="card hover mode ${k === st.which ? 'selected' : ''}" data-k="${k}"><div class="ico">${i}</div><h3>${t}</h3><p class="small muted" style="margin:0">${d}</p></div>`).join('')}
  </div>
  <div class="card" style="margin-top:16px">
    <div class="row" style="align-items:center;gap:22px">
      <div><div class="small muted" style="font-weight:700;margin-bottom:6px">Question pool</div><div class="seg" id="pool">${[['community', 'Community + worksheets'], ['all', 'Everything'], ['official', 'Official only']].map(([k, n]) => `<button data-k="${k}" class="${k === st.pool ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <label class="row" style="align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="unseen" checked> Prefer questions I haven't seen</label>
      <div style="margin-left:auto"><button class="btn primary lg" id="go">Start mock</button></div>
    </div>
    <p class="small muted" style="margin:12px 0 0">Smart mocks follow the real paper's difficulty curve, from warm-up questions to hard ones at the end, and spread questions across topics. Keeping official papers out of the pool saves them for full timed runs.</p>
  </div>`;
  $$('#which .mode', pane).forEach(c => c.onclick = () => { st.which = c.dataset.k; $$('#which .mode', pane).forEach(x => x.classList.toggle('selected', x === c)); });
  $$('#pool button', pane).forEach(b => b.onclick = () => { st.pool = b.dataset.k; $$('#pool button', pane).forEach(x => x.classList.toggle('on', x === b)); });
  $('#go', pane).onclick = () => {
    st.unseen = $('#unseen', pane).checked;
    const papers = [];
    const used = new Set();
    for (const p of (st.which === 'full' ? [1, 2] : [st.which === 'p1' ? 1 : 2])) {
      const qids = buildSmart(p, st.pool, st.unseen, used); qids.forEach(i => used.add(i));
      if (qids.length < 10) { toast('Not enough questions match. Try a wider pool.'); return; }
      papers.push({label: `Paper ${p}`, key: 'p' + p, qids, mins: 75});
    }
    startExam({label: st.which === 'full' ? 'Smart mock (full)' : `Smart mock (Paper ${st.which.slice(1)})`, kind: 'smart', year: 'avg', papers});
  };
}
function poolFilter(pool) {
  return q => usable(q) && (pool === 'all' || (pool === 'official' ? srcGroup(q) === 'Official' : srcGroup(q) !== 'Official'));
}
function buildSmart(paper, pool, preferUnseen, exclude = new Set()) {
  let cand = Q.filter(q => q.p === paper && poolFilter(pool)(q) && !exclude.has(q.id));
  // keep image loading light: draw from a handful of chunks when the pool is big
  const chunks = shuffle([...new Set(cand.map(q => q.c))]);
  let limited = []; for (const c of chunks) { limited = limited.concat(cand.filter(q => q.c === c)); if (limited.length > 500 && chunks.indexOf(c) >= 5) break; }
  if (limited.length >= 60) cand = limited;
  const plan = [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3];
  const picked = []; const topicCount = {};
  for (const d of plan) {
    let opts = cand.filter(q => (q.d || 2) === d && !picked.includes(q));
    if (preferUnseen) { const un = opts.filter(q => !S.att[q.id]); if (un.length) opts = un; }
    if (!opts.length) opts = cand.filter(q => !picked.includes(q));
    if (!opts.length) break;
    opts.sort((a, b) => (topicCount[a.t] || 0) - (topicCount[b.t] || 0) + (Math.random() - .5) * 1.5);
    const q = opts[0]; picked.push(q); topicCount[q.t] = (topicCount[q.t] || 0) + 1;
  }
  return picked.map(q => q.id);
}
function officialPane(pane) {
  const op = officialPapers();
  const years = Object.keys(op).sort((a, b) => (isNaN(a) ? -1 : +a) - (isNaN(b) ? -1 : +b));
  const best = label => { const m = S.mocks.filter(x => x.label === label); return m.length ? Math.max(...m.map(x => x.raw)) : null; };
  pane.innerHTML = `<div class="grid g3">${years.map(y => {
    const p1 = op[y][1], p2 = op[y][2];
    const n1 = p1 !== undefined ? qsOfSource(p1).filter(usable).length : 0, n2 = p2 !== undefined ? qsOfSource(p2).filter(usable).length : 0;
    const conv = META.scores && META.scores[y] ? '<span class="tag g">official score table</span>' : '<span class="tag">average score table</span>';
    return `<div class="card hover"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">TMUA ${esc(y)}</h3>${conv}</div>
      <p class="small muted" style="margin:6px 0 12px">Paper 1 has ${n1} questions, Paper 2 has ${n2}</p>
      <div class="row" style="gap:8px">
        ${p1 !== undefined ? `<button class="btn sm" data-y="${esc(y)}" data-p="1">Paper 1${best(`TMUA ${y} Paper 1`) !== null ? ` (best ${best(`TMUA ${y} Paper 1`)})` : ''}</button>` : ''}
        ${p2 !== undefined ? `<button class="btn sm" data-y="${esc(y)}" data-p="2">Paper 2${best(`TMUA ${y} Paper 2`) !== null ? ` (best ${best(`TMUA ${y} Paper 2`)})` : ''}</button>` : ''}
        ${p1 !== undefined && p2 !== undefined ? `<button class="btn sm primary" data-y="${esc(y)}" data-p="full">Full test</button>` : ''}
      </div></div>`;
  }).join('')}</div>
  <p class="small muted" style="margin-top:14px">The official papers come from the TMUA archive. Where a year's score conversion table was readable, your result is converted with that table. Otherwise an average across years is used.</p>`;
  $$('[data-y]', pane).forEach(b => b.onclick = () => {
    const y = b.dataset.y, p = b.dataset.p;
    const mk = n => ({label: `Paper ${n}`, key: 'p' + n, qids: qsOfSource(op[y][n]).filter(usable).map(q => q.id), mins: 75});
    const papers = p === 'full' ? [mk(1), mk(2)] : [mk(+p)];
    startExam({label: p === 'full' ? `TMUA ${y} full test` : `TMUA ${y} Paper ${p}`, kind: 'official', year: y, papers});
  });
}
function communityPane(pane) {
  const list = SRC.map((s, i) => ({s, i, n: Q.filter(q => q.s === i && usable(q)).length})).filter(x => x.s.group !== 'Official' && x.n >= 12).sort((a, b) => a.s.name.localeCompare(b.s.name));
  pane.innerHTML = `<div class="card" style="margin-bottom:14px"><input class="input" id="f" placeholder="Search ${list.length} community papers, e.g. EduQuest, TMUAMe, Guru…"></div><div class="qlist" id="cl"></div>`;
  const draw = f => {
    $('#cl', pane).innerHTML = list.filter(x => x.s.name.toLowerCase().includes(f)).map(x => `<div class="card hover qitem" data-i="${x.i}"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:nowrap"><b style="font-size:.95rem">${esc(x.s.name)}</b><span class="tag b">${x.n} Qs</span></div><div class="small muted" style="margin-top:6px">About ${Math.round(x.n * 3.75)} minutes at exam pace</div></div>`).join('') || '<div class="empty">No match</div>';
    $$('[data-i]', pane).forEach(c => c.onclick = () => {
      const i = +c.dataset.i; const qs = qsOfSource(i).filter(usable);
      const mins = qs.length <= 22 ? 75 : Math.round(qs.length * 3.75);
      startExam({label: SRC[i].name, kind: 'community', year: 'avg', papers: [{label: SRC[i].name, key: qs[0] && qs[0].p === 2 ? 'p2' : 'p1', qids: qs.map(q => q.id), mins}]});
    });
  };
  draw(''); $('#f', pane).oninput = e => draw(e.target.value.toLowerCase());
}
function customPane(pane) {
  const st = {n: 20, mpq: 3.75, topics: new Set(), paper: 0, pool: 'all'};
  pane.innerHTML = `<div class="card">
    <div class="grid g2">
      <div class="field"><label>Number of questions: <b id="nv">20</b></label><input type="range" min="5" max="40" value="20" id="n"></div>
      <div class="field"><label>Minutes per question: <b id="mv">3.75</b> <span class="muted">(exam pace = 3.75)</span></label><input type="range" min="1.5" max="6" step="0.25" value="3.75" id="m"></div>
    </div>
    <div class="field"><label>Topics (leave empty for all)</label><div class="row" style="gap:8px" id="tp">${TOPIC_KEYS.map(k => `<span class="chip" data-k="${k}">${TOPIC_ICON[k]} ${TOPIC[k]}</span>`).join('')}</div></div>
    <div class="row" style="gap:20px;align-items:end">
      <div class="field"><label>Paper</label><div class="seg" id="pp"><button data-k="0" class="on">Any</button><button data-k="1">Paper 1</button><button data-k="2">Paper 2</button></div></div>
      <div class="field"><label>Pool</label><div class="seg" id="po"><button data-k="all" class="on">Everything</button><button data-k="community">Community</button><button data-k="official">Official</button></div></div>
      <div style="margin-left:auto" class="field"><button class="btn primary lg" id="go">Start timed set</button></div>
    </div></div>`;
  $('#n', pane).oninput = e => { st.n = +e.target.value; $('#nv', pane).textContent = st.n; };
  $('#m', pane).oninput = e => { st.mpq = +e.target.value; $('#mv', pane).textContent = st.mpq; };
  $$('#tp .chip', pane).forEach(c => c.onclick = () => { c.classList.toggle('on'); st.topics.has(c.dataset.k) ? st.topics.delete(c.dataset.k) : st.topics.add(c.dataset.k); });
  segBind($('#pp', pane), v => st.paper = +v); segBind($('#po', pane), v => st.pool = v);
  $('#go', pane).onclick = () => {
    let cand = Q.filter(q => poolFilter(st.pool)(q) && (!st.paper || q.p === st.paper) && (!st.topics.size || st.topics.has(q.t)));
    if (cand.length < st.n) { toast(`Only ${cand.length} questions match.`); if (!cand.length) return; }
    const un = cand.filter(q => !S.att[q.id]); if (un.length >= st.n) cand = un;
    const pick = shuffle(cand).slice(0, st.n).sort((a, b) => (a.d || 2) - (b.d || 2));
    startExam({label: `Custom set (${pick.length} Qs)`, kind: 'custom', year: 'avg', papers: [{label: 'Custom set', key: st.paper === 2 ? 'p2' : 'p1', qids: pick.map(q => q.id), mins: Math.round(pick.length * st.mpq)}]});
  };
}
function segBind(seg, cb) { $$('button', seg).forEach(b => b.onclick = () => { $$('button', seg).forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.k); }); }

/* ================================================================ EXAM ENGINE */
function startExam(cfg) {
  S.session = {id: 'm' + Date.now(), label: cfg.label, kind: cfg.kind, year: cfg.year, cur: 0, idx: 0, onBreak: false,
    papers: cfg.papers.map(p => ({...p, ans: {}, flags: {}, time: {}, elapsed: 0, done: false}))};
  Store.save(); prefetch(cfg.papers[0].qids); go('#/exam');
}
routes.exam = (el) => {
  const ss = S.session;
  if (!ss) { el.innerHTML = `<div class="empty"><h2>No exam in progress</h2><a class="btn primary" href="#/mock">Set up a mock</a></div>`; return; }
  if (ss.onBreak) return breakScreen(el, ss);
  const P = ss.papers[ss.cur];
  let timerIv, saveIv;
  el.innerHTML = `
  <div class="exam-top">
    <span class="lbl">${esc(P.label)}</span><span class="muted small">${esc(ss.label)}</span>
    <div class="tbar"><i id="tb"></i></div>
    <span class="timer" id="tm">--:--</span>
    <button class="btn sm" id="pad" title="Scratchpad (S)">Scratchpad</button>
    <button class="btn sm primary" id="sub">Submit paper</button>
  </div>
  <div class="exam">
    <div><div class="qcard" id="qc"></div></div>
    <aside><div class="asheet"><div class="hd"><b>Answer sheet</b><span class="muted" id="cnt"></span></div><div class="as-rows" id="ng"></div>
      <div class="legend"><span><i style="background:var(--ink)"></i>your answer</span><span><i style="background:var(--hl)"></i>current</span><span style="color:var(--red)">? flagged</span></div></div>
      <div class="card small muted" style="margin-top:12px"><b style="color:var(--ink)">Shortcuts</b><br><span class="kbd">A</span> to <span class="kbd">H</span> answer<br><span class="kbd">←</span> <span class="kbd">→</span> previous or next question<br><span class="kbd">M</span> flag for review<br><span class="kbd">S</span> scratchpad<br><br>No calculator. Wrong answers cost nothing, so make sure every question has an answer before you submit.</div>
    </aside>
  </div>`;
  const total = P.mins * 60;
  const tick = () => {
    P.elapsed++; const qid = P.qids[ss.idx]; P.time[qid] = (P.time[qid] || 0) + 1;
    const left = total - P.elapsed; const tm = $('#tm', el); if (!tm) return;
    tm.textContent = fmt(left); tm.className = 'timer' + (left <= 60 ? ' crit' : left <= 300 ? ' warn' : '');
    $('#tb', el).style.width = Math.max(0, left / total * 100) + '%';
    if (left === 600) toast('10 minutes left'); if (left === 300) toast('5 minutes left. Make sure every question has an answer.');
    if (left <= 0) { toast("Time's up! Paper submitted."); submitPaper(true); }
  };
  const drawNav = () => {
    $('#ng', el).innerHTML = P.qids.map((id, i) => { const n = Math.min(8, nopts(QBY[id])); return `<button data-i="${i}" class="as-row ${P.flags[id] ? 'flag' : ''} ${i === ss.idx ? 'cur' : ''}" aria-label="Question ${i + 1}${P.ans[id] ? ', answered ' + P.ans[id] : ''}"><span class="n">${i + 1}</span><span class="lz">${LET.slice(0, 8).split('').map((L, j) => `<span class="loz ${P.ans[id] === L ? 'on' : ''}" style="${j >= n ? 'visibility:hidden' : ''}"></span>`).join('')}</span></button>`; }).join('');
    $('#cnt', el).textContent = `${Object.keys(P.ans).length} of ${P.qids.length} answered`;
    $$('#ng button', el).forEach(b => b.onclick = () => show(+b.dataset.i));
    const cur = $('#ng .cur', el); if (cur) cur.scrollIntoView({block: 'nearest'});
  };
  const show = i => {
    ss.idx = Math.max(0, Math.min(P.qids.length - 1, i));
    const id = P.qids[ss.idx], q = QBY[id];
    const n = nopts(q);
    $('#qc', el).innerHTML = `
      <div class="qhead"><span class="qnum">Question ${ss.idx + 1}</span><span class="muted small">of ${P.qids.length}</span>${q.sh ? `<span class="tag a">Answer question ${q.n} in this image</span>` : ''}<span style="flex:1"></span><button class="btn sm ${P.flags[id] ? 'primary' : ''}" id="fl">${P.flags[id] ? 'Flagged for review' : 'Flag for review'}</button></div>
      <div class="qimg" id="qi"></div>
      <div class="opts"><span class="lab">Your answer</span>${LET.slice(0, n).split('').map(L => `<button class="opt ${P.ans[id] === L ? 'sel' : ''}" data-l="${L}">${L}</button>`).join('')}${P.ans[id] ? '<button class="btn sm ghost" id="clr" style="align-self:center">Clear</button>' : ''}</div>
      <div class="qfoot"><button class="btn" id="pv" ${ss.idx === 0 ? 'disabled' : ''}>Previous</button><span style="flex:1"></span><button class="btn primary" id="nx">${ss.idx === P.qids.length - 1 ? 'Review & submit' : 'Next'}</button></div>`;
    fillImg($('#qi', el), q);
    prefetch(P.qids.slice(ss.idx + 1, ss.idx + 3));
    $$('.opt', el).forEach(b => b.onclick = () => choose(b.dataset.l));
    const clr = $('#clr', el); if (clr) clr.onclick = () => { delete P.ans[id]; Store.save(); show(ss.idx); drawNav(); };
    $('#fl', el).onclick = () => { P.flags[id] ? delete P.flags[id] : P.flags[id] = 1; Store.save(); show(ss.idx); drawNav(); };
    $('#pv', el).onclick = () => show(ss.idx - 1);
    $('#nx', el).onclick = () => ss.idx === P.qids.length - 1 ? submitPaper(false) : show(ss.idx + 1);
    drawNav(); Store.save();
  };
  const choose = L => { const id = P.qids[ss.idx]; P.ans[id] = L; Store.save(); $$('.opt', el).forEach(b => b.classList.toggle('sel', b.dataset.l === L)); drawNav(); };
  const submitPaper = async (forced) => {
    if (!forced) {
      const un = P.qids.filter(id => !P.ans[id]).length, fl = Object.keys(P.flags).length;
      const ok = await confirmBox('Submit ' + P.label + '?', `<p>${un ? `<b style="color:var(--red)">${un} unanswered.</b> There's no penalty for guessing.` : 'Every question has an answer.'} ${fl ? `${fl} flagged for review.` : ''}</p><p class="muted small">Time used: ${fmt(P.elapsed)} of ${fmt(total)}.</p>`, 'Submit paper');
      if (!ok) return;
    }
    clearInterval(timerIv); P.done = true;
    if (ss.cur < ss.papers.length - 1) { ss.cur++; ss.idx = 0; ss.onBreak = true; Store.save(); render(); }
    else finishExam();
  };
  const key = e => {
    if (e.target.matches('input,textarea') || $('.modal-back') || $('.scratch.on')) { if (e.key.toLowerCase() === 's' && $('.scratch.on')) {} else return; }
    const k = e.key.toUpperCase(); const q = QBY[P.qids[ss.idx]];
    if (LET.slice(0, nopts(q)).includes(k) && k.length === 1) { choose(k); e.preventDefault(); }
    else if (e.key === 'ArrowRight') show(ss.idx + 1); else if (e.key === 'ArrowLeft') show(ss.idx - 1);
    else if (k === 'M' && !e.ctrlKey && !e.metaKey) $('#fl', el).click();
  };
  document.addEventListener('keydown', key);
  $('#sub', el).onclick = () => submitPaper(false);
  $('#pad', el).onclick = () => Scratch.toggle();
  show(ss.idx); tick(); P.elapsed--; timerIv = setInterval(tick, 1000);
  saveIv = setInterval(() => Store.save(), 5000);
  cleanup = () => { clearInterval(timerIv); clearInterval(saveIv); document.removeEventListener('keydown', key); Store.save(); };
};
function breakScreen(el, ss) {
  const prev = ss.papers[ss.cur - 1], next = ss.papers[ss.cur];
  el.innerHTML = `<div class="card" style="max-width:640px;margin:40px auto;text-align:center;padding:40px">
    <h2>${esc(prev.label)} submitted</h2>
    <p class="muted">${Object.keys(prev.ans).length}/${prev.qids.length} answered in ${fmt(prev.elapsed)}. You'll see your score when both papers are done.</p>
    <p>Next: <b>${esc(next.label)}</b>: ${next.qids.length} questions, ${next.mins} minutes.</p>
    <button class="btn primary lg" id="go">Start ${esc(next.label)}</button></div>`;
  prefetch(next.qids);
  $('#go', el).onclick = () => { ss.onBreak = false; Store.save(); render(); };
}
function finishExam() {
  const ss = S.session; let raw = 0, total = 0;
  const papers = ss.papers.map(P => {
    let r = 0; const topics = {};
    P.qids.forEach(id => { const q = QBY[id], ok = P.ans[id] === q.a; if (ok) r++; (topics[q.t] ||= [0, 0]); topics[q.t][1]++; if (ok) topics[q.t][0]++; recordAttempt(id, P.ans[id], P.time[id], 'mock'); });
    raw += r; total += P.qids.length;
    return {label: P.label, key: P.key, qids: P.qids, ans: P.ans, time: P.time, flags: P.flags, raw: r, total: P.qids.length, elapsed: P.elapsed, mins: P.mins, est: estFor(P.key, r, P.qids.length, ss.year), topics};
  });
  const est = papers.length === 2 && total === 40 ? estFor('full', raw, 40, ss.year) : papers[0].est;
  const res = {id: ss.id, ts: Date.now(), label: ss.label, kind: ss.kind, year: ss.year, raw, total, est, papers};
  S.mocks.push(res); delete S.session; Store.save();
  go('#/results/' + res.id);
}

/* ================================================================ RESULTS */
routes.results = (el, rest) => {
  const r = S.mocks.find(m => m.id === rest[0]) || S.mocks[S.mocks.length - 1];
  if (!r) { el.innerHTML = '<div class="empty"><h2>No results yet</h2><p>Finish a mock to see your score here.</p></div>'; return; }
  const pct = Math.round(r.raw / r.total * 100);
  const topics = {}; r.papers.forEach(p => Object.entries(p.topics).forEach(([k, [a, b]]) => { (topics[k] ||= [0, 0]); topics[k][0] += a; topics[k][1] += b; }));
  const verdict = r.est >= 7 ? ['', 'Outstanding. That is the range top universities look for.'] : r.est >= 6 ? ['', 'Strong. A few fixes in weak topics and you are in the top band.'] : r.est >= 4.5 ? ['', 'Solid base. Drill the red topics below and redo your mistakes.'] : ['', 'Everyone starts somewhere. Read the notes for your weakest topics, then try again.'];
  el.innerHTML = `
  <div class="card score-hero">
    <div class="scorebox"><b data-count="${r.est || 0}" data-dec="1">0</b><span>estimated TMUA score</span></div>
    <div><div class="eyebrow">${new Date(r.ts).toLocaleString('en-GB', {dateStyle: 'long', timeStyle: 'short'})}</div><h2 style="margin:.2em 0">${esc(r.label)}</h2>
      <p style="font-size:1.15rem">${verdict[0]} <b>${r.raw}/${r.total}</b> correct (${pct}%). ${verdict[1]}</p>
      <div class="row">${r.papers.map(p => `<div class="pill">${esc(p.label)}: <b>${p.raw}/${p.total}</b>${p.est ? `, estimated ${p.est.toFixed(1)}` : ''}, in ${fmt(p.elapsed)}</div>`).join('')}</div>
      <p class="small muted" style="margin-top:10px">Score estimate uses ${META.scores && META.scores[r.year] ? `the official ${esc(r.year)} conversion table` : 'an average of official conversion tables'}. Treat it as a guide, not a prediction.</p>
      <div class="row" style="margin-top:8px"><button class="btn primary" id="redo">Retry the ones I got wrong</button><a class="btn" href="#/mock">New mock</a><a class="btn ghost" href="#/stats">Progress</a></div>
    </div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>By topic</h3>${Object.entries(topics).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k, [a, b]]) => `<div class="hbar"><span>${TOPIC_ICON[k] || ''} ${TOPIC[k] || k}</span><div class="bar"><i data-w="${Math.round(a / b * 100)}" style="background:${a / b >= .7 ? 'var(--green)' : a / b >= .4 ? 'var(--ink)' : 'var(--red)'}"></i></div><span class="small muted">${a}/${b}</span></div>`).join('')}</div>
    <div class="card chart"><h3>Time per question</h3>${timeChart(r)}</div>
  </div>
  <div class="section-head"><h2>Review answers</h2><div class="seg" id="rf"><button data-k="all" class="on">All</button><button data-k="bad">Wrong</button><button data-k="flag">Flagged</button></div></div>
  <div id="rv"></div>`;
  const drawRev = f => {
    $('#rv', el).innerHTML = r.papers.map(p => `<h3 style="margin:18px 0 10px">${esc(p.label)}</h3>` + p.qids.map((id, i) => {
      const q = QBY[id]; if (!q) return ''; const a = p.ans[id], ok = a === q.a;
      if (f === 'bad' && ok) return ''; if (f === 'flag' && !(p.flags || {})[id]) return '';
      return `<details class="rev" data-id="${id}"><summary><span class="mark ${a ? (ok ? 'ok' : 'bad') : 'skip'}">${i + 1}</span><span style="flex:1"><b>${a ? (ok ? 'Correct' : 'Incorrect') : 'Not answered'}</b> <span class="muted small">You put ${a || 'nothing'}, the answer is ${q.a}, ${fmt(p.time[id] || 0)} spent</span></span><span class="tag">${TOPIC[q.t]}</span><span class="tag t">${esc(srcName(q))}, Q${q.n}</span></summary><div class="qimg"></div></details>`;
    }).join('')).join('');
    $$('details.rev', el).forEach(d => d.addEventListener('toggle', () => { if (d.open && !d.dataset.l) { d.dataset.l = 1; fillImg($('.qimg', d), QBY[d.dataset.id]); } }));
  };
  drawRev('all'); segBind($('#rf', el), drawRev);
  $('#redo', el).onclick = () => { const ids = r.papers.flatMap(p => p.qids.filter(id => p.ans[id] !== QBY[id].a)); if (!ids.length) { toast('No mistakes, nice work!'); return; } runPractice(ids, 'Mistakes from ' + r.label); };
  
};
function timeChart(r) {
  const all = r.papers.flatMap(p => p.qids.map(id => ({t: p.time[id] || 0, ok: p.ans[id] === QBY[id].a, a: !!p.ans[id]})));
  const W = 520, H = 170, bw = W / all.length, max = Math.max(300, ...all.map(x => x.t));
  const bars = all.map((x, i) => { const h = x.t / max * (H - 20); return `<rect x="${i * bw + 1}" y="${H - h}" width="${Math.max(1, bw - 2)}" height="${h}" rx="2" fill="${!x.a ? '#C9D3C6' : x.ok ? '#2F7D4A' : '#C8322B'}"><title>Q${i + 1}: ${fmt(x.t)}</title></rect>`; }).join('');
  const y225 = H - 225 / max * (H - 20);
  return `<svg viewBox="0 0 ${W} ${H + 14}"><line x1="0" x2="${W}" y1="${y225}" y2="${y225}" stroke="#272B33" stroke-dasharray="4 4"/><text x="${W}" y="${y225 - 4}" text-anchor="end" font-size="10" fill="#272B33">3:45 exam pace</text>${bars}</svg><div class="legend"><span><i style="background:#2F7D4A"></i>correct</span><span><i style="background:#C8322B"></i>wrong</span><span><i style="background:#C9D3C6"></i>blank</span></div>`;
}

/* ================================================================ PRACTICE */
function startPractice(opts) {
  let cand = usableQ.filter(q => !S.reports[q.id]);
  let ids;
  if (opts.daily) {
    const wrong = cand.filter(q => statusOf(q.id) === 'bad'); const cs = shuffle([...new Set(cand.map(q => q.c))]).slice(0, 3); const fresh = shuffle(cand.filter(q => !S.att[q.id] && cs.includes(q.c)));
    ids = shuffle(wrong).slice(0, 3).concat(fresh.slice(0, 10)).slice(0, 10).map(q => q.id);
    return runPractice(ids, 'Daily 10');
  }
}
function runPractice(ids, label, perQ = 0) {
  S.practice = {label, ids, i: 0, ans: {}, t: {}, perQ}; Store.save(); prefetch(ids.slice(0, 3)); go('#/drill');
}
routes.practice = (el, rest) => {
  if (rest[0] === 'mistakes') {
    const ids = shuffle(Object.keys(S.att).filter(id => statusOf(id) === 'bad' && QBY[id] && usable(QBY[id])));
    if (!ids.length) { el.innerHTML = `<div class="empty"><h2>No mistakes to review</h2><p>Questions you get wrong will collect here.</p><a class="btn primary" href="#/practice">Start a drill</a></div>`; return; }
    return runPractice(ids.slice(0, 30), 'Mistake review');
  }
  const st = {topics: new Set(rest[0] === 'topic' && rest[1] ? [rest[1]] : []), paper: 0, diff: 0, pool: 'all', status: 'any', n: 10, timed: false};
  el.innerHTML = `
  <div class="section-head" style="margin-top:6px"><div><h2>Topic drills with instant feedback</h2></div>
    <div class="row"><button class="btn" id="d10">Today's 10 questions</button><a class="btn" href="#/practice/mistakes">Redo mistakes</a></div></div>
  <div class="card">
    <div class="field"><label>Topics</label><div class="row" style="gap:8px" id="tp">${TOPIC_KEYS.map(k => { const n = usableQ.filter(q => q.t === k).length; return `<span class="chip ${st.topics.has(k) ? 'on' : ''}" data-k="${k}">${TOPIC_ICON[k]} ${TOPIC[k]} <span class="muted small">${n}</span></span>`; }).join('')}</div></div>
    <div class="row" style="gap:22px;align-items:end;margin-top:8px">
      <div class="field"><label>Paper</label><div class="seg" id="pp"><button data-k="0" class="on">Any</button><button data-k="1">1</button><button data-k="2">2</button></div></div>
      <div class="field"><label>Position in paper</label><div class="seg" id="df"><button data-k="0" class="on">Any</button><button data-k="1">Early</button><button data-k="2">Middle</button><button data-k="3">Late</button></div></div>
      <div class="field"><label>Source</label><div class="seg" id="po"><button data-k="all" class="on">All</button><button data-k="official">Official</button><button data-k="community">Community</button></div></div>
      <div class="field"><label>Status</label><div class="seg" id="ss"><button data-k="any" class="on">Any</button><button data-k="new">Unseen</button><button data-k="bad">Wrong</button><button data-k="flag">Flagged</button></div></div>
      <div class="field"><label>Questions</label><div class="seg" id="nn"><button data-k="10" class="on">10</button><button data-k="20">20</button><button data-k="40">40</button></div></div>
      <label class="field" style="flex-direction:row;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="tm"> 3:45 timer per question</label>
    </div>
    <div class="row" style="align-items:center;margin-top:6px"><span class="muted" id="cnt"></span><span style="flex:1"></span><button class="btn primary lg" id="go">Start drill</button></div>
  </div>
  <p class="small muted" style="margin-top:10px">"Position in paper" uses each question's place in its original paper as a difficulty guide: late questions are usually the hardest. Topics were tagged automatically from the question text, so a few will be off.</p>`;
  const filt = () => usableQ.filter(q => (!st.topics.size || st.topics.has(q.t)) && (!st.paper || q.p === st.paper) && (!st.diff || q.d === st.diff) && poolFilter(st.pool === 'all' ? 'all' : st.pool)(q) && (st.status === 'any' || (st.status === 'flag' ? S.flags[q.id] : statusOf(q.id) === st.status)));
  const upd = () => { $('#cnt', el).textContent = `${filt().length.toLocaleString()} questions match`; };
  $$('#tp .chip', el).forEach(c => c.onclick = () => { c.classList.toggle('on'); st.topics.has(c.dataset.k) ? st.topics.delete(c.dataset.k) : st.topics.add(c.dataset.k); upd(); });
  segBind($('#pp', el), v => { st.paper = +v; upd(); }); segBind($('#df', el), v => { st.diff = +v; upd(); }); segBind($('#po', el), v => { st.pool = v; upd(); }); segBind($('#ss', el), v => { st.status = v; upd(); }); segBind($('#nn', el), v => st.n = +v);
  $('#d10', el).onclick = () => startPractice({daily: true});
  $('#go', el).onclick = () => {
    const c = filt(); if (!c.length) return toast('No questions match those filters.');
    // keep image loads light: favour a few chunks
    const byC = {}; c.forEach(q => (byC[q.c] ||= []).push(q)); let pick = [];
    for (const k of shuffle(Object.keys(byC))) { pick = pick.concat(shuffle(byC[k]).slice(0, Math.ceil(st.n / 3))); if (pick.length >= st.n) break; }
    runPractice(shuffle(pick).slice(0, st.n).map(q => q.id), st.topics.size === 1 ? TOPIC[[...st.topics][0]] + ' drill' : 'Practice drill', $('#tm', el).checked ? 225 : 0);
  };
  upd();
};
routes.drill = (el) => {
  const P = S.practice;
  if (!P) { go('#/practice'); return; }
  let iv; let qStart = Date.now();
  const show = () => {
    if (P.i >= P.ids.length) return summary();
    const id = P.ids[P.i], q = QBY[id]; const done = P.ans[id] !== undefined; qStart = Date.now();
    el.innerHTML = `
    <div class="exam-top"><span class="lbl">${esc(P.label)}</span><span class="muted">question ${P.i + 1} of ${P.ids.length}</span><div class="tbar"><i style="width:${P.i / P.ids.length * 100}%"></i></div>${P.perQ ? '<span class="timer" id="tm"></span>' : ''}<button class="btn sm" id="pad">Scratchpad</button><button class="btn sm" id="end">End</button></div>
    <div class="qcard" style="max-width:920px;margin:0 auto">
      <div class="qhead"><span class="qnum">${esc(srcName(q))}</span><span class="muted small">Q${q.n}</span><span class="tag">${TOPIC_ICON[q.t]} ${TOPIC[q.t]}</span><span class="tag ${q.p === 2 ? 'a' : 'b'}">Paper ${q.p}</span>${q.sh ? `<span class="tag a">Answer question ${q.n} in this image</span>` : ''}<span style="flex:1"></span><button class="btn sm ${S.flags[id] ? 'primary' : ''}" id="fl">Flag</button><button class="btn sm ghost" id="rep">Report a problem</button></div>
      <div class="qimg" id="qi"></div>
      <div class="opts"><span class="lab">Your answer</span>${LET.slice(0, nopts(q)).split('').map(L => `<button class="opt" data-l="${L}">${L}</button>`).join('')}</div>
      <div id="fb"></div>
      <div class="qfoot"><span class="muted small">Press a letter to answer, <span class="kbd">Enter</span> for next</span><span style="flex:1"></span><button class="btn" id="skip">Skip</button><button class="btn primary" id="nx" ${done ? '' : 'disabled'}>Next</button></div>
    </div>`;
    fillImg($('#qi', el), q); prefetch(P.ids.slice(P.i + 1, P.i + 3));
    $$('.opt', el).forEach(b => b.onclick = () => answer(b.dataset.l));
    $('#nx', el).onclick = next; $('#skip', el).onclick = () => { P.i++; Store.save(); show(); };
    $('#end', el).onclick = () => { P.i = P.ids.length; summary(); };
    $('#pad', el).onclick = () => Scratch.toggle();
    $('#fl', el).onclick = e => { S.flags[id] ? delete S.flags[id] : S.flags[id] = 1; e.target.classList.toggle('primary'); Store.save(); toast(S.flags[id] ? 'Flagged' : 'Unflagged', 1200); };
    $('#rep', el).onclick = () => reportQ(id);
    if (done) paint(P.ans[id]);
    clearInterval(iv);
    if (P.perQ) { let left = P.perQ; const tm = $('#tm', el); const t = () => { tm.textContent = fmt(left); tm.className = 'timer' + (left <= 30 ? ' crit' : left <= 60 ? ' warn' : ''); if (left-- <= 0) { clearInterval(iv); if (P.ans[id] === undefined) answer(''); } }; t(); iv = setInterval(t, 1000); }
  };
  const paint = L => {
    const q = QBY[P.ids[P.i]];
    $$('.opt', el).forEach(b => { b.disabled = true; if (b.dataset.l === q.a) b.classList.add(L === q.a ? 'right' : 'reveal'); else if (b.dataset.l === L) b.classList.add('wrong'); });
    $('#fb', el).innerHTML = L === q.a ? `<div class="feedback ok">Correct${P.t[q.id] ? `, in ${fmt(P.t[q.id])}` : ''}</div>` : `<div class="feedback bad">${L ? `You chose ${L}.` : "Time's up."} The answer is <b>${q.a}</b>.<a href="#/notes/${noteFor(q.t)}" style="margin-left:auto">Revise ${TOPIC[q.t]}</a></div>`;
    $('#nx', el).disabled = false;
  };
  const answer = L => {
    const id = P.ids[P.i]; if (P.ans[id] !== undefined) return;
    clearInterval(iv); P.ans[id] = L; P.t[id] = Math.round((Date.now() - qStart) / 1000);
    recordAttempt(id, L, P.t[id], 'drill'); Store.save(); paint(L);
  };
  const next = () => { P.i++; Store.save(); show(); };
  const summary = () => {
    clearInterval(iv);
    const ans = P.ids.filter(id => P.ans[id] !== undefined); const ok = ans.filter(id => P.ans[id] === QBY[id].a).length;
    const pct = ans.length ? Math.round(ok / ans.length * 100) : 0;
    el.innerHTML = `<div class="card" style="max-width:720px;margin:20px auto;text-align:center;padding:36px">
      <div class="ring" style="margin:0 auto 14px;width:140px;height:140px;--c:${pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--ink)' : 'var(--red)'}" data-p="${pct}"><div style="width:112px;height:112px"><div><b style="font-size:2rem" data-count="${pct}" data-suf="%">0</b></div></div></div>
      <h2>${esc(P.label)} complete</h2><p class="muted">${ok} of ${ans.length} correct, ${P.ids.length - ans.length} skipped, average ${fmt(ans.reduce((s, id) => s + (P.t[id] || 0), 0) / Math.max(1, ans.length))} per question</p>
      <div class="row" style="justify-content:center"><button class="btn primary" id="again">Retry wrong ones</button><a class="btn" href="#/practice">New drill</a><a class="btn ghost" href="#/home">Home</a></div></div>`;
    countUp(el);
    $('#again', el).onclick = () => { const w = ans.filter(id => P.ans[id] !== QBY[id].a); if (!w.length) return toast('Nothing to retry, you got them all!'); runPractice(w, 'Retry: ' + P.label); };
    delete S.practice; Store.save();
  };
  const key = e => {
    if ($('.modal-back') || $('.scratch.on') || e.target.matches('input,textarea')) return;
    const id = P.ids[P.i]; if (!id) return; const q = QBY[id]; const k = e.key.toUpperCase();
    if (k.length === 1 && LET.slice(0, nopts(q)).includes(k)) answer(k);
    else if (e.key === 'Enter' && P.ans[id] !== undefined) next();
  };
  document.addEventListener('keydown', key);
  cleanup = () => { clearInterval(iv); document.removeEventListener('keydown', key); };
  show();
};
function noteFor(t) { return ({logic: 'logic', proof: 'proof', integration: 'integration', differentiation: 'differentiation', trig: 'trig', explog: 'explog', sequences: 'sequences', coord: 'coord', graphs: 'graphs', algebra: 'algebra', counting: 'counting'})[t] || 'strategy'; }
function reportQ(id) {
  modal('Report this question', `<p class="muted">Is the answer key wrong, or the image cut off? Reported questions are kept out of your mocks and drills. You can bring them back from Settings.</p><textarea class="input" id="rt" rows="3" placeholder="Optional note, e.g. 'answer should be C'">${esc(S.reports[id] || '')}</textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="rs">Report</button></div>`, (b, close) => {
    $('#rs', b).onclick = () => { S.reports[id] = $('#rt', b).value || 'reported'; Store.save(); close(); toast('Thanks, this question is now hidden from mocks and drills.'); };
  });
}

/* ================================================================ BANK */
routes.bank = (el) => {
  const st = {q: '', topic: '', paper: 0, group: '', key: 'keyed', page: 0, src: ''};
  el.innerHTML = `
  <div class="section-head" style="margin-top:6px"><div><h2>${Q.length.toLocaleString()} questions, one place</h2><p class="muted" style="margin:0">${usableQ.length.toLocaleString()} have an answer key and are used in mocks and drills. The rest came from sources without a readable key. You can still open them here.</p></div></div>
  <div class="card" style="margin-bottom:14px">
    <div class="row" style="gap:10px;align-items:center">
      <input class="input" id="q" placeholder="Search question text or source…" style="flex:2;min-width:220px">
      <select class="input" id="tp" style="flex:1;min-width:160px"><option value="">All topics</option>${TOPIC_KEYS.map(k => `<option value="${k}">${TOPIC[k]}</option>`).join('')}</select>
      <select class="input" id="gr" style="flex:1;min-width:150px"><option value="">All sources</option><option>Official</option><option>Community paper</option><option>Worksheet / bank</option></select>
      <div class="seg" id="pp"><button data-k="0" class="on">Any</button><button data-k="1">P1</button><button data-k="2">P2</button></div>
      <div class="seg" id="ky"><button data-k="keyed" class="on">With key</button><button data-k="all">All</button></div>
    </div>
  </div>
  <div class="muted small" id="cnt" style="margin-bottom:10px"></div>
  <div class="qlist" id="ql"></div><div class="pager" id="pg"></div>`;
  const PER = 48;
  const filt = () => { const s = st.q.toLowerCase(); return Q.filter(q => (st.key === 'all' || q.a) && (!st.topic || q.t === st.topic) && (!st.paper || q.p === st.paper) && (!st.group || srcGroup(q) === st.group) && (!s || (q.x || '').toLowerCase().includes(s) || srcName(q).toLowerCase().includes(s))); };
  const draw = () => {
    const f = filt(); const pages = Math.ceil(f.length / PER); st.page = Math.min(st.page, Math.max(0, pages - 1));
    $('#cnt', el).textContent = `${f.length.toLocaleString()} questions`;
    $('#ql', el).innerHTML = f.slice(st.page * PER, st.page * PER + PER).map(q => { const s = statusOf(q.id); return `<div class="card hover qitem" data-id="${q.id}"><div class="row" style="gap:6px;align-items:center"><span class="tag ${q.p === 2 ? 'a' : 'b'}">P${q.p}</span><span class="tag">${TOPIC_ICON[q.t]} ${TOPIC[q.t]}</span>${!q.a ? '<span class="tag r">no key</span>' : ''}${s === 'ok' ? '<span class="tag g">right</span>' : s === 'bad' ? '<span class="tag r">wrong</span>' : ''}${S.flags[q.id] ? '<span class="tag a">flagged</span>' : ''}</div><div style="font-weight:700;font-size:.9rem;margin-top:8px">${esc(srcName(q))}, question ${q.n}</div><div class="snip">${esc(q.x || 'Image-only question')}</div></div>`; }).join('') || '<div class="empty">No questions match these filters.</div>';
    $$('.qitem', el).forEach(c => c.onclick = () => openQ(c.dataset.id));
    const pgs = []; for (let i = 0; i < pages; i++) if (i < 2 || i > pages - 3 || Math.abs(i - st.page) < 3) pgs.push(i); else if (pgs[pgs.length - 1] !== '…') pgs.push('…');
    $('#pg', el).innerHTML = pgs.map(i => i === '…' ? '<span class="muted">…</span>' : `<button class="btn sm ${i === st.page ? 'primary' : ''}" data-p="${i}">${i + 1}</button>`).join('');
    $$('#pg [data-p]', el).forEach(b => b.onclick = () => { st.page = +b.dataset.p; draw(); window.scrollTo({top: 0, behavior: 'smooth'}); });
  };
  let deb; $('#q', el).oninput = e => { clearTimeout(deb); deb = setTimeout(() => { st.q = e.target.value; st.page = 0; draw(); }, 180); };
  $('#tp', el).onchange = e => { st.topic = e.target.value; st.page = 0; draw(); };
  $('#gr', el).onchange = e => { st.group = e.target.value; st.page = 0; draw(); };
  segBind($('#pp', el), v => { st.paper = +v; st.page = 0; draw(); }); segBind($('#ky', el), v => { st.key = v; st.page = 0; draw(); });
  draw();
};
function openQ(id) {
  const q = QBY[id];
  modal(`${esc(srcName(q))}, question ${q.n}`, `<div class="row" style="gap:6px;margin-bottom:12px"><span class="tag ${q.p === 2 ? 'a' : 'b'}">Paper ${q.p}</span><span class="tag">${TOPIC_ICON[q.t]} ${TOPIC[q.t]}</span><span class="tag">${DIFF[q.d] || ''} in paper</span><span class="tag t">${esc(srcGroup(q))}</span></div><div class="qimg" id="mi" style="border:1px solid var(--line);border-radius:14px"></div>
    <div class="row" style="margin-top:14px;align-items:center">${q.a ? `<button class="btn" id="rv">Show answer</button><span id="ra" style="font-weight:800;font-size:1.2rem"></span>` : '<span class="tag r">No answer key in the source</span>'}<span style="flex:1"></span><button class="btn" id="fl">${S.flags[id] ? 'Remove flag' : 'Flag'}</button>${q.a ? '<button class="btn primary" id="pr">Practise this</button>' : ''}<button class="btn ghost" id="rp">Report a problem</button></div>
    ${S.att[id] ? `<p class="small muted" style="margin-top:10px">Your attempts: ${S.att[id].map(a => (a.ok ? '✓' : '✗') + (a.c || '–')).join('  ')}</p>` : ''}`, (b, close) => {
    fillImg($('#mi', b), q);
    const rv = $('#rv', b); if (rv) rv.onclick = () => { $('#ra', b).textContent = 'Answer: ' + q.a; rv.remove(); };
    $('#fl', b).onclick = () => { S.flags[id] ? delete S.flags[id] : S.flags[id] = 1; Store.save(); close(); toast(S.flags[id] ? 'Flagged' : 'Unflagged', 1200); };
    const pr = $('#pr', b); if (pr) pr.onclick = () => { close(); runPractice([id], 'Single question'); };
    $('#rp', b).onclick = () => { close(); reportQ(id); };
  });
}

/* ================================================================ NOTES */
routes.notes = (el, rest) => {
  const slug = rest[0] || (NOTES[0] && NOTES[0].slug);
  const n = NOTES.find(x => x.slug === slug) || NOTES[0];
  if (!n) { el.innerHTML = '<div class="empty">Notes missing</div>'; return; }
  let grp = '';
  el.innerHTML = `<div class="notes"><nav class="toc">${NOTES.map(x => { const g = x.group !== grp ? `<div class="grp">${esc(x.group)}</div>` : ''; grp = x.group; return g + `<a href="#/notes/${x.slug}" class="${x.slug === n.slug ? 'on' : ''}">${esc(x.title)}</a>`; }).join('')}</nav>
  <article class="card note" style="padding:28px 32px"><div class="eyebrow">${esc(n.group)}</div><h2>${esc(n.title)}</h2>${n.html}
  ${n.topic ? `<div class="callout tip" style="margin-top:26px;display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span style="flex:1"><b>Put it into practice.</b> ${usableQ.filter(q => q.t === n.topic).length} bank questions are tagged ${esc(TOPIC[n.topic] || n.title)}.</span><a class="btn primary sm" href="#/practice/topic/${n.topic}">Drill this topic</a></div>` : ''}
  <div class="row" style="justify-content:space-between;margin-top:24px">${(() => { const i = NOTES.indexOf(n); return `${i > 0 ? `<a class="btn" href="#/notes/${NOTES[i - 1].slug}">Previous: ${esc(NOTES[i - 1].title)}</a>` : '<span></span>'}${i < NOTES.length - 1 ? `<a class="btn" href="#/notes/${NOTES[i + 1].slug}">${esc(NOTES[i + 1].title)}</a>` : ''}`; })()}</div></article></div>`;
  $$('.flashcard', el).forEach(f => f.onclick = () => f.classList.toggle('flip'));
};

/* ================================================================ STATS */
routes.stats = (el) => {
  const o = overall();
  const ms = S.mocks.filter(m => m.est);
  const days = []; const d0 = new Date(); d0.setDate(d0.getDate() - 181);
  for (let i = 0; i < 182; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); days.push(S.days[d.toISOString().slice(0, 10)] || 0); }
  const mx = Math.max(1, ...days);
  el.innerHTML = `
  <div class="section-head" style="margin-top:6px"><div><h2>Your progress</h2></div></div>
  <div class="figures" style="margin-top:0">
    ${statCard(0, 0, o.n, 'answers submitted')}
    ${statCard(0, 0, o.seen, 'different questions seen')}
    ${statCard(0, 0, Math.round(o.avgT), 'seconds per question on average')}
    ${statCard(0, 0, ms.length ? Math.max(...ms.map(m => m.est)) : 0, 'best estimated score')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card chart"><h3>Mock scores over time</h3>${ms.length ? lineChart(ms) : '<div class="empty">Finish a mock to start this graph.</div>'}</div>
    <div class="card"><h3>Accuracy by topic</h3>${TOPIC_KEYS.map(k => { const v = o.topic[k]; const p = v ? Math.round(v.ok / v.n * 100) : 0; return `<div class="hbar"><a href="#/practice/topic/${k}" style="color:inherit">${TOPIC_ICON[k]} ${TOPIC[k]}</a><div class="bar"><i data-w="${p}" style="background:${!v ? '' : p >= 70 ? 'var(--green)' : p >= 40 ? 'var(--ink)' : 'var(--red)'}"></i></div><span class="small muted">${v ? `${v.ok}/${v.n}` : '—'}</span></div>`; }).join('')}</div>
  </div>
  <div class="card" style="margin-top:16px"><h3>Activity (last 26 weeks)</h3><div class="heat" style="grid-template-rows:repeat(7,14px);grid-auto-flow:column;grid-auto-columns:14px">${days.map(v => `<i title="${v} answers" style="${v ? `background:rgba(39,43,51,${.15 + .85 * v / mx})` : ''}"></i>`).join('')}</div></div>
  <div class="section-head"><h2>Mock history</h2></div>
  <div class="card">${S.mocks.length ? `<table class="t"><tr><th>Date</th><th>Mock</th><th>Raw</th><th>Est.</th><th></th></tr>${S.mocks.slice().reverse().map(m => `<tr><td>${new Date(m.ts).toLocaleDateString()}</td><td>${esc(m.label)}</td><td>${m.raw}/${m.total}</td><td>${m.est ? m.est.toFixed(1) : '—'}</td><td><a href="#/results/${m.id}">Review</a></td></tr>`).join('')}</table>` : '<div class="empty">No mocks yet.</div>'}</div>`;
};
function lineChart(ms) {
  const W = 520, H = 190, pad = 26; const n = ms.length;
  const x = i => pad + (n === 1 ? (W - 2 * pad) / 2 : i * (W - 2 * pad) / (n - 1)), y = v => H - pad - (v - 1) / 8 * (H - 2 * pad);
  const pts = ms.map((m, i) => [x(i), y(m.est)]);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = path + ` L${pts[pts.length - 1][0]} ${H - pad} L${pts[0][0]} ${H - pad} Z`;
  return `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2446A6" stop-opacity=".18"/><stop offset="1" stop-color="#2446A6" stop-opacity="0"/></linearGradient></defs>
  ${[1, 3, 5, 7, 9].map(v => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e6ef"/><text x="4" y="${y(v) + 4}" font-size="10" fill="#6b7390">${v}</text>`).join('')}
  <path d="${area}" fill="url(#lg)"/><path d="${path}" fill="none" stroke="#2446A6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray:2000;stroke-dashoffset:2000;animation:draw 1.6s ease forwards"/>
  ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="#2446A6" stroke-width="2"><title>${esc(ms[i].label)}: ${ms[i].est.toFixed(1)}</title></circle>`).join('')}
  <style>@keyframes draw{to{stroke-dashoffset:0}}</style></svg>`;
}

/* ================================================================ LIBRARY */
routes.library = (el) => {
  const groups = {}; LIB.forEach(r => (groups[r.group] ||= []).push(r));
  el.innerHTML = `<div class="section-head" style="margin-top:6px"><div><h2>Every resource in the pack</h2><p class="muted" style="margin:0">The original files are in <b>TMUA Resources.zip</b> in this folder. Extract it to browse everything offline. The links below go to the original online sources.</p></div></div>
  <div class="card" style="margin-bottom:14px"><input class="input" id="f" placeholder="Filter ${LIB.length} resources…"></div><div id="lb"></div>`;
  const draw = f => {
    $('#lb', el).innerHTML = Object.entries(groups).map(([g, list]) => { const l = list.filter(r => (r.title + ' ' + (r.note || '')).toLowerCase().includes(f)); if (!l.length) return ''; return `<h3 style="margin:22px 0 10px">${esc(g)} <span class="muted small">${l.length}</span></h3><div class="qlist">${l.map(r => `<a class="card hover qitem" href="${esc(r.url)}" target="_blank" rel="noopener" style="color:inherit"><b style="font-size:.93rem">${esc(r.title)}</b>${r.files ? `<span class="tag b" style="margin-left:6px">${r.files} file${r.files === 1 ? '' : 's'}</span>` : ''}<div class="snip">${esc(r.note || '')}</div><div class="small" style="color:var(--blue);font-weight:700;margin-top:6px">${esc((r.url.match(/^https?:\/\/([^/]+)/) || [, 'link'])[1].replace(/^www\./, ''))}</div></a>`).join('')}</div>`; }).join('') || '<div class="empty">No match</div>';
  };
  draw(''); $('#f', el).oninput = e => draw(e.target.value.toLowerCase());
};

/* ================================================================ SETTINGS */
routes.settings = (el) => {
  const nrep = Object.keys(S.reports).length;
  el.innerHTML = `<div class="section-head" style="margin-top:6px"><div><h2>Settings & data</h2></div></div>
  <div class="grid g2">
    <div class="card"><h3>Your exam</h3><div class="field"><label>TMUA date</label><input type="date" class="input" id="ed" value="${esc(S.settings.examDate)}"></div><p class="small muted">The January 2027 sitting for TMUA is 8 January 2027 (booking closes 21 December 2026). Change this if you're booked for a different date.</p><button class="btn primary" id="sv">Save</button></div>
    <div class="card"><h3>Backup</h3><p class="muted small">Progress is stored in this browser only. Export it to move it to another computer or browser.</p><div class="row"><button class="btn" id="ex">Export progress</button><label class="btn">Import progress<input type="file" id="im" accept=".json" hidden></label></div></div>
    <div class="card"><h3>Reported questions</h3><p class="muted small">${nrep} question${nrep === 1 ? '' : 's'} hidden from mocks and drills.</p><button class="btn" id="rr" ${nrep ? '' : 'disabled'}>Restore all</button></div>
    <div class="card"><h3>Reset</h3><p class="muted small">Deletes all attempts, mocks, flags and streaks from this browser.</p><button class="btn" id="rs" style="color:var(--red)">Reset everything</button></div>
  </div>
  <div class="card small muted" style="margin-top:16px">Bank: ${Q.length.toLocaleString()} questions (${usableQ.length.toLocaleString()} with keys) from ${SRC.length} sources in ${META.chunks} image packs. Questions and answer keys were extracted automatically from the resource pack. If an answer looks wrong, use ⚠︎ Report on that question and it will be left out of your mocks and drills.</div>`;
  $('#sv', el).onclick = () => { S.settings.examDate = $('#ed', el).value || S.settings.examDate; Store.save(); toast('Saved'); };
  $('#ex', el).onclick = () => { const b = new Blob([JSON.stringify(S)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `tmua-progress-${today()}.json`; a.click(); };
  $('#im', el).onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); Store.d = d; Object.assign(S, Store.load()); Store.save(); toast('Imported'); render(); } catch (x) { toast('Could not read that file'); } }); };
  $('#rr', el).onclick = () => { S.reports = {}; Store.save(); render(); };
  $('#rs', el).onclick = async () => { if (await confirmBox('Reset everything?', '<p>This cannot be undone.</p>', 'Reset')) { localStorage.removeItem(Store.key); location.reload(); } };
};

/* ================================================================ SCRATCHPAD */
const Scratch = (() => {
  let root, cv, ctx, drawing = false, mode = 'pen', last;
  const build = () => {
    root = document.createElement('div'); root.className = 'scratch';
    root.innerHTML = `<div class="tools"><button class="btn sm primary" data-m="pen">Pencil</button><button class="btn sm" data-m="eraser">Rubber</button><button class="btn sm" data-c>Clear</button><button class="btn sm" data-x>Close (S)</button></div><canvas></canvas>`;
    document.body.appendChild(root); cv = $('canvas', root); ctx = cv.getContext('2d');
    const size = () => { const r = cv.getBoundingClientRect(); const img = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null; cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; ctx.scale(devicePixelRatio, devicePixelRatio); if (img) ctx.putImageData(img, 0, 0); };
    root._size = size;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); ctx.globalCompositeOperation = mode === 'pen' ? 'source-over' : 'destination-out'; ctx.strokeStyle = '#272B33'; ctx.lineWidth = mode === 'pen' ? 2.2 * (e.pressure ? .6 + e.pressure : 1) : 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; });
    cv.addEventListener('pointerup', () => drawing = false);
    $$('[data-m]', root).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('[data-m]', root).forEach(x => x.classList.toggle('primary', x === b)); });
    $('[data-c]', root).onclick = () => ctx.clearRect(0, 0, cv.width, cv.height);
    $('[data-x]', root).onclick = () => toggle(false);
  };
  const toggle = (on) => { if (!root) build(); const show = on === undefined ? !root.classList.contains('on') : on; root.classList.toggle('on', show); if (show && !cv.width) root._size(); };
  document.addEventListener('keydown', e => { if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey && !e.target.matches('input,textarea') && (location.hash.startsWith('#/exam') || location.hash.startsWith('#/drill'))) { e.preventDefault(); toggle(); } if (e.key === 'Escape' && root && root.classList.contains('on')) toggle(false); });
  return {toggle};
})();

/* ================================================================ BOOT */
$('.burger').onclick = () => $('.nav-links').classList.toggle('open');
const pill = $('#bankpill'); if (pill) pill.textContent = `${usableQ.length.toLocaleString()} marked questions`;
if (!Q.length) { $('main').innerHTML = '<div class="empty"><h2>Question bank not found</h2><p>Keep the <b>bank</b> folder next to index.html.</p></div>'; }
else render();
})();
