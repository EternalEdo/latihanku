// Gizi makanan harian. Resep dan geprek dihitung otomatis, makanan umum dari daftar ini, sisanya diisi sendiri.
const DAILY = { prot: 110, kcal: 2500 }; // patokan per hari
// per: satuan -> [kkal, protein] untuk 1 satuan. Semua perkiraan. add = jumlah saat ditambah cepat.
const FOODS = [
  { icon: '🍚', name: 'Nasi putih', per: { gram: [1.3, 0.027], centong: [130, 2.7] }, add: ['200', 'gram'] },
  { icon: '🥚', name: 'Telur rebus', per: { butir: [72, 6.3] }, add: ['1', 'butir'] },
  { icon: '🍳', name: 'Telur dadar', per: { butir: [100, 6.3] }, add: ['1', 'butir'] },
  { icon: '🟫', name: 'Tempe', per: { gram: [1.93, 0.192] }, add: ['100', 'gram'] },
  { icon: '🟨', name: 'Tahu kuning', per: { gram: [0.8, 0.09] }, add: ['100', 'gram'] },
  { icon: '🍗', name: 'Dada ayam matang', per: { gram: [1.65, 0.31] }, add: ['100', 'gram'] },
  { icon: '🥛', name: 'Susu', per: { ml: [0.61, 0.032], gelas: [152, 8] }, add: ['1', 'gelas'] },
  { icon: '🍌', name: 'Pisang', per: { buah: [105, 1.3], gram: [0.89, 0.011] }, add: ['1', 'buah'] },
  { icon: '🍜', name: 'Mi instan', per: { porsi: [380, 8] }, add: ['1', 'porsi'] },
];
// Tidak punya tombol, tetapi muncul sebagai saran saat mengetik. Jumlah awalnya 1 (gram: 100) dari satuan pertama.
const MORE_FOODS = [
  ['🍗', 'Ayam goreng', { potong: [250, 22], gram: [2.5, 0.25] }], ['🍗', 'Ayam bakar', { potong: [210, 24], gram: [2, 0.26] }],
  ['🐟', 'Lele goreng', { potong: [200, 16], gram: [2.3, 0.18] }], ['🐟', 'Ikan goreng', { potong: [180, 18], gram: [2, 0.21] }],
  ['🐟', 'Ikan bakar', { potong: [130, 20], gram: [1.4, 0.23] }], ['🐟', 'Sarden', { gram: [1.8, 0.2] }],
  ['🥩', 'Daging sapi', { gram: [2.5, 0.26] }], ['🥩', 'Rendang', { potong: [110, 10], gram: [2.2, 0.2] }], ['🍢', 'Sate ayam (10 tusuk)', { porsi: [380, 30] }],
  ['🍳', 'Telur ceplok', { butir: [92, 6.3] }], ['🥚', 'Telur balado', { butir: [110, 6.5] }],
  ['🟫', 'Tempe goreng', { potong: [70, 4.5], gram: [2.7, 0.18] }], ['🟨', 'Tahu goreng', { potong: [55, 4], gram: [1.6, 0.12] }],
  ['🍚', 'Nasi merah', { gram: [1.1, 0.026], centong: [110, 2.6] }], ['🍛', 'Nasi goreng', { porsi: [500, 13] }],
  ['🍚', 'Nasi uduk', { porsi: [330, 6] }], ['🍚', 'Nasi kuning', { porsi: [330, 6] }], ['🥣', 'Bubur ayam', { porsi: [370, 15] }],
  ['🍲', 'Bakso kuah', { porsi: [350, 17] }], ['🍜', 'Mie ayam', { porsi: [450, 18] }], ['🍲', 'Soto ayam (tanpa nasi)', { porsi: [280, 20] }],
  ['🥗', 'Gado-gado', { porsi: [400, 16] }], ['🥗', 'Ketoprak', { porsi: [400, 15] }], ['🌶️', 'Seblak', { porsi: [400, 10] }],
  ['🥟', 'Batagor', { porsi: [380, 14] }], ['🥟', 'Siomay', { porsi: [320, 14] }], ['🍡', 'Cilok', { porsi: [250, 4] }],
  ['🧆', 'Bakwan', { potong: [130, 2] }], ['🌭', 'Sosis', { buah: [100, 4] }], ['🍗', 'Nugget', { potong: [50, 2.7] }], ['🍟', 'Kentang goreng', { porsi: [310, 3.5] }],
  ['🥬', 'Tumis sayur', { porsi: [90, 3] }], ['🥬', 'Sayur asem', { porsi: [80, 3] }], ['🥕', 'Sayur sop', { porsi: [80, 3] }],
  ['🍞', 'Roti tawar', { potong: [75, 2.5] }], ['🥣', 'Oatmeal', { gram: [3.8, 0.13], sendok: [38, 1.3] }], ['🥜', 'Kacang tanah', { gram: [5.7, 0.25] }],
  ['🍎', 'Apel', { buah: [95, 0.5] }], ['🍊', 'Jeruk', { buah: [60, 1.2] }], ['🥭', 'Mangga', { buah: [200, 2.8] }], ['🥑', 'Alpukat', { buah: [240, 3] }], ['🍉', 'Semangka', { potong: [85, 1.7] }],
  ['☕', 'Kopi susu', { gelas: [150, 3] }], ['☕', 'Kopi hitam', { gelas: [5, 0] }], ['🍵', 'Teh manis', { gelas: [80, 0] }], ['🥤', 'Susu whey', { porsi: [120, 24] }],
].map(([icon, name, per]) => { const unit = Object.keys(per)[0]; return { icon, name, per, add: [unit === 'gram' ? '100' : '1', unit] }; });

