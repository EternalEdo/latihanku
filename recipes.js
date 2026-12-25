// Resep: bahan, belanja, cara masak, dan gizi. Menu baru cukup ditambahkan ke RECIPES.
// Semua angka untuk 1 porsi tanpa nasi. pack = isi satu kemasan belanja (satuan sama dengan qty), price = harga sekemasan.
// gizi: [nama, kkal, protein, karbohidrat, lemak]
const RECIPES = [{
  id: 'orek-tempe-tahu-telur', icon: '🍳', name: 'Orak-arik tempe tahu telur', time: '± 25 menit', priced: 'Desember 2026',
  buy: [
    { name: 'Tempe', qty: 125, unit: 'g', pack: 400, label: 'papan', price: 8000, prep: 'potong dadu kecil' },
    { name: 'Tahu kuning', qty: 150, unit: 'g', pack: 400, label: 'bungkus', price: 5000, prep: 'bilas, tiriskan, potong dadu' },
    { name: 'Telur ayam', qty: 2, unit: 'butir', pack: 4, label: 'x ¼ kg', price: 8500, prep: 'kocok' },
    { name: 'Bawang bombai', qty: 0.25, unit: 'buah', pack: 1, label: 'buah', price: 4000, prep: 'iris memanjang' },
    { name: 'Bawang merah', qty: 2, unit: 'siung', pack: 12, label: 'ons', price: 5000, prep: 'iris tipis' },
    { name: 'Bawang putih', qty: 2, unit: 'siung', pack: 10, label: 'bungkus', price: 5000, prep: 'cincang' },
    { name: 'Cengek', qty: 4, unit: 'buah', pack: 15, label: 'bungkus', price: 4000, prep: 'iris serong' },
    { name: 'Bawang daun', qty: 1, unit: 'batang', pack: 3, label: 'ikat kecil', price: 2000, prep: 'iris, pisahkan putih dan hijaunya' },
  ],
  pantry: [
    { name: 'Minyak goreng', qty: 3, unit: 'sdt' }, { name: 'Air', qty: 6, unit: 'sdm' }, { name: 'Kecap manis', qty: 1, unit: 'sdm' },
    { name: 'Kaldu bubuk', qty: 0.5, unit: 'sdt' }, { name: 'Garam', qty: 0.25, unit: 'sdt' }, { name: 'Lada bubuk', qty: 0.25, unit: 'sdt' },
  ],
  pantryCost: 1200,
  steps: [
    '<b>Larutkan bumbu.</b> Campur air, kecap manis, kaldu, garam, dan lada di gelas.',
    '<b>Goreng tempe.</b> Panaskan sekitar ⅔ bagian minyak di api sedang. Masak tempe 5-6 menit sampai cokelat keemasan, jangan sering diaduk.',
    '<b>Masukkan tahu.</b> Masak 3 menit sambil dibalik pelan supaya tidak hancur. Angkat tempe dan tahu.',
    '<b>Orak-arik telur.</b> Tuang telur, tunggu bawahnya set, orak-arik kasar sampai hampir matang, lalu angkat.',
    '<b>Tumis bawang.</b> Pakai sisa minyak. Bombai dan bagian putih bawang daun dulu sampai layu, lalu bawang merah, bawang putih, dan cengek sampai harum.',
    '<b>Tuang larutan bumbu</b> ke tumisan bawang dan tunggu mendidih. Baru masukkan tempe dan tahu, aduk 1-2 menit sampai saus tinggal sedikit.',
    '<b>Selesaikan.</b> Masukkan telur dan bagian hijau bawang daun, aduk 30 detik, cicipi, lalu angkat selagi masih agak basah.',
  ],
  tip: 'Kalau tempe, tahu, atau telurnya ditambah, tambah juga larutan bumbunya. Tahu kuning kadang sudah asin, jadi cicipi sebelum menambah garam. Kurang gurih? Beri 1 sdt saus tiram.',
  keep: '2-3 hari di kulkas. Tahunya bisa sedikit berair.',
  gizi: [['Tempe', 241, 24, 10, 13.5], ['Tahu kuning', 120, 13.5, 3, 7], ['Telur', 144, 12.5, 1, 10], ['Minyak, kecap, bumbu', 190, 1.5, 17, 13.5]],
}, {
  id: 'tempe-kecap-telur-dadar', icon: '🍛', name: 'Tempe kecap telur dadar', time: '± 15 menit', priced: 'Desember 2026',
  buy: [
    { name: 'Tempe', qty: 150, unit: 'g', pack: 400, label: 'papan', price: 8000, prep: 'iris tipis' },
    { name: 'Telur ayam', qty: 2, unit: 'butir', pack: 4, label: 'x ¼ kg', price: 8500, prep: 'kocok dengan sejumput garam' },
    { name: 'Bawang putih', qty: 2, unit: 'siung', pack: 10, label: 'bungkus', price: 5000, prep: 'cincang' },
    { name: 'Cengek (opsional)', qty: 2, unit: 'buah', pack: 15, label: 'bungkus', price: 4000, prep: 'iris serong' },
  ],
  pantry: [
    { name: 'Minyak goreng', qty: 3, unit: 'sdt' }, { name: 'Kecap manis', qty: 1, unit: 'sdm' }, { name: 'Air', qty: 3, unit: 'sdm' },
    { name: 'Garam', qty: 1, unit: 'jumput' }, { name: 'Lada bubuk', qty: 1, unit: 'jumput' },
  ],
  pantryCost: 1000,
  steps: [
    '<b>Dadar telur.</b> Panaskan sekitar ⅓ bagian minyak di api sedang. Tuang telur, masak sampai kedua sisinya matang, lalu angkat.',
    '<b>Masak tempe.</b> Tuang sisa minyak di wajan yang sama. Masak tempe 4-5 menit sambil dibalik sampai kecokelatan.',
    '<b>Tumis bumbu.</b> Masukkan bawang putih dan cengek, aduk sekitar 30 detik sampai harum.',
    '<b>Beri kecap.</b> Tuang kecap manis, air, dan lada. Aduk sampai air menyusut dan bumbunya menempel.',
    '<b>Sajikan</b> tempe kecap dengan telur dadar di atasnya.',
  ],
  tip: 'Kecap manis mudah gosong. Kecilkan api sebelum menuangnya.',
  keep: 'Tempe kecap 3-4 hari di kulkas, dalam wadah tertutup. Telurnya dadar baru saja saat mau makan.',
  gizi: [['Tempe', 290, 29, 12, 16], ['Telur', 144, 12.5, 1, 10], ['Minyak', 120, 0, 0, 13.5], ['Kecap, bumbu', 50, 1, 12, 0]],
}, {
  id: 'dadar-tahu-tebal', icon: '🥚', name: 'Dadar tahu tebal', time: '± 10 menit', priced: 'Desember 2026',
  buy: [
    { name: 'Tahu kuning', qty: 150, unit: 'g', pack: 400, label: 'bungkus', price: 5000, prep: 'hancurkan, peras airnya' },
    { name: 'Telur ayam', qty: 3, unit: 'butir', pack: 4, label: 'x ¼ kg', price: 8500, prep: 'kocok' },
    { name: 'Bawang daun (opsional)', qty: 1, unit: 'batang', pack: 3, label: 'ikat kecil', price: 2000, prep: 'iris tipis' },
  ],
  pantry: [{ name: 'Minyak goreng', qty: 2, unit: 'sdt' }, { name: 'Garam', qty: 1, unit: 'jumput' }, { name: 'Lada bubuk', qty: 1, unit: 'jumput' }],
  pantryCost: 500,
  steps: [
    '<b>Campur.</b> Aduk tahu, telur, bawang daun, garam, dan lada sampai rata.',
    '<b>Masak pelan.</b> Panaskan minyak di api kecil. Tuang adonan, tutup, lalu masak sekitar 5 menit sampai atasnya hampir set.',
    '<b>Balik.</b> Pakai bantuan piring supaya tidak hancur. Masak 2 menit lagi sampai tengahnya matang.',
  ],
  tip: 'Peras tahu sampai cukup kering supaya dadarnya tidak mudah pecah. Lebih dari 1 porsi? Masak satu per satu.',
  keep: '2-3 hari di kulkas, dalam wadah tertutup. Panaskan sampai beruap sebelum dimakan.',
  gizi: [['Tahu kuning', 120, 13.5, 3, 7], ['Telur', 216, 19, 1, 15], ['Minyak, bumbu', 90, 0.5, 2, 9]],
}];
const RICE = { kcal: [130, 2.7, 28, 0.3], raw: 0.41, price: 15 }; // gizi per 100 g nasi, gram beras per gram nasi, rupiah per gram beras
const RICE_PICK = [[400, 'Libur · 2x makan'], [250, 'Kampus · 3x makan'], [0, 'Tanpa nasi']];
// Ayam geprek D'Okeh, bagian dada. Perkiraan dari geprek pada umumnya, bukan data resmi. gizi per gram ayam tanpa tulang.
const GEPREK = { key: 'latihanku-geprek', name: "Ayam geprek D'Okeh", grams: 130, gizi: [340, 29, 12, 19].map(x => x / 130), sambal: [80, 1, 3, 7] };
let withGeprek = false, geprekDraft = null;
function geprek() { // ukuran yang sudah diisi sendiri, atau perkiraan
  const g = read(GEPREK.key) || {}, ok = v => typeof v === 'number' && v > 0;
  return { grams: ok(g.grams) ? g.grams : GEPREK.grams, price: ok(g.price) ? g.price : null, measured: ok(g.grams) };
}
let recipeId = null, portions = 1, rice = [0, 6].includes(new Date().getDay()) ? 400 : 250;

