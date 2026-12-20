const L = Logic, T = L.TRACKS, app = document.getElementById('app'), tabs = document.getElementById('tabs');
const KEY = 'latihanku-v1', CUR = 'latihanku-sesi';
const TESTS = ['push', 'pull', 'pike', 'lsit', 'lever'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let data = L.clean(read(KEY)) || { logs: [], tests: [], stages: {} };
let cur = read(CUR), tab = 'home', pick = null, armed = null;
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
const save = () => put(KEY, data), keep = () => put(CUR, cur);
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

/* ---------- Halaman ---------- */
const range = s => (s.lo === s.hi ? s.lo : `${s.lo}-${s.hi}`);
const target = (s, unit) => `${s.sets} x ${range(s)} ${unit}`;
const stepper = (value, sm) => `<div class="step ${sm ? 'sm' : ''}"><button data-do="minus" aria-label="Kurangi">&minus;</button><b id="val">${value}</b><button data-do="plus" aria-label="Tambah">+</button></div>`;

function home() {
  const today = L.dateKey(), type = pick || L.nextType(data.logs), since = L.daysSince(data.logs, today);
  const last = data.logs[data.logs.length - 1], steps = L.build(type, false, data.stages);
  let note = '';
  if (last && last.shoulder >= 4 && type === 'B') note = `Terakhir bahumu ${last.shoulder}/10. Kalau masih pegal, pilih Sesi A yang ringan atau istirahat.`;
  else if (since !== null && since < 2) note = `Sesi terakhirmu ${since <= 0 ? 'hari ini' : 'kemarin'}. Sebaiknya ada jeda minimal 1 hari.`;
  const ups = L.readyToLevel(data.logs, data.stages);
  return `<h1>Sesi ${type}: ${type === 'A' ? 'L-sit dan tarik' : 'handstand dan dorong'}</h1>
    <p class="mute">Minggu ini ${L.weekCount(data.logs, today)} sesi, target 2-3.${last ? ` Terakhir ${nice(last.date)}.` : ''}</p>
    ${note ? `<p class="note">${note}</p>` : ''}
    ${ups.map(k => `<div class="note"><b>${T[k].name}: siap naik tahap</b><br>Naik kalau semua set rapi dan bahu tidak nyeri.<button class="wide" data-do="up" data-k="${k}">Naik tahap</button></div>`).join('')}
    <button class="big" data-do="start">Mulai latihan</button>
    <div class="row"><button class="wide" data-do="mini">Versi 5 menit</button><button class="wide" data-do="swap">Ganti ke Sesi ${type === 'A' ? 'B' : 'A'}</button></div>
    <ul class="list">${steps.map(s => `<li><span>${s.name}</span><b>${s.kind === 'list' ? '3-4 menit' : s.kind === 'stretch' ? '2 menit' : target(s, T[s.key].unit)}</b></li>`).join('')}</ul>
    <p class="mute small">Hentikan latihan kalau ada nyeri tajam, kesemutan, atau bahu terasa mau lepas.</p>`;
}
function results() {
  const t = L.totals(data.logs);
  const max = TESTS.map(k => {
    const a = L.BASE[k], test = data.tests.filter(x => x.max[k] != null).pop(), b = test ? test.max[k] : null;
    const now = b != null ? b : a, diff = a != null && b != null && b !== a ? ` (${b > a ? '+' : ''}${b - a})` : '';
    return `<li><span>${T[k].name}</span><b>${now != null ? `${now} ${T[k].unit}` : 'belum dites'}${diff}</b></li>`;
  }).join('');
  const charts = Object.keys(T).map(k => {
    const s = L.series(data.logs, k, data.stages).slice(-10);
    if (!s.length) return '';
    const top = Math.max(...s.map(x => x.best), 1);
    return `<div class="card"><div class="head"><span>${T[k].strength ? T[k].name : T[k].stages[L.stageOf(data.stages, k)].name}</span><span>${s[s.length - 1].best} ${T[k].unit}</span></div>
      <div class="bars">${s.map(x => `<div title="${nice(x.date)}">${x.best}<i style="height:${x.best / top * 75}%"></i></div>`).join('')}</div></div>`;
  }).join('');
  const history = data.logs.slice().reverse().map(l => `<div class="card"><div class="head"><span>${nice(l.date)}</span><span>Sesi ${l.type}${l.mini ? ', 5 menit' : ''}</span></div>
      <p class="small" style="margin:6px 0 0">${Object.keys(l.sets).filter(k => l.sets[k].length).map(k => `${T[k].name} ${l.sets[k].join('/')}`).join('<br>')}</p>
      <p class="small mute" style="margin:6px 0 0">${[l.sleep != null ? `Tidur ${l.sleep} jam` : '', l.shoulder != null ? `bahu ${l.shoulder}/10` : '', esc(l.note)].filter(Boolean).join(', ')}</p>
      <button class="plain danger small" style="padding-left:0" data-do="del" data-k="${esc(l.id)}">${armed === l.id ? 'Tekan lagi untuk menghapus' : 'Hapus'}</button></div>`).join('');
  return `<h1>Hasil</h1>
    <div class="totals"><div><b>${t.sessions}</b>sesi</div><div><b>${t.reps}</b>rep</div><div><b>${t.secs}</b>detik tahan</div></div>
    <button class="big" data-do="copy">Salin hasil untuk Claude</button>
    ${navigator.share ? '<button class="wide" data-do="share">Bagikan lewat WhatsApp atau lainnya</button>' : ''}
    <h2>Kemampuan maksimal</h2><ul class="list">${max}</ul>
    <button class="wide" data-do="test">Catat tes maksimal</button>
    <p class="mute small" style="margin-top:8px">Tes ulang setiap 4 minggu. Titik awal: 20 Desember 2026.</p>
    <h2>Set terbaik tiap sesi</h2>${charts || '<p class="mute">Grafik muncul setelah sesi pertamamu tersimpan.</p>'}
    <h2>Riwayat</h2>${history || '<p class="mute">Belum ada sesi.</p>'}
    <h2>Cadangan</h2><p class="mute small">Data hanya tersimpan di perangkat ini. Simpan cadangan sesekali.</p>
    <div class="row"><button data-do="backup">Simpan cadangan</button><button data-do="restore">Pulihkan</button></div>
    <input type="file" id="file" accept=".json,application/json" hidden>`;
}
function stagesPage() {
  return '<h1>Tahap</h1><p class="mute">Naik setelah syarat tercapai rapi di dua sesi berturut-turut.</p>' + Object.keys(T).filter(k => !T[k].fixed).map(k => {
    const i = L.stageOf(data.stages, k), s = T[k].stages[i], n = T[k].stages.length;
    return `<div class="card"><div class="head"><span>${T[k].name}</span><span>Tahap ${i + 1} dari ${n}</span></div>
      <p style="margin:6px 0">${s.name}, ${target(s, T[k].unit)}</p>
      <p class="mute small">${s.goal && i < n - 1 ? `Syarat naik: ${s.sets} x ${s.goal} ${T[k].unit}` : 'Tahap terakhir di rencana ini'}</p>
      <div class="row"><button data-do="down" data-k="${k}" ${i ? '' : 'disabled'}>Turun</button><button data-do="up" data-k="${k}" ${i < n - 1 ? '' : 'disabled'}>Naik</button></div></div>`;
  }).join('');
}
function testPage() {
  const label = k => (k === 'lsit' ? 'Tuck L-sit' : k === 'lever' ? 'Tuck front lever' : T[k].name);
  return `<h1>Tes maksimal</h1><p class="mute">Isi yang kamu tes saja. Lakukan saat segar, dan berhenti begitu gerakan mulai rusak.</p>
    ${TESTS.map(k => `<label for="t-${k}">${label(k)} (${T[k].unit})</label><input type="number" inputmode="numeric" min="0" max="999" id="t-${k}">`).join('')}
    <button class="big" data-do="saveTest">Simpan tes</button><button class="plain wide" data-do="tab" data-k="results">Batal</button>`;
}

/* ---------- Layar latihan ---------- */
function work() {
  const s = cur.steps[cur.i];
  const top = `<div class="bar"><i style="width:${cur.i / cur.steps.length * 100}%"></i></div>`;
  if (!s) return `${top}<h1>Sesi selesai</h1><p class="mute">Kerja bagus. Catat kondisimu sebentar.</p>
    <label for="sleep">Tidur semalam (jam)</label><input type="number" id="sleep" inputmode="decimal" min="0" max="24" step="0.5">
    <label for="shoulder">Pegal bahu: <span id="sv">0</span>/10</label><input type="range" id="shoulder" min="0" max="10" value="0">
    <label for="note">Catatan (boleh kosong)</label><textarea id="note" rows="2" maxlength="300"></textarea>
    <button class="big" data-do="finish">Simpan sesi</button>
    <button class="plain wide danger" data-do="drop">Buang sesi ini</button>`;

  const foot = `<div class="row"><button class="plain" data-do="next">Lewati gerakan</button><button class="plain" data-do="end">${armed === 'end' ? 'Tekan lagi: akhiri' : 'Akhiri sesi'}</button></div>`;
  if (cur.phase === 'rest') {
    const p = cur.last;
    return `${top}<div class="mid"><h1>Istirahat</h1><div class="clock" id="clock"></div>
      <p>Berikutnya: ${s.name}, set ${cur.set + 1}</p>
      <p style="margin:14px 0 0"><b>Hasil set tadi</b> (${T[p.key].unit})</p>${stepper(cur.res[p.key][p.n], true)}</div>
      <button class="big" data-do="go">Lanjut sekarang</button>${foot}`;
  }
  if (s.kind === 'list') return `${top}<h1>${s.name}</h1><ul class="list">${s.items.map(x => `<li><span>${x}</span></li>`).join('')}</ul><div class="mid"></div><button class="big" data-do="next">Pemanasan selesai</button>${foot}`;
  if (cur.phase === 'prep' || cur.phase === 'hold') {
    const title = cur.phase === 'prep' ? 'Siap-siap' : s.kind === 'stretch' ? s.name : 'Tahan';
    return `${top}<div class="mid"><h1>${title}</h1><div class="clock" id="clock"></div>
      <p>${s.kind === 'stretch' ? '' : `${s.name}, target ${range(s)} detik`}</p></div><button class="big" data-do="stop">${cur.phase === 'prep' ? 'Batal' : 'Berhenti'}</button>`;
  }
  if (s.kind === 'stretch') return `${top}<h1>${s.name}</h1><p class="mute">${s.how}</p><div class="mid"><div class="clock">${s.secs / 60}</div><p class="mute">menit</p></div>
    <button class="big" data-do="hold">Mulai</button><button class="plain wide" data-do="next">Lewati</button>`;

  const set = `<p><b>Set ${cur.set + 1} dari ${s.sets}${s.sides ? `, kaki ${cur.set % 2 ? 'kanan' : 'kiri'}` : ''}</b></p>`;
  const body = s.kind === 'reps'
    ? `<p class="mute">Target ${range(s)} rep</p>${stepper(cur.val)}`
    : `<div class="clock">${range(s)}</div><p class="mute">detik. Bunyi 1x di ${s.lo}, 2x di ${s.hi}${s.goal > s.hi ? `, berhenti otomatis di ${s.goal}` : ''}.</p>`;
  return `${top}<h1>${s.name}</h1><p class="mute">${s.how}</p><div class="mid">${set}${body}</div>
    <button class="big" data-do="${s.kind}">${s.kind === 'reps' ? 'Set selesai' : 'Mulai'}</button>${foot}`;
}
function render() {
  const s = cur && cur.steps[cur.i];
  document.body.className = cur ? `work ${s && cur.phase !== 'ready' ? cur.phase : ''}` : '';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
  app.innerHTML = cur ? work() : { home, results, stages: stagesPage, test: testPage }[tab]();
  tabs.innerHTML = [['home', 'Latihan'], ['results', 'Hasil'], ['stages', 'Tahap']].map(([k, n]) => `<button data-do="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join('');
  tick();
}

/* ---------- Alur sesi ---------- */
function begin(mini) {
  const type = pick || L.nextType(data.logs);
  cur = { type, mini, stages: { ...data.stages }, steps: L.build(type, mini, data.stages), i: 0, set: 0, phase: 'ready', res: {}, val: 0 };
  wake(); enter();
}
function enter() {
  const s = cur.steps[cur.i];
  cur.phase = 'ready'; cur.mark = 0;
  if (s && s.kind === 'reps') cur.val = s.lo;
  keep(); render(); scrollTo(0, 0);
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
    if (left <= 0) { beep(2, 988, 0.25); enter(); return; }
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
  tab: k => { tab = k; armed = null; render(); scrollTo(0, 0); },
  start: () => begin(false),
  mini: () => begin(true),
  swap: () => { pick = (pick || L.nextType(data.logs)) === 'A' ? 'B' : 'A'; render(); },
  next: nextStep,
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
    document.querySelector('[data-do=drop]').textContent = 'Tekan lagi untuk membuang sesi ini';
  },
  finish: () => {
    if (!Object.values(cur.res).some(a => a.length)) { toast('Belum ada set yang tercatat'); return; }
    data.logs.push({ id: String(Date.now()), date: L.dateKey(), type: cur.type, mini: cur.mini, stages: cur.stages, sets: cur.res,
      sleep: inputNum('sleep', 24), shoulder: +document.getElementById('shoulder').value, note: document.getElementById('note').value.trim() });
    if (!save()) { data.logs.pop(); return; }
    pick = null; tab = 'results'; closeSession(); toast('Sesi tersimpan');
  },
  up: k => setStage(k, 1),
  down: k => setStage(k, -1),
  del: k => { if (arm(k)) { data.logs = data.logs.filter(l => l.id !== k); save(); render(); } },
  test: () => DO.tab('test'),
  saveTest: () => {
    const max = {};
    for (const k of TESTS) { const v = inputNum('t-' + k, 999); if (v != null) max[k] = v; }
    if (!Object.keys(max).length) { toast('Isi minimal satu hasil'); return; }
    data.tests.push({ date: L.dateKey(), max }); save(); DO.tab('results'); toast('Tes tersimpan');
  },
  copy: () => copy(L.report(data, L.dateKey())),
  share: () => navigator.share({ text: L.report(data, L.dateKey()) }).catch(() => {}),
  backup: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = `latihanku-${L.dateKey()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  restore: () => document.getElementById('file').click(),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset.k); });
document.addEventListener('input', e => { if (e.target.id === 'shoulder') document.getElementById('sv').textContent = e.target.value; });
document.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d = null;
  try { d = L.clean(JSON.parse(await e.target.files[0].text())); } catch { /* bukan JSON */ }
  if (!d) { toast('Berkas cadangan tidak dikenali'); return; }
  const ids = new Set(data.logs.map(l => l.id)), seen = new Set(data.tests.map(t => JSON.stringify(t)));
  data.logs = data.logs.concat(d.logs.filter(l => !ids.has(l.id))).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  data.tests = data.tests.concat(d.tests.filter(t => !seen.has(JSON.stringify(t)))).sort((a, b) => a.date.localeCompare(b.date));
  for (const k in d.stages) data.stages[k] = Math.max(data.stages[k] || 0, d.stages[k]);
  save(); render(); toast('Cadangan digabungkan');
});
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