const plain = s => s.trim().toLowerCase();
const filled = v => { const n = commaNum(v || ''); return n >= 0 && n !== null ? n : null; };
const manual = i => { const g = [filled(i.kcal), filled(i.prot)]; return g[0] === null && g[1] === null ? null : g; };
const inList = (i, list) => { const f = list.find(x => plain(x.name) === plain(i.name)), q = commaNum(i.qty || ''); return f && f.per[i.unit] && q > 0 ? f.per[i.unit].map(x => x * q) : null; };
function counted(i) { // tombol cepat, resep, dan geprek
  const name = plain(i.name), qty = commaNum(i.qty || '');
  if (!(qty > 0)) return null;
  const r = RECIPES.find(x => plain(x.name) === name);
  if (r && i.unit === 'porsi') return nutrition(r, 0).total.slice(0, 2).map(x => x * qty);
  if (name === plain(geprekItem().name) && i.unit === 'gram') return GEPREK.gizi.slice(0, 2).map((x, n) => x * qty + GEPREK.sambal[n]);
  return inList(i, FOODS);
}
// gz = angka yang dibekukan saat disimpan. Catatan lama belum punya, jadi dihitung ulang.
function itemGizi(i) { // [kkal, protein] atau null kalau belum diketahui
  const g = i.gz || (i.own ? manual(i) : counted(i) || manual(i) || inList(i, MORE_FOODS));
  return g && g.map(x => x || 0);
}
// Makanan yang pernah diisi sendiri, diambil dari catatan makan. Jumlah kosong dianggap 1 porsi.
const portion = i => (i.qty || '').trim() ? { qty: commaNum(i.qty), unit: i.unit } : { qty: 1, unit: 'porsi' };
function remembered() { // terbaru di depan
  return [...meals].sort((a, b) => b.id - a.id).flatMap(m => m.items).filter(i => manual(i) && portion(i).qty > 0 && (i.own || !counted(i)));
}
function lookup(i) { // hitungan otomatis untuk formulir: [kkal, protein], yang tidak pernah diisi = null
  const name = plain(i.name), p = portion(i);
  if (!name) return null;
  const old = p.qty > 0 && remembered().find(x => plain(x.name) === name && portion(x).unit === p.unit);
  return old ? manual(old).map(x => x === null ? null : x * p.qty / portion(old).qty) : counted(i) || inList(i, MORE_FOODS);
}
const numText = n => n === null ? '' : String(Math.round(n * 10) / 10).replace('.', ',');
function freeze(i) { // bentuk yang disimpan, supaya catatan tidak berubah kalau daftar atau resep diperbarui
  const { gz, own, kcal, prot, ...it } = i, auto = own ? null : lookup(i), std = auto && (counted(i) || inList(i, MORE_FOODS));
  if (std && std.every((x, n) => x === auto[n])) return { ...it, gz: std };
  const g = auto || manual(i);
  return g ? { ...it, own: true, kcal: numText(g[0]), prot: numText(g[1]), gz: g.map(x => x || 0) } : it;
}
const reuse = ({ gz, ...i }) => { const it = { name: i.name, qty: i.qty, unit: i.unit }; return lookup(it) ? it : i; }; // untuk Ulangi

