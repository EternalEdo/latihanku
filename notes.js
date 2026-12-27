// Catatan pelatih. Isinya terkunci (AES-GCM) di catatan.enc.json karena repo ini publik; kodenya hanya ada di HP.
const NOTE_KEY = 'latihanku-kode', NOTE_DATA = 'latihanku-catatan';
let notes = read2(NOTE_DATA) || [], noteState = '';
function read2(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
const noteCode = s => String(s || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function openNotes(box, code) {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(noteCode(code)));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data))));
}
// Hasil: 'ok', 'offline', atau 'kode'. Catatan lama tetap tersimpan kalau gagal.
async function loadNotes(code = read2(NOTE_KEY)) {
  if (!code) return '';
  let box;
  try {
    const r = await fetch('catatan.enc.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw 0;
    box = await r.json();
  } catch { return noteState = 'offline'; }
  try { notes = await openNotes(box, code); } catch { return noteState = 'kode'; }
  put(NOTE_KEY, noteCode(code)); put(NOTE_DATA, notes);
  return noteState = 'ok';
}
async function syncNotes() {
  if (await loadNotes() && !cur && (tab === 'home' || tab === 'notes')) render();
}
async function takeNoteLink() { // tautan sekali pakai: .../#kode=XXXX
  const m = /^#kode=(.+)/.exec(location.hash);
  if (!m) return syncNotes();
  history.replaceState(null, '', location.pathname);
  await connectNotes(m[1]);
}
async function connectNotes(code) {
  if (!noteCode(code)) { toast('Isi kodenya dulu'); return; }
  const res = await loadNotes(code);
  if (res !== 'ok') { toast(res === 'kode' ? 'Kode tidak cocok' : 'Butuh internet. Coba lagi.'); return; }
  toast('Catatan tersambung');
  if (!cur && tab !== 'meal') DO.tab('notes');
}

const noteBox = n => `<div class="box"><b>${esc(n.title)}</b><ul class="notes">${n.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
const noteDays = list => [...new Set(list.map(n => n.date))].map(d => `<h3 class="lbl">${nice(d)}</h3>${list.filter(n => n.date === d).map(noteBox).join('')}`).join('');
function notesHome() { // hari ini; kalau kosong, tanggal terakhir yang sudah lewat
  const today = L.dateKey(), day = notes.map(n => n.date).filter(d => d <= today).sort().pop();
  return `<h3>📝 Catatan pelatih</h3>${day ? `<p class="muted">${day === today ? 'Untuk hari ini' : `Terakhir, ${nice(day)}`}</p>${notes.filter(n => n.date === day).map(noteBox).join('')}` : ''}
    ${btn('tab', notes.length ? 'Semua catatan' : 'Buka catatan', 'wide', 'notes')}`;
}
function notesPage() {
  const today = L.dateKey(), by = (a, b) => a.date.localeCompare(b.date);
  const soon = notes.filter(n => n.date >= today).sort(by), past = notes.filter(n => n.date < today).sort((a, b) => by(b, a));
  const back = btn('tab', '← Kembali', 'wide', 'home');
  if (!read2(NOTE_KEY)) return `<h2>Catatan pelatih</h2><p class="lead">Masukkan kode dari Claude. Cukup sekali di HP ini.</p>
    <label for="code">Kode</label><input type="text" id="code" autocomplete="off" autocapitalize="characters" spellcheck="false">${btn('noteCode', 'Buka catatan', 'pri big')}${back}`;
  return `<h2>Catatan pelatih</h2><p class="muted">${{ ok: 'Sudah yang terbaru', offline: 'Tidak ada internet. Ini catatan yang tersimpan.', kode: 'Kode sudah diganti. Ini catatan yang tersimpan.' }[noteState] || 'Memeriksa catatan baru...'}</p>
    ${soon.length ? `<h3>Hari ini dan berikutnya</h3>${noteDays(soon)}` : ''}${past.length ? `<h3>Sebelumnya</h3>${noteDays(past)}` : ''}
    ${btn('noteSync', 'Periksa catatan baru', 'wide')}${noteState === 'kode' ? btn('noteReset', 'Masukkan kode baru', 'wide') : ''}${back}`;
}
const NOTE_DO = {
  noteCode: () => connectNotes(document.getElementById('code').value),
  noteSync: async () => { const r = await loadNotes(); render(); toast({ ok: 'Catatan sudah terbaru', offline: 'Tidak ada internet', kode: 'Kode tidak cocok' }[r]); },
  noteReset: () => { put(NOTE_KEY, null); render(); },
};
