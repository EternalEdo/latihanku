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
function itemGizi(i) { // [kkal, protein] atau null kalau belum diketahui
  const name = i.name.trim().toLowerCase(), qty = commaNum(i.qty || ''), one = v => v.map(x => x * qty);
  if (qty > 0) {
    const f = FOODS.find(x => x.name.toLowerCase() === name), r = RECIPES.find(x => x.name.toLowerCase() === name);
    if (f && f.per[i.unit]) return one(f.per[i.unit]);
    if (r && i.unit === 'porsi') return one(nutrition(r, 0).total.slice(0, 2));
    if (name === geprekItem().name.toLowerCase() && i.unit === 'gram') return one(GEPREK.gizi.slice(0, 2)).map((x, n) => x + GEPREK.sambal[n]);
  }
  const kcal = commaNum(i.kcal || ''), prot = commaNum(i.prot || '');
  return kcal >= 0 && kcal !== null || prot >= 0 && prot !== null ? [kcal || 0, prot || 0] : null;
}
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
const quickFoods = () => `<h3 class="lbl">Tambah cepat</h3><div class="chips">${FOODS.map((f, n) => btn('quick', `${f.icon} ${f.name}`, 'small', n)).join('')}${btn('quick', "🍗 Geprek D'Okeh", 'small', 'geprek')}</div>`;
const giziLine = i => { const g = itemGizi({ ...i, kcal: '', prot: '' }); return g ? `± ${giziText(g)}` : ''; };
const giziField = (i, n) => { // hasil hitungan, atau isian sendiri kalau makanannya tidak dikenal
  const line = giziLine(i);
  return `<p class="muted gz" data-gz="${n}">${line}</p><div class="row" data-own="${n}" ${line ? 'hidden' : ''}>
    <input type="text" inputmode="decimal" data-f="prot" data-n="${n}" value="${esc(i.prot || '')}" placeholder="Protein (g)" aria-label="Protein, gram" maxlength="6">
    <input type="text" inputmode="decimal" data-f="kcal" data-n="${n}" value="${esc(i.kcal || '')}" placeholder="kkal" aria-label="Kalori" maxlength="6"></div>`;
};
document.addEventListener('input', e => {
  const { f, n } = e.target.dataset;
  if (!draft || !['name', 'qty', 'unit'].includes(f)) return;
  const line = giziLine(draft.items[n]);
  document.querySelector(`[data-gz="${n}"]`).textContent = line;
  document.querySelector(`[data-own="${n}"]`).hidden = !!line;
});
function mealReport() { // 14 hari terakhir yang ada catatannya
  const days = [...new Set(meals.map(m => m.date))].sort().slice(-14);
  return days.length ? '\n\nMAKAN (perkiraan)\n' + days.map(d => {
    const t = sumGizi(meals.filter(m => m.date === d));
    return `${d} | ${Math.round(t.prot)} g protein | ${Math.round(t.kcal)} kkal${t.missing ? ` | ${t.missing} belum terhitung` : ''}`;
  }).join('\n') : '';
}
const FOOD_DO = {
  quick: k => {
    const f = FOODS[k], it = f ? { name: f.name, qty: f.add[0], unit: f.add[1] } : geprekItem();
    const last = draft.items.length - 1;
    if (!draft.items[last].name.trim()) draft.items[last] = it; else draft.items.push(it);
    saveDraft(); render(); toast(`${it.name} ditambahkan`);
  },
};
