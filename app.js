const L = Logic, T = L.TRACKS, app = document.getElementById('app'), tabs = document.getElementById('tabs');
const KEY = 'latihanku-v1', CUR = 'latihanku-sesi';
const TESTS = ['push', 'pull', 'pike', 'lsit', 'lever'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let data = L.clean(read(KEY)) || { logs: [], tests: [], cardio: [], body: [], sleep: [], sleepSet: { wake: null, need: 8 }, stages: {} };
let cur = read(CUR), tab = 'home', pick = null, armed = null;
let short = false, open = null; // pilihan durasi dan gerakan yang sedang dibuka
// Halaman sempat tertutup saat menahan: ulangi set itu, jangan catat detik yang salah.
if (cur && (cur.phase === 'prep' || cur.phase === 'hold')) cur.phase = 'ready';

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'show';
  clearTimeout(toast.id); toast.id = setTimeout(() => { t.className = ''; }, 2600);
}
function put(k, v) {
  try {
    if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch { toast('Gagal menyimpan. Salin hasilmu dulu.'); return false; }
}
const save = () => { const ok = put(KEY, data); checkBadges(); return ok; }, keep = () => put(CUR, cur);
const nice = key => new Date(key + 'T12:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });

/* ---------- Suara, getar, layar tetap menyala ---------- */
let audio, lock;
function wake() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* tanpa suara */ }
  if (navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(l => { lock = l; l.onrelease = () => { lock = null; }; }).catch(() => {});
}
function beep(times = 1, freq = 880, len = 0.15) {
  if (navigator.vibrate) navigator.vibrate(Array(times * 2 - 1).fill(0).map((_, i) => (i % 2 ? 80 : len * 1000)));
  if (!audio) return;
  for (let i = 0; i < times; i++) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * (len + 0.1);
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.35, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + len);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && cur) wake(); });

/* ---------- Tampilan ada di views.js ---------- */
function render() {
  const s = cur && cur.steps[cur.i];
  document.body.className = cur ? `work ${s && cur.phase !== 'ready' ? cur.phase : ''}` : '';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(cur ? document.body : document.getElementById('top')).backgroundColor;
  app.innerHTML = cur ? work() : { home, results, stages: stagesPage, guide, test: testPage, meals: mealsPage, meal: mealForm, recipes: recipesPage, recipe: recipePage, dokeh: dokehPage, cardio: cardioPage, body: bodyPage, sleep: sleepPage, notes: notesPage }[tab]();
  tabs.innerHTML = TABS.map(([k, icon, n]) => `<button data-do="tab" data-k="${k}" ${tab === k || (['test', 'body', 'sleep'].includes(tab) && k === 'results') || (['meal', 'recipes', 'recipe', 'dokeh'].includes(tab) && k === 'meals') || (['cardio', 'notes'].includes(tab) && k === 'home') ? 'aria-current="page"' : ''}><span>${icon}</span>${n}</button>`).join('');
  tick();
}

/* ---------- Alur sesi ---------- */
function begin(only) { // only = kunci gerakan kalau hanya melatih satu gerakan
  const type = pick || L.nextType(data.logs), steps = L.build(type, short && !only, data.stages);
  cur = { type, mini: short || !!only, solo: !!only, stages: { ...data.stages }, steps: only ? steps.filter(s => s.key === only) : steps, i: 0, set: 0, phase: 'ready', res: {}, val: 0, fin: {} };
  open = null; wake(); enter();
}
function enter() {
  const s = cur.steps[cur.i];
  cur.phase = 'ready'; cur.mark = 0;
  if (s && s.kind === 'reps') cur.val = s.lo;
  keep(); render(); scrollTo(0, 0);
}
// Peregangan berikutnya mulai sendiri, supaya tidak perlu menekan tombol tiap set.
function autoNext() {
  const s = cur.steps[cur.i];
  return !!(s && s.key && cur.last && T[s.key].flex && T[cur.last.key].flex);
}
function nextStep() { cur.i++; cur.set = 0; enter(); }
function record(v) {
  const s = cur.steps[cur.i], list = cur.res[s.key] = cur.res[s.key] || [];
  list.push(v); cur.last = { key: s.key, n: list.length - 1 };
  if (++cur.set >= s.sets) { cur.i++; cur.set = 0; }
  const n = cur.steps[cur.i];
  if (!n || n.kind === 'stretch') return enter();
  cur.phase = 'rest'; cur.until = Date.now() + s.rest * 1000; cur.mark = 0;
  keep(); render(); scrollTo(0, 0);
}
function tick() {
  const s = cur && cur.steps[cur.i];
  if (!s) return;
  const el = document.getElementById('clock'), now = Date.now();
  if (cur.phase === 'prep') {
    const left = Math.ceil((cur.until - now) / 1000);
    if (left <= 0) { cur.phase = 'hold'; cur.from = cur.until; cur.mark = 0; beep(1, 1175, 0.35); keep(); render(); return; }
    if (left <= 3 && cur.mark !== left) { cur.mark = left; beep(1, 660); }
    el.textContent = left;
  } else if (cur.phase === 'hold') {
    const sec = Math.max(0, Math.floor((now - cur.from) / 1000));
    if (s.kind === 'stretch') {
      const left = s.secs - sec;
      if (left <= 0) { beep(3); nextStep(); return; }
      el.textContent = `${Math.floor(left / 60)}.${String(left % 60).padStart(2, '0')}`;
      return;
    }
    const end = Math.max(s.hi, s.goal || 0);
    if (sec >= end) { beep(3, 1175); record(end); return; }
    if (sec >= s.hi && cur.mark < 2) { cur.mark = 2; beep(2); } else if (sec >= s.lo && cur.mark < 1) { cur.mark = 1; beep(1); }
    el.textContent = sec;
  } else if (cur.phase === 'rest') {
    const left = Math.ceil((cur.until - now) / 1000);
    if (left <= 0) {
      beep(2, 988, 0.25);
      if (autoNext() && now - cur.until < 5000) DO.hold(); else enter(); // jangan mulai sendiri kalau halaman lama tertutup
      return;
    }
    el.textContent = left;
  }
}
setInterval(tick, 200);

