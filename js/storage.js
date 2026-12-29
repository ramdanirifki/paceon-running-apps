// js/storage.js — localStorage dengan fallback memori, ekspor/impor
const KEY = 'mc.logs.v1';
let logs = {};
let persistent = true;
let persistAsked = false;

export function init() {
  try {
    const raw = localStorage.getItem(KEY);
    logs = raw ? JSON.parse(raw) : {};
    if (!logs || typeof logs !== 'object' || Array.isArray(logs)) logs = {};
    localStorage.removeItem('mc.cleared');
    localStorage.setItem('mc.probe', '1'); localStorage.removeItem('mc.probe');
  } catch (e) {
    persistent = false;
    if (!logs || typeof logs !== 'object') logs = {};
  }
}

export const isPersistent = () => persistent;
export const getLogs = () => logs;
export const getLog = (id) => logs[id];

function commit() {
  try { localStorage.setItem(KEY, JSON.stringify(logs)); persistent = true; }
  catch (e) { persistent = false; }
}

export function saveLog(id, entry) {
  logs[id] = entry;
  commit();
  if (!persistAsked) {
    persistAsked = true;
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  }
}

export function removeLog(id) { delete logs[id]; commit(); }
export function clearAll() { logs = {}; try { localStorage.removeItem(KEY); } catch (e) {} }

export function exportObject() {
  return { app: 'marathon-coach', version: 1, exportedAt: new Date().toISOString(), logs };
}

const ID_RE = /^(\d{1,2})-(\d)$/;

export function validate(obj) {
  if (!obj || typeof obj !== 'object') return 'Berkas bukan objek JSON.';
  if (obj.app !== 'marathon-coach') return 'Berkas bukan cadangan Marathon Coach.';
  if (obj.version !== 1) return 'Versi cadangan tidak didukung.';
  if (!obj.logs || typeof obj.logs !== 'object' || Array.isArray(obj.logs)) return 'Data log tidak valid.';
  for (const [id, e] of Object.entries(obj.logs)) {
    const m = ID_RE.exec(id);
    if (!m || +m[1] < 1 || +m[1] > 35 || +m[2] > 4) return 'Id sesi tidak valid: ' + id;
    if (!e || typeof e !== 'object' || e.done !== true) return 'Entri tidak valid: ' + id;
    if (typeof e.doneAt !== 'string' || isNaN(Date.parse(e.doneAt))) return 'doneAt tidak valid: ' + id;
    if ('km' in e && !(typeof e.km === 'number' && e.km >= 0 && isFinite(e.km))) return 'km tidak valid: ' + id;
    if ('dur' in e && !(typeof e.dur === 'number' && e.dur > 0 && isFinite(e.dur))) return 'dur tidak valid: ' + id;
    if ('rpe' in e && !(Number.isInteger(e.rpe) && e.rpe >= 1 && e.rpe <= 10)) return 'rpe tidak valid: ' + id;
    for (const f of ['cond', 'note']) if (f in e && typeof e[f] !== 'string') return f + ' tidak valid: ' + id;
  }
  return null;
}

export function importObject(obj) {
  const err = validate(obj);
  if (err) return err;
  logs = obj.logs;
  commit();
  return null;
}
