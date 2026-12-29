// js/screens/rekap.js
import { TOTAL_WEEKS, MS, RACE_DATE, startPosition } from '../program.js';
import { getLogs, getLog, saveLog, removeLog } from '../storage.js';
import { openSheet } from '../ui/sheet.js';
import { allSessions, weekSessions, esc, r1, fmtKm, fmtDur, fmtPace, pad2 } from '../util.js';

const ui = { mode: 'total', w: startPosition(new Date()).w, m: 0 };
const MONTHS = Array.from({ length: 9 }, (_, i) => ({ y: 2026 + Math.floor((11 + i) / 12), m: (11 + i) % 12 }));
const MFULL = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

// Default bulan: bulan berjalan jika dalam rentang program
(() => {
  const n = new Date();
  const i = MONTHS.findIndex((x) => x.y === n.getFullYear() && x.m === n.getMonth());
  if (i >= 0) ui.m = i;
})();

const isDone = (logs, x) => !!(logs[x.id] && logs[x.id].done);
const actualKm = (logs, x) => (logs[x.id].km !== undefined ? logs[x.id].km : x.k);
const dash = (v, f) => (v === null || v === undefined || Number.isNaN(v) ? '—' : f(v));

function stats(list, logs, noRace) {
  const planned = noRace ? list.filter((x) => !x.race) : list;
  const done = planned.filter((x) => isDone(logs, x));
  const target = r1(planned.reduce((t, x) => t + x.k, 0));
  const actual = r1(done.reduce((t, x) => t + actualKm(logs, x), 0));
  const pr = done.filter((x) => logs[x.id].km && logs[x.id].dur);
  const pk = pr.reduce((t, x) => t + logs[x.id].km, 0), pd = pr.reduce((t, x) => t + logs[x.id].dur, 0);
  const longs = done.filter((x) => x.t === 'LONG RUN').map((x) => actualKm(logs, x));
  const rp = done.filter((x) => logs[x.id].rpe).map((x) => logs[x.id].rpe);
  const cls = {};
  for (const c of ['Easy', 'Quality', 'Recovery', 'Long', 'Marathon']) {
    const pl = planned.filter((x) => x.cls === c);
    cls[c] = [pl.filter((x) => isDone(logs, x)).length, pl.length];
  }
  return {
    planned, done, target, actual, cls,
    pct: planned.length ? Math.round((done.length / planned.length) * 100) : null,
    pace: pr.length ? fmtPace(pd, pk) : null,
    longest: longs.length ? Math.max(...longs) : null,
    rpe: rp.length ? r1(rp.reduce((a, b) => a + b, 0) / rp.length) : null,
  };
}

function chart(bars) {
  const bw = 44, gap = 6, H = 120, top = 20;
  const max = Math.max(1, ...bars.map((b) => Math.max(b.t, b.a)));
  const W = Math.max(300, bars.length * (bw + gap) + gap);
  const x0 = bars.length * (bw + gap) + gap < 300 ? (300 - (bars.length * (bw + gap) - gap)) / 2 : gap;
  const body = bars.map((b, i) => {
    const x = x0 + i * (bw + gap);
    const ht = (b.t / max) * H, ha = (b.a / max) * H;
    return `<rect x="${x}" y="${top + H - ht}" width="${bw}" height="${ht}" rx="4" fill="#4B5A1B"/>` +
      (ha > 0 ? `<rect x="${x}" y="${top + H - ha}" width="${bw}" height="${ha}" rx="4" fill="#CCFF00"/>` : '') +
      `<text x="${x + bw / 2}" y="${top + H - Math.max(ht, ha) - 5}" text-anchor="middle" style="font-size:8px"><tspan style="fill:${b.a > 0 ? '#CCFF00' : '#6B716C'}">${fmtKm(b.a)}</tspan><tspan>/${fmtKm(b.t)}</tspan></text>` +
      `<text x="${x + bw / 2}" y="${top + H + 14}" text-anchor="middle">${esc(b.l)}</text>`;
  }).join('');
  return `<div class="chart"><svg width="${W}" height="${top + H + 22}" viewBox="0 0 ${W} ${top + H + 22}" role="img" aria-label="Grafik jarak aktual dibanding target">${body}</svg></div>`;
}

