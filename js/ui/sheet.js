// js/ui/sheet.js — bottom sheet "Catat latihan"
import { esc, fmtKm, fmtDur, parseDur, fmtPace, toast } from '../util.js';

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
  const kmVal = editing && log.km !== undefined ? fmtKm(log.km) : '';
  let rpe = editing && log.rpe ? log.rpe : null;

  scrim.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" tabindex="-1">
    <div class="mono t2">${esc(session.d)}</div>
    <h2 id="sh-t">${editing ? 'Edit latihan' : 'Catat latihan'}</h2>
    <div class="field"><label class="mono" for="f-km">Jarak aktual (km)</label>
      <input id="f-km" inputmode="decimal" autocomplete="off" placeholder="Target ${esc(fmtKm(session.k))} km" value="${esc(kmVal)}"></div>
    <div class="field"><label class="mono" for="f-dur">Durasi (m:ss atau h:mm:ss)</label>
      <input id="f-dur" inputmode="numeric" autocomplete="off" placeholder="mis. 31:20" value="${editing && log.dur ? fmtDur(log.dur) : ''}">
      <div class="hint" id="f-pace" aria-live="polite"></div></div>
    <div class="field"><div class="mono" id="rpe-l">RPE · Tingkat kelelahan (1–10)</div>
      <div class="rpe" role="group" aria-labelledby="rpe-l">${[1,2,3,4,5,6,7,8,9,10].map((n) => `<button type="button" data-r="${n}" aria-pressed="${rpe === n}" aria-label="RPE ${n}">${n}</button>`).join('')}</div>
      <div class="hint" id="f-rpe-desc" aria-live="polite"></div></div>
    <div class="field"><label class="mono" for="f-note">Catatan (opsional)</label>
      <textarea id="f-note" placeholder="Opsional">${editing && log.note ? esc(log.note) : ''}</textarea></div>
    <div class="hint err" id="f-err" role="alert"></div>
    <button class="btn-primary is-disabled" id="f-save" type="button" aria-disabled="true">Simpan</button>
    ${editing ? `<div class="acts">
      <button class="btn-text" id="f-none" type="button">Batal</button>
      <button class="btn-text danger" id="f-undo" type="button">Batalkan selesai</button>
    </div>` : ''}</div>`;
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
  const onPop = () => close(true);
  history.pushState({ mcSheet: true }, '');
  document.addEventListener('keydown', onKey);
  window.addEventListener('popstate', onPop);
  scrim.addEventListener('click', (e) => { if (e.target === scrim) close(); });
  scrim.addEventListener('touchmove', (e) => { if (e.target === scrim) e.preventDefault(); }, { passive: false });

  const parseKm = () => {
    const t = $('f-km').value.trim().replace(',', '.');
    if (!t) return null;
    const v = Number(t);
    return isFinite(v) && v >= 0 && v < 500 ? v : NaN;
  };
  const isReady = () => {
    const km = parseKm(), d = parseDur($('f-dur').value);
    return km !== null && !isNaN(km) && d !== null && !isNaN(d) && d > 0 && rpe !== null;
  };
  const upd = () => {
    const km = parseKm(), d = parseDur($('f-dur').value);
    $('f-pace').textContent = km && d && !isNaN(km) && !isNaN(d) ? 'Pace rata-rata: ' + fmtPace(d, km) : '';
    $('f-rpe-desc').textContent = rpe ? RPE_DESC[rpe] : '1–2 Santai · 3–4 Nyaman · 5–6 Sedang · 7–8 Berat · 9–10 Maks';
    $('f-err').textContent = '';
    const ok = isReady();
    $('f-save').setAttribute('aria-disabled', String(!ok));
    $('f-save').classList.toggle('is-disabled', !ok);
  };
  $('f-km').addEventListener('input', upd);
  $('f-dur').addEventListener('input', upd);
  upd();

  scrim.querySelector('.rpe').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-r]'); if (!b) return;
    const n = +b.dataset.r; rpe = rpe === n ? null : n;
    scrim.querySelectorAll('.rpe button').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.r === rpe)));
    upd();
  });

  $('f-save').addEventListener('click', () => {
    const km = parseKm(), dur = parseDur($('f-dur').value);
    if (km === null || isNaN(km) || !dur || isNaN(dur) || !rpe) {
      const msg = (km !== null && isNaN(km)) ? 'Jarak tidak valid.'
        : (dur !== null && isNaN(dur)) ? 'Format durasi tidak valid (contoh: 31:20).'
        : 'Isi jarak, durasi, dan RPE terlebih dahulu.';
      $('f-err').textContent = msg;
      toast(msg);
      return;
    }
    const e = { done: true, doneAt: editing ? log.doneAt : new Date().toISOString(), km, dur, rpe };
    const n = $('f-note').value.trim();
    if (n) e.note = n;
    close(); onSave(e);
  });
  if (editing) {
    $('f-none').addEventListener('click', () => close());
    $('f-undo').addEventListener('click', () => { close(); onUndo(); });
  }
  scrim.querySelector('.sheet').focus({ preventScroll: true });
}
