// Semua tampilan. Memakai data, cur, pick, dan lainnya dari app.js saat dipanggil.
const TABS = [['home', '🏋️', 'Latihan'], ['meals', '🍱', 'Makan'], ['results', '📊', 'Hasil'], ['stages', '🎯', 'Tahap']];
const INFO = { A: ['L-sit dan tarik', 'L-sit, pull up, front lever, row'], B: ['Handstand dan dorong', 'Handstand, push up, kaki'], F: ['Kelenturan seluruh badan', 'Hari istirahat atau setelah lari'] };
const sesi = t => (t === 'F' ? 'Kelenturan' : `Sesi ${t}`);
const SLEEP = [[4, '4 jam'], [5, '5 jam'], [6, '6 jam'], [7, '7 jam'], [8, '8 jam'], [9, '9+ jam']];
const SHOULDER = [[0, 'Tidak pegal'], [2, 'Sedikit pegal'], [5, 'Pegal sekali'], [8, 'Nyeri']];

const range = s => (s.lo === s.hi ? s.lo : `${s.lo}-${s.hi}`);
const target = (s, unit) => (s.sides ? `${s.sets / 2} x ${range(s)} ${unit} per kaki` : `${s.sets} x ${range(s)} ${unit}`);
const btn = (act, text, cls = '', k = '') => `<button class="btn ${cls}" data-do="${act}"${k !== '' ? ` data-k="${k}"` : ''}>${text}</button>`;
const card = (act, k, small, text, on) => `<button class="pick" data-do="${act}" data-k="${k}" aria-pressed="${on}"><b>${small}</b>${text}</button>`;
const stepper = (value, sm) => `<div class="step ${sm ? 'sm' : ''}"><button class="btn" data-do="minus" aria-label="Kurangi">&minus;</button><b id="val">${value}</b><button class="btn" data-do="plus" aria-label="Tambah">+</button></div>`;