function sumGizi(list) {
  const g = list.flatMap(m => m.items).map(itemGizi);
  return { kcal: g.reduce((a, x) => a + (x ? x[0] : 0), 0), prot: g.reduce((a, x) => a + (x ? x[1] : 0), 0), missing: g.filter(x => !x).length };
}
const kcalText = n => Math.round(n).toLocaleString('id-ID');
const giziText = g => `${Math.round(g[1])} g protein · ${kcalText(g[0])} kkal`;

function idea(left) { // resep terkecil yang menutup kekurangan protein
  if (left <= 13) return `${Math.ceil(left / 6.3)} telur rebus`;
  const all = RECIPES.map(r => [r.name, Math.round(nutrition(r, 0).total[1])]).sort((a, b) => a[1] - b[1]);
  const hit = all.find(x => x[1] >= left) || all[all.length - 1];
  return `${hit[0]} (+${hit[1]} g)`;
}
function dailyBox(today) {
  const t = sumGizi(today), left = Math.round(DAILY.prot - t.prot);
  return `<div class="stats two"><div><b>${Math.round(t.prot)} g</b>dari ${DAILY.prot} g protein</div><div><b>${kcalText(t.kcal)}</b>dari ± ${kcalText(DAILY.kcal)} kkal</div></div>
    <div class="prog"><i style="width:${Math.min(1, t.prot / DAILY.prot) * 100}%"></i></div>
    <p class="muted">${left > 0 ? `Kurang ${left} g protein. Bisa dari ${idea(left)}.` : '✓ Protein hari ini sudah cukup.'}</p>
    ${t.missing ? `<p class="muted">${t.missing} isi piring belum ada gizinya, jadi belum terhitung.</p>` : ''}`;
}
const GROUPS = { 'Ayam goreng': 'Lauk', 'Nasi merah': 'Nasi dan bubur', 'Bakso kuah': 'Makanan jadi dan jajanan', 'Tumis sayur': 'Sayur', 'Roti tawar': 'Roti, oat, kacang', Apel: 'Buah', 'Kopi susu': 'Minuman' }; // makanan pertama tiap kelompok
let allFoods = false;
function allFoodsBox() {
  const seen = new Set(), mine = remembered().filter(i => !seen.has(plain(i.name)) && seen.add(plain(i.name))).slice(0, 12);
  return `${mine.length ? `<h3 class="lbl">Pernah kamu isi</h3><div class="chips">${mine.map(i => btn('quick', `🕘 ${esc(i.name)}`, 'small', 'my' + remembered().indexOf(i))).join('')}</div>` : ''}
    <div class="chips">${MORE_FOODS.map((f, n) => `${GROUPS[f.name] ? `</div><h3 class="lbl">${GROUPS[f.name]}</h3><div class="chips">` : ''}${btn('quick', `${f.icon} ${f.name}`, 'small', 'm' + n)}`).join('')}</div>`;
}
const quickFoods = () => `<h3 class="lbl">Tambah cepat</h3><div class="chips">${FOODS.map((f, n) => btn('quick', `${f.icon} ${f.name}`, 'small', n)).join('')}${btn('quick', "🍗 Geprek D'Okeh", 'small', 'geprek')}</div>
  <br>${btn('allFoods', allFoods ? 'Tutup daftar' : `📋 Lihat semua makanan (${FOODS.length + MORE_FOODS.length})`, 'wide')}${allFoods ? allFoodsBox() : ''}`;
const known = () => [...remembered().map(i => ({ icon: '🕘', name: i.name.trim(), add: [i.qty || '1', portion(i).unit] })),
  ...FOODS, ...RECIPES.map(r => ({ icon: r.icon, name: r.name, add: ['1', 'porsi'] })), { icon: '🍗', name: geprekItem().name, add: [geprekItem().qty, 'gram'] }, ...MORE_FOODS];
