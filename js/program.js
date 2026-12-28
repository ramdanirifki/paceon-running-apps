// js/program.js — program latihan marathon 35 minggu (28 Des 2026 – 29 Agu 2027)
export const TOTAL_WEEKS = 35;
export const START = new Date(2026, 11, 28); // Senin 28 Desember 2026
export const RACE_DATE = new Date(2027, 7, 29); // Minggu 29 Agustus 2027

const DN = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const MN = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export const MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// [easyKm, tipeRabu, intiRabu, recoveryKm, longKm, blokPaceMaratonDiLongRun]
// tipeRabu: S=easy+strides, T=tempo, F=fartlek, I=interval, P=progression, M=marathon pace
const W = [
  [6,'S',6,5,12,0],[6,'S',6,5,14,0],[7,'T',3,6,15,0],[5,'T',2,5,11,0],[7,'T',4,6,16,0],[7,'S',6,6,17,0],
  [5,'S',5,5,10,0],[5,'S',5,4,9,0],[5,'T',2,5,10,0],[5,'S',6,5,10,0],[5,'S',5,4,10,0],[6,'S',6,5,14,0],[7,'T',4,6,17,0],[8,'I',3,6,19,0],
  [8,'M',5,7,21,0],[6,'S',6,5,16,0],[8,'T',7,7,23,0],[9,'M',6,7,24,0],[9,'I',5,7,24,0],[7,'P',4,6,17,0],[9,'T',7,7,25,4],[9,'M',7,7,26,0],[9,'T',7,7,26,0],
  [7,'S',6,6,18,0],[9,'M',8,7,27,0],[9,'T',7,7,28,6],[9,'M',9,7,29,0],[7,'P',4,6,20,0],[9,'T',7,7,30,8],[9,'M',9,7,28,0],[9,'T',6,7,30,8],[7,'S',6,6,21,0],
  [8,'M',5,6,20,0],[6,'T',3,5,14,0]
];
export const CUT = [4,8,12,16,20,24,28,32]; // minggu recovery
export const RAMADAN = [7,8,9,10,11];      // minggu puasa Ramadan 1448 H
const COND = [29,31];                      // long run kondisional
const MP = '5:55–6:15';                    // pace maraton (provisional)
const OFF = [0,2,3,5,6];                   // offset hari: Sen, Rab, Kam, Sab, Min

function fmt(s){ const m = Math.floor(s/60), x = s%60; return m + ':' + (x<10?'0':'') + x; }

export function PH(w){
  if (w<=6)  return {n:'FOUNDATION', f:'Membangun konsistensi dan aerobic endurance.'};
  if (w<=14) return {n:'DEVELOPMENT', f:'Meningkatkan kemampuan mempertahankan pace tanpa mengorbankan pemulihan.'};
  if (w<=23) return {n:'ENDURANCE', f:'Membangun daya tahan jarak jauh dan kebiasaan fueling.'};
  if (w<=32) return {n:'MARATHON SPECIFIC', f:'Menyiapkan tubuh untuk pace dan jarak marathon.'};
  return {n:'TAPER', f:'Memulihkan tubuh sambil menjaga ketajaman.'};
}

export function sessionDate(w, o){ return new Date(2026, 11, 28 + 7*(w-1) + o); }

export function dstr(w, o){
  const d = sessionDate(w, o);
  return DN[o] + ' — ' + d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear();
}