function home() {
  const today = L.dateKey(), next = L.nextType(data.logs), type = pick || next, since = L.daysSince(data.logs, today);
  const last = data.logs.filter(l => l.shoulder != null).pop(), steps = L.build(type, short, data.stages), week = L.weekCount(data.logs, today);
  let note = '';
  if (last && last.shoulder >= 4 && type === 'B') note = 'Terakhir bahumu pegal atau nyeri. Kalau belum pulih, pilih Sesi A yang ringan atau istirahat.';
  else if (type !== 'F' && since !== null && since < 2) note = `Sesi terakhirmu ${since <= 0 ? 'hari ini' : 'kemarin'}. Sebaiknya ada jeda minimal 1 hari.`;
  const lentur = L.weekCount(data.logs, today, true);
  const ups = L.readyToLevel(data.logs, data.stages);
  return `<section class="hero"><span class="tag">${type === next ? 'Giliranmu' : 'Pilihanmu'} · ${sesi(type)}</span>
      <h2>${INFO[type][0]}</h2>
      <div class="prog"><i style="width:${Math.min(1, type === 'F' ? lentur / 4 : week / 3) * 100}%"></i></div>
      <p class="muted">${type === 'F' ? `${lentur} dari 3-4x kelenturan minggu ini` : `${week} dari 2-3 sesi minggu ini`}</p>
      ${note ? `<div class="box warn">${note}</div>` : ''}
      <h3 class="lbl">Pilih sesi</h3><div class="cards">${['A', 'B'].map(t => card('type', t, `Sesi ${t}${t === next ? ' · giliran' : ''}`, INFO[t][1], t === type)).join('')}</div>
      <div class="cards one">${card('type', 'F', '🧘 Kelenturan', INFO.F[1], type === 'F')}</div>
      <h3 class="lbl">Pilih durasi</h3><div class="cards">${card('short', '', type === 'F' ? '30-35 menit' : '25-30 menit', 'Lengkap', !short)}${card('short', '1', type === 'F' ? '± 8 menit' : '5 menit', 'Saat lelah', short)}</div>
      ${btn('start', `Mulai ${sesi(type)} →`, 'pri big')}</section>
    ${ups.map(k => `<div class="box focus"><b>${T[k].name}: siap naik tahap</b>Naik kalau semua set rapi dan bahu tidak nyeri.${btn('up', 'Naik tahap', 'sel wide', k)}</div>`).join('')}
    ${type === 'F' ? flexBox() : ''}
    ${cardioHome()}
    <h3>📋 Isi latihan</h3><p class="muted">Tekan gerakan untuk melihat caranya.</p>
    <div class="opts">${steps.map((s, i) => {
      const on = open === i, amount = s.kind === 'list' ? (short ? 'singkat' : '3-4 menit') : s.kind === 'stretch' ? '2 menit' : target(s, T[s.key].unit);
      return `<div class="opt ${on ? 'on' : ''}"><button data-do="open" data-k="${i}" aria-expanded="${on}"><span class="num">${i + 1}</span><span class="nm">${s.name}<small>${amount}</small></span><span class="chev">${on ? '−' : '+'}</span></button>
        ${on ? `<div class="more">${s.items ? `<ul>${s.items.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${s.how}</p>`}${s.key ? btn('solo', 'Latihan ini saja', 'wide', s.key) : ''}</div>` : ''}</div>`;
    }).join('')}</div>`;
}
const mnt = n => L.dec(Math.round(n * 10) / 10);
function flexBox() { // menit per otot minggu ini, garis penuh = 10 menit
  const w = L.flexWeek(data.logs, L.dateKey()), ok = w.filter(x => x.min >= L.FLEX.enough).length;
  return `<h3>🧘 Kelenturan minggu ini</h3><p class="muted">${ok} dari ${w.length} otot sudah cukup. Patokan per otot: ${L.FLEX.enough} menit cukup, ${L.FLEX.max} menit maksimal.</p>
    <div class="panel">${w.map(x => `<div class="flexrow"><div><span>${x.name}${x.sides ? ' <small>per kaki</small>' : ''}</span><b class="${x.min >= L.FLEX.enough ? 'accent' : ''}">${x.min >= L.FLEX.max ? '★ ' : x.min >= L.FLEX.enough ? '✓ ' : ''}${mnt(x.min)} mnt</b></div>
      <div class="prog half"><i style="width:${Math.min(1, x.min / L.FLEX.max) * 100}%"></i></div></div>`).join('')}</div>`;
}
function results() {
  const t = L.totals(data.logs);
  const max = TESTS.map(k => {
    const a = L.BASE[k], test = data.tests.filter(x => x.max[k] != null).pop(), b = test ? test.max[k] : null;
    const now = b != null ? b : a, diff = a != null && b != null && b !== a ? ` <span class="${b > a ? 'good' : 'bad'}">${b > a ? '+' : ''}${b - a}</span>` : '';
    return `<tr><td>${T[k].name}</td><td><b>${now != null ? `${now} ${T[k].unit}` : 'belum dites'}</b>${diff}</td></tr>`;
  }).join('');
  const charts = Object.keys(T).filter(k => !T[k].flex).map(k => {
    const s = L.series(data.logs, k, data.stages).slice(-10);
    if (!s.length) return '';
    const top = Math.max(...s.map(x => x.best), 1);
    return `<div class="panel"><div class="head"><span>${T[k].strength ? T[k].name : T[k].stages[L.stageOf(data.stages, k)].name}</span><span class="accent">${s[s.length - 1].best} ${T[k].unit}</span></div>
      <div class="bars">${s.map(x => `<div title="${nice(x.date)}">${x.best}<i style="height:${x.best / top * 75}%"></i></div>`).join('')}</div></div>`;
  }).join('');
  const history = data.logs.slice().reverse().map(l => `<div class="panel"><div class="head"><span>${nice(l.date)}</span><span class="tag ${l.solo ? 'f' : ''}">${l.solo ? 'Satu gerakan' : `${sesi(l.type)}${l.mini ? (l.type === 'F' ? ' · singkat' : ' · 5 menit') : ''}`}</span></div>
      <p>${Object.keys(l.sets).filter(k => l.sets[k].length).map(k => `${T[k].name} <b>${l.sets[k].join(' / ')}</b>`).join('<br>')}</p>
      <p class="muted">${[l.sleep != null ? `Tidur ${l.sleep} jam` : '', l.shoulder != null ? `bahu ${l.shoulder}/10` : '', esc(l.note)].filter(Boolean).join(', ')}</p>
      ${btn('del', armed === l.id ? 'Tekan lagi untuk menghapus' : 'Hapus', 'danger', esc(l.id))}</div>`).join('');
  return `<section class="hero"><span class="tag">Total</span><h2>Perkembanganmu</h2>
      <div class="stats"><div><b>${t.sessions}</b>sesi</div><div><b>${t.reps}</b>rep</div><div><b>${t.secs}</b>detik</div></div>
      ${btn('copy', 'Salin hasil untuk Claude', 'pri big')}${navigator.share ? btn('share', 'Bagikan lewat WhatsApp', 'wide') : ''}</section>
    <h3>💪 Kemampuan maksimal</h3><table>${max}</table>${btn('tab', 'Catat tes maksimal', 'wide', 'test')}
    <p class="muted">Tes ulang setiap 4 minggu. Titik awal: 20 Desember 2026.</p>
    <h3>📈 Set terbaik tiap sesi</h3>${charts || '<div class="box">Grafik muncul setelah latihan pertamamu tersimpan.</div>'}
    ${flexBox()}
    ${bodyResults()}
    ${cardioResults()}
    <h3>🗓️ Riwayat latihan</h3>${history || '<div class="box">Belum ada latihan.</div>'}
    <h3>💾 Cadangan</h3><p class="muted">Semua data hanya tersimpan di perangkat ini. Cadangan berisi latihan, kardio, badan, ukuran ayam, dan catatan makan. Foto makanan tidak ikut, jadi kirim ke laptop.</p>
    <div class="row">${btn('backup', 'Simpan')}${btn('restore', 'Pulihkan')}</div><input type="file" id="file" accept=".json,application/json" hidden>`;
}
function stagesPage() {
  return `<span class="tag">Tahap</span><h2>Naik sedikit demi sedikit</h2><p class="lead">Naik setelah syaratnya tercapai rapi di dua sesi lengkap berturut-turut.</p>` + Object.keys(T).filter(k => !T[k].fixed).map(k => {
    const i = L.stageOf(data.stages, k), all = T[k].stages, s = all[i];
    return `<div class="panel"><div class="head"><span>${T[k].name}</span><span class="accent">${i + 1} dari ${all.length}</span></div>
      <ol class="path">${all.map((x, n) => `<li class="${n < i ? 'past' : n === i ? 'now' : ''}">${T[k].strength ? target(x, T[k].unit) : x.name}</li>`).join('')}</ol>
      <p class="muted">${s.goal && i < all.length - 1 ? `Syarat naik: ${target({ ...s, lo: s.goal, hi: s.goal }, T[k].unit)}` : 'Tahap terakhir di rencana ini'}</p>
      <div class="row"><button class="btn" data-do="down" data-k="${k}" ${i ? '' : 'disabled'}>← Turun</button><button class="btn pri" data-do="up" data-k="${k}" ${i < all.length - 1 ? '' : 'disabled'}>Naik →</button></div></div>`;
  }).join('');
}
function guide() {
  return `<span class="tag">Panduan</span><h2>Cara latihan</h2>
    <ol class="steps"><li><b>2-3 sesi per minggu</b>, bergantian A dan B, tanpa hari tetap.</li><li><b>Jeda minimal 1 hari.</b> Kalau terlewat, lanjutkan saja urutannya.</li>
    <li><b>Berhenti saat posisi mulai rusak</b>, meskipun target belum tercapai.</li><li><b>Sisakan 1-2 rep</b> di pull up dan push up.</li></ol>
    <div class="box tip"><b>Kelenturan</b>3-4x seminggu di hari istirahat, setelah lari, atau sebelum tidur. Jangan tepat sebelum Sesi A atau B. Bunyi 1x di 30 detik, 2x di 45 detik lalu berhenti sendiri.</div>
    <div class="box"><b>Dasar patokan 5-10 menit</b>Dihitung per kelompok otot per minggu, bukan total seluruh badan. Gabungan 188 penelitian menemukan manfaatnya maksimal di sekitar 10 menit (<a href="https://doi.org/10.1007/s40279-024-02143-9" target="_blank" rel="noopener">Ingram dkk., 2025</a>). Tinjauan lain menyarankan minimal 5 menit (<a href="https://pubmed.ncbi.nlm.nih.gov/29506306/" target="_blank" rel="noopener">Thomas dkk., 2018</a>).</div>
    <div class="box tip"><b>Lelah atau kurang tidur?</b>Pilih durasi 5 menit. Kalau sangat lelah atau sakit, istirahat saja.</div>
    <div class="box focus"><b>Hanya sempat satu gerakan?</b>Tekan gerakannya di halaman Latihan, lalu pilih Latihan ini saja. Giliran A dan B tidak berubah.</div>
    <div class="box bad"><b>Hentikan latihan kalau ada</b>nyeri tajam, nyeri di dalam sendi, kesemutan, lengan melemah, atau bahu terasa mau lepas. Periksakan kalau menetap atau berulang.</div>
    <h3>🎨 Arti warna layar</h3><div class="stats"><div class="c-prep"><b>Siap</b>5 detik</div><div class="c-hold"><b>Tahan</b>mulai</div><div class="c-rest"><b>Rehat</b>istirahat</div></div>`;
}
function testPage() {
  const label = k => (k === 'lsit' ? 'Tuck L-sit' : k === 'lever' ? 'Tuck front lever' : T[k].name);
  return `<span class="tag f">Tes</span><h2>Tes maksimal</h2><p class="lead">Isi yang kamu tes saja. Lakukan saat segar, dan berhenti begitu gerakan mulai rusak.</p>
    ${TESTS.map(k => `<label for="t-${k}">${label(k)} (${T[k].unit})</label><input type="number" inputmode="numeric" min="0" max="999" id="t-${k}">`).join('')}
    ${btn('saveTest', 'Simpan tes', 'pri big')}${btn('tab', 'Batal', 'wide', 'results')}`;
}

/* ---------- Layar latihan ---------- */
function work() {
  const s = cur.steps[cur.i];
  const top = `<div class="prog"><i style="width:${cur.i / cur.steps.length * 100}%"></i></div>`;
  const choice = (name, list) => `<div class="cards three">${list.map(([v, text]) => `<button class="pick" data-do="fin" data-k="${name}:${v}" aria-pressed="${!!cur.fin && cur.fin[name] === v}">${text}</button>`).join('')}</div>`;
  if (!s) return `${top}<span class="tag">Selesai</span><h2>Kerja bagus!</h2><p class="lead">Catat kondisimu sebentar.</p>
    <h3 class="lbl">Tidur semalam</h3>${choice('sleep', SLEEP)}
    <h3 class="lbl">Kondisi bahu sekarang</h3>${choice('shoulder', SHOULDER).replace('three', '')}
    <label for="note">Catatan (boleh kosong)</label><textarea id="note" rows="2" maxlength="300"${cur.type === 'F' ? ' placeholder="Bagian yang paling kaku hari ini"' : ''}></textarea>
    ${btn('finish', 'Simpan latihan', 'pri big')}${btn('drop', 'Buang latihan ini', 'danger wide')}`;

  const foot = `<div class="row foot">${btn('next', 'Lewati')}${btn('end', armed === 'end' ? 'Tekan lagi' : 'Akhiri')}</div>`;
  const tag = `<div><span class="tag">Gerakan ${cur.i + 1} dari ${cur.steps.length}</span></div>`;
  if (cur.phase === 'rest') {
    const p = cur.last;
    return `${top}<div class="mid"><h2>Istirahat</h2><div class="clock" id="clock"></div>
      <div class="row tight">${btn('rest', '−15 detik', '', '-15')}${btn('rest', '+15 detik', '', '15')}</div>
      <p>Berikutnya: <b>${s.name}, set ${cur.set + 1}</b></p>
      <div class="panel"><b>Hasil set tadi (${T[p.key].unit})</b>${stepper(cur.res[p.key][p.n], true)}</div></div>
      ${btn('go', 'Lanjut sekarang →', 'pri big')}${foot}`;
  }
  if (s.kind === 'list') return `${top}${tag}<h2>${s.name}</h2><ol class="steps">${s.items.map(x => `<li>${x}</li>`).join('')}</ol><div class="mid"></div>${btn('next', 'Pemanasan selesai →', 'pri big')}${foot}`;
  if (cur.phase === 'prep' || cur.phase === 'hold') {
    const title = cur.phase === 'prep' ? 'Siap-siap' : s.kind === 'stretch' ? s.name : 'Tahan!';
    return `${top}<div class="mid"><h2>${title}</h2><div class="clock" id="clock"></div>
      <p>${s.kind === 'stretch' ? '' : `${s.name}, target ${range(s)} detik`}</p></div>${btn('stop', cur.phase === 'prep' ? 'Batal' : 'Berhenti', 'big')}`;
  }
  if (s.kind === 'stretch') return `${top}${tag}<h2>${s.name}</h2><p class="lead">${s.how}</p><div class="mid"><div class="clock">2</div><p class="muted">menit</p></div>
    ${btn('hold', 'Mulai', 'pri big')}${foot}`;

  const dots = `<div class="dots" aria-label="Set ${cur.set + 1} dari ${s.sets}">${Array.from({ length: s.sets }, (_, n) => `<i class="${n < cur.set ? 'past' : n === cur.set ? 'now' : ''}">${n < cur.set ? '✓' : n + 1}</i>`).join('')}</div>${s.sides ? `<p><b>Kaki ${cur.set % 2 ? 'kanan' : 'kiri'}</b></p>` : ''}`;
  const body = s.kind === 'reps'
    ? `<p class="muted">Target ${range(s)} rep</p>${stepper(cur.val)}`
    : `<div class="clock goal">${range(s)}</div><p class="muted">detik. Bunyi 1x di ${s.lo}, 2x di ${s.hi}${s.goal > s.hi ? `, berhenti otomatis di ${s.goal}` : ''}.</p>`;
  return `${top}${tag}<h2>${s.name}</h2><p class="lead">${s.how}</p><div class="mid">${dots}${body}</div>
    ${btn(s.kind, s.kind === 'reps' ? 'Set selesai ✓' : 'Mulai', 'pri big')}${foot}`;
}
