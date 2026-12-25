// Catatan makanan. Foto disimpan di perangkat (IndexedDB) dan dikirim sebagai satu berkas HTML.
const SLOTS = [['pagi', '🌅 Pagi'], ['siang', '☀️ Siang'], ['malam', '🌙 Malam'], ['camilan', '🍌 Camilan']];
const UNITS = ['gram', 'porsi', 'butir', 'potong', 'centong', 'sendok', 'gelas', 'ml', 'buah'];
const DRAFT = 'latihanku-makan-draf';
let meals = [], draft = null;
const urls = new Map(); // id -> alamat foto sementara

const mealDB = new Promise((ok, fail) => {
  const q = indexedDB.open('latihanku-makan', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('meals', { keyPath: 'id' });
  q.onsuccess = () => ok(q.result); q.onerror = () => fail(q.error);
});
async function store(mode, run) {
  const db = await mealDB;
  return new Promise((ok, fail) => {
    const t = db.transaction('meals', mode), r = run(t.objectStore('meals'));
    t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => fail(t.error);
  });
}
const photoURL = m => {
  if (!m.photo) return '';
  if (!urls.has(m.id)) urls.set(m.id, URL.createObjectURL(m.photo));
  return urls.get(m.id);
};
const amount = i => [i.qty, i.qty ? i.unit : ''].filter(Boolean).join(' ');
const slotName = k => (SLOTS.find(s => s[0] === k) || SLOTS[3])[1];
const saveDraft = () => { const { photo, ...rest } = draft || {}; put(DRAFT, draft ? rest : null); };

function newDraft(from) {
  const d = new Date(), h = d.getHours();
  return { id: String(Date.now()), date: L.dateKey(d), time: `${String(h).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`,
    slot: h < 10 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'camilan' : 'malam',
    items: from ? from.items.map(reuse) : [{ name: '', qty: '', unit: 'gram' }], note: from ? from.note : '', photo: null, sent: false };
}

const mealCard = m => `<div class="panel">
  <div class="head"><span>${slotName(m.slot)} <span class="muted">${esc(m.time)}</span></span>${m.sent ? '<span class="tag">Terkirim</span>' : ''}</div>
  ${m.photo ? `<img class="food" src="${photoURL(m)}" alt="Foto ${esc(m.items[0].name)}">` : ''}
  ${m.items.map(i => `<p>${esc(i.name)} <b>${esc(amount(i))}</b>${itemGizi(i) ? `<small class="gzi">± ${giziText(itemGizi(i))}</small>` : ''}</p>`).join('')}${m.note ? `<p class="muted">${esc(m.note)}</p>` : ''}
  <div class="row">${btn('again', 'Ulangi', '', m.id)}${btn('delMeal', armed === m.id ? 'Tekan lagi' : 'Hapus', 'danger', m.id)}</div></div>`;
function mealsPage() { // hanya hari ini, hari lain ada di Hasil > Riwayat
  const unsent = meals.filter(m => !m.sent).length, today = meals.filter(m => m.date === L.dateKey()).sort((a, b) => a.id - b.id);
  return `<section class="hero"><span class="tag">Hari ini</span><h2>${today.length ? `${today.length} makanan tercatat` : 'Makan apa hari ini?'}</h2>${dailyBox(today)}</section>
    <div class="cards menu"><button class="pick" data-do="newMeal"><span>📷</span><strong>Foto makanan</strong><small>Catat yang dimakan</small></button>
      <button class="pick" data-do="tab" data-k="recipes"><span>🍳</span><strong>Resep</strong><small>Masak atau beli jadi</small></button></div>
    ${btn('mealHist', '🗓️ Riwayat makan', 'wide')}
    ${unsent ? btn('send', `Kirim ke laptop (${unsent} belum dikirim)`, 'wide sel') : ''}
    ${today.length ? `<h3>Hari ini</h3>${today.map(mealCard).join('')}` : ''}
    ${meals.length ? '' : '<div class="box tip"><b>Cara pakai</b>Foto makananmu, isi nama dan gramnya. Malamnya tekan Kirim ke laptop sekali saja, lalu minta Claude mengeceknya.</div>'}
    ${meals.some(m => m.sent && m.photo) ? `<h3>🧹 Ruang penyimpanan</h3><p class="muted">Hanya fotonya yang dihapus. Catatan makannya tetap ada di riwayat.</p>${btn('cleanSent', armed === 'cleanSent' ? 'Tekan lagi untuk menghapus' : 'Hapus foto yang sudah dikirim', 'danger wide')}` : ''}`;
}
function mealForm() {
  if (!draft) draft = newDraft();
  return `<span class="tag">${nice(draft.date)} · ${esc(draft.time)}</span><h2>Tambah makanan</h2>
    ${draft.photo ? `<img class="food" src="${photoURL(draft)}" alt="Foto makanan">` : ''}
    <div class="row"><label class="btn file">📷 ${draft.photo ? 'Foto ulang' : 'Ambil foto'}<input type="file" accept="image/*" capture="environment" data-photo></label>
      <label class="btn file">🖼️ Galeri<input type="file" accept="image/*" data-photo></label></div>
    <h3 class="lbl">Waktu makan</h3><div class="cards">${SLOTS.map(([k, n]) => `<button class="pick" data-do="slot" data-k="${k}" aria-pressed="${draft.slot === k}">${n}</button>`).join('')}</div>
    ${quickFoods()}
    <h3 class="lbl">Isi piring</h3>
    ${draft.items.map((it, n) => `<div class="panel item"><input type="text" data-f="name" data-n="${n}" value="${esc(it.name)}" placeholder="Contoh: dada ayam goreng" aria-label="Nama makanan" maxlength="80" autocomplete="off"><div class="chips sug" data-sug="${n}">${sugBox(it, n)}</div>
      <div class="row"><input type="text" inputmode="decimal" data-f="qty" data-n="${n}" value="${esc(it.qty)}" placeholder="Jumlah" aria-label="Jumlah" maxlength="8">
      <select data-f="unit" data-n="${n}" aria-label="Satuan">${UNITS.map(u => `<option ${u === it.unit ? 'selected' : ''}>${u}</option>`).join('')}</select>
      ${draft.items.length > 1 ? btn('delItem', '✕', 'danger x', n) : ''}</div>${giziField(it, n)}</div>`).join('')}
    ${btn('addItem', '+ Tambah isi lain', 'wide')}
    <label for="mnote">Catatan (boleh kosong)</label><textarea id="mnote" rows="2" maxlength="300" placeholder="Digoreng, habis setengah, beli di warteg">${esc(draft.note)}</textarea>
    ${btn('saveMeal', 'Simpan makanan', 'pri big')}${btn('cancelMeal', 'Batal', 'wide')}`;
}

async function shrink(file) { // perkecil foto, sekaligus membuang data lokasi
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, fail) => c.toBlob(b => (b ? ok(b) : fail(new Error('foto'))), 'image/jpeg', 0.78));
}
const dataURL = blob => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(blob); });