function wed(w, r){
  const ty = r[1], c = r[2], d = dstr(w, 2), ram = RAMADAN.includes(w);
  const tp = (w<=6 || ram) ? '5:20–5:35' : (w<=14 ? '5:10–5:25' : '5:05–5:20');
  const tr = ram ? 'RPE 4–5' : (w<=6 ? 'RPE 5–6' : 'RPE 6–7');
  const ip = w<=14 ? '4:40–4:55' : '4:35–4:50';
  if (ty==='S'){
    const n = w<4 ? 4 : 6;
    return {d, t:'EASY RUN + STRIDES', k:c, p:'5:50–6:25 /km (bagian easy)', r:'Easy RPE 3–4, strides RPE 6–7',
      i:'Easy '+(c-2)+' km. Lanjut '+n+' strides, masing-masing 20 detik (hitung dalam hati atau sekitar 100 m): cepat terkendali, bukan sprint. Recovery jalan atau jog 60–90 detik. Tutup dengan easy sampai total '+c+' km.',
      f:'Mengenalkan kecepatan ringan dan teknik lari yang efisien.',
      n: ram ? 'Puasa: jalankan sore menjelang berbuka atau malam setelah Tarawih. Strides secukupnya, jangan dipaksa.' : 'Berhenti jika betis atau hamstring terasa tegang. Strides itu teknik, bukan latihan berat.'};
  }
  if (ty==='T') return {d, t: (w<=6 || ram) ? 'LIGHT TEMPO RUN' : 'TEMPO RUN', k:4+c, p:tp+' /km (inti)', r:tr,
    i:'Pemanasan 2 km easy. Tempo '+c+' km tanpa putus di '+tp+' /km. Pendinginan 2 km easy.',
    f:'Meningkatkan kemampuan mempertahankan pace.',
    n: ram ? 'Puasa: jalankan malam setelah berbuka atau sore ringan; fokus jaga ritme, bukan mengejar pace.' : 'Jaga pace stabil. Jika napas tidak terkendali, turunkan sedikit pace.'};
  if (ty==='F') return {d, t:'FARTLEK', k:4+c, p:'Cepat 4:55–5:10, jog 6:10–6:35 /km', r:'RPE 6–7 (cepat), RPE 3 (jog)',
    i:'Pemanasan 2 km easy. Inti '+c+' km selang-seling per km: km ganjil cepat di 4:55–5:10 /km, km genap jog di 6:10–6:35 /km. Pendinginan 2 km easy.',
    f:'Variasi tempo dan ritme.', n:'Cepat artinya terkendali, bukan sprint.'};
  if (ty==='I') return {d, t:'INTERVAL', k:Math.round((4+c+(c-1)*0.4)*2)/2, p:ip+' /km (potongan cepat)', r:'RPE 7',
    i:'Pemanasan 2 km easy + 4 strides. Inti '+c+' km cepat di '+ip+' /km, dibagi potongan 1 km, jog 400 m antar potongan. Pendinginan 2 km easy.',
    f:'Kecepatan dan ekonomi lari.',
    n:'Jika potongan terakhir pace melambat jauh, tahan di potongan berikutnya dan jangan dipaksa.'};
  if (ty==='M') return {d, t:'MARATHON PACE', k:4+c, p:MP+' /km (inti)', r:'RPE 5',
    i:'Pemanasan 2 km easy. '+c+' km di pace maraton '+MP+' /km (provisional, dievaluasi dari hasil latihanmu), stabil dari awal sampai akhir. Pendinginan 2 km easy.',
    f:'Mengenalkan dan menstabilkan marathon pace.',
    n:'Pace maraton akan disesuaikan setelah evaluasi hasil tempo dan long run.'};
  const a = []; for (let j=0; j<c; j++) a.push(fmt(340-10*j));
  return {d, t:'PROGRESSION RUN', k:4+c, p:a[0]+' → '+a[c-1]+' /km (inti)', r:'RPE 4 naik ke 6',
    i:'Pemanasan 2 km easy. Inti '+c+' km progresif, satu pace per km: '+a.join(', ')+' /km. Pendinginan 2 km easy.',
    f:'Kontrol pace dan pemulihan.',
    n:'Minggu recovery: jangan menambah kecepatan di luar angka ini.'};
}

function sat(w, r){
  const L = r[4], lb = r[5], d = dstr(w, 5), ram = RAMADAN.includes(w);
  let ins = 'Mulai di 6:15–6:25 /km untuk 2 km pertama, lalu pertahankan ritme stabil. Jangan mengejar pace. Boleh jalan 30–60 detik di tanjakan panjang atau saat minum.';
  if (lb>0) ins = 'Mulai di 6:15–6:25 /km untuk 2 km pertama. '+(L-lb)+' km pertama santai, lalu '+lb+' km terakhir di pace maraton '+MP+' /km (RPE 5). Boleh jalan 30–60 detik saat minum.';
  if (ram) ins = 'Jadwal Ramadan: jalankan sore menjelang berbuka (atau malam setelah Tarawih) dengan ritme santai. Jangan mengejar pace; langsung minum dan makan ringan saat berbuka.';
  else ins += ' ' + (w<15 ? (L>=12 ? 'Bawa air dan minum saat haus.' : '') : 'Latih fueling: minum air tiap 3–4 km dan mulai asupan karbohidrat sekitar 30–60 g per jam setelah 45 menit (gel, pisang, atau kurma).');
  let n = ram ? 'Puasa: fokus jaga konsistensi, bukan menambah jarak. Hentikan atau jalan jika pusing.' : 'Makan ringan 1–2 jam sebelumnya. Jika terasa mudah, jangan menambah jarak.';
  if (COND.indexOf(w)>=0) n = 'Jarak ini hanya dijalankan jika pemulihan baik dan tidak ada keluhan. Jika tidak, turunkan ke 24–26 km.';
  return {d, t:'LONG RUN', k:L, p:'5:45–6:20 /km', r:'RPE 3–4', i:ins.trim(),
    f: w>=24 ? 'Daya tahan dan kesiapan marathon.' : 'Daya tahan, bukan kecepatan.', n};
}

