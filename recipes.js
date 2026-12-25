// Resep: bahan, belanja, cara masak, dan gizi. Menu baru cukup ditambahkan ke RECIPES.
// Semua angka untuk 1 porsi tanpa nasi. pack = isi satu kemasan belanja (satuan sama dengan qty), price = harga sekemasan.
// gizi: [nama, kkal, protein, karbohidrat, lemak]
const RECIPES = [{
  id: 'orek-tempe-tahu-telur', icon: '🍳', name: 'Orak-arik tempe tahu telur', time: '± 20 menit', priced: 'Desember 2026',
  buy: [
    { name: 'Tempe', qty: 125, unit: 'g', pack: 300, label: 'papan', price: 5000, prep: 'potong dadu kecil' },
    { name: 'Tahu kuning', qty: 150, unit: 'g', pack: 400, label: 'bungkus', price: 5000, prep: 'bilas, tiriskan, potong dadu' },
    { name: 'Telur ayam', qty: 2, unit: 'butir', pack: 4, label: 'x ¼ kg', price: 8500, prep: 'kocok' },
    { name: 'Bawang bombai', qty: 0.25, unit: 'buah', pack: 1, label: 'buah', price: 4000, prep: 'iris memanjang' },
    { name: 'Bawang merah', qty: 2, unit: 'siung', pack: 12, label: 'ons', price: 5000, prep: 'iris tipis' },
    { name: 'Bawang putih', qty: 2, unit: 'siung', pack: 10, label: 'bonggol', price: 3000, prep: 'cincang' },
    { name: 'Cengek', qty: 4, unit: 'buah', pack: 15, label: 'x 30 g', price: 3500, prep: 'iris serong' },
    { name: 'Bawang daun', qty: 1, unit: 'batang', pack: 3, label: 'ikat kecil', price: 2000, prep: 'iris, pisahkan putih dan hijaunya' },
  ],
  pantry: [
    { name: 'Minyak goreng', qty: 2, unit: 'sdt' }, { name: 'Air', qty: 3, unit: 'sdm' }, { name: 'Garam', qty: 1, unit: 'jumput' },
    { name: 'Kaldu bubuk', qty: 0.25, unit: 'sdt' }, { name: 'Lada bubuk', qty: 1, unit: 'jumput' }, { name: 'Gula (opsional)', qty: 0.25, unit: 'sdt' },
  ],
  pantryCost: 700,
  steps: [
    '<b>Keringkan tempe dan tahu.</b> Panaskan sekitar ¾ bagian minyak di api sedang. Masak 3-4 menit sampai berkulit tipis, lalu sisihkan ke pinggir wajan.',
    '<b>Orak-arik telur.</b> Tambahkan sisa minyak kalau wajan kering. Tuang telur, tunggu bawahnya set, lalu orak-arik kasar.',
    '<b>Tumis bumbu.</b> Bombai dan bagian putih bawang daun dulu sampai layu. Masukkan bawang merah, bawang putih, dan cengek sampai harum.',
    '<b>Satukan.</b> Aduk semuanya, tuang air, lalu beri garam, kaldu, lada, dan gula. Masak di api sedang-besar sampai air menyusut.',
    '<b>Selesaikan.</b> Masukkan bagian hijau bawang daun, aduk 30 detik, cicipi, lalu angkat.',
  ],
  tip: 'Tahu kuning biasanya sudah asin. Cicipi dulu sebelum menambah garam.',
  gizi: [['Tempe', 241, 24, 10, 13.5], ['Tahu kuning', 120, 13.5, 3, 7], ['Telur', 144, 12.5, 1, 10], ['Minyak, bumbu', 105, 1, 6, 9]],
}];
const RICE = { kcal: [130, 2.7, 28, 0.3], raw: 0.41, price: 15 }; // gizi per 100 g nasi, gram beras per gram nasi, rupiah per gram beras
const RICE_PICK = [[400, 'Libur · 2x makan'], [250, 'Kampus · 3x makan'], [0, 'Tanpa nasi']];
let recipeId = null, portions = 1, rice = [0, 6].includes(new Date().getDay()) ? 400 : 250;

