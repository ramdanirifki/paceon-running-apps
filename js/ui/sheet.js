// js/ui/sheet.js — bottom sheet "Catat latihan"
import { esc, fmtKm, fmtPace, toast, askConfirm, withLoading } from '../util.js';

const RPE_DESC = {
  1: '1 — Sangat ringan (seperti jalan santai)',
  2: '2 — Ringan (napas sangat lega)',
  3: '3 — Santai (masih bisa ngobrol lancar)',
  4: '4 — Nyaman (cocok untuk easy / long run)',
  5: '5 — Sedang (usaha stabil, kalimat pendek)',
  6: '6 — Agak berat (tempo ringan)',
  7: '7 — Berat (napas memburu, susah bicara)',
  8: '8 — Sangat berat (interval keras)',
  9: '9 — Hampir maksimal (sprint pendek)',
  10: '10 — Maksimal (habis-habisan)',
};

export function openSheet({ session, log, onSave, onUndo }) {
  const editing = !!(log && log.done);
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  const km0 = editing && log.km !== undefined ? log.km : null;
  const kmVal = km0 !== null ? fmtKm(km0) : '';
  const d0 = editing && log.dur ? log.dur : 0;
  const hVal = d0 >= 3600 ? String(Math.floor(d0 / 3600)) : '';
  const mVal = d0 ? String(Math.floor((d0 % 3600) / 60)) : '';
  const sVal = d0 ? String(Math.round(d0 % 60)) : '';
  const rpe0 = editing && log.rpe ? log.rpe : null;
  const note0 = editing && log.note ? log.note.trim() : '';
  let rpe = rpe0;

  scrim.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" tabindex="-1">
    <div class="sh-head">
      <div><div class="mono t2">${esc(session.d)}</div><h2 id="sh-t">${editing ? 'Edit latihan' : 'Catat latihan'}</h2></div>
      <button class="sh-x" id="f-close" type="button" aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="field"><label class="mono" for="f-km">Jarak aktual (km)</label>
      <input id="f-km" inputmode="decimal" autocomplete="off" placeholder="Target ${esc(fmtKm(session.k))} km" value="${esc(kmVal)}"></div>
    <div class="field"><div class="mono" id="dur-l">Durasi</div>
      <div class="dur-grid" role="group" aria-labelledby="dur-l">
        <div class="dur-cell"><input id="f-h" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Jam" value="${hVal}"><span>Jam</span></div>
        <div class="dur-cell"><input id="f-m" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Menit" value="${mVal}"><span>Menit</span></div>
        <div class="dur-cell"><input id="f-s" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Detik" value="${sVal}"><span>Detik</span></div>
      </div>
      <div class="hint" id="f-pace" aria-live="polite"></div></div>
    <div class="field"><div class="mono" id="rpe-l">RPE · Tingkat kelelahan (1–10)</div>
      <div class="rpe" role="group" aria-labelledby="rpe-l">${[1,2,3,4,5,6,7,8,9,10].map((n) => `<button type="button" data-r="${n}" aria-pressed="${rpe === n}" aria-label="RPE ${n}">${n}</button>`).join('')}</div>
      <div class="hint" id="f-rpe-desc" aria-live="polite"></div></div>
    <div class="field"><label class="mono" for="f-note">Catatan (opsional)</label>
      <textarea id="f-note" placeholder="Opsional">${editing && log.note ? esc(log.note) : ''}</textarea></div>
    <div class="hint err" id="f-err" role="alert"></div>
    <button class="btn-primary is-disabled" id="f-save" type="button" aria-disabled="true">Simpan</button>
    ${editing ? `<div class="acts"><button class="btn-text danger" id="f-undo" type="button">Batalkan selesai</button></div>` : ''}</div>`;
  document.body.appendChild(scrim);
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');

  const $ = (id) => scrim.querySelector('#' + id);
  const prevFocus = document.activeElement;
  let closed = false;
  const close = (fromPop = false) => {
    if (closed) return;
    closed = true;
    scrim.remove();
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('popstate', onPop);
    if (!fromPop && history.state && history.state.mcSheet) history.back();
    prevFocus && prevFocus.focus && prevFocus.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const onPop = () => { if (!window.__mcCfm) close(true); };
  history.pushState({ mcSheet: true }, '');
  document.addEventListener('keydown', onKey);
  window.addEventListener('popstate', onPop);
  scrim.addEventListener('click', (e) => { if (e.target === scrim) close(); });
  $('f-close').addEventListener('click', () => close());
  scrim.addEventListener('touchmove', (e) => { if (e.target === scrim) e.preventDefault(); }, { passive: false });

  const parseKm = () => {
    const t = $('f-km').value.trim().replace(',', '.');
    if (!t) return null;
    const v = Number(t);
    return isFinite(v) && v >= 0 && v < 500 ? v : NaN;
  };
  const parsePart = (el, max) => {
    const t = el.value.trim();
    if (!t) return 0;
    if (!/^\d+$/.test(t)) return NaN;
    const v = Number(t);
    return v <= max ? v : NaN;
  };
  const getDur = () => {
    const h = parsePart($('f-h'), 24), m = parsePart($('f-m'), 59), s = parsePart($('f-s'), 59);
    if (isNaN(h) || isNaN(m) || isNaN(s)) return NaN;
    const total = h * 3600 + m * 60 + s;
    return total > 0 ? total : null;
  };
  const hasChanged = () => {
    if (!editing) return true;
    return parseKm() !== km0 || getDur() !== (d0 || null) || rpe !== rpe0 || $('f-note').value.trim() !== note0;
  };
  const isReady = () => {
    const km = parseKm(), d = getDur();
    return km !== null && !isNaN(km) && d !== null && !isNaN(d) && d > 0 && rpe !== null && hasChanged();
  };
  const upd = () => {
    const km = parseKm(), d = getDur();
    $('f-pace').textContent = km && d && !isNaN(km) && !isNaN(d) ? 'Pace rata-rata: ' + fmtPace(d, km) : '';
    $('f-rpe-desc').textContent = rpe ? RPE_DESC[rpe] : '1–2 Santai · 3–4 Nyaman · 5–6 Sedang · 7–8 Berat · 9–10 Maks';
    $('f-err').textContent = '';
    const ok = isReady();
    $('f-save').setAttribute('aria-disabled', String(!ok));
    $('f-save').classList.toggle('is-disabled', !ok);
  };
  ['f-km', 'f-h', 'f-m', 'f-s', 'f-note'].forEach((id) => $(id).addEventListener('input', upd));
  upd();

  scrim.querySelector('.rpe').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-r]'); if (!b) return;
    const n = +b.dataset.r; rpe = rpe === n ? null : n;
    scrim.querySelectorAll('.rpe button').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.r === rpe)));
    upd();
  });

  $('f-save').addEventListener('click', async () => {
    const km = parseKm(), dur = getDur();
    if (km === null || isNaN(km) || !dur || isNaN(dur) || !rpe) {
      const msg = (km !== null && isNaN(km)) ? 'Jarak tidak valid.'
        : isNaN(dur) ? 'Menit dan detik maksimal 59.'
        : 'Isi jarak, durasi, dan RPE terlebih dahulu.';
      $('f-err').textContent = msg;
      toast(msg);
      return;
    }
    if (editing && !hasChanged()) {
      toast('Belum ada perubahan data.');
      return;
    }
    if (editing && !(await askConfirm('Simpan perubahan catatan latihan ini?', { okText: 'Simpan' }))) return;
    const e = { done: true, doneAt: editing ? log.doneAt : new Date().toISOString(), km, dur, rpe };
    const n = $('f-note').value.trim();
    if (n) e.note = n;
    await withLoading(editing ? 'Menyimpan perubahan...' : 'Menyimpan catatan...', () => {
      close(); onSave(e);
    });
    toast(editing ? 'Perubahan tersimpan.' : 'Catatan tersimpan.');
  });
  if (editing) $('f-undo').addEventListener('click', async () => {
    if (!(await askConfirm('Batalkan status selesai untuk sesi ini? Catatan sesi akan dihapus.', { okText: 'Ya', cancelText: 'Tidak', danger: true }))) return;
    await withLoading('Membatalkan catatan...', () => {
      close(); onUndo();
    });
    toast('Status selesai dibatalkan.');
  });
  scrim.querySelector('.sheet').focus({ preventScroll: true });
}
