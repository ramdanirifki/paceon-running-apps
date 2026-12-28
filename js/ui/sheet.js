// js/ui/sheet.js — bottom sheet "Catat latihan"
import { esc, fmtKm, fmtDur, parseDur, fmtPace } from '../util.js';

export function openSheet({ session, log, onSave, onUndo }) {
  const editing = !!(log && log.done);
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  const kmDefault = editing ? (log.km !== undefined ? log.km : session.k) : session.k;
  let rpe = editing && log.rpe ? log.rpe : null;

  scrim.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">
    <div class="mono t2">${esc(session.d)}</div>
    <h2 id="sh-t">${editing ? 'Edit latihan' : 'Catat latihan'}</h2>
    <div class="field"><label class="mono" for="f-km">Jarak aktual (km)</label>
      <input id="f-km" inputmode="decimal" autocomplete="off" value="${esc(fmtKm(kmDefault))}"></div>
    <div class="field"><label class="mono" for="f-dur">Durasi (m:ss atau h:mm:ss)</label>
      <input id="f-dur" inputmode="numeric" autocomplete="off" placeholder="mis. 31:20" value="${editing && log.dur ? fmtDur(log.dur) : ''}">
      <div class="hint" id="f-pace" aria-live="polite"></div></div>
    <div class="field"><div class="mono" id="rpe-l">RPE (1–10)</div>
      <div class="rpe" role="group" aria-labelledby="rpe-l">${[1,2,3,4,5,6,7,8,9,10].map((n) => `<button type="button" data-r="${n}" aria-pressed="${rpe === n}" aria-label="RPE ${n}">${n}</button>`).join('')}</div></div>
    <div class="field"><label class="mono" for="f-cond">Kondisi tubuh dan keluhan</label>
      <input id="f-cond" autocomplete="off" maxlength="200" value="${editing && log.cond ? esc(log.cond) : ''}"></div>
    <div class="field"><label class="mono" for="f-note">Catatan</label>
      <textarea id="f-note">${editing && log.note ? esc(log.note) : ''}</textarea></div>
    <div class="hint err" id="f-err" role="alert"></div>
    <button class="btn-primary" id="f-save" type="button">Simpan</button>
    <div class="acts">
      <button class="btn-text" id="f-none" type="button">${editing ? 'Batal' : 'Selesai tanpa detail'}</button>
      ${editing ? '<button class="btn-text danger" id="f-undo" type="button">Batalkan selesai</button>' : ''}
    </div></div>`;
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
  const upd = () => {
    const km = parseKm(), d = parseDur($('f-dur').value);
    $('f-pace').textContent = km && d && !isNaN(km) && !isNaN(d) ? 'Pace rata-rata: ' + fmtPace(d, km) : '';
  };
  $('f-km').addEventListener('input', upd);
  $('f-dur').addEventListener('input', upd);
  upd();

  scrim.querySelector('.rpe').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-r]'); if (!b) return;
    const n = +b.dataset.r; rpe = rpe === n ? null : n;
    scrim.querySelectorAll('.rpe button').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.r === rpe)));
  });

  $('f-save').addEventListener('click', () => {
    const km = parseKm(), dur = parseDur($('f-dur').value);
    if (isNaN(km)) return ($('f-err').textContent = 'Jarak tidak valid.');
    if (isNaN(dur)) return ($('f-err').textContent = 'Durasi tidak valid. Gunakan m:ss, mm:ss, atau h:mm:ss.');
    const e = { done: true, doneAt: editing ? log.doneAt : new Date().toISOString() };
    if (km !== null) e.km = km;
    if (dur) e.dur = dur;
    if (rpe) e.rpe = rpe;
    const c = $('f-cond').value.trim(), n = $('f-note').value.trim();
    if (c) e.cond = c;
    if (n) e.note = n;
    close(); onSave(e);
  });
  $('f-none').addEventListener('click', () => {
    if (editing) return close();
    close(); onSave({ done: true, doneAt: new Date().toISOString() });
  });
  if (editing) $('f-undo').addEventListener('click', () => { close(); onUndo(); });
  setTimeout(() => {
    const el = $('f-km');
    if (!el) return;
    el.focus();
    try { const l = el.value.length; el.setSelectionRange(l, l); } catch (e) {}
  }, 50);
}