const rp = n => 'Rp' + (Math.round(n / 100) * 100).toLocaleString('id-ID');
const portionQty = n => {
  const whole = Math.floor(n), part = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n - whole];
  return part ? (whole || '') + part : String(n).replace('.', ',');
};
function nutrition(r, grams) { // per porsi
  const rows = r.gizi.map(([name, ...v]) => [name, v]);
  if (grams) rows.push([`Nasi ${grams} g`, RICE.kcal.map(x => x * grams / 100)]);
  return { rows, total: [0, 1, 2, 3].map(i => rows.reduce((a, x) => a + x[1][i], 0)) };
}
const portionCost = (r, grams) => r.buy.reduce((a, b) => a + b.qty / b.pack * b.price, r.pantryCost) + grams * RICE.raw * RICE.price;
const packs = (b, n) => Math.ceil(b.qty * n / b.pack);

function recipesPage() {
  return `<span class="tag">Resep</span><h2>Mau masak apa?</h2><p class="lead">Tekan menu untuk melihat belanjaan, cara masak, dan gizinya.</p>
    ${RECIPES.map(r => {
      const t = nutrition(r, 0).total;
      return `<button class="pick dish" data-do="recipe" data-k="${r.id}"><span class="dish-i">${r.icon}</span><span><strong>${r.name}</strong><small>${Math.round(t[0])} kkal · ${Math.round(t[1])} g protein · ± ${rp(portionCost(r, 0))}</small><small>Per porsi, belum termasuk nasi</small></span></button>`;
    }).join('')}`;
}
function recipePage() {
  const r = RECIPES.find(x => x.id === recipeId), { rows, total } = nutrition(r, rice), n = portions;
  const raw = Math.round(rice * n * RICE.raw / 5) * 5;
  return `${btn('tab', '← Semua resep', 'small', 'recipes')}
    <h2>${r.icon} ${r.name}</h2><p class="muted">${r.time}</p>
    <h3 class="lbl">Masak berapa porsi</h3><div class="cards four">${[1, 2, 3, 4].map(x => `<button class="pick" data-do="portions" data-k="${x}" aria-pressed="${n === x}">${x}</button>`).join('')}</div>
    <h3 class="lbl">Nasi per porsi</h3><div class="cards three">${RICE_PICK.map(([g, t]) => card('rice', g, t, g ? `${g} g` : '0 g', rice === g)).join('')}</div>
    <section class="hero gap"><span class="tag">Gizi 1 porsi</span>
      <div class="stats"><div><b>${Math.round(total[0]).toLocaleString('id-ID')}</b>kkal</div><div><b>${Math.round(total[1])} g</b>protein</div><div><b>${rp(portionCost(r, rice)).slice(2)}</b>rupiah</div></div>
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

    <h3>📊 Rincian gizi 1 porsi</h3>
    <table class="tight-t"><tr><th>Bahan</th><th>kkal</th><th>Prot</th><th>Karbo</th><th>Lemak</th></tr>
      ${rows.concat([['<b>Total</b>', total]]).map(([name, v]) => `<tr><td>${name}</td>${v.map(x => `<td>${Math.round(x)}</td>`).join('')}</tr>`).join('')}</table>
    <p class="muted under">Protein, karbo, dan lemak dalam gram. Semua angka perkiraan.</p>`;
}
const RECIPE_DO = {
  recipe: k => { recipeId = k; portions = 1; DO.tab('recipe'); },
  portions: k => { portions = +k; render(); },
  rice: k => { rice = +k; render(); },
  eat: () => {
    const items = [{ name: RECIPES.find(x => x.id === recipeId).name, qty: '1', unit: 'porsi' }];
    if (rice) items.push({ name: 'Nasi putih', qty: String(rice), unit: 'gram' });
    setDraft({ ...newDraft(), items }); DO.tab('meal');
  },
};
