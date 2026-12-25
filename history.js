// Halaman Hasil (dibagi lima) dan riwayat per tanggal. Tekan tanggal untuk melihat isinya.
const VIEWS = [['latihan', 'Latihan'], ['lentur', 'Lentur'], ['badan', 'Badan'], ['tidur', 'Tidur'], ['riwayat', 'Riwayat']];
const HIST = [['latihan', '🏋️', 'Latihan'], ['makan', '🍱', 'Makan'], ['kardio', '🏃', 'Kardio'], ['lentur', '🧘', 'Peregangan'], ['tidur', '😴', 'Tidur']];
const BACKUP = 'latihanku-cadangan';
let view = 'latihan', hist = 'latihan', histDay = null, histMax = 30;

function results() {
  const body = { latihan: strengthView, lentur: () => flexBox() + btn('startFlex', 'Mulai Kelenturan →', 'pri big'), badan: bodyResults, tidur: sleepView, riwayat: historyView }[view]();
  return `<div class="seg" role="group" aria-label="Bagian hasil">${VIEWS.map(([k, n]) => `<button class="pick" data-do="view" data-k="${k}" aria-pressed="${view === k}">${n}</button>`).join('')}</div>${freshBox()}${body}`;
}
function strengthView() {
  const t = L.totals(data.logs);
  const max = TESTS.map(k => {
    const b = L.best(data, k), a = L.BASE[k], diff = a != null && b && b.value !== a ? ` <span class="${b.value > a ? 'good' : 'bad'}">${b.value > a ? '+' : ''}${b.value - a}</span>` : '';
    const name = k === 'lsit' ? 'Tuck L-sit' : k === 'lever' ? 'Tuck front lever' : T[k].name;
    return `<tr><td>${name}</td><td><b>${b ? `${b.value} ${T[k].unit}` : 'belum ada'}</b>${diff}${b ? `<small class="gzi">${{ base: 'titik awal', test: 'dari tes', log: 'dari latihan' }[b.from]}${b.date ? ', ' + nice(b.date) : ''}</small>` : ''}</td></tr>`;
  }).join('');
  const charts = Object.keys(T).filter(k => !T[k].flex).map(k => {
    const s = L.series(data.logs, k, data.stages).slice(-6);
    if (!s.length) return '';
    const top = Math.max(...s.map(x => x.best), 1);
    return `<div class="panel"><div class="mini"><span>${T[k].strength ? T[k].name : T[k].stages[L.stageOf(data.stages, k)].name}</span><b class="accent">${s[s.length - 1].best} ${T[k].unit}</b></div>
      <div class="bars">${s.map(x => `<div title="${nice(x.date)}">${x.best}<i style="height:${x.best / top * 70}%"></i></div>`).join('')}</div></div>`;
  }).join('');
  return `<section class="hero"><span class="tag">Total</span><h2>Perkembanganmu</h2>
      <div class="stats"><div><b>${t.sessions}</b>sesi</div><div><b>${t.reps}</b>rep</div><div><b>${t.secs}</b>detik</div></div>
      ${btn('copy', 'Salin hasil untuk Claude', 'pri big')}${navigator.share ? btn('share', 'Bagikan lewat WhatsApp', 'wide') : ''}</section>
    ${badgesBox()}
    <h3>💪 Kemampuan maksimal</h3><table>${max}</table>${btn('tab', 'Catat tes maksimal', 'wide', 'test')}
    <p class="muted under">Tes ulang setiap 4 minggu. Titik awal: 20 Desember 2026.</p>
    <h3>📈 Set terbaik tiap sesi</h3>${charts ? `<div class="grid2">${charts}</div>` : '<div class="box">Grafik muncul setelah latihan pertamamu tersimpan.</div>'}
    ${cardioResults()}
    <h3>💾 Cadangan</h3><p class="muted">Semua data hanya tersimpan di perangkat ini. Cadangan berisi latihan, kardio, badan, tidur, ukuran ayam, dan catatan makan. Foto makanan tidak ikut, jadi kirim ke laptop.</p>
    <p class="muted">${read(BACKUP) ? `Terakhir disimpan ${nice(read(BACKUP))}.` : 'Belum pernah disimpan.'}</p>
    <div class="row">${btn('backup', 'Simpan')}${btn('restore', 'Pulihkan')}</div><input type="file" id="file" accept=".json,application/json" hidden>`;
}