async function buildFile(list) {
  const rows = [];
  for (const { photo, sent, ...m } of list) rows.push({ ...m, items: m.items.map(i => ({ ...i, gizi: (itemGizi(i) || []).map(Math.round) })), photo: photo ? await dataURL(photo) : null });
  const json = JSON.stringify({ app: 'latihanku-makan', meals: rows }).replace(/</g, '\\u003c');
  const show = rows.map(m => `<section><h2>${esc(m.date)} ${esc(m.time)}, ${esc(m.slot)}</h2>${m.photo ? `<img src="${m.photo}">` : ''}<p>${m.items.map(i => `${esc(i.name)} ${esc(amount(i))}`).join('<br>')}</p><p>${esc(m.note)}</p></section>`).join('');
  const html = `<!DOCTYPE html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Catatan makan</title><style>body{font:17px system-ui;max-width:600px;margin:auto;padding:16px}img{width:100%;border-radius:10px}</style>${show}<script type="application/json" id="data">${json}</` + 'script></html>';
  return new File([html], `makan-${L.dateKey()}-${Date.now().toString().slice(-5)}.html`, { type: 'text/html' });
}
let ready = null; // berkas yang sudah siap; HP menolak berbagi kalau terlalu lama setelah tombol ditekan
async function sendMeals(list) {
  if (!list.length) return;
  const key = list.map(m => m.id).join();
  try {
    if (!ready || ready.key !== key) { toast('Menyiapkan foto...'); ready = { key, file: await buildFile(list) }; }
    const pack = { files: [ready.file], title: 'Catatan makan' };
    if (navigator.canShare && navigator.canShare(pack)) await navigator.share(pack);
    else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(ready.file); a.download = ready.file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
  } catch (e) {
    if (e.name === 'NotAllowedError') toast('Foto sudah siap. Tekan Kirim sekali lagi.');
    else if (e.name !== 'AbortError') toast('Gagal mengirim. Coba lagi.');
    return;
  }
  ready = null;
  const done = list.map(m => ({ ...m, sent: true }));
  await store('readwrite', s => { done.forEach(m => s.put(m)); });
  meals = meals.map(m => done.find(x => x.id === m.id) || m);
  render(); toast('Berkas dibagikan');
}
async function removeMeals(ids) {
  await store('readwrite', s => { ids.forEach(i => s.delete(i)); });
  meals = meals.filter(m => !ids.includes(m.id));
  ids.forEach(i => { if (urls.has(i)) { URL.revokeObjectURL(urls.get(i)); urls.delete(i); } });
  render();
}
const setDraft = d => { draft = d; saveDraft(); };

