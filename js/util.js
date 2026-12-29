// js/util.js — helper bersama
import { buildWeek, TOTAL_WEEKS, sessionDate } from './program.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const r1 = (x) => Math.round(x * 10) / 10;
export const fmtKm = (x) => String(r1(x));
export const pad2 = (n) => String(n).padStart(2, '0');

export function fmtDur(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
  return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;
}

export function parseDur(str) {
  const t = str.trim();
  if (!t) return null;
  if (!/^\d{1,2}(:\d{1,2}){1,2}$/.test(t)) return NaN;
  const p = t.split(':').map(Number);
  if (p.length === 2) { if (p[1] > 59) return NaN; return p[0] * 60 + p[1]; }
  if (p[1] > 59 || p[2] > 59) return NaN;
  return p[0] * 3600 + p[1] * 60 + p[2];
}

export function fmtPace(durSec, km) {
  if (!durSec || !km) return '—';
  const sp = Math.round(durSec / km);
  return `${Math.floor(sp / 60)}:${pad2(sp % 60)} /km`;
}

// Semua sesi program, datar. Kelas menurut slot hari.
const CLS = { 0: 'Easy', 2: 'Quality', 3: 'Recovery', 5: 'Long', 6: 'Marathon' };
let _all;
export function allSessions() {
  if (_all) return _all;
  _all = [];
  for (let w = 1; w <= TOTAL_WEEKS; w++) {
    buildWeek(w).forEach((x, s) => _all.push({ ...x, w, s, id: w + '-' + s, date: sessionDate(w, x.o), cls: CLS[x.o] }));
  }
  return _all;
}
export const weekSessions = (w) => allSessions().filter((x) => x.w === w);

export function weekProgress(w, logs) {
  const ss = weekSessions(w);
  const done = ss.filter((x) => logs[x.id] && logs[x.id].done).length;
  return { done, total: ss.length };
}

export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

export async function withLoading(msg, fn, ms = 420) {
  const sc = document.createElement('div');
  sc.className = 'scrim busy';
  sc.innerHTML = `<div class="busy-box" role="status" aria-live="polite"><i class="spin" aria-hidden="true"></i><span>${esc(msg)}</span></div>`;
  document.body.appendChild(sc);
  await new Promise((r) => setTimeout(r, ms));
  try { return await fn(); }
  finally { sc.remove(); }
}

export function askConfirm(msg, { okText = 'Ya', cancelText = 'Batal', danger = false } = {}) {
  return new Promise((resolve) => {
    const sc = document.createElement('div');
    sc.className = 'scrim cfm';
    sc.innerHTML = `<div class="cfm-box" role="alertdialog" aria-modal="true" aria-labelledby="cfm-m">
      <p id="cfm-m">${esc(msg)}</p>
      <div class="cfm-acts">
        <button class="btn-sec" id="cfm-no" type="button">${esc(cancelText)}</button>
        <button class="${danger ? 'btn-danger' : 'btn-primary'}" id="cfm-yes" type="button">${esc(okText)}</button>
      </div></div>`;
    document.body.appendChild(sc);
    let closed = false;
    window.__mcCfm = true;
    const done = (v, fromPop = false) => {
      if (closed) return;
      closed = true;
      sc.remove();
      document.removeEventListener('keydown', onK);
      window.removeEventListener('popstate', onPop);
      if (!fromPop && history.state && history.state.mcConfirm) {
        let settled = false;
        const fin = () => { if (settled) return; settled = true; window.__mcCfm = false; resolve(v); };
        window.addEventListener('popstate', fin, { once: true });
        setTimeout(fin, 120);
        history.back();
      } else {
        window.__mcCfm = false;
        resolve(v);
      }
    };
    const onK = (e) => { if (e.key === 'Escape') done(false); };
    const onPop = () => done(false, true);
    history.pushState({ mcConfirm: true }, '');
    document.addEventListener('keydown', onK);
    window.addEventListener('popstate', onPop);
    sc.addEventListener('click', (e) => { if (e.target === sc) done(false); });
    sc.querySelector('#cfm-no').onclick = () => done(false);
    sc.querySelector('#cfm-yes').onclick = () => done(true);
    sc.querySelector('#cfm-no').focus();
  });
}

export const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
  checkFill: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#0B0C0B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 6l-6 6 6 6M18 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 6l6 6-6 6M6 6l6 6-6 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};
