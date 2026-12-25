// Berat badan dan lingkar perut. Boleh diisi salah satu. Disimpan di data.body, hanya di perangkat.
const BODY = [['kg', 'Berat', 'kg'], ['waist', 'Lingkar perut', 'cm'], ['reach', 'Jari ke ujung kaki', 'cm']];
let bodyDraft = null;
const newBody = () => ({ date: L.dateKey(), kg: '', waist: '', reach: '' });

function bodyPage() {
  const d = bodyDraft = bodyDraft || newBody();
  return `<span class="tag f">Badan</span><h2>Catat badan</h2><p class="lead">Boleh isi sebagian saja. Cukup seminggu sekali.</p>
    <label for="b-date">Tanggal</label><input type="date" id="b-date" data-b="date" max="${L.dateKey()}" value="${esc(d.date)}">
    <label for="b-kg">Berat badan (kg)</label><input type="text" inputmode="decimal" id="b-kg" data-b="kg" maxlength="6" value="${esc(d.kg)}">
    <label for="b-waist">Lingkar perut (cm)</label><input type="text" inputmode="decimal" id="b-waist" data-b="waist" maxlength="6" value="${esc(d.waist)}">
    <label for="b-reach">Jarak jari tangan ke ujung kaki (cm)</label><input type="text" inputmode="decimal" id="b-reach" data-b="reach" maxlength="6" placeholder="0 kalau sudah menyentuh" value="${esc(d.reach)}">
    <div class="box tip"><b>Cara ukur</b>Berat dan perut: pagi sebelum makan, pita sejajar pusar, perut tidak ditahan. Jarak jari: setelah latihan, duduk dengan kedua kaki lurus, raih ujung kaki tanpa memaksa.</div>
    ${btn('saveBody', 'Simpan', 'pri big')}${btn('tab', 'Batal', 'wide', 'results')}`;
}
function trend(list, k) { // garis sederhana, skala mengikuti nilai terkecil dan terbesar
  const v = list.slice(-12).map(x => x[k]), lo = Math.min(...v), span = Math.max(...v) - lo || 1;
  if (v.length < 2) return '';
  const pts = v.map((y, i) => [6 + i / (v.length - 1) * 288, 62 - (y - lo) / span * 50]);
  return `<svg class="trend" viewBox="0 0 300 70" role="img" aria-label="Dari ${L.dec(v[0])} ke ${L.dec(v[v.length - 1])}"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join()).join(' ')}"/>${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`).join('')}</svg>`;
}
function bodyResults() {
  return `<h3>⚖️ Badan</h3>${data.body.length ? '' : '<div class="box">Belum ada catatan ukuran badan.</div>'}
    ${BODY.map(([k, name, unit]) => {
      const list = data.body.filter(x => x[k] != null);
      if (!list.length) return '';
      const now = list[list.length - 1][k], diff = Math.round((now - list[0][k]) * 10) / 10;
      return `<div class="panel"><div class="head"><span>${name}</span><span class="accent">${L.dec(now)} ${unit}</span></div>${trend(list, k)}
        <p class="muted">${list.length > 1 ? `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${L.dec(Math.abs(diff))} ${unit} sejak ${nice(list[0].date)}` : `Catatan pertama, ${nice(list[0].date)}`}</p></div>`;
    }).join('')}
    ${btn('newBody', '+ Catat ukuran badan', 'wide')}
    ${data.body.length ? `<details><summary>Riwayat badan</summary>${data.body.slice().reverse().map(x => `<div class="panel"><div class="head"><span>${nice(x.date)}</span><span>${BODY.filter(([k]) => x[k] != null).map(([k, , u]) => `${L.dec(x[k])} ${u}`).join(' · ')}</span></div>${btn('delBody', 'Hapus', 'danger', esc(x.id))}</div>`).join('')}</details>` : ''}`;
}
const BODY_DO = {
  newBody: () => { bodyDraft = newBody(); DO.tab('body'); },
  saveBody: () => {
    const d = bodyDraft, kg = commaNum(d.kg), waist = commaNum(d.waist), reach = commaNum(d.reach);
    if (!d.date || d.date > L.dateKey()) { toast('Tanggalnya belum benar'); return; }
    if (kg == null && waist == null && reach == null) { toast('Isi minimal satu ukuran dulu'); return; }
    if (kg != null && !(kg >= 30 && kg <= 250)) { toast('Periksa lagi angka beratnya'); return; }
    if (waist != null && !(waist >= 40 && waist <= 200)) { toast('Periksa lagi angka lingkar perutnya'); return; }
    if (reach != null && !(reach >= 0 && reach <= 80)) { toast('Periksa lagi jarak jarinya'); return; }
    const before = data.body, same = before.find(x => x.date === d.date) || {}; // satu catatan per tanggal
    data.body = before.filter(x => x !== same).concat({ id: same.id || String(Date.now()), date: d.date, kg: kg ?? same.kg ?? null, waist: waist ?? same.waist ?? null, reach: reach ?? same.reach ?? null }).sort(L.byDate);
    if (!save()) { data.body = before; return; }
    bodyDraft = null; view = 'badan'; DO.tab('results'); toast('Tersimpan');
  },
  delBody: k => { // tanpa render di tekanan pertama, supaya riwayat tetap terbuka
    if (armed === k) { armed = null; data.body = data.body.filter(x => x.id !== k); save(); render(); return; }
    armed = k;
    const b = document.querySelector(`[data-do=delBody][data-k="${k}"]`); b.textContent = 'Tekan lagi untuk menghapus';
    setTimeout(() => { if (armed === k) { armed = null; if (b.isConnected) b.textContent = 'Hapus'; } }, 3000);
  },
};
const bodyInput = e => { const b = e.target.dataset.b; if (b && bodyDraft) bodyDraft[b] = e.target.value; };
document.addEventListener('input', bodyInput);
document.addEventListener('change', bodyInput);

/* Cadangan lengkap: latihan, kardio, badan, ukuran ayam, dan catatan makan tanpa foto. */
const backupData = () => ({ ...data, geprek: read(GEPREK.key), meals: meals.map(({ photo, ...m }) => m) });
async function restoreExtra(d) {
  if (d.geprek && !read(GEPREK.key)) { const ok = v => typeof v === 'number' && v > 0 ? v : null; put(GEPREK.key, { grams: ok(d.geprek.grams), price: ok(d.geprek.price) }); }
  const str = (v, n) => String(v ?? '').slice(0, n), known = new Set(meals.map(m => m.id));
  const add = (Array.isArray(d.meals) ? d.meals : []).filter(m => m && /^\d+$/.test(m.id) && /^\d{4}-\d\d-\d\d$/.test(m.date) && Array.isArray(m.items) && m.items.length && !known.has(m.id)).map(m => ({
    id: String(m.id), date: m.date, time: str(m.time, 5), slot: SLOTS.some(s => s[0] === m.slot) ? m.slot : 'camilan', note: str(m.note, 300), photo: null, sent: !!m.sent,
    items: m.items.filter(Boolean).map(i => ({ name: str(i.name, 80), qty: str(i.qty, 8), unit: UNITS.includes(i.unit) ? i.unit : 'porsi', prot: str(i.prot, 6), kcal: str(i.kcal, 6), ...(i.own === true ? { own: true } : {}),
      ...(Array.isArray(i.gz) && i.gz.length === 2 && i.gz.every(x => Number.isFinite(x) && x >= 0) ? { gz: i.gz } : {}) })) }));
  if (add.length) { await store('readwrite', s => { add.forEach(m => s.put(m)); }); meals = meals.concat(add); }
}