// Mengembalikan array sesi untuk minggu w. Tiap sesi: {d,t,k,p,r,i,f,n,o,race?}
export function buildWeek(w){
  const ph = PH(w).f; let a;
  if (w===TOTAL_WEEKS){
    a = [
      {d:dstr(w,0), t:'EASY RUN', k:5, p:'5:50–6:25 /km', r:'RPE 3–4', i:'Lari santai dengan napas terkontrol. Kamu harus masih bisa berbicara dalam kalimat lengkap.', f:ph, n:'Minggu marathon: jangan menambah beban apa pun.'},
      wed(w,[5,'S',5,3,3,0]),
      {d:dstr(w,3), t:'RECOVERY RUN', k:3, p:'6:05–6:35 /km', r:'RPE 2–3', i:'Lari sangat pelan dan rileks. Jangan menambah jarak.', f:ph, n:'Tidur cukup dan makan cukup.'},
      {d:dstr(w,5), t:'SHAKEOUT RUN', k:3, p:'6:05–6:35 /km', r:'RPE 2–3', i:'Lari 3 km sangat santai. Siapkan perlengkapan, bekal, dan asupan untuk besok.', f:'Menyegarkan kaki sebelum hari marathon.', n:'Makan malam yang sudah biasa kamu konsumsi saat latihan.'},
      {d:dstr(w,6), t:'MARATHON DAY', k:42.2, p:'6:00–6:30 /km sesuai RPE', r:'RPE 3–4 sampai km 30',
       i:'10 km pertama sedikit lebih pelan dari pace latihan. Minum di titik air yang sudah kamu siapkan, jalan 30 detik jika perlu, dan asupan 30–60 g karbohidrat per jam. Baru percepat setelah km 35 jika masih kuat. Tujuan: finish dengan kondisi baik, bukan mengejar waktu.',
       f:'Finish marathon pertama dengan kondisi tubuh baik.', n:'Kesiapan dievaluasi di minggu 29–31 sebelum target dipastikan.', race:1}
    ];
  } else {
    const r = W[w-1], ram = RAMADAN.includes(w);
    a = [
      {d:dstr(w,0), t:'EASY RUN', k:r[0], p:'5:50–6:25 /km', r:'RPE 3–4', i:'Lari santai dengan napas terkontrol. Kamu harus masih bisa berbicara dalam kalimat lengkap.', f:ph, n: ram ? 'Puasa: jalankan 30–60 menit sebelum berbuka atau malam setelah Tarawih.' : 'Kalau napas mulai terengah, perlambat atau jalan 1 menit.'},
      wed(w,r),
      {d:dstr(w,3), t:'RECOVERY RUN', k:r[3], p:'6:05–6:35 /km', r:'RPE 2–3', i:'Lari lebih pelan dari Senin, langkah pendek dan rileks. Jangan berubah menjadi tempo walau kaki terasa enak.', f:'Pemulihan aktif sebelum long run hari Sabtu.', n: ram ? 'Puasa: jalankan 30–60 menit sebelum berbuka atau malam setelah Tarawih.' : 'Jika kaki masih pegal dari Rabu, boleh jalan 1 menit setiap 1 km.'},
      sat(w,r)
    ];
  }
  for (let i=0; i<a.length; i++) a[i].o = OFF[i];
  return a;
}

// Target jarak minggu (tanpa marathon)
export function weekTarget(w){
  return buildWeek(w).reduce((t, x) => t + (x.race ? 0 : x.k), 0);
}

// Posisi awal: sesi hari ini (atau sesi berikutnya). Sebelum program mulai -> minggu 1 sesi 1.
export function startPosition(now = new Date()){
  const n = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dg = Math.round((n - START) / 86400000);
  let w = 1, s = 0;
  if (dg >= TOTAL_WEEKS * 7) { w = TOTAL_WEEKS; s = 4; }
  else if (dg >= 0) {
    w = Math.floor(dg/7) + 1;
    const off = dg % 7, s0 = buildWeek(w);
    s = s0.length - 1;
    for (let q=0; q<s0.length; q++) { if (s0[q].o >= off) { s = q; break; } }
  }
  return { w, s };
}
