// Kardio: jenis, menit, dan jarak diisi sendiri. Disimpan di data.cardio bersama catatan latihan.
const CARDIO = [['Lari', '🏃'], ['Jalan', '🚶'], ['Berenang', '🏊'], ['Sepeda', '🚴'], ['Lompat tali', '🪢'], ['Lainnya', '✨']];
const cardioIcon = k => (CARDIO.find(c => c[0] === k) || CARDIO[5])[1];
const commaNum = s => { const t = String(s).trim().replace(',', '.'); return t === '' ? null : /^\d*\.?\d+$|^\d+\.$/.test(t) ? +t : NaN; };
let cardioDraft = null;
const newCardio = () => ({ kind: 'Lari', other: '', date: L.dateKey(), min: '', dist: '', unit: 'km', note: '' });

function cardioHome() {
  const w = L.cardioWeek(data.cardio, L.dateKey());
  return `<h3>🏃 Kardio</h3><div class="panel"><p>${w.count ? `Minggu ini <b>${w.count}x</b>, <b>${L.dec(w.min)} menit</b>${w.km ? `, <b>${L.dec(w.km)} km</b>` : ''}` : 'Belum ada kardio minggu ini.'}</p>${btn('newCardio', '+ Catat kardio', 'wide sel')}</div>`;
}
function cardioPage() {
  const d = cardioDraft = cardioDraft || newCardio();
  return `<span class="tag f">Kardio</span><h2>Catat kardio</h2>
    <h3 class="lbl">Jenis</h3><div class="cards">${CARDIO.map(([k, i]) => `<button class="pick" data-do="cardioKind" data-k="${k}" aria-pressed="${d.kind === k}">${i} ${k}</button>`).join('')}</div>
    ${d.kind === 'Lainnya' ? `<label for="c-other">Nama kardio</label><input type="text" id="c-other" data-c="other" maxlength="40" placeholder="Contoh: futsal" value="${esc(d.other)}">` : ''}
    <label for="c-date">Tanggal</label><input type="date" id="c-date" data-c="date" max="${L.dateKey()}" value="${esc(d.date)}">
    <label for="c-min">Total menit</label><input type="text" inputmode="decimal" id="c-min" data-c="min" maxlength="6" placeholder="30" value="${esc(d.min)}">
    <label for="c-dist">Jarak (boleh kosong)</label><div class="row"><input type="text" inputmode="decimal" id="c-dist" data-c="dist" maxlength="7" placeholder="${d.unit === 'km' ? '4' : '500'}" value="${esc(d.dist)}">
      <select data-c="unit" aria-label="Satuan jarak">${['km', 'meter'].map(u => `<option ${u === d.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
    <label for="c-note">Catatan (boleh kosong)</label><textarea id="c-note" data-c="note" rows="2" maxlength="300">${esc(d.note)}</textarea>
    ${btn('saveCardio', 'Simpan kardio', 'pri big')}${btn('cancelCardio', 'Batal', 'wide')}`;
}
function cardioResults() {
  const w = L.cardioWeek(data.cardio, L.dateKey()), sum = k => data.cardio.reduce((a, c) => a + (c[k] || 0), 0);
  return `<h3>🏃 Kardio</h3>${data.cardio.length ? `<div class="stats"><div><b>${data.cardio.length}</b>kali</div><div><b>${L.dec(sum('min'))}</b>menit</div><div><b>${L.dec(sum('km'))}</b>km</div></div>
      <p class="muted">Minggu ini ${L.dec(w.min)} menit${w.km ? `, ${L.dec(w.km)} km` : ''}.</p>` : '<div class="box">Belum ada kardio.</div>'}
    ${btn('newCardio', '+ Catat kardio', 'wide')}`;
}
const cardioCard = c => `<div class="panel"><div class="head"><span class="tag f">${cardioIcon(c.kind)} ${esc(c.kind)}</span></div>
  <p><b>${L.dec(c.min)} menit</b>${c.km ? ` · <b>${L.dist(c)}</b> · ${L.pace(c)}` : ''}</p>${c.note ? `<p class="muted">${esc(c.note)}</p>` : ''}
  ${btn('delCardio', armed === c.id ? 'Tekan lagi untuk menghapus' : 'Hapus', 'danger', esc(c.id))}</div>`;
const CARDIO_DO = {
  newCardio: () => { cardioDraft = cardioDraft || newCardio(); DO.tab('cardio'); },
  cancelCardio: () => { cardioDraft = null; DO.tab('home'); },
  cardioKind: k => { cardioDraft.kind = k; cardioDraft.unit = k === 'Berenang' ? 'meter' : 'km'; render(); },
  saveCardio: () => {
    const d = cardioDraft, min = commaNum(d.min), dist = commaNum(d.dist), kind = d.kind === 'Lainnya' ? d.other.trim() : d.kind;
    if (!kind) { toast('Isi nama kardionya dulu'); return; }
    if (!d.date || d.date > L.dateKey()) { toast('Tanggalnya belum benar'); return; }
    if (!(min > 0 && min <= 1440)) { toast('Isi total menit dengan angka'); return; }
    const km = dist == null ? null : d.unit === 'km' ? dist : dist / 1000;
    if (km != null && !(km > 0 && km <= 1000)) { toast('Jaraknya belum benar. Boleh dikosongkan.'); return; }
    const before = data.cardio;
    data.cardio = before.concat({ id: String(Date.now()), date: d.date, kind, min, km, note: d.note.trim() }).sort(L.byDate);
    if (!save()) { data.cardio = before; return; }
    cardioDraft = null; view = 'riwayat'; hist = 'kardio'; histDay = data.cardio.find(c => !before.includes(c)).date; DO.tab('results'); toast('Kardio tersimpan');
  },
  delCardio: k => { if (arm(k)) { data.cardio = data.cardio.filter(c => c.id !== k); save(); render(); } },
};
const cardioInput = e => { const c = e.target.dataset.c; if (c && cardioDraft) cardioDraft[c] = e.target.value; };
document.addEventListener('input', cardioInput);
document.addEventListener('change', cardioInput);
