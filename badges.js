// Runtun mingguan dan lencana. Dihitung dari data latihan, tidak ada yang perlu diisi.
let earned = null, fresh = []; // lencana yang sudah diketahui, dan yang baru saja didapat
const BADGES = (() => {
  const strong = d => d.logs.filter(l => !l.solo && l.type !== 'F');
  const nth = n => d => (strong(d)[n - 1] || {}).date;
  const set = (key, ok) => d => (d.logs.find(l => (l.sets[key] || []).length && ok(l.sets[key], L.stageOf(l.stages, key))) || {}).date;
  const rep = (key, n) => d => [set(key, a => Math.max(...a) >= n)(d), (d.tests.find(t => t.max[key] >= n) || {}).date].filter(Boolean).sort()[0];
  return [ // urut dari yang paling mudah
    ['🌱', 'Sesi pertama', nth(1)],
    ['💪', 'Pull up 7 rep', rep('pull', 7)],
    ['🪑', 'Tuck L-sit 4 x 15 detik', set('lsit', (a, s) => s === 0 && a.filter(v => v >= 15).length >= 4)],
    ['🔟', '10 sesi latihan', nth(10)],
    ['🔥', 'Runtun 4 minggu', d => (d.logs.find(l => L.streak(d.logs.filter(x => x.date <= l.date), l.date).weeks >= 4) || {}).date],
    ['🧘', 'Semua otot lentur 5 menit seminggu', d => (d.logs.find(l => l.type === 'F' && L.flexWeek(d.logs.filter(x => x.date <= l.date), l.date).every(x => x.min >= L.FLEX.enough)) || {}).date],
    ['🏃', 'Lari 5 km', d => (d.cardio.find(c => c.kind === 'Lari' && c.km >= 5) || {}).date],
    ['🦶', 'Jari menyentuh ujung kaki', d => (d.body.find(b => b.reach === 0) || {}).date],
    ['⏰', 'Bangun di jam yang sama 7 hari', d => (d.sleep.find((x, i) => {
      const w = d.sleep.slice(i - 6, i + 1);
      if (i < 6 || w.some(y => !y.wake) || L.apart(w[0].date, x.date) !== 6) return false;
      const m = w.map(y => L.mins(y.wake)); return Math.max(...m) - Math.min(...m) <= 60;
    }) || {}).date],
    ['✊', 'Push up 20 rep', rep('push', 20)],
    ['🧗', 'Pull up 10 rep', rep('pull', 10)],
    ['🧱', 'Handstand dinding 30 detik', set('handstand', (a, s) => s === 2 && Math.max(...a) >= 30)],
    ['🎯', 'Advanced tuck front lever 5 detik', set('lever', (a, s) => s === 1 && Math.max(...a) >= 5)],
    ['⭐', 'L-sit penuh 3 detik', set('lsit', (a, s) => s === 2 && Math.max(...a) >= 3)],
    ['🏆', '25 sesi latihan', nth(25)],
    ['🤸', 'Handstand lepas dinding 5 detik', set('handstand', (a, s) => s === 3 && Math.max(...a) >= 5)],
  ];
})();
const badgeList = () => BADGES.map(([icon, name, when]) => ({ icon, name, date: when(data) || null }));
function checkBadges() { // dipanggil setiap data disimpan
  const now = badgeList().filter(b => b.date).map(b => b.name);
  if (earned) fresh = fresh.concat(now.filter(n => !earned.includes(n))).filter(n => now.includes(n));
  earned = now;
}
function freshBox() {
  return fresh.length ? `<div class="box focus"><b>🎉 Lencana baru</b>${badgeList().filter(b => fresh.includes(b.name)).map(b => `${b.icon} ${b.name}`).join('<br>')}</div>` : '';
}
function streakLine() {
  const s = L.streak(data.logs, L.dateKey()), left = 2 - s.now;
  const todo = left > 0 ? `${left} sesi lagi minggu ini` : '';
  return `<p class="streak">🔥 ${s.weeks ? `<b>Runtun ${s.weeks} minggu</b>${todo ? ` · ${todo}` : ' · minggu ini aman'}` : `Mulai runtun: ${todo}`}</p>`;
}
function badgesBox() {
  const all = badgeList(), got = all.filter(b => b.date).sort((a, b) => b.date.localeCompare(a.date)), locked = all.filter(b => !b.date);
  const row = b => `<li class="${b.date ? '' : 'locked'}"><span>${b.date ? b.icon : '🔒'}</span><div>${b.name}${b.date ? `<small>${nice(b.date)}</small>` : ''}</div></li>`;
  return `<h3>🏅 Lencana</h3><p class="muted">${got.length} dari ${all.length} tercapai.</p>
    <div class="panel"><ul class="badges">${got.slice(0, 4).map(row).join('')}${locked.slice(0, 3).map(row).join('')}</ul></div>
    ${got.length > 4 || locked.length > 3 ? `<details><summary>Lihat semua lencana</summary><div class="panel"><ul class="badges">${got.concat(locked).map(row).join('')}</ul></div></details>` : ''}`;
}