const rp = n => 'Rp' + (Math.round(n / 100) * 100).toLocaleString('id-ID');
const portionQty = n => {
  const whole = Math.floor(n), part = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n - whole];
  return part ? (whole || '') + part : String(n).replace('.', ',');
};
function nutrition(r, grams, ayam) { // per porsi
  const rows = r.gizi.map(([name, ...v]) => [name, v]);
  if (ayam) { const g = geprek().grams; rows.push([`Geprek ${L.dec(g)} g`, GEPREK.gizi.map(x => x * g)], ['Sambal', GEPREK.sambal]); }
  if (grams) rows.push([`Nasi ${grams} g`, RICE.kcal.map(x => x * grams / 100)]);
  return { rows, total: [0, 1, 2, 3].map(i => rows.reduce((a, x) => a + x[1][i], 0)) };
}
const riceCost = grams => grams * RICE.raw * RICE.price;
const portionCost = (r, grams, ayam) => r.buy.reduce((a, b) => a + b.qty / b.pack * b.price, r.pantryCost) + riceCost(grams) + (ayam ? geprek().price || 0 : 0);
const ricePick = () => `<h3 class="lbl">Nasi per porsi</h3><div class="cards three">${RICE_PICK.map(([g, t]) => card('rice', g, t, g ? `${g} g` : '0 g', rice === g)).join('')}</div>`;
const gizi3 = (total, cost) => `<div class="stats"><div><b>${Math.round(total[0]).toLocaleString('id-ID')}</b>kkal</div><div><b>${Math.round(total[1])} g</b>protein</div><div><b>${cost}</b>rupiah</div></div>`;
const giziTable = (rows, total) => `<table class="tight-t"><tr><th>Bahan</th><th>kkal</th><th>Prot</th><th>Karbo</th><th>Lemak</th></tr>
      ${rows.concat([['<b>Total</b>', total]]).map(([name, v]) => `<tr><td>${name}</td>${v.map(x => `<td>${Math.round(x)}</td>`).join('')}</tr>`).join('')}</table>
    <p class="muted under">Protein, karbo, dan lemak dalam gram. Semua angka perkiraan.</p>`;