/* ---------- Tombol ---------- */
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const a = document.createElement('textarea');
    a.value = text; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove();
    if (!ok) { toast('Gagal menyalin'); return; }
  }
  toast('Hasil disalin. Tempel ke Claude.');
}
function arm(id) { // tombol berisiko perlu ditekan dua kali
  if (armed === id) { armed = null; return true; }
  armed = id; render();
  setTimeout(() => { if (armed === id) { armed = null; render(); } }, 3000);
  return false;
}
function inputNum(id, max) {
  const v = document.getElementById(id).value;
  return v === '' || !isFinite(+v) ? null : Math.min(max, Math.max(0, +v));
}
function bump(d) {
  let v;
  if (cur.phase === 'rest') { const a = cur.res[cur.last.key]; v = a[cur.last.n] = Math.max(0, a[cur.last.n] + d); }
  else v = cur.val = Math.max(0, cur.val + d);
  document.getElementById('val').textContent = v;
  keep();
}
function closeSession() { cur = null; armed = null; keep(); if (lock) lock.release(); render(); scrollTo(0, 0); }
function setStage(k, d) { data.stages[k] = Math.min(T[k].stages.length - 1, Math.max(0, L.stageOf(data.stages, k) + d)); save(); render(); toast(`${T[k].name}: tahap ${data.stages[k] + 1}`); }

