// Tidur: jam tidur, jam bangun, dan tidur siang. Disimpan di data.sleep (satu catatan per tanggal bangun) dan data.sleepSet.
const ASLEEP = 'latihanku-tidur'; // waktu tombol Tidur sekarang ditekan
const QUALITY = [[3, '😴 Nyenyak'], [2, '😐 Biasa'], [1, '😵 Sering bangun']];
const NEEDS = [7, 7.5, 8, 8.5, 9];
let sleepDraft = null;
const jam = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const lama = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return [h ? `${h} jam` : '', r || !h ? `${r} mnt` : ''].filter(Boolean).join(' '); };
const singkat = m => lama(m).replace(' jam', 'j').replace(' mnt', 'm'); // untuk tempat sempit
const clockNow = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const sleepStats = () => L.sleepStats(data.sleep, L.dateKey(), data.sleepSet);
const asleep = () => { const t = read(ASLEEP); return typeof t === 'number' && Date.now() - t >= 0 && Date.now() - t < 16 * 3600000 ? new Date(t) : null; };
const sleepBtn = () => (asleep() ? `<p class="muted">🌙 Mulai tidur pukul ${jam(L.mins(clockNow(asleep())))}</p>${btn('wakeUp', '☀️ Saya sudah bangun', 'pri big')}${btn('undoSleep', 'Batalkan', 'wide')}`
  : `<div class="row">${btn('goSleep', '🌙 Tidur sekarang')}${btn('newSleep', sleepStats().today ? '✏️ Ubah hari ini' : '+ Catat tidur')}</div>`);
const sleepLevel = m => (m >= 420 ? 'ok' : m >= 360 ? 'mid' : 'low');