const packs = (b, n) => Math.ceil(b.qty * n / b.pack);

function recipesPage() {
  return `${btn('tab', '← Makan', 'small', 'meals')}<br><br><span class="tag">Resep</span><h2>Mau masak apa?</h2><p class="lead">Tekan menu untuk melihat belanjaan, cara masak, dan gizinya.</p>
    ${RECIPES.map(r => {
      const t = nutrition(r, 0).total;
      return `<button class="pick dish" data-do="recipe" data-k="${r.id}"><span class="dish-i">${r.icon}</span><span><strong>${r.name}</strong><small>${Math.round(t[0])} kkal · ${Math.round(t[1])} g protein · ± ${rp(portionCost(r, 0))}</small><small>Per porsi, belum termasuk nasi</small></span></button>`;
    }).join('')}
    <h3>🛍️ Beli jadi</h3><button class="pick dish" data-do="dokeh"><span class="dish-i">🍗</span><span><strong>${GEPREK.name}</strong><small>${(t => `${Math.round(t[0])} kkal · ${Math.round(t[1])} g protein`)(nutrition({ gizi: [] }, 0, true).total)}</small><small>Dada dan sambal, belum termasuk nasi</small></span></button>`;
}
function dokehPage() {
  const g = geprek(), { rows, total } = nutrition({ gizi: [] }, rice, true), d = geprekDraft = geprekDraft || { whole: '', bone: '', price: g.price ? String(g.price) : '' };
  const field = (k, label, hint) => `<label for="g-${k}">${label}</label><input type="text" inputmode="decimal" id="g-${k}" data-g="${k}" maxlength="8" placeholder="${hint}" value="${esc(d[k])}">`;
  return `${btn('tab', '← Semua resep', 'small', 'recipes')}
    <h2>🍗 ${GEPREK.name}</h2><p class="muted">Bagian dada, sambal sedang (± 1 sdm)</p>
    ${ricePick()}
    <section class="hero gap"><span class="tag">Gizi 1 porsi</span>${gizi3(total, g.price ? rp(g.price + riceCost(rice)).slice(2) : '?')}
      ${btn('eatDokeh', '🍱 Catat sudah makan ini', 'wide')}</section>
    <div class="box ${g.measured ? 'tip' : 'warn'}"><b>${g.measured ? 'Memakai ukuranmu' : 'Masih perkiraan'}</b>${g.measured ? `Ayam tanpa tulang ${L.dec(g.grams)} g.` : `Dianggap ${GEPREK.grams} g ayam tanpa tulang. Timbang sekali supaya lebih dekat.`} Ini bukan data resmi D'Okeh.</div>
    <h3>⚖️ Ukuran ayammu</h3><p class="muted">Timbang ayam tanpa sambal, lalu timbang tulangnya setelah makan.</p>
    ${field('whole', 'Ayam dengan tulang (gram)', '170')}${field('bone', 'Tulang sisa (gram)', '40')}${field('price', 'Harga ayam tanpa nasi (Rp)', 'Boleh kosong')}
    ${btn('saveGeprek', 'Simpan ukuran', 'pri big')}${g.measured || g.price ? btn('resetGeprek', armed === 'resetGeprek' ? 'Tekan lagi' : 'Kembali ke perkiraan', 'wide') : ''}
    <h3>📊 Rincian gizi 1 porsi</h3>${giziTable(rows, total)}`;
}
function recipePage() {
  const r = RECIPES.find(x => x.id === recipeId), { rows, total } = nutrition(r, rice, withGeprek), n = portions, ayam = geprek();
  const raw = Math.round(rice * n * RICE.raw / 5) * 5;
  return `${btn('tab', '← Semua resep', 'small', 'recipes')}
    <h2>${r.icon} ${r.name}</h2><p class="muted">${r.time}</p>
    <h3 class="lbl">Masak berapa porsi</h3><div class="cards four">${[1, 2, 3, 4].map(x => `<button class="pick" data-do="portions" data-k="${x}" aria-pressed="${n === x}">${x}</button>`).join('')}</div>
    ${ricePick()}
    <h3 class="lbl">Tambah ayam D'Okeh?</h3><div class="cards">${card('geprek', '', 'Masakan saja', 'Tidak', !withGeprek)}${card('geprek', '1', `+ ${Math.round(GEPREK.gizi[1] * ayam.grams + GEPREK.sambal[1])} g protein`, '🍗 Ya', withGeprek)}</div>
    <section class="hero gap"><span class="tag">Gizi 1 porsi</span>
      ${gizi3(total, rp(portionCost(r, rice, withGeprek)).slice(2))}
      ${withGeprek && !ayam.price ? '<p class="muted">Harga ayam belum dihitung. Isi di menu Ayam geprek D\'Okeh.</p>' : ''}
      ${withGeprek && total[0] > 1200 ? '<p class="muted">Porsinya besar. Kurangi nasi, atau simpan setengah masakannya untuk besok.</p>' : ''}
      ${btn('eat', '🍱 Catat sudah makan ini', 'wide')}</section>

    <h3>🛒 Yang harus dibeli</h3><p class="muted">Untuk ${n} porsi, dibulatkan ke kemasan terkecil di pasar.</p>
    <table class="tight-t"><tr><th>Bahan</th><th>Beli</th><th>Harga</th></tr>
      ${r.buy.map(b => `<tr><td>${b.name}</td><td>${packs(b, n)} ${b.label}</td><td>${rp(packs(b, n) * b.price)}</td></tr>`).join('')}
      <tr><td colspan="2"><b>Total belanja</b></td><td><b>${rp(r.buy.reduce((a, b) => a + packs(b, n) * b.price, 0))}</b></td></tr></table>
    <p class="muted under">Perkiraan harga ${r.priced}, bisa berbeda di tempatmu.${raw ? ` Beras dan bumbu dapur belum dihitung.` : ' Bumbu dapur belum dihitung.'}</p>

    <h3>🥣 Takaran ${n} porsi</h3>
    <div class="panel"><ul class="list">${r.buy.map(b => `<li><b>${b.name}</b> ${portionQty(b.qty * n)} ${b.unit}<small>${b.prep}</small></li>`).join('')}</ul></div>
    <div class="panel"><div class="head">Dari dapur</div><ul class="list">${r.pantry.map(b => `<li>${b.name} ${portionQty(b.qty * n)} ${b.unit}</li>`).join('')}${raw ? `<li>Beras ± ${raw} g, jadi ${rice * n} g nasi matang</li>` : ''}</ul></div>

    <h3>👨‍🍳 Cara masak</h3><ol class="steps">${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    ${r.tip ? `<div class="box tip"><b>Tips</b>${r.tip}</div>` : ''}
    ${r.keep ? `<div class="box focus"><b>Tahan berapa lama?</b>${r.keep}</div>` : ''}

    <h3>📊 Rincian gizi 1 porsi</h3>
    ${giziTable(rows, total)}`;
}
const RECIPE_DO = {
  recipe: k => { recipeId = k; portions = 1; withGeprek = false; DO.tab('recipe'); },
  portions: k => { portions = +k; render(); },
  rice: k => { rice = +k; render(); },
  geprek: k => { withGeprek = !!k; render(); },
  dokeh: () => { geprekDraft = null; DO.tab('dokeh'); },
  saveGeprek: () => {
    const d = geprekDraft, whole = commaNum(d.whole), bone = commaNum(d.bone) ?? 0, price = commaNum(d.price.replace(/[.\s]/g, '')), old = geprek();
    if (whole == null && price == null) { toast('Isi berat ayam atau harganya dulu'); return; }
    const grams = whole == null ? (old.measured ? old.grams : null) : whole - bone;
    if (whole != null && !(grams >= 20 && grams <= 600)) { toast('Beratnya belum benar. Periksa lagi angkanya.'); return; }
    if (price != null && !(price > 0 && price <= 500000)) { toast('Harganya belum benar'); return; }
    if (put(GEPREK.key, { grams, price })) { geprekDraft = null; render(); scrollTo(0, 0); toast('Ukuran tersimpan'); }
  },
  resetGeprek: () => { if (arm('resetGeprek')) { put(GEPREK.key, null); geprekDraft = null; render(); } },
  eatDokeh: () => logFood([geprekItem()]),
  eat: () => {
    const items = [{ name: RECIPES.find(x => x.id === recipeId).name, qty: '1', unit: 'porsi' }];
    if (withGeprek) items.push(geprekItem());
    logFood(items);
  },
};
const geprekItem = () => ({ name: GEPREK.name + ' dada', qty: L.dec(geprek().grams), unit: 'gram' });
function logFood(items) {
  if (rice) items.push({ name: 'Nasi putih', qty: String(rice), unit: 'gram' });
  setDraft({ ...newDraft(), items }); DO.tab('meal');
}
document.addEventListener('input', e => { const g = e.target.dataset.g; if (g && geprekDraft) geprekDraft[g] = e.target.value; });
