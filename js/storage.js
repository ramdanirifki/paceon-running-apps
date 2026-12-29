// js/storage.js — localStorage dengan fallback memori, ekspor/impor
const KEY = 'mc.logs.v1';
let logs = {};
let persistent = true;
let persistAsked = false;

const DUMMY_LOGS = {
  '1-0': { done: true, doneAt: '2026-12-28T06:35:00.000Z', km: 6, dur: 2220, rpe: 4, note: 'Lari pagi santai, napas masih aman dan kaki terasa ringan.' },
  '1-1': { done: true, doneAt: '2026-12-30T06:40:00.000Z', km: 6, dur: 2130, rpe: 5, note: 'Strides 4x20 detik terasa pas, tidak ada tegang di betis.' },
  '1-2': { done: true, doneAt: '2026-12-31T06:30:00.000Z', km: 5, dur: 1900, rpe: 3, note: 'Recovery pelan, langkah pendek dan rileks.' },
  '1-3': { done: true, doneAt: '2027-01-02T07:15:00.000Z', km: 12, dur: 4380, rpe: 4, note: 'Long run pertama aman, bawa minum di km 6.' },
  '2-0': { done: true, doneAt: '2027-01-04T06:35:00.000Z', km: 6.1, dur: 2240, rpe: 4, note: 'Easy run awal minggu, cuaca agak panas.' },
  '2-1': { done: true, doneAt: '2027-01-06T06:40:00.000Z', km: 6, dur: 2100, rpe: 5, note: 'Strides 6 kali lebih lancar dari minggu pertama.' },
  '2-2': { done: true, doneAt: '2027-01-07T06:30:00.000Z', km: 5, dur: 1880, rpe: 3, note: 'Kaki cukup segar untuk lari pemulihan.' },
  '2-3': { done: true, doneAt: '2027-01-09T07:25:00.000Z', km: 14, dur: 5080, rpe: 5, note: 'Long run 14 km stabil dari awal sampai akhir.' },
  '3-0': { done: true, doneAt: '2027-01-11T06:40:00.000Z', km: 7, dur: 2550, rpe: 4, note: 'Mulai naik ke 7 km, ritme tetap nyaman.' },
  '3-1': { done: true, doneAt: '2027-01-13T06:45:00.000Z', km: 7, dur: 2360, rpe: 6, note: 'Light tempo 3 km di tengah terasa solid dan terkendali.' },
};

export function init() {
  try {
    const raw = localStorage.getItem(KEY);
    logs = raw ? JSON.parse(raw) : {};
    if (!logs || typeof logs !== 'object' || Array.isArray(logs)) logs = {};
    if (!Object.keys(logs).length && !localStorage.getItem('mc.cleared')) logs = { ...DUMMY_LOGS };
    localStorage.setItem('mc.probe', '1'); localStorage.removeItem('mc.probe');
  } catch (e) {
    persistent = false;
    if (!logs || typeof logs !== 'object' || !Object.keys(logs).length) logs = { ...DUMMY_LOGS };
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
export function clearAll() { logs = {}; try { localStorage.removeItem(KEY); localStorage.setItem('mc.cleared', '1'); } catch (e) {} }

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
