// Isi rencana latihan dan semua perhitungan. Ubah porsi latihan di sini.
const Logic = (() => {
  // lo-hi = target, goal = syarat naik tahap (semua set, dua sesi berturut-turut)
  const TRACKS = {
    lsit: { name: 'L-sit', unit: 'detik', stages: [
      { name: 'Tuck L-sit', how: 'Lutut ditekuk, tangan mendorong lantai atau kursi kokoh, bahu turun.', sets: 4, lo: 5, hi: 10, goal: 15, rest: 60 },
      { name: 'L-sit satu kaki', how: 'Satu kaki lurus, satu ditekuk. Ganti sisi tiap set.', sets: 8, lo: 5, hi: 10, goal: 10, rest: 45, sides: true },
      { name: 'L-sit penuh', how: 'Dua kaki lurus ke depan, bahu tetap turun.', sets: 4, lo: 3, hi: 5, goal: null, rest: 90 } ] },
    handstand: { name: 'Handstand', unit: 'detik', stages: [
      { name: 'Pike hold', how: 'Pinggul tinggi, lengan lurus, dorong lantai. Kaki di lantai dulu, lalu di kursi kokoh.', sets: 4, lo: 10, hi: 20, goal: 20, rest: 75 },
      { name: 'Handstand dinding, kaki setengah naik', how: 'Perut menghadap dinding, naikkan kaki sebagian saja.', sets: 4, lo: 10, hi: 20, goal: 20, rest: 90 },
      { name: 'Handstand dinding, hampir tegak', how: 'Perut menghadap dinding, badan lurus, dorong lantai.', sets: 4, lo: 10, hi: 20, goal: 30, rest: 90 },
      { name: 'Lepas kaki dari dinding', how: 'Kuasai cara turun ke samping dulu.', sets: 4, lo: 3, hi: 10, goal: null, rest: 90 } ] },
    lever: { name: 'Front lever', unit: 'detik', stages: [
      { name: 'Tuck front lever', how: 'Lutut ke dada, lengan lurus, punggung sejajar lantai.', sets: 3, lo: 5, hi: 10, goal: 15, rest: 90 },
      { name: 'Advanced tuck front lever', how: 'Jauhkan lutut dari dada. Berhenti saat pinggul mulai turun.', sets: 3, lo: 3, hi: 5, goal: null, rest: 120 } ] },
    pull: { name: 'Pull up', unit: 'rep', strength: true, stages: [3, 4, 5].map(r => (
      { name: 'Pull up atau chin up', how: 'Turun terkendali. Sisakan 1-2 rep.', sets: 3, lo: r, hi: r, goal: r, rest: 90 })) },
    row: { name: 'Inverted row', unit: 'rep', strength: true, stages: [[2, 8], [3, 8], [3, 10]].map(([sets, r]) => (
      { name: 'Inverted row', how: 'Turunkan bar setinggi pinggang, kunci rapat, lalu uji dengan sebagian berat badan. Badan lurus, tarik dada ke bar, rapatkan belikat 1 detik. Makin tegak makin ringan.', sets, lo: r, hi: r, goal: r, rest: 90 })) },
    push: { name: 'Push up', unit: 'rep', strength: true, stages: [[8, 10], [10, 12]].map(([lo, hi]) => (
      { name: 'Push up', how: 'Badan lurus, dada turun dekat lantai. Sisakan 1-2 rep.', sets: 3, lo, hi, goal: hi, rest: 90 })) },
    pike: { name: 'Pike push up', unit: 'rep', strength: true, stages: [[2, 3], [3, 3], [3, 5]].map(([sets, r]) => (
      { name: 'Pike push up', how: 'Pinggul tinggi, kepala turun ke depan tangan. Jangan sampai maksimal.', sets, lo: r, hi: r, goal: r, rest: 90 })) },
    // sides: set berganti kiri dan kanan, jadi 4 set = 2 per kaki
    split: { name: 'Split squat', unit: 'rep', strength: true, stages: [[4, 8], [4, 10], [6, 10]].map(([sets, r]) => (
      { name: 'Split squat', how: 'Satu kaki di depan, satu di belakang. Turun lurus sampai lutut belakang hampir menyentuh lantai, dorong dengan tumit depan. Boleh pegang dinding.', sets, lo: r, hi: r, goal: r, rest: 45, sides: true })) },
    bridge: { name: 'Glute bridge satu kaki', unit: 'rep', strength: true, stages: [[4, 10], [4, 12], [6, 12]].map(([sets, r]) => (
      { name: 'Glute bridge satu kaki', how: 'Berbaring, satu telapak menapak, kaki lain lurus. Angkat pinggul dengan bokong, tahan 1 detik. Kalau pinggang terasa menekan, pakai dua kaki.', sets, lo: r, hi: r, goal: r, rest: 30, sides: true })) },
    hollow: { name: 'Hollow hold', unit: 'detik', fixed: true, stages: [
      { name: 'Hollow body hold', how: 'Punggung bawah menempel lantai. Boleh tekuk lutut.', sets: 2, lo: 15, hi: 20, goal: null, rest: 45 } ] },
    legs: { name: 'Angkat kaki duduk', unit: 'rep', fixed: true, strength: true, stages: [
      { name: 'Angkat kaki lurus sambil duduk', how: 'Duduk tegak, tangan di samping paha, angkat kaki pelan, tahan 1-2 detik di atas.', sets: 3, lo: 8, hi: 8, goal: null, rest: 45 } ] },
  };
  const WARM = {
    A: ['Putar bahu dan pergelangan 1 menit', 'Gantung aktif 20 detik', 'Scapular pull 8x'],
    B: ['Pergelangan tangan 1-2 menit', 'Putar bahu 1 menit', 'Scapular push up 8x'],
  };
  const ORDER = { A: ['lsit', 'pull', 'lever', 'row', 'hollow'], B: ['handstand', 'pike', 'push', 'legs', 'split', 'bridge'] };
  const MINI = { A: ['lsit', 'pull'], B: ['handstand', 'push'] };
  const STRETCH = {
    A: { kind: 'stretch', name: 'Peregangan hamstring', how: 'Duduk, condong ke depan dari pinggul. Tarikan ringan, jangan sampai nyeri.', secs: 120 },
    B: { kind: 'stretch', name: 'Peregangan bahu', how: 'Berdiri menghadap dinding, tempelkan kedua telapak setinggi dada. Melangkah mundur, lengan tetap lurus, lalu bungkukkan badan dari pinggul seperti huruf L terbalik. Biarkan dada turun ke arah lantai sampai ketiak dan bahu terasa tertarik ringan. Tahan sambil bernapas, jangan sampai nyeri.', secs: 120 },
  };
  const BASE = { date: '2026-12-20', push: 14, pull: 5, pike: 5 };
  const DAY = 864e5;

  const pad = n => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayNum = key => Math.round(Date.parse(key + 'T00:00:00Z') / DAY);
  const stageOf = (stages, key) => Math.min(Math.max(0, (stages && stages[key]) | 0), TRACKS[key].stages.length - 1);

  function build(type, mini, stages) {
    const steps = [{ kind: 'list', name: mini ? 'Pemanasan singkat' : 'Pemanasan', items: WARM[type] }];
    for (const key of (mini ? MINI : ORDER)[type]) {
      const s = TRACKS[key].stages[stageOf(stages, key)];
      const sets = mini ? (s.sides ? 2 : 1) : s.sets;
      steps.push({ ...s, key, sets, kind: TRACKS[key].unit === 'detik' ? 'hold' : 'reps' });
    }
    if (!mini) steps.push(STRETCH[type]);
    return steps;
  }
  const full = logs => logs.filter(l => !l.solo); // latihan satu gerakan tidak mengubah giliran
  const nextType = logs => ((full(logs).pop() || {}).type === 'A' ? 'B' : 'A');
  const daysSince = (logs, today) => (full(logs).length ? dayNum(today) - dayNum(full(logs).pop().date) : null);
  function weekCount(logs, today) { // minggu dimulai Senin
    const n = dayNum(today), monday = n - ((n + 3) % 7);
    return full(logs).filter(l => dayNum(l.date) >= monday && dayNum(l.date) <= n).length;
  }
  function readyToLevel(logs, stages) {
    const last = logs[logs.length - 1];
    if (!last || last.shoulder >= 4) return [];
    return Object.keys(TRACKS).filter(key => {
      const t = TRACKS[key], i = stageOf(stages, key), s = t.stages[i];
      if (t.fixed || s.goal == null || i >= t.stages.length - 1) return false;
      const two = logs.filter(l => !l.mini && l.sets[key] && l.sets[key].length).slice(-2);
      return two.length === 2 && two.every(l => stageOf(l.stages, key) === i && l.sets[key].length >= s.sets && l.sets[key].every(v => v >= s.goal));
    });
  }
  function totals(logs) {
    const r = { sessions: full(logs).length, reps: 0, secs: 0 };
    for (const l of logs) for (const k in l.sets) if (TRACKS[k])
      r[TRACKS[k].unit === 'rep' ? 'reps' : 'secs'] += l.sets[k].reduce((a, b) => a + b, 0);
    return r;
  }
  // Detik di tahap berbeda tidak sebanding, jadi skill hanya dibandingkan di tahap yang sama.
  function series(logs, key, stages) {
    const i = stageOf(stages, key);
    return logs.filter(l => l.sets[key] && l.sets[key].length && (TRACKS[key].strength || stageOf(l.stages, key) === i))
      .map(l => ({ date: l.date, best: Math.max(...l.sets[key]) }));
  }
  const byDate = (a, b) => a.date.localeCompare(b.date) || a.id - b.id;
  const dec = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const dist = c => (c.kind === 'Berenang' ? `${dec(c.km * 1000)} m` : `${dec(c.km)} km`);
  function pace(c) { // renang per 100 m, sepeda km/jam, lainnya menit per km
    if (c.kind === 'Sepeda') return `${dec(Math.round(c.km / c.min * 600) / 10)} km/jam`;
    const swim = c.kind === 'Berenang', sec = Math.round(c.min * 60 / (swim ? c.km * 10 : c.km));
    return `${Math.floor(sec / 60)}.${pad(sec % 60)} menit/${swim ? '100 m' : 'km'}`;
  }
  function cardioWeek(cardio, today) { // minggu dimulai Senin
    const n = dayNum(today), monday = n - ((n + 3) % 7), w = cardio.filter(c => dayNum(c.date) >= monday && dayNum(c.date) <= n);
    return { count: w.length, min: w.reduce((a, c) => a + c.min, 0), km: w.reduce((a, c) => a + (c.km || 0), 0) };
  }
  function report(data, today) {
    const t = totals(data.logs), out = [`HASIL LATIHAN (${today})`];
    out.push(`Titik awal ${BASE.date}: push up ${BASE.push}, pull up ${BASE.pull}, pike push up ${BASE.pike}`);
    for (const x of data.tests) out.push(`Tes maksimal ${x.date}: ` + Object.keys(x.max).map(k => `${TRACKS[k].name} ${x.max[k]} ${TRACKS[k].unit}`).join(', '));
    out.push(`Total: ${t.sessions} sesi, ${t.reps} rep, ${t.secs} detik menahan`);
    out.push('Tahap sekarang: ' + ['lsit', 'handstand', 'lever'].map(k => TRACKS[k].stages[stageOf(data.stages, k)].name).join('; '), '');
    for (const l of data.logs) {
      const p = [l.solo ? `${l.date} Satu gerakan` : `${l.date} Sesi ${l.type}${l.mini ? ' (5 menit)' : ''}`];
      for (const k in l.sets) if (TRACKS[k] && l.sets[k].length)
        p.push(`${TRACKS[k].stages[stageOf(l.stages, k)].name} ${l.sets[k].join('/')} ${TRACKS[k].unit}`);
      if (l.sleep != null) p.push(`tidur ${l.sleep} jam`);
      if (l.shoulder != null) p.push(`bahu ${l.shoulder}/10`);
      if (l.note) p.push(`catatan: ${l.note}`);
      out.push(p.join(' | '));
    }
    if (data.cardio && data.cardio.length) {
      out.push('', 'KARDIO');
      for (const c of data.cardio) out.push([c.date, c.kind, `${dec(c.min)} menit`, c.km ? `${dist(c)} (${pace(c)})` : '', c.note ? `catatan: ${c.note}` : ''].filter(Boolean).join(' | '));
    }
    if (data.body && data.body.length) {
      out.push('', 'BADAN');
      for (const b of data.body) out.push([b.date, b.kg != null ? `${dec(b.kg)} kg` : '', b.waist != null ? `lingkar perut ${dec(b.waist)} cm` : ''].filter(Boolean).join(' | '));
    }
    return out.join('\n');
  }
  function clean(d) { // terima hanya data yang bentuknya benar
    const num = v => typeof v === 'number' && isFinite(v) && v >= 0;
    const date = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
    if (!d || !Array.isArray(d.logs)) return null;
    const pick = o => Object.fromEntries(Object.keys(TRACKS).filter(k => o && num(o[k])).map(k => [k, o[k]]));
    const logs = d.logs.filter(l => l && date(l.date) && (l.type === 'A' || l.type === 'B') && l.sets).map(l => ({
      id: String(l.id), date: l.date, type: l.type, mini: !!l.mini, solo: !!l.solo, stages: pick(l.stages),
      sets: Object.fromEntries(Object.keys(TRACKS).filter(k => Array.isArray(l.sets[k])).map(k => [k, l.sets[k].filter(num)])),
      sleep: num(l.sleep) ? l.sleep : null, shoulder: num(l.shoulder) ? l.shoulder : null, note: String(l.note || '').slice(0, 300),
    }));
    const tests = (Array.isArray(d.tests) ? d.tests : []).filter(t => t && date(t.date)).map(t => ({ date: t.date, max: pick(t.max) }));
    const cardio = (Array.isArray(d.cardio) ? d.cardio : []).filter(c => c && date(c.date) && num(c.min) && c.min > 0 && c.kind).map(c => ({
      id: String(c.id), date: c.date, kind: String(c.kind).slice(0, 40), min: c.min, km: num(c.km) && c.km > 0 ? c.km : null, note: String(c.note || '').slice(0, 300) }));
    const body = (Array.isArray(d.body) ? d.body : []).filter(b => b && date(b.date) && (num(b.kg) || num(b.waist))).map(b => ({ id: String(b.id), date: b.date, kg: num(b.kg) ? b.kg : null, waist: num(b.waist) ? b.waist : null }));
    return { logs, tests, cardio, body, stages: pick(d.stages) };
  }
  return { TRACKS, BASE, build, nextType, daysSince, weekCount, readyToLevel, totals, series, report, clean, dateKey, stageOf, byDate, dec, dist, pace, cardioWeek };
})();
if (typeof module !== 'undefined') module.exports = Logic;