const MEAL_DO = {
  newMeal: () => { allFoods = false; setDraft(newDraft()); DO.tab('meal'); },
  again: k => { setDraft(newDraft(meals.find(m => m.id === k))); DO.tab('meal'); },
  cancelMeal: () => { setDraft(null); DO.tab('meals'); },
  slot: k => { draft.slot = k; saveDraft(); document.querySelectorAll('[data-do=slot]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); },
  addItem: () => { draft.items.push({ name: '', qty: '', unit: 'gram' }); saveDraft(); render(); document.querySelector(`[data-f=name][data-n="${draft.items.length - 1}"]`).focus(); },
  delItem: n => { draft.items.splice(+n, 1); saveDraft(); render(); },
  saveMeal: async () => {
    const items = draft.items.map(i => ({ ...i, name: i.name.trim(), qty: i.qty.trim() })).filter(i => i.name);
    if (!items.length) { toast('Isi nama makanannya dulu'); return; }
    const meal = { ...draft, items: items.map(freeze), note: draft.note.trim() };
    try { await store('readwrite', s => s.put(meal)); } catch { toast('Gagal menyimpan. Ruang HP mungkin penuh.'); return; }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    meals.push(meal); setDraft(null); DO.tab('meals'); toast('Makanan tersimpan');
  },
  delMeal: k => { if (arm(k)) removeMeals([k]); },
  send: () => sendMeals(meals.filter(m => !m.sent)),
  sendDay: d => sendMeals(meals.filter(m => m.date === d)),
  cleanSent: async () => { // foto saja, catatannya tetap
    if (!arm('cleanSent')) return;
    const done = meals.filter(m => m.sent && m.photo).map(m => ({ ...m, photo: null }));
    try { await store('readwrite', s => { done.forEach(m => s.put(m)); }); } catch { toast('Foto gagal dihapus'); return; }
    done.forEach(m => { if (urls.has(m.id)) { URL.revokeObjectURL(urls.get(m.id)); urls.delete(m.id); } });
    meals = meals.map(m => done.find(x => x.id === m.id) || m); render(); toast('Foto dihapus, catatan tetap ada');
  },
};
document.addEventListener('input', e => {
  if (!draft) return;
  const { f, n } = e.target.dataset;
  if (f) draft.items[n][f] = e.target.value; else if (e.target.id === 'mnote') draft.note = e.target.value; else return;
  saveDraft();
});
document.addEventListener('change', async e => {
  if (!('photo' in e.target.dataset) || !e.target.files[0] || !draft) return;
  const d = draft;
  try {
    const photo = await shrink(e.target.files[0]);
    if (urls.has(d.id)) { URL.revokeObjectURL(urls.get(d.id)); urls.delete(d.id); }
    d.photo = photo; if (draft === d) render();
  } catch { toast('Foto tidak bisa dibuka'); }
});
