// js/screens/jadwal.js
import { TOTAL_WEEKS, START, MS, CUT, RAMADAN, PH, buildWeek, weekTarget, sessionDate, startPosition } from '../program.js';
import { getLogs, getLog, saveLog, removeLog } from '../storage.js';
import { openSheet } from '../ui/sheet.js';
import { ICON, pad2, fmtKm, weekProgress, allSessions } from '../util.js';

export function render(root, { state, render: rerender }) {
  const { w } = state;
  const sessions = buildWeek(w);
  if (state.s >= sessions.length) state.s = 0;
  const s = state.s, x = sessions[s];
  const id = w + '-' + s;
  const logs = getLogs();
  const done = !!(getLog(id) && getLog(id).done);
  const wp = weekProgress(w, logs);
  const ph = PH(w);
  const totalAll = allSessions().length;
  const doneAll = allSessions().filter((y) => logs[y.id] && logs[y.id].done).length;
  const target = w === TOTAL_WEEKS ? `Target ${fmtKm(weekTarget(w))} km + marathon` : `Target ${fmtKm(weekTarget(w))} km`;
  const cur = startPosition(new Date());
  const isToday = cur.w === w && cur.s === s;

  const strip = Array.from({ length: TOTAL_WEEKS }, (_, i) => {
    const k = i + 1;
    const p = weekProgress(k, logs);
    const cls = k === w ? 'on' : p.done === p.total ? 'done' : '';
    return `<i class="${cls}"></i>`;
  }).join('');

  const opts = Array.from({ length: TOTAL_WEEKS }, (_, i) => {
    const d = sessionDate(i + 1, 0);
    return `<option value="${i + 1}" ${i + 1 === w ? 'selected' : ''}>Week ${pad2(i + 1)} · ${d.getDate()} ${MS[d.getMonth()]}${RAMADAN.includes(i + 1) ? ' · Ramadan' : ''}</option>`;
  }).join('');

  const first = w === 1 && s === 0, last = w === TOTAL_WEEKS && s === sessions.length - 1;

  root.innerHTML = `
    <div class="row"><span class="wk">WEEK ${pad2(w)} / ${TOTAL_WEEKS}</span><span class="mono t2">Sesi ${s + 1}/${sessions.length}</span></div>
    <div class="strip" aria-hidden="true">${strip}</div>
    <div class="mono t2" style="margin:-4px 0 12px">Total latihan <b style="color:var(--accent)">${doneAll}/${totalAll}</b> selesai</div>
    <div class="chips"><span class="chip">${ph.n}</span>${CUT.includes(w) ? '<span class="chip neutral">RECOVERY WEEK</span>' : ''}${RAMADAN.includes(w) ? '<span class="chip ramadan">RAMADAN</span>' : ''}
      <span class="tgt">${target} · ${wp.done}/${wp.total} selesai</span></div>
    <div class="picker">
      <button class="sq" id="wprev" aria-label="Minggu sebelumnya" ${w === 1 ? 'disabled style="opacity:.4"' : ''}>${ICON.left}</button>
      <select id="wsel" aria-label="Pilih minggu">${opts}</select>
      <button class="sq" id="wnext" aria-label="Minggu berikutnya" ${w === TOTAL_WEEKS ? 'disabled style="opacity:.4"' : ''}>${ICON.right}</button>
    </div>
    ${isToday ? '' : '<div style="margin:-4px 0 14px"><button class="chip btn" id="today">Hari ini</button></div>'}
    <article class="card ${x.race ? 'race' : ''} anim" id="card" style="--dx:${state.dx || 0}px">
      ${x.race ? '<span class="race-pill">MARATHON</span>' : ''}
      <div class="mono t2">${x.d}</div>
      <h1 class="s-title">${x.t}</h1>
      <div class="km">${fmtKm(x.k)}<small>KM</small></div>
      <div class="tiles">
        <div class="tile"><div class="mono">PACE</div><div class="v">${x.p}</div></div>
        <div class="tile"><div class="mono">INTENSITY</div><div class="v">${x.r}</div></div>
      </div>
      <div class="mono lbl">INSTRUCTIONS</div><p>${x.i}</p>
      <div class="mono lbl">FOCUS</div><p>${x.f}</p>
      <hr><p class="note">${x.n}</p>
    </article>
    <button class="btn-primary ${done ? 'done' : ''}" id="mark">${done ? ICON.checkFill + 'Selesai' : ICON.check + 'Tandai selesai'}</button>
    <div class="pn">
      <button class="btn-sec" id="prev" ${first ? 'disabled' : ''}>Previous</button>
      <button class="btn-sec" id="next" ${last ? 'disabled' : ''}>Next</button>
    </div>`;
  state.dx = 0;

  const go = (nw, ns, dx) => { state.w = nw; state.s = ns; state.dx = dx; rerender(); };
  const next = () => {
    if (last) return;
    s < sessions.length - 1 ? go(w, s + 1, 16) : go(w + 1, 0, 16);
  };
  const prev = () => {
    if (first) return;
    s > 0 ? go(w, s - 1, -16) : go(w - 1, buildWeek(w - 1).length - 1, -16);
  };
  const q = (i) => root.querySelector(i);
  q('#next').onclick = next;
  q('#prev').onclick = prev;
  q('#wprev').onclick = () => w > 1 && go(w - 1, 0, -16);
  q('#wnext').onclick = () => w < TOTAL_WEEKS && go(w + 1, 0, 16);
  q('#wsel').onchange = (e) => go(+e.target.value, 0, 0);
  const t = q('#today');
  if (t) t.onclick = () => { const p = startPosition(new Date()); go(p.w, p.s, 0); };

  q('#mark').onclick = () => openSheet({
    session: { ...x, id },
    log: getLog(id),
    onSave: (e) => { saveLog(id, e); rerender(); },
    onUndo: () => { removeLog(id); rerender(); },
  });

  // swipe
  const card = q('#card');
  let sx = 0, sy = 0;
  card.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  card.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? next() : prev();
  }, { passive: true });
}