function sleepHome() {
  const s = sleepStats(), t = s.today;
  return `<h3>😴 Tidur</h3><div class="panel"><p>${t && t.dur ? `Semalam <b>${lama(t.dur)}</b>${t.nap ? `, tidur siang <b>${lama(t.nap)}</b>` : ''}` : asleep() ? 'Selamat tidur.' : 'Tidur semalam belum dicatat.'}</p>${sleepBtn()}${btn('sleepView', 'Lihat analisis tidur', 'wide')}</div>`;
}
function sleepAdvice(s, now = L.mins(clockNow())) { // [judul, isi, warna]
  const out = [], t = s.today, last = t && t.dur, set = data.sleepSet, need = set.need * 60;
  if (!last) out.push(['Tidur siang', 'Catat dulu tidur semalam supaya sarannya sesuai.', '']);
  else if (t.nap) out.push(['Tidur siang', `Sudah ${lama(t.nap)} hari ini. ${now < 1080 ? 'Tidak perlu ditambah, supaya malamnya tetap mudah tidur.' : 'Sisanya bayar nanti malam.'}`, 'tip']);
  else if (last >= 420 && s.debt < 240) out.push(['Tidur siang: tidak perlu', 'Tidur semalam sudah cukup. Kalau tetap mengantuk, maksimal 20 menit sebelum pukul 15.00.', 'tip']);
  else if (now >= 960) out.push(['Tidur siang: sudah lewat waktunya', 'Lebih baik tidur lebih awal nanti malam, supaya jam tidurmu tidak bergeser.', 'warn']);
  else if (last < 360) out.push(['Tidur siang: disarankan', '30-50 menit, mulai antara pukul 13.00 dan 15.00. Pasang alarm. Kalau mau latihan, beri jarak minimal 1 jam setelah bangun.', 'focus']);
  else out.push(['Tidur siang: boleh', '20-30 menit, mulai antara pukul 13.00 dan 15.00. Pasang alarm.', 'focus']);
  if (last && last < 360) out.push(['Latihan hari ini', `${last < 300 ? 'Tidurmu sangat kurang. Lebih baik istirahat atau pilih durasi 5 menit.' : 'Ambil yang ringan atau pilih durasi 5 menit. Jangan mengejar rekor.'} Hindari berkendara saat mengantuk.`, 'warn']);
  if (!set.wake) out.push(['Malam ini', 'Isi target jam bangun di bawah, nanti jam tidurnya dihitung otomatis.', '']);
  else {
    const goal = L.rel(set.wake) - need - 15, usual = s.nights.length >= 3 ? s.bed : null; // 15 menit untuk terlelap
    const step = usual !== null && usual - goal > 45, extra = !step && s.debt >= 180 ? 30 : 0;
    const why = step ? `Biasanya kamu tidur sekitar ${jam(usual + 720)}. Majukan 30 menit dulu, lalu pelan-pelan sampai ${jam(goal + 720)}.`
      : extra ? `Dimajukan 30 menit untuk mencicil utang tidur. Alarm tetap pukul ${jam(L.mins(set.wake))}.` : `Supaya dapat ${L.dec(set.need)} jam dan bangun pukul ${jam(L.mins(set.wake))}.`;
    out.push([`Malam ini: naik ke kasur pukul ${jam((step ? usual - 30 : goal - extra) + 720)}`, why, 'tip']);
  }
  return out;
}
function sleepChart(s) { // 7 hari terakhir, tiap batang dari jam tidur sampai jam bangun
  const today = L.dateKey(), days = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() - n); return L.dateKey(d); });
  const of = d => s.nights.find(x => x.date === d), have = days.map(of).filter(Boolean), aim = data.sleepSet.wake ? L.rel(data.sleepSet.wake) : null;
  if (!have.length) return '';
  const lo = Math.floor((Math.min(...have.map(x => x.from)) - 15) / 60) * 60, hi = Math.ceil((Math.max(...have.map(x => x.to), aim || 0) + 15) / 60) * 60, at = m => (m - lo) / (hi - lo) * 100;
  return `<h3>📊 7 hari terakhir</h3><div class="panel sleepch"><div class="srow muted"><span></span><div class="sax"><span>${jam(lo + 720)}</span><span>${jam((lo + hi) / 2 + 720)}</span><span>${jam(hi + 720)}</span></div><span></span></div>
    ${days.map(d => { const x = of(d); return `<div class="srow"><span>${new Date(d + 'T12:00:00').toLocaleDateString('id-ID', { weekday: 'short' })}</span><div class="strack">${x ? `<i class="${sleepLevel(x.dur)}" style="left:${at(x.from)}%;width:${x.dur / (hi - lo) * 100}%"></i>` : ''}${aim !== null ? `<u style="left:${at(aim)}%"></u>` : ''}</div><b>${x ? singkat(x.dur) : '-'}</b></div>`; }).join('')}
    <p class="muted under">Hijau 7 jam ke atas, ungu 6-7 jam, merah di bawah 6 jam.${aim !== null ? ' Garis tegak adalah target bangun.' : ''}</p></div>`;
}
function sleepView() {
  const s = sleepStats(), t = s.today, set = data.sleepSet, n = s.week.length;
  const rate = x => (x <= 30 ? ['✓ konsisten', 'good'] : x <= 60 ? ['cukup', ''] : ['masih berubah-ubah', 'bad']);
  const line = (name, mid, off) => `<div class="head"><span>${name} ${jam(mid + 720)}</span><span class="${rate(off)[1]}">${rate(off)[0]}</span></div><p class="muted">Biasanya meleset ± ${Math.round(off)} menit</p>`;
  return `<section class="hero"><span class="tag">Tidur</span><h2>${t && t.dur ? `Semalam ${lama(t.dur)}` : 'Semalam belum dicatat'}</h2>
      ${t && t.dur ? `<p class="muted">${jam(t.from + 720)} sampai ${jam(t.to + 720)}${t.nap ? ` · siang ${lama(t.nap)}` : ''}</p>` : ''}
      ${n ? `<div class="stats two"><div><b>${singkat(s.avg)}</b>rata-rata per hari</div><div><b>${s.debt ? singkat(s.debt) : 'Lunas'}</b>utang tidur</div></div><p class="muted">Dari ${n} malam yang tercatat dalam 7 hari terakhir, termasuk tidur siang.</p>` : ''}
      ${sleepBtn()}</section>
    <h3>💡 Saran hari ini</h3>${sleepAdvice(s).map(([a, b, c]) => `<div class="box ${c}"><b>${a}</b>${b}</div>`).join('')}
    ${sleepChart(s)}
    <h3>⏰ Konsistensi 14 hari</h3>${s.nights.length >= 3 ? `<div class="panel">${line('Tidur', s.bed, s.bedOff)}${line('Bangun', s.wake, s.wakeOff)}
      ${set.wake ? `<p class="muted">Bangun dekat target: ${s.hit} dari ${n} hari minggu ini (selisih maksimal 30 menit).</p>` : ''}
      <p class="muted">${s.wakeOff > 30 ? 'Mulai dari jam bangun dulu. Pakai alarm yang sama setiap hari, termasuk hari libur.' : s.bedOff > 30 ? 'Jam bangunmu sudah stabil. Sekarang samakan jam tidurnya.' : 'Pertahankan. Di hari libur, geser paling lama 1 jam.'}</p></div>`
      : `<div class="box">Muncul setelah 3 malam tercatat. Sekarang baru ${s.nights.length}.</div>`}
    <h3>🎯 Target</h3><label for="s-aim">Jam bangun setiap hari</label><input type="time" id="s-aim" data-aim="wake" value="${esc(set.wake || '')}">
    <label for="s-need">Kebutuhan tidur per hari</label><select id="s-need" data-aim="need">${NEEDS.map(x => `<option value="${x}" ${x === set.need ? 'selected' : ''}>${L.dec(x)} jam</option>`).join('')}</select>
    <p class="muted">Orang dewasa umumnya butuh 7-9 jam. Pilih yang membuatmu segar tanpa alarm.</p>
    ${btn('sleepHist', '🗓️ Riwayat tidur', 'wide')}
    <details><summary>Dasar saran ini</summary><div class="box"><b>Jam yang tetap</b>Panel ahli menilai jam tidur dan bangun yang konsisten penting. Kalau kurang tidur di hari sibuk, tambahan 1-2 jam di hari libur bisa membantu (<a href="https://pubmed.ncbi.nlm.nih.gov/37684151/" target="_blank" rel="noopener">Sletten dkk., 2023</a>).</div>
      <div class="box"><b>Tidur siang</b>Untuk atlet disarankan 20-90 menit antara pukul 13.00 dan 16.00 (<a href="https://pubmed.ncbi.nlm.nih.gov/34194254/" target="_blank" rel="noopener">Lastella dkk., 2021</a>). Di sini dibuat lebih pendek dan lebih awal supaya tidak mengganggu tidur malam.</div>
      <div class="box"><b>Utang tidur</b>Hitungan sederhana: kebutuhan dikurangi tidurmu selama 7 hari. Cukup sebagai gambaran, bukan ukuran medis. Kalau sulit tidur berminggu-minggu, periksakan ke dokter.</div></details>`;
}
const newSleep = (date = L.dateKey()) => { const x = data.sleep.find(y => y.date === date); return { date, bed: x && x.bed || '', wake: x && x.wake || '', nap: x && x.nap ? String(x.nap) : '', q: x ? x.q : null }; };
const draftDur = () => { const d = sleepDraft; return d.bed && d.wake ? `Lama tidur: ${lama(L.sleepDur(d))}` : 'Lama tidur dihitung otomatis.'; };
function sleepPage() {
  const d = sleepDraft = sleepDraft || newSleep();
  return `<span class="tag f">Tidur</span><h2>Catat tidur</h2>
    <label for="s-date">Tanggal bangun</label><input type="date" id="s-date" data-s="date" max="${L.dateKey()}" value="${esc(d.date)}">
    <div class="row"><div><label for="s-bed">Mulai tidur</label><input type="time" id="s-bed" data-s="bed" value="${esc(d.bed)}"></div><div><label for="s-wake">Bangun</label><input type="time" id="s-wake" data-s="wake" value="${esc(d.wake)}"></div></div>
    <p class="muted" id="s-dur">${draftDur()}</p>
    <label for="s-nap">Tidur siang (menit, boleh kosong)</label><input type="text" inputmode="numeric" id="s-nap" data-s="nap" maxlength="3" placeholder="Bisa diisi nanti" value="${esc(d.nap)}">
    <h3 class="lbl">Kualitas (boleh kosong)</h3><div class="cards three">${QUALITY.map(([v, x]) => `<button class="pick" data-do="sleepQ" data-k="${v}" aria-pressed="${d.q === v}">${x}</button>`).join('')}</div>
    ${btn('saveSleep', 'Simpan tidur', 'pri big')}${btn('cancelSleep', 'Batal', 'wide')}`;
}
const sleepCard = x => `<div class="panel">${x.bed ? `<p><b>${jam(L.mins(x.bed))} - ${jam(L.mins(x.wake))}</b> · ${lama(L.sleepDur(x))}</p>` : ''}${x.nap ? `<p>Tidur siang <b>${lama(x.nap)}</b></p>` : ''}${x.q ? `<p class="muted">${QUALITY.find(y => y[0] === x.q)[1]}</p>` : ''}
  <div class="row">${btn('editSleep', 'Ubah', '', x.date)}${btn('delSleep', armed === x.id ? 'Tekan lagi' : 'Hapus', 'danger', esc(x.id))}</div></div>`;
