import assert from 'node:assert/strict';
import { startPosition, weekTarget, buildWeek, CUT, RAMADAN, TOTAL_WEEKS } from '../js/program.js';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('startPosition', () => {
  const cases = [[2026,11,27,1,0],[2026,11,29,1,1],[2026,11,30,1,1],[2027,0,3,1,3],[2027,0,4,2,0],[2027,7,29,35,4],[2027,7,30,35,4]];
  for (const [y,m,d,w,s] of cases) assert.deepEqual(startPosition(new Date(y,m,d)), {w,s}, `${y}-${m+1}-${d}`);
});

t('weekTarget', () => {
  const exp = {
    1:29,2:31,3:35,4:27,5:37,6:36,7:25,8:23,9:26,10:26,11:24,12:31,13:38,14:41,
    15:45,16:33,17:49,18:50,19:50.5,20:38,21:52,22:53,23:53,24:37,25:55,26:55,27:58,28:41,
    29:57,30:57,31:56,32:40,33:43,34:32,35:16
  };
  assert.equal(TOTAL_WEEKS, 35);
  for (const w in exp) assert.equal(weekTarget(+w), exp[w], 'week ' + w);
});

t('card content', () => {
  let c = buildWeek(1)[0];
  assert.equal(c.t,'EASY RUN'); assert.equal(c.k,6); assert.equal(c.p,'5:50–6:25 /km'); assert.equal(c.r,'RPE 3–4'); assert.equal(c.d,'MONDAY — 28 DECEMBER 2026');
  c = buildWeek(1)[1];
  assert.equal(c.t,'EASY RUN + STRIDES'); assert.equal(c.k,6); assert.ok(c.i.startsWith('Easy 4 km. Lanjut 4 strides'));
  assert.ok(CUT.includes(4)); assert.equal(buildWeek(4)[1].t,'LIGHT TEMPO RUN'); assert.equal(buildWeek(4)[1].k,6);
  assert.equal(buildWeek(14)[1].t,'INTERVAL'); assert.equal(buildWeek(14)[1].k,8);
  for (const w of RAMADAN) {
    const wk = buildWeek(w);
    assert.ok(wk[3].k <= 10, 'Ramadan long run <= 10 km, week ' + w);
    assert.ok(wk[3].i.includes('Ramadan'), 'Ramadan note on week ' + w);
  }
  c = buildWeek(21)[3];
  assert.equal(c.t,'LONG RUN'); assert.equal(c.k,25);
  assert.ok(c.i.includes('21 km pertama santai, lalu 4 km terakhir di pace maraton 5:55–6:15 /km (RPE 5)'));
  for (const w of [29,31]) assert.ok(buildWeek(w)[3].n.includes('Jarak ini hanya dijalankan jika pemulihan baik'));
  const w35 = buildWeek(35);
  assert.equal(w35.length,5); assert.equal(w35[4].t,'MARATHON DAY'); assert.equal(w35[4].k,42.2); assert.equal(w35[4].d,'SUNDAY — 29 AUGUST 2027');
});

console.log(`\n${n} test groups passed`);