const DO = {
  ...MEAL_DO,
  ...RECIPE_DO,
  ...CARDIO_DO,
  ...FOOD_DO,
  ...BODY_DO,
  ...SLEEP_DO,
  ...HIST_DO,
  ...NOTE_DO,
  tab: k => { if (k !== 'results') fresh = []; tab = k; armed = null; open = null; render(); scrollTo(0, 0); },
  start: () => begin(),
  solo: k => begin(k),
  type: k => { pick = k; open = null; render(); },
  short: k => { short = !!k; open = null; render(); },
  open: k => { open = open === +k ? null : +k; render(); },
  theme: () => {
    const root = document.documentElement, t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('latihanku-tema', t); } catch { /* tema tidak tersimpan */ }
    render();
  },
  rest: k => { cur.until = Math.max(Date.now() + 1000, cur.until + k * 1000); keep(); tick(); },
  fin: k => { // tanpa render, supaya catatan yang sedang ditulis tidak hilang
    const [name, v] = k.split(':');
    cur.fin = cur.fin || {}; cur.fin[name] = +v; keep();
    document.querySelectorAll(`[data-k^="${name}:"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  },
  next: nextStep,
  skip: () => { if (arm('skip' + cur.i)) nextStep(); }, // nomor gerakan ikut dicek, supaya tekanan kedua tidak mengenai gerakan lain
  go: enter,
  plus: () => bump(1),
  minus: () => bump(-1),
  reps: () => (cur.val > 0 ? record(cur.val) : toast('Isi jumlah rep dulu')),
  hold: () => { wake(); cur.phase = 'prep'; cur.until = Date.now() + 5000; cur.mark = 0; keep(); render(); },
  stop: () => {
    const sec = Math.floor((Date.now() - cur.from) / 1000);
    if (cur.phase === 'prep') enter();
    else if (cur.steps[cur.i].kind === 'stretch') nextStep();
    else if (sec > 0) record(sec); else enter();
  },
  end: () => { if (arm('end')) { cur.i = cur.steps.length; enter(); } },
  drop: () => {
    if (armed === 'drop') { closeSession(); return; }
    armed = 'drop'; // tanpa render, supaya isian tidak hilang
    document.querySelector('[data-do=drop]').textContent = 'Tekan lagi untuk membuang';
  },
  finish: () => {
    if (!Object.values(cur.res).some(a => a.length)) { toast('Belum ada set yang tercatat'); return; }
    const fin = cur.fin || {};
    if (fin.shoulder == null && cur.type !== 'F') { toast('Pilih dulu kondisi bahumu'); return; }
    data.logs.push({ id: String(Date.now()), date: L.dateKey(), type: cur.type, mini: cur.mini, solo: !!cur.solo, stages: cur.stages, sets: cur.res,
      sleep: fin.sleep ?? null, shoulder: fin.shoulder ?? null, note: document.getElementById('note').value.trim() });
    if (!save()) { data.logs.pop(); return; }
    view = cur.type === 'F' ? 'lentur' : 'latihan'; pick = null; short = false; tab = 'results'; closeSession(); toast('Latihan tersimpan');
  },
  up: k => setStage(k, 1),
  down: k => setStage(k, -1),
  del: k => { if (arm(k)) { data.logs = data.logs.filter(l => l.id !== k); save(); render(); } },
  saveTest: () => {
    const max = {};
    for (const k of TESTS) { const v = inputNum('t-' + k, 999); if (v != null) max[k] = v; }
    if (!Object.keys(max).length) { toast('Isi minimal satu hasil'); return; }
    data.tests.push({ date: L.dateKey(), max }); save(); DO.tab('results'); toast('Tes tersimpan');
  },
  copy: () => copy(L.report(data, L.dateKey()) + sleepReport() + mealReport()),
  share: () => navigator.share({ text: L.report(data, L.dateKey()) + sleepReport() + mealReport() }).catch(() => {}),
  backup: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backupData())], { type: 'application/json' }));
    a.download = `latihanku-${L.dateKey()}.json`; a.click();
    put(BACKUP, L.dateKey()); render(); toast('Cadangan disimpan ke folder Unduhan');
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  restore: () => document.getElementById('file').click(),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset.k); });
document.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d = null, raw = null;
  try { raw = JSON.parse(await e.target.files[0].text()); d = L.clean(raw); } catch { /* bukan JSON */ }
  if (!d) { toast('Berkas cadangan tidak dikenali'); return; }
  const ids = new Set(data.logs.map(l => l.id)), seen = new Set(data.tests.map(t => JSON.stringify(t)));
  data.logs = data.logs.concat(d.logs.filter(l => !ids.has(l.id))).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  data.tests = data.tests.concat(d.tests.filter(t => !seen.has(JSON.stringify(t)))).sort((a, b) => a.date.localeCompare(b.date));
  const had = new Set(data.cardio.map(c => c.id));
  data.cardio = data.cardio.concat(d.cardio.filter(c => !had.has(c.id))).sort(L.byDate);
  for (const k in d.stages) data.stages[k] = Math.max(data.stages[k] || 0, d.stages[k]);
  const days = new Set(data.body.map(b => b.date));
  data.body = data.body.concat(d.body.filter(b => !days.has(b.date))).sort(L.byDate);
  const slept = new Set(data.sleep.map(x => x.date));
  data.sleep = data.sleep.concat(d.sleep.filter(x => !slept.has(x.date))).sort(L.byDate);
  if (!data.sleepSet.wake) data.sleepSet = d.sleepSet;
  save();
  try { await restoreExtra(raw); } catch { render(); toast('Latihan pulih, tapi catatan makan gagal'); return; }
  render(); toast('Cadangan digabungkan');
});
checkBadges();
if (!cur) { draft = read(DRAFT); if (draft) { draft.photo = null; tab = 'meal'; } } // lanjutkan isian yang belum disimpan
render();
store('readonly', s => s.getAll()).then(list => { meals = list; if (!cur && tab !== 'meal') render(); }).catch(() => toast('Penyimpanan makanan tidak tersedia'));
takeNoteLink();
addEventListener('hashchange', takeNoteLink);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNotes(); });
if (data.logs.length && navigator.storage && navigator.storage.persist) navigator.storage.persist(); // minta browser tidak membuang data
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const had = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !cur) location.reload(); }); // pakai versi baru, kecuali sedang latihan
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