const sleepHours = () => { const t = sleepStats().today; return t && t.dur ? Math.min(9, Math.max(4, Math.round(t.dur / 60))) : null; }; // untuk pertanyaan di akhir sesi
function sleepReport() {
  if (!data.sleep.length) return '';
  const s = sleepStats();
  return `\n\nTIDUR (kebutuhan ${L.dec(data.sleepSet.need)} jam${data.sleepSet.wake ? `, target bangun ${jam(L.mins(data.sleepSet.wake))}` : ''}${s.week.length ? `, utang 7 hari ${lama(s.debt)}` : ''})\n` + data.sleep.slice(-14).map(x =>
    [x.date, x.bed ? `${jam(L.mins(x.bed))}-${jam(L.mins(x.wake))} (${lama(L.sleepDur(x))})` : '', x.nap ? `siang ${x.nap} menit` : '', x.q ? ['sering bangun', 'biasa', 'nyenyak'][x.q - 1] : ''].filter(Boolean).join(' | ')).join('\n');
}
const SLEEP_DO = {
  goSleep: () => { if (put(ASLEEP, Date.now())) { render(); toast('Selamat tidur. Tekan lagi saat bangun.'); } },
  undoSleep: () => { put(ASLEEP, null); render(); },
  wakeUp: () => { const at = asleep(); sleepDraft = newSleep(); if (at) sleepDraft.bed = clockNow(at); sleepDraft.wake = clockNow(); DO.tab('sleep'); },
  newSleep: () => { sleepDraft = newSleep(); DO.tab('sleep'); },
  editSleep: d => { sleepDraft = newSleep(d); DO.tab('sleep'); },
  cancelSleep: () => { sleepDraft = null; DO.sleepView(); },
  sleepView: () => { view = 'tidur'; DO.tab('results'); },
  sleepHist: () => { view = 'riwayat'; hist = 'tidur'; histDay = null; DO.tab('results'); },
  sleepQ: k => { sleepDraft.q = sleepDraft.q === +k ? null : +k; document.querySelectorAll('[data-do=sleepQ]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === sleepDraft.q)); },
  saveSleep: () => {
    const d = sleepDraft, nap = commaNum(d.nap);
    if (!d.date || d.date > L.dateKey()) { toast('Tanggalnya belum benar'); return; }
    if (!d.bed !== !d.wake) { toast('Isi jam tidur dan jam bangunnya'); return; }
    if (!d.bed && !nap) { toast('Isi jam tidur atau tidur siang dulu'); return; }
    if (d.bed && !(L.sleepDur(d) >= 30 && L.sleepDur(d) <= 960)) { toast('Periksa lagi jam tidur dan bangunnya'); return; }
    if (nap != null && !(nap >= 0 && nap <= 300)) { toast('Isi tidur siang dengan menit, maksimal 300'); return; }
    const before = data.sleep, same = before.find(x => x.date === d.date) || {}; // satu catatan per tanggal
    data.sleep = before.filter(x => x !== same).concat({ id: same.id || String(Date.now()), date: d.date, bed: d.bed || null, wake: d.wake || null, nap: Math.round(nap || 0), q: d.q }).sort(L.byDate);
    if (!save()) { data.sleep = before; return; }
    if (d.bed && d.date === L.dateKey()) put(ASLEEP, null);
    sleepDraft = null; DO.sleepView(); toast('Tidur tersimpan');
  },
  delSleep: k => { if (arm(k)) { data.sleep = data.sleep.filter(x => x.id !== k); save(); render(); } },
};
const sleepInput = e => {
  const k = e.target.dataset.s;
  if (!k || !sleepDraft) return;
  if (k === 'date' && e.type === 'change' && e.target.value && data.sleep.some(x => x.date === e.target.value)) { sleepDraft = newSleep(e.target.value); render(); return; } // tanggal itu sudah ada isinya
  sleepDraft[k] = e.target.value;
  const out = document.getElementById('s-dur'); if (out) out.textContent = draftDur();
};
document.addEventListener('input', sleepInput);
document.addEventListener('change', sleepInput);
document.addEventListener('change', e => {
  const k = e.target.dataset.aim;
  if (!k) return;
  data.sleepSet = { ...data.sleepSet, [k]: k === 'need' ? +e.target.value : e.target.value || null };
  if (save()) { render(); toast('Target tersimpan'); }
});