/* ---------- Riwayat ---------- */
function logCard(l) {
  return `<div class="panel"><div class="head"><span class="tag ${l.solo ? 'f' : ''}">${l.solo ? 'Satu gerakan' : `${sesi(l.type)}${l.mini ? (l.type === 'F' ? ' · singkat' : ' · 5 menit') : ''}`}</span></div>
    <p>${Object.keys(l.sets).filter(k => l.sets[k].length).map(k => `${T[k].name} <b>${l.sets[k].join(' / ')}</b>`).join('<br>')}</p>
    <p class="muted">${[l.sleep != null ? `Tidur ${l.sleep} jam` : '', l.shoulder != null ? `bahu ${l.shoulder}/10` : '', esc(l.note)].filter(Boolean).join(', ')}</p>
    ${btn('del', armed === l.id ? 'Tekan lagi untuk menghapus' : 'Hapus', 'danger', esc(l.id))}</div>`;
}
const uniq = a => [...new Set(a)].join(', ');
const HIST_OF = { // daftar, ringkasan satu hari, isi satu hari
  latihan: { list: () => data.logs.filter(l => l.type !== 'F'), sum: a => uniq(a.map(l => (l.solo ? 'Satu gerakan' : sesi(l.type)))), card: logCard },
  lentur: { list: () => data.logs.filter(l => l.type === 'F'), sum: a => `${mnt(a.reduce((x, l) => x + Object.values(l.sets).flat().reduce((p, q) => p + q, 0), 0) / 60)} menit menahan`, card: logCard },
  tidur: { list: () => data.sleep, sum: a => [a[0].bed ? `${jam(L.mins(a[0].bed))} - ${jam(L.mins(a[0].wake))} · ${lama(L.sleepDur(a[0]))}` : '', a[0].nap ? `siang ${lama(a[0].nap)}` : ''].filter(Boolean).join(' · '), card: sleepCard },
  kardio: { list: () => data.cardio, sum: a => a.map(c => `${esc(c.kind)} ${L.dec(c.min)} menit${c.km ? `, ${L.dist(c)}` : ''}`).join(' · '), card: cardioCard },
  makan: { list: () => meals, sum: a => { const t = sumGizi(a); return `${a.length} makanan · ${Math.round(t.prot)} g protein · ${kcalText(t.kcal)} kkal`; }, card: mealCard, foot: d => btn('sendDay', 'Kirim ulang tanggal ini ke laptop', 'wide', d) },
};
function historyView() {
  const h = HIST_OF[hist], all = h.list(), days = [...new Set(all.map(x => x.date))].sort().reverse();
  let month = '';
  return `<h3>🗓️ Riwayat</h3><div class="cards">${HIST.map(([k, i, n]) => `<button class="pick" data-do="hist" data-k="${k}" aria-pressed="${hist === k}">${i} ${n}</button>`).join('')}</div>
    ${days.length ? `<p class="muted under">${days.length} hari tercatat. Tekan tanggal untuk melihat isinya.</p>` : '<div class="box">Belum ada catatan di sini.</div>'}
    <div class="opts">${days.slice(0, histMax).map(d => {
      const items = all.filter(x => x.date === d).sort((a, b) => a.id - b.id), on = histDay === d, at = new Date(d + 'T12:00:00');
      const m = at.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), head = m !== month ? `<h3 class="lbl">${m}</h3>` : '';
      month = m;
      return `${head}<div class="opt ${on ? 'on' : ''}"><button data-do="histDay" data-k="${d}" aria-expanded="${on}"><span class="nm">${at.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}<small>${h.sum(items)}</small></span><span class="chev">${on ? '−' : '+'}</span></button>
        ${on ? `<div class="more">${items.map(h.card).join('')}${h.foot ? h.foot(d) : ''}</div>` : ''}</div>`;
    }).join('')}</div>${days.length > histMax ? btn('histMore', 'Tampilkan yang lebih lama', 'wide') : ''}`;
}

/* ---------- Pengingat cadangan ---------- */
function backupNote() {
  const dates = [data.logs, data.cardio, data.body, data.sleep, meals].flat().map(x => x.date).sort();
  if (!dates.length) return '';
  const last = read(BACKUP), days = L.apart(last || dates[0], L.dateKey());
  return days >= 7 ? `<div class="box warn"><b>Simpan cadangan</b>${last ? `Terakhir ${days} hari lalu.` : 'Datamu belum pernah dicadangkan.'} Kalau data browser terhapus, riwayatmu ikut hilang.${btn('backup', 'Simpan cadangan', 'wide')}</div>` : '';
}
function upsBox(ups) { // paling banyak dua saran sekaligus
  if (!ups.length) return '';
  return `<div class="box focus"><b>Siap naik tahap</b>Naikkan 1-2 gerakan saja per minggu, kalau semua set rapi dan bahu tidak nyeri.
    ${ups.slice(0, 2).map(k => `<div class="uprow"><span>${T[k].name}</span>${btn('up', 'Naik', 'sel small', k)}</div>`).join('')}
    ${ups.length > 2 ? `<p class="muted">${ups.length - 2} gerakan lain juga siap. Lihat nanti di tab Tahap.</p>` : ''}</div>`;
}
const HIST_DO = {
  view: k => { fresh = []; view = k; armed = null; render(); scrollTo(0, 0); },
  hist: k => { hist = k; histDay = null; histMax = 30; armed = null; render(); },
  histDay: d => { histDay = histDay === d ? null : d; armed = null; render(); },
  histMore: () => { histMax += 30; render(); },
  mealHist: () => { view = 'riwayat'; hist = 'makan'; histDay = null; DO.tab('results'); },
  startFlex: () => { pick = 'F'; DO.tab('home'); },
};