function suggest(i) { // paling banyak 5, yang berawalan sama di depan
  const q = plain(i.name);
  if (q.length < 2 || i.own) return [];
  const seen = new Set(), hit = known().filter(f => { const n = plain(f.name); return n.includes(q) && !seen.has(n) && seen.add(n); });
  if (hit.some(f => plain(f.name) === q) && lookup(i)) return []; // sudah pas
  return hit.sort((a, b) => plain(b.name).startsWith(q) - plain(a.name).startsWith(q)).slice(0, 5);
}
const sugBox = (i, n) => suggest(i).map((f, k) => btn('sug', `${f.icon} ${esc(f.name)}`, 'small', `${n}:${k}`)).join('');
function giziBox(i, n) { // hasil hitungan, atau isian sendiri
  const g = lookup(i);
  if (g && !i.own) return `<p class="muted gz">± ${[g[1] === null ? '' : `${Math.round(g[1])} g protein`, g[0] === null ? '' : `${kcalText(g[0])} kkal`].filter(Boolean).join(' · ')}</p>${btn('ownGizi', '✏️ Ubah angka', 'small', n)}`;
  const units = g ? [] : [...new Set([...remembered().filter(x => plain(x.name) === plain(i.name)).map(x => portion(x).unit),
    ...known().filter(f => plain(f.name) === plain(i.name)).flatMap(f => f.per ? Object.keys(f.per) : [f.add[1]])])];
  return `${units.length && !units.includes(i.unit) ? `<p class="muted gz">Dihitung otomatis kalau satuannya ${units.join(' atau ')}.</p>` : ''}<div class="row">
    <input type="text" inputmode="decimal" data-f="prot" data-n="${n}" value="${esc(i.prot || '')}" placeholder="Protein (g)" aria-label="Protein, gram" maxlength="6">
    <input type="text" inputmode="decimal" data-f="kcal" data-n="${n}" value="${esc(i.kcal || '')}" placeholder="kkal" aria-label="Kalori" maxlength="6"></div>
    <p class="muted gz">Isi total yang kamu makan. Lain kali dihitung otomatis.</p>${g ? btn('autoGizi', 'Hitung otomatis lagi', 'small', n) : ''}`;
}
const giziField = (i, n) => `<div data-gz="${n}">${giziBox(i, n)}</div>`;
document.addEventListener('input', e => {
  const { f, n } = e.target.dataset;
  if (!draft || !['name', 'qty', 'unit'].includes(f)) return;
  document.querySelector(`[data-gz="${n}"]`).innerHTML = giziBox(draft.items[n], n);
  document.querySelector(`[data-sug="${n}"]`).innerHTML = sugBox(draft.items[n], n);
});
function mealReport() { // 14 hari terakhir yang ada catatannya
  const days = [...new Set(meals.map(m => m.date))].sort().slice(-14);
  return days.length ? '\n\nMAKAN (perkiraan)\n' + days.map(d => {
    const t = sumGizi(meals.filter(m => m.date === d));
    return `${d} | ${Math.round(t.prot)} g protein | ${Math.round(t.kcal)} kkal${t.missing ? ` | ${t.missing} belum terhitung` : ''}`;
  }).join('\n') : '';
}
const FOOD_DO = {
  allFoods: () => { allFoods = !allFoods; render(); },
  sug: k => { // jumlah yang sudah diketik dipertahankan kalau satuannya cocok
    const [n, at] = k.split(':').map(Number), it = draft.items[n], f = suggest(it)[at];
    if (!f) return;
    const same = { name: f.name, qty: it.qty, unit: it.unit };
    draft.items[n] = it.qty && lookup(same) ? same : { name: f.name, qty: f.add[0], unit: f.add[1] };
    saveDraft(); render();
  },
  ownGizi: n => {
    const it = draft.items[n], g = lookup(it);
    Object.assign(it, { own: true, kcal: numText(g[0]), prot: numText(g[1]) });
    saveDraft(); render(); document.querySelector(`[data-f=prot][data-n="${n}"]`).focus();
  },
  autoGizi: n => { const { name, qty, unit } = draft.items[n]; draft.items[n] = { name, qty, unit }; saveDraft(); render(); },
  quick: k => {
    const mine = k.startsWith('my') && remembered()[k.slice(2)];
    const f = mine ? { name: mine.name, add: [mine.qty || '1', portion(mine).unit] } : k[0] === 'm' ? MORE_FOODS[k.slice(1)] : FOODS[k], it = f ? { name: f.name, qty: f.add[0], unit: f.add[1] } : geprekItem();
    const last = draft.items.length - 1;
    if (!draft.items[last].name.trim()) draft.items[last] = it; else draft.items.push(it);
    saveDraft(); render(); toast(`${it.name} ditambahkan`);
  },
};