export function render(root, { render: rerender }) {
  const logs = getLogs();
  let list, noRace = false, picker = '', bars, today = new Date();
  today = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (ui.mode === 'minggu') {
    list = weekSessions(ui.w); noRace = true;
    picker = `<div class="picker"><button class="sq" data-a="wp" aria-label="Minggu sebelumnya" ${ui.w === 1 ? 'disabled style="opacity:.4"' : ''}>‹</button>
      <select id="sel" aria-label="Pilih minggu">${Array.from({ length: TOTAL_WEEKS }, (_, i) => `<option value="${i + 1}" ${i + 1 === ui.w ? 'selected' : ''}>Week ${pad2(i + 1)}</option>`).join('')}</select>
      <button class="sq" data-a="wn" aria-label="Minggu berikutnya" ${ui.w === TOTAL_WEEKS ? 'disabled style="opacity:.4"' : ''}>›</button></div>`;
    bars = list.map((x) => ({ l: x.cls.slice(0, 3), t: x.k, a: isDone(logs, x) ? actualKm(logs, x) : 0 }));
  } else if (ui.mode === 'bulan') {
    const mm = MONTHS[ui.m];
    list = allSessions().filter((x) => x.date.getFullYear() === mm.y && x.date.getMonth() === mm.m);
    picker = `<div class="picker"><button class="sq" data-a="mp" aria-label="Bulan sebelumnya" ${ui.m === 0 ? 'disabled style="opacity:.4"' : ''}>‹</button>
      <select id="sel" aria-label="Pilih bulan">${MONTHS.map((x, i) => `<option value="${i}" ${i === ui.m ? 'selected' : ''}>${MFULL[x.m]} ${x.y}</option>`).join('')}</select>
      <button class="sq" data-a="mn" aria-label="Bulan berikutnya" ${ui.m === 12 ? 'disabled style="opacity:.4"' : ''}>›</button></div>`;
    const byW = {};
    list.forEach((x) => { (byW[x.w] = byW[x.w] || []).push(x); });
    bars = Object.keys(byW).map((k) => ({
      l: 'W' + pad2(k), t: byW[k].reduce((t, x) => t + x.k, 0),
      a: byW[k].filter((x) => isDone(logs, x)).reduce((t, x) => t + actualKm(logs, x), 0),
    }));
  } else {
    list = allSessions();
    bars = Array.from({ length: TOTAL_WEEKS }, (_, i) => {
      const ss = weekSessions(i + 1);
      return { l: 'W' + (i + 1), t: ss.reduce((t, x) => t + x.k, 0), a: ss.filter((x) => isDone(logs, x)).reduce((t, x) => t + actualKm(logs, x), 0) };
    });
  }

  const st = stats(list, logs, noRace);
  const hist = st.done.slice().sort((a, b) => a.date - b.date || a.s - b.s);
  const catatan = hist.filter((x) => logs[x.id].note);

  let summary = '';
  if (ui.mode === 'total') {
    const wk = Math.min(TOTAL_WEEKS, startPosition(new Date()).w);
    const days = Math.max(0, Math.round((RACE_DATE - today) / 86400000));
    summary = `<div class="panel"><div class="mono">MENUJU MARATHON · 29 AGU 2027</div>
      <div class="metric"><div class="big">Minggu ke-<em>${wk}</em> <small>dari ${TOTAL_WEEKS}</small></div></div>
      <div class="hint">${days} hari lagi menuju marathon</div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.pct || 0}"><i style="width:${st.pct || 0}%"></i></div></div>`;
  }

  const tile = (lbl, val) => `<div class="tile metric"><div class="mono">${lbl}</div><div class="big">${val}</div></div>`;
  const histRow = (x) => {
    const g = logs[x.id], est = g.km === undefined;
    const km = actualKm(logs, x);
    const d = x.date;
    return `<button class="hist" data-id="${x.id}"><div class="row"><b>${esc(x.t)}</b><span class="mono t2">${d.getDate()} ${MS[d.getMonth()]}</span></div>
      <div class="meta">${est ? '~' : ''}${fmtKm(km)} km · ${g.dur ? fmtDur(g.dur) : '—'} · ${g.km && g.dur ? fmtPace(g.dur, g.km) : '—'}</div></button>`;
  };

  root.innerHTML = `
    <h1 class="h2">Rekap Total</h1>
    ${picker}${summary}
    <div class="grid2">
      ${tile('JARAK (KM)', `<em>${fmtKm(st.actual)}</em> <small>/ ${fmtKm(st.target)}</small>`)}
      ${tile('SESI', `<em>${st.done.length}</em> <small>/ ${st.planned.length}</small>`)}
      ${tile('PENYELESAIAN', dash(st.pct, (v) => `<em>${v}</em><small>%</small>`))}
      ${tile('PACE RATA-RATA', dash(st.pace, (v) => v.replace(' /km', '') + ' <small>/km</small>'))}
      ${tile('LONG RUN TERJAUH', dash(st.longest, (v) => `${fmtKm(v)} <small>km</small>`))}
      ${tile('RPE RATA-RATA', dash(st.rpe, (v) => v))}
    </div>
    <div class="panel"><div class="mono">JARAK · AKTUAL VS TARGET</div>${chart(bars)}</div>
    <div class="panel"><div class="mono" style="margin-bottom:6px">RINCIAN JENIS SESI</div>
      ${Object.entries(st.cls).map(([c, [a, b]]) => `<div class="brk"><span>${c}</span><span class="mono t2">${a}/${b}</span></div>`).join('')}</div>
    <div class="panel"><div class="mono" style="margin-bottom:6px">RIWAYAT SESI</div>
      <div class="panel-scroll">${hist.length ? hist.map(histRow).join('') : '<div class="empty">—</div>'}</div></div>
    <div class="panel"><div class="mono" style="margin-bottom:6px">CATATAN</div>
      <div class="panel-scroll">${catatan.length ? catatan.map((x) => `<div class="hist"><div class="mono t2">${x.date.getDate()} ${MS[x.date.getMonth()]} ${x.date.getFullYear()}</div><div>${esc(logs[x.id].note)}</div></div>`).join('') : '<div class="empty">—</div>'}</div></div>`;

  const sel = root.querySelector('#sel');
  if (sel) sel.onchange = (e) => { ui[ui.mode === 'minggu' ? 'w' : 'm'] = +e.target.value; rerender(); };
  root.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'wp') ui.w--; if (a === 'wn') ui.w++; if (a === 'mp') ui.m--; if (a === 'mn') ui.m++;
    rerender();
  }));
  root.querySelectorAll('.hist[data-id]').forEach((b) => (b.onclick = () => {
    const x = allSessions().find((y) => y.id === b.dataset.id);
    openSheet({
      session: x, log: getLog(x.id),
      onSave: (e) => { saveLog(x.id, e); rerender(); },
      onUndo: () => { removeLog(x.id); rerender(); },
    });
  }));
}
