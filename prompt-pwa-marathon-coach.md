# PROMPT: Bangun PWA "Marathon Coach" (jadwal latihan marathon 49 minggu)

Kamu adalah engineer front-end senior. Bangun sebuah **PWA sederhana** yang dipakai di HP, tanpa login dan tanpa backend. Saat aplikasi dibuka, layar langsung menampilkan **card sesi latihan hari ini**. Kerjakan semuanya sendiri sampai selesai tanpa bertanya balik. Jika ada detail yang belum jelas, ambil keputusan paling sederhana dan catat di README.

Lampiran: screenshot referensi desain (3 layar aplikasi lari bertema gelap dengan aksen hijau lime). Ikuti warna, tipografi, bentuk komponen, dan nuansanya.

---

## 0. Aturan keras

1. **Isi card harus identik** dengan spesifikasi di bagian 5 dan 6. Teks, angka, urutan sesi, dan logika tidak boleh diubah, diringkas, atau diterjemahkan. Hanya tampilan visual yang mengikuti referensi desain.
2. **Tanpa login, tanpa akun, tanpa backend, tanpa analytics, tanpa iklan.** Semua data disimpan di perangkat (localStorage).
3. **Tanpa request jaringan saat runtime.** Font, ikon, dan aset di-host sendiri di dalam proyek. Aplikasi harus berjalan penuh secara offline setelah dibuka sekali.
4. **Hanya 3 menu**: Jadwal, Rekap, Pengaturan. Jangan menambah menu atau fitur lain di luar yang tertulis di dokumen ini.
5. Bahasa antarmuka: Indonesia untuk menu dan label aplikasi. Teks di dalam card ikut persis bagian 5 (campuran Indonesia dan label Inggris seperti PACE, INTENSITY, INSTRUCTIONS, FOCUS).
6. Mobile first, portrait. Target utama: HP lebar 360–430 px. Di layar lebar, tampilkan aplikasi di kolom tengah maksimal 480 px.

## 1. Tech stack dan struktur file

Gunakan **HTML, CSS, dan JavaScript murni (ES modules), tanpa framework dan tanpa build step**, agar mudah di-host sebagai situs statis.

```
/
├─ index.html
├─ manifest.webmanifest
├─ sw.js
├─ README.md                (cara menjalankan, deploy, dan pasang di HP)
├─ css/styles.css
├─ js/
│  ├─ program.js            (sumber kebenaran program, bagian 5, SALIN PERSIS)
│  ├─ storage.js            (localStorage, ekspor/impor)
│  ├─ app.js                (navigasi tab, state)
│  ├─ screens/jadwal.js
│  ├─ screens/rekap.js
│  ├─ screens/pengaturan.js
│  └─ ui/sheet.js           (bottom sheet "Catat latihan")
├─ fonts/                   (woff2, di-host sendiri)
├─ icons/                   (192, 512, maskable-512, apple-touch-180, favicon)
└─ tests/program.test.mjs   (uji bagian 8)
```

## 2. Design system (ikuti screenshot referensi)

### 2.1 Warna (perkiraan dari screenshot; sampel langsung dari gambar jika bisa)

| Token | Nilai | Pemakaian |
|---|---|---|
| `--bg` | `#0B0C0B` | Latar halaman |
| `--surface-1` | `#141615` | Card utama, panel |
| `--surface-2` | `#1B1E1C` | Tile statistik, tombol sekunder, input |
| `--border` | `rgba(255,255,255,.06)` | Garis tipis 1 px |
| `--text-1` | `#FFFFFF` | Teks utama |
| `--text-2` | `#9AA09B` | Teks pendukung |
| `--text-3` | `#6B716C` | Label mikro, placeholder |
| `--accent` | `#CCFF00` | Aksen lime: angka kunci, tombol utama, tab aktif |
| `--accent-hover` | `#B8E600` | State tekan |
| `--accent-dim` | `#4B5A1B` | Track progress, bar target, minggu selesai |
| `--accent-wash` | `rgba(204,255,0,.12)` | Latar chip fase |
| `--on-accent` | `#0B0C0B` | Teks di atas lime |
| `--danger` | `#FF5C4D` | Hanya untuk "Hapus semua data" dan "Batalkan selesai" |

Tema selalu gelap (tidak ada mode terang). `theme-color` = `#0B0C0B`.

### 2.2 Tipografi (host sendiri, woff2, subset latin)

Pilih font Google Fonts terdekat dengan referensi dan unduh lewat paket `@fontsource` atau sumber resmi, lalu simpan di `/fonts`.

| Peran | Font | Gaya |
|---|---|---|
| Display (judul sesi) | **Archivo** (variable, wdth 112–125, wght 800, italic) | UPPERCASE, italic, rapat, seperti "AFTERNOON POWER RUN" |
| Angka besar (km) | **Archivo** wdth 118, wght 800, tidak italic | Seperti "6.42" dan "32:45" |
| Teks UI dan isi | **Space Grotesk** 400/500/600 | 14–15 px, line-height 1.6 |
| Label mikro | **Space Mono** 400 | 10.5–11 px, UPPERCASE, letter-spacing .14em, warna `--text-3` atau `--text-2` |

Jika Archivo tidak punya italic variabel yang tersedia, gunakan `font-style: italic` bawaan browser. Siapkan fallback `system-ui`.

### 2.3 Bentuk komponen

- Jarak mengikuti grid 4 px, padding halaman 20 px.
- Radius: card 24 px, tile 16 px, tombol 16 px (tinggi 56 px untuk tombol utama, 48 px sekunder), chip 10 px.
- Card dan tile punya border `--border`, tanpa bayangan tebal. Boleh ada glow halus lime pada angka kunci.
- **Tombol utama** (Tandai selesai, Simpan): blok lime penuh, teks `--on-accent` tebal, dengan pola garis diagonal halus seperti blok "QUICK START RUN" di referensi: `repeating-linear-gradient(135deg, rgba(0,0,0,.07) 0 8px, transparent 8px 16px)` di atas lime. Hanya **satu** tombol utama per layar.
- **Tombol sekunder** (Previous, Next, chevron minggu): latar `--surface-2`, teks putih.
- **Chip fase**: gaya pil "NEW PERSONAL BEST" di referensi (teks lime, latar `--accent-wash`, label mono uppercase).
- Bottom navigation: 3 tab, ikon outline + label kecil, tab aktif lime, latar `#0E100F`, garis atas hairline, patuhi `env(safe-area-inset-bottom)`.
- Semua tap target minimal 44 px. Animasi singkat (≤200 ms), hormati `prefers-reduced-motion`.

## 3. Layar Jadwal (layar awal, identik dengan card yang sudah dibuat)

Saat aplikasi dibuka, tab **Jadwal** aktif dan langsung menampilkan card sesi hari ini (logika posisi awal di bagian 6.1). Susunan dari atas ke bawah, persis seperti card yang sudah ada:

1. **Baris header**: kiri `WEEK 05 / 49` (label mono, tebal, letter-spacing .08em, dua digit untuk minggu 1–9). Kanan `Sesi 1/4` (angka 1/4 menyesuaikan sesi aktif; minggu 49 punya 5 sesi).
2. **Strip 49 segmen** (satu segmen per minggu, tinggi 6 px, gap 2 px, radius 2 px): minggu aktif = `--accent`; minggu yang seluruh sesinya selesai = `--accent-dim`; sisanya `--surface-2`.
3. **Baris chip**: chip fase (`FOUNDATION`, `DEVELOPMENT`, `ENDURANCE`, `MARATHON SPECIFIC`, `TAPER`); chip `RECOVERY WEEK` hanya muncul di minggu recovery (netral/abu); teks `Target X km · a/b selesai` (X = target km minggu itu, ditulis tanpa desimal berlebih; minggu 49 menjadi `Target 16 km + race · a/5 selesai`). Boleh digambar seperti bar "WEEKLY VOLUME" di referensi, asalkan informasinya sama.
4. **Pemilih minggu**: tombol `«` (minggu sebelumnya), dropdown `Week 01 · 28 Dec` ... `Week 49 · 29 Nov` (format: `Week NN · tanggal-Senin bulan-singkat-Inggris`), tombol `»` (minggu berikutnya). Pindah minggu selalu kembali ke sesi pertama minggu itu.
5. **Card sesi** (satu card pada satu waktu), dari atas ke bawah:
   - Tanggal (label mono), contoh `MONDAY — 28 DECEMBER 2026`
   - Nama sesi (display italic uppercase), contoh `EASY RUN`
   - Jarak besar angka lime + `KM` kecil abu
   - Dua tile 2 kolom: `PACE` dan `INTENSITY`
   - Label `INSTRUCTIONS` + paragraf
   - Label `FOCUS` + paragraf
   - Garis tipis, lalu catatan (`note`) berwarna `--text-2`
   - Khusus kartu **RACE DAY**: tambahkan pil lime `RACE DAY` di pojok kanan atas card.
6. **Tombol utama** lebar penuh: `Tandai selesai` (ikon lingkaran-centang). Setelah selesai: label `Selesai`, ikon centang terisi, gaya outline lime. Perilaku di bagian 6.3.
7. Baris **Previous** dan **Next** (dua tombol sekunder sama lebar). Previous di sesi pertama minggu 1 dan Next di sesi terakhir minggu 49 tampil redup (opacity .4) tetapi tidak error. Previous/Next melintasi batas minggu secara otomatis.
8. Satu-satunya tambahan di luar card lama: chip kecil **`Hari ini`** di dekat pemilih minggu. Ketuk untuk melompat ke sesi sesuai tanggal hari ini (logika 6.1). Tampilkan hanya jika posisi sekarang bukan sesi hari ini.

Dukung swipe kiri/kanan pada card untuk Next/Previous.

## 4. Layar Rekap dan Pengaturan

### 4.1 Rekap

Segmented control di atas: **Minggu | Bulan | Total**.

- **Minggu**: pemilih minggu (default minggu berjalan atau minggu 1 jika program belum dimulai).
- **Bulan**: pemilih bulan Desember 2026 sampai Desember 2027. Sesi dikelompokkan menurut **tanggal sesi** (bukan nomor minggu).
- **Total**: seluruh program, ditambah ringkasan menuju race: `Minggu ke-N dari 49`, hitung mundur hari ke 5 Desember 2027, dan progress bar.

Isi setiap tampilan:

1. **Tile metrik** (grid 2 kolom, gaya tile referensi, angka besar putih, angka kunci lime):
   - Jarak: aktual / target (km)
   - Sesi: selesai / direncanakan
   - Penyelesaian (%)
   - Pace rata-rata (hanya dari sesi yang punya jarak dan durasi tercatat; jika tidak ada tampilkan `—`)
   - Long run terjauh (km, dari sesi long run yang selesai)
   - RPE rata-rata (dari sesi yang mengisi RPE)
2. **Grafik batang** (gaya "PACE ANALYSIS" di referensi, batang lime, target diberi warna `--accent-dim`): Minggu = satu batang per sesi; Bulan = satu batang per minggu; Total = satu batang per minggu 1–49 (boleh scroll horizontal). Gambar dengan SVG atau canvas buatan sendiri, tanpa library.
3. **Rincian jenis sesi**: baris Easy, Quality, Recovery, Long, Race dengan `selesai/direncanakan`. Klasifikasi menurut slot hari: Senin = Easy, Rabu = Quality, Kamis = Recovery, Sabtu = Long (termasuk shakeout minggu 49), Minggu = Race.
4. **Riwayat sesi** (daftar sesi yang sudah selesai, terbaru di atas): tanggal, nama sesi, jarak aktual, durasi, pace. Ketuk untuk membuka sheet edit.
5. **Keluhan**: bagian kecil yang menampilkan sesi yang kolom keluhannya terisi (tanggal dan teks), agar mudah ditinjau.

Aturan hitung:
- Target jarak minggu = jumlah `k` semua sesi kecuali race. Total program = semua sesi termasuk race 42,2 km.
- Jarak aktual sesi = jarak yang diisi di sheet. Jika sesi ditandai selesai tanpa detail, pakai jarak target dan beri tanda `~` (estimasi) di daftar.
- Pace = durasi / jarak, format `m:ss /km`.
- Kosong (belum ada data) tampil `—`, jangan `0` atau `NaN`.

### 4.2 Pengaturan

Hanya ini:

1. **Cadangan data**: `Ekspor (.json)` (unduh berkas), `Salin data` (ke clipboard), `Impor` (pilih berkas .json, validasi skema, konfirmasi sebelum menimpa).
2. **Hapus semua data**: tombol merah, dengan dialog konfirmasi.
3. **Info program** (hanya baca): mulai Senin 28 Desember 2026, race Minggu 5 Desember 2027, versi aplikasi.
4. **Petunjuk pasang di layar utama** (teks singkat). Sertakan peringatan: di iPhone, data aplikasi yang dipasang di layar utama terpisah dari Safari, jadi pasang dulu baru mulai mencatat, dan rutin ekspor cadangan.

### 4.3 Bottom sheet "Catat latihan"

Dibuka saat menekan `Tandai selesai`. Semua kolom opsional, dengan tombol utama `Simpan` dan tombol teks `Selesai tanpa detail`:

- Jarak aktual (km, desimal, default = jarak target)
- Durasi (format `m:ss`, `mm:ss`, atau `h:mm:ss`), dengan pace rata-rata terhitung otomatis ditampilkan di bawahnya
- RPE (1–10, pilih dengan chip)
- Kondisi tubuh dan keluhan (teks pendek)
- Catatan (teks)

Jika sesi sudah selesai, ketuk tombol `Selesai` untuk membuka sheet yang sama dalam mode edit, dengan tambahan tombol teks merah `Batalkan selesai`.

## 5. Sumber kebenaran program: `js/program.js` (SALIN PERSIS)

Berkas ini menghasilkan seluruh isi card. **Jangan mengubah string, angka, atau urutan.** Boleh dipindah ke bentuk modul seperti di bawah, dan boleh menambah komentar.

```js
// js/program.js
export const TOTAL_WEEKS = 49;
export const START = new Date(2026, 11, 28); // Senin 28 Desember 2026
export const RACE_DATE = new Date(2027, 11, 5); // Minggu 5 Desember 2027

const DN = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const MN = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export const MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// [easyKm, tipeRabu, intiRabu, recoveryKm, longKm, blokPaceMaratonDiLongRun]
// tipeRabu: S=easy+strides, T=tempo, F=fartlek, I=interval, P=progression, M=marathon pace
const W = [
[5,'S',5,5,10,0],[5,'S',5,5,11,0],[6,'S',6,5,12,0],[5,'T',2,5,9,0],[6,'T',3,5,12,0],[6,'T',3,6,13,0],[7,'T',4,6,14,0],[5,'S',5,5,10,0],[7,'T',4,6,14,0],
[7,'F',5,6,15,0],[7,'T',5,6,16,0],[6,'S',6,5,12,0],[8,'I',3,6,16,0],[8,'T',6,6,17,0],[8,'I',4,7,18,0],[6,'P',3,5,13,0],[8,'T',6,7,18,0],[8,'I',4,7,18,0],
[7,'T',5,6,19,0],[6,'S',6,5,14,0],[8,'T',6,6,20,0],[8,'M',4,6,21,0],[8,'T',6,7,22,0],[6,'S',6,5,16,0],[8,'M',5,7,22,0],[8,'T',7,7,23,0],[9,'M',6,7,24,0],[6,'P',4,6,17,0],[9,'T',7,7,22,0],[9,'M',7,7,23,0],[9,'I',5,7,24,0],
[7,'S',6,6,18,0],[9,'M',7,7,24,0],[9,'T',7,7,25,4],[9,'M',8,7,26,0],[7,'P',4,6,19,0],[9,'M',9,7,26,0],[9,'T',7,7,27,6],[9,'M',9,7,28,0],[7,'S',6,6,20,0],[9,'M',9,7,28,0],[9,'T',7,7,29,8],[9,'M',8,7,30,0],[7,'S',6,6,21,0],[9,'M',9,7,28,0],[9,'T',6,7,30,8],
[8,'M',5,6,22,0],[6,'T',3,5,16,0]
];
export const CUT = [4,8,12,16,20,24,28,32,36,40,44]; // minggu recovery
const COND = [43,46];                                  // long run kondisional
const MP = '6:35–6:55';                                // pace maraton (provisional)
const OFF = [0,2,3,5,6];                               // offset hari: Sen, Rab, Kam, Sab, Min

function fmt(s){ const m = Math.floor(s/60), x = s%60; return m + ':' + (x<10?'0':'') + x; }

export function PH(w){
  if (w<=9)  return {n:'FOUNDATION', f:'Membangun konsistensi dan aerobic endurance.'};
  if (w<=18) return {n:'DEVELOPMENT', f:'Meningkatkan kemampuan mempertahankan pace tanpa mengorbankan pemulihan.'};
  if (w<=31) return {n:'ENDURANCE', f:'Membangun daya tahan jarak jauh dan kebiasaan fueling.'};
  if (w<=46) return {n:'MARATHON SPECIFIC', f:'Menyiapkan tubuh untuk pace dan jarak marathon.'};
  return {n:'TAPER', f:'Memulihkan tubuh sambil menjaga ketajaman.'};
}

export function sessionDate(w, o){ return new Date(2026, 11, 28 + 7*(w-1) + o); }

export function dstr(w, o){
  const d = sessionDate(w, o);
  return DN[o] + ' — ' + d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear();
}

function wed(w, r){
  const ty = r[1], c = r[2], d = dstr(w, 2);
  const tp = w<10 ? '5:55–6:10' : (w<19 ? '5:45–6:00' : '5:40–5:55');
  const tr = w<10 ? 'RPE 5–6' : 'RPE 6–7';
  const ip = w<19 ? '5:10–5:25' : '5:05–5:20';
  if (ty==='S'){
    const n = w<4 ? 4 : 6;
    return {d, t:'EASY RUN + STRIDES', k:c, p:'6:30–7:10 /km (bagian easy)', r:'Easy RPE 3–4, strides RPE 6–7',
      i:'Easy '+(c-2)+' km. Lanjut '+n+' strides, masing-masing 20 detik (hitung dalam hati atau sekitar 100 m): cepat terkendali, bukan sprint. Recovery jalan atau jog 60–90 detik. Tutup dengan easy sampai total '+c+' km.',
      f:'Mengenalkan kecepatan ringan dan teknik lari yang efisien.',
      n:'Berhenti jika betis atau hamstring terasa tegang. Strides itu teknik, bukan latihan berat.'};
  }
  if (ty==='T') return {d, t: w<10 ? 'LIGHT TEMPO RUN' : 'TEMPO RUN', k:4+c, p:tp+' /km (inti)', r:tr,
    i:'Pemanasan 2 km easy. Tempo '+c+' km tanpa putus di '+tp+' /km. Pendinginan 2 km easy.',
    f:'Meningkatkan kemampuan mempertahankan pace.',
    n:'Jaga pace stabil. Jika napas tidak terkendali, turunkan sedikit pace.'};
  if (ty==='F') return {d, t:'FARTLEK', k:4+c, p:'Cepat 5:30–5:45, jog 6:50–7:20 /km', r:'RPE 6–7 (cepat), RPE 3 (jog)',
    i:'Pemanasan 2 km easy. Inti '+c+' km selang-seling per km: km ganjil cepat di 5:30–5:45 /km, km genap jog di 6:50–7:20 /km. Pendinginan 2 km easy.',
    f:'Variasi tempo dan ritme.', n:'Cepat artinya terkendali, bukan sprint.'};
  if (ty==='I') return {d, t:'INTERVAL', k:Math.round((4+c+(c-1)*0.4)*2)/2, p:ip+' /km (potongan cepat)', r:'RPE 7',
    i:'Pemanasan 2 km easy + 4 strides. Inti '+c+' km cepat di '+ip+' /km, dibagi potongan 1 km, jog 400 m antar potongan. Pendinginan 2 km easy.',
    f:'Kecepatan dan ekonomi lari.',
    n:'Jika potongan terakhir pace melambat jauh, tahan di potongan berikutnya dan jangan dipaksa.'};
  if (ty==='M') return {d, t:'MARATHON PACE', k:4+c, p:MP+' /km (inti)', r:'RPE 5',
    i:'Pemanasan 2 km easy. '+c+' km di pace maraton '+MP+' /km (provisional, dievaluasi dari hasil latihanmu), stabil dari awal sampai akhir. Pendinginan 2 km easy.',
    f:'Mengenalkan dan menstabilkan marathon pace.',
    n:'Pace maraton akan disesuaikan setelah evaluasi hasil tempo dan long run.'};
  const a = []; for (let j=0; j<c; j++) a.push(fmt(380-10*j));
  return {d, t:'PROGRESSION RUN', k:4+c, p:a[0]+' → '+a[c-1]+' /km (inti)', r:'RPE 4 naik ke 6',
    i:'Pemanasan 2 km easy. Inti '+c+' km progresif, satu pace per km: '+a.join(', ')+' /km. Pendinginan 2 km easy.',
    f:'Kontrol pace dan pemulihan.',
    n:'Minggu recovery: jangan menambah kecepatan di luar angka ini.'};
}

function sat(w, r){
  const L = r[4], lb = r[5], d = dstr(w, 5);
  let ins = 'Mulai di 6:55–7:05 /km untuk 2 km pertama, lalu pertahankan ritme stabil. Jangan mengejar pace. Boleh jalan 30–60 detik di tanjakan panjang atau saat minum.';
  if (lb>0) ins = 'Mulai di 6:55–7:05 /km untuk 2 km pertama. '+(L-lb)+' km pertama santai, lalu '+lb+' km terakhir di pace maraton '+MP+' /km (RPE 5). Boleh jalan 30–60 detik saat minum.';
  ins += ' ' + (w<19 ? (L>=12 ? 'Bawa air dan minum saat haus.' : '') : 'Latih fueling: minum air tiap 3–4 km dan mulai asupan karbohidrat sekitar 30–60 g per jam setelah 45 menit (gel, pisang, atau kurma).');
  let n = 'Makan ringan 1–2 jam sebelumnya. Jika terasa mudah, jangan menambah jarak.';
  if (COND.indexOf(w)>=0) n = 'Jarak ini hanya dijalankan jika pemulihan baik dan tidak ada keluhan. Jika tidak, turunkan ke 24–26 km.';
  return {d, t:'LONG RUN', k:L, p:'6:25–7:05 /km', r:'RPE 3–4', i:ins.trim(),
    f: w>=32 ? 'Daya tahan dan kesiapan marathon.' : 'Daya tahan, bukan kecepatan.', n};
}

// Mengembalikan array sesi untuk minggu w. Tiap sesi: {d,t,k,p,r,i,f,n,o,race?}
export function buildWeek(w){
  const ph = PH(w).f; let a;
  if (w===49){
    a = [
      {d:dstr(w,0), t:'EASY RUN', k:5, p:'6:30–7:10 /km', r:'RPE 3–4', i:'Lari santai dengan napas terkontrol. Kamu harus masih bisa berbicara dalam kalimat lengkap.', f:ph, n:'Minggu race: jangan menambah beban apa pun.'},
      wed(w,[5,'S',5,3,3,0]),
      {d:dstr(w,3), t:'RECOVERY RUN', k:3, p:'6:45–7:20 /km', r:'RPE 2–3', i:'Lari sangat pelan dan rileks. Jangan menambah jarak.', f:ph, n:'Tidur cukup dan makan cukup.'},
      {d:dstr(w,5), t:'SHAKEOUT RUN', k:3, p:'6:45–7:20 /km', r:'RPE 2–3', i:'Lari 3 km sangat santai. Siapkan perlengkapan, nomor lomba, dan asupan untuk besok.', f:'Menyegarkan kaki sebelum race day.', n:'Makan malam yang sudah biasa kamu konsumsi saat latihan.'},
      {d:dstr(w,6), t:'RACE DAY — MARATHON', k:42.2, p:'6:40–7:15 /km sesuai RPE', r:'RPE 3–4 sampai km 30',
       i:'10 km pertama sedikit lebih pelan dari pace latihan. Minum di tiap water station, jalan 30 detik jika perlu, dan asupan 30–60 g karbohidrat per jam. Baru percepat setelah km 35 jika masih kuat. Tujuan: finish dengan kondisi baik, bukan mengejar waktu.',
       f:'Finish marathon pertama dengan kondisi tubuh baik.', n:'Kesiapan dievaluasi di minggu 44–46 sebelum target dipastikan.', race:1}
    ];
  } else {
    const r = W[w-1];
    a = [
      {d:dstr(w,0), t:'EASY RUN', k:r[0], p:'6:30–7:10 /km', r:'RPE 3–4', i:'Lari santai dengan napas terkontrol. Kamu harus masih bisa berbicara dalam kalimat lengkap.', f:ph, n:'Kalau napas mulai terengah, perlambat atau jalan 1 menit.'},
      wed(w,r),
      {d:dstr(w,3), t:'RECOVERY RUN', k:r[3], p:'6:45–7:20 /km', r:'RPE 2–3', i:'Lari lebih pelan dari Senin, langkah pendek dan rileks. Jangan berubah menjadi tempo walau kaki terasa enak.', f:'Pemulihan aktif sebelum long run hari Sabtu.', n:'Jika kaki masih pegal dari Rabu, boleh jalan 1 menit setiap 1 km.'},
      sat(w,r)
    ];
  }
  for (let i=0; i<a.length; i++) a[i].o = OFF[i];
  return a;
}

// Target jarak minggu (tanpa race)
export function weekTarget(w){
  return buildWeek(w).reduce((t, x) => t + (x.race ? 0 : x.k), 0);
}

// Posisi awal: sesi hari ini (atau sesi berikutnya). Sebelum program mulai -> minggu 1 sesi 1.
export function startPosition(now = new Date()){
  const n = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dg = Math.round((n - START) / 86400000);
  let w = 1, s = 0;
  if (dg >= 343) { w = 49; s = 4; }
  else if (dg >= 0) {
    w = Math.floor(dg/7) + 1;
    const off = dg % 7, s0 = buildWeek(w);
    s = s0.length - 1;
    for (let q=0; q<s0.length; q++) { if (s0[q].o >= off) { s = q; break; } }
  }
  return { w, s };
}
```

Catatan teknis:
- `k` bisa berupa bilangan desimal (mis. 10.5 atau 42.2). Tampilkan apa adanya tanpa pembulatan tambahan.
- Satu sesi punya id stabil `"<w>-<s>"` (minggu 1–49, indeks sesi mulai 0). Id ini dipakai sebagai kunci data log.

## 6. Perilaku

### 6.1 Posisi awal

Panggil `startPosition(new Date())`. Hasilnya `{w, s}` menentukan card yang pertama tampil. Tombol `Hari ini` memanggil fungsi yang sama.

### 6.2 Navigasi

- Next: jika bukan sesi terakhir minggu itu, `s++`; jika sesi terakhir dan `w < 49`, pindah ke `w+1`, `s = 0`.
- Previous: jika `s > 0`, `s--`; jika `s = 0` dan `w > 1`, pindah ke `w-1`, sesi terakhir minggu itu.
- Pemilih minggu dan chevron `«` `»`: ganti `w`, set `s = 0`.
- Ingat posisi terakhir saat pindah tab (state di memori), tetapi saat aplikasi dibuka ulang selalu mulai dari sesi hari ini.

### 6.3 Tandai selesai

- Ketuk `Tandai selesai` membuka sheet pencatatan (bagian 4.3). `Simpan` atau `Selesai tanpa detail` menyimpan log lalu menutup sheet.
- Setelah tersimpan: tombol berubah ke status `Selesai`, strip minggu dan teks `a/b selesai` ikut diperbarui, strip minggu berwarna `--accent-dim` bila semua sesi minggu itu selesai.
- Ketuk `Selesai` membuka mode edit atau batalkan.

### 6.4 Penyimpanan

- Kunci `mc.logs.v1` di localStorage, objek `{ "1-0": {done:true, doneAt:"ISO", km:5.2, dur:1860, rpe:4, cond:"", note:""}, ... }`. `dur` dalam detik. Kolom yang kosong dihilangkan.
- Panggil `navigator.storage.persist()` saat pertama kali menyimpan.
- Format ekspor: `{ "app":"marathon-coach", "version":1, "exportedAt":"ISO", "logs":{...} }`. Impor harus memvalidasi `app`, `version`, dan bentuk setiap entri sebelum menimpa data.
- Tangani localStorage yang tidak tersedia (mode privat) dengan pesan jelas dan fallback memori.

## 7. Persyaratan PWA

- `manifest.webmanifest`: `name` "Marathon Coach", `short_name` "Marathon", `start_url` "./", `scope` "./", `display` "standalone", `orientation` "portrait", `theme_color` dan `background_color` `#0B0C0B`, ikon 192 dan 512 (`any`) serta 512 `maskable`.
- Ikon dibuat sendiri lewat skrip (Node `sharp` atau canvas): latar `#0B0C0B`, glyph lime `#CCFF00` berupa huruf "M" italic tebal atau simbol lari sederhana, dengan padding aman untuk maskable. Hasilkan juga `apple-touch-icon` 180 px dan favicon.
- `index.html`: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` = `black-translucent`, `apple-mobile-web-app-title`, `theme-color`. Hormati `env(safe-area-inset-*)` di header dan bottom nav.
- `sw.js`: precache seluruh app shell (HTML, CSS, JS, font, ikon, manifest) dengan nama cache berversi (`mc-v1`). Strategi cache-first untuk aset statis dan fallback navigasi ke `index.html`. `skipWaiting` dan `clients.claim`; hapus cache versi lama saat activate. Aplikasi harus terbuka penuh saat offline (mode pesawat).
- Daftarkan service worker dari `app.js` hanya jika `'serviceWorker' in navigator`.
- Skor Lighthouse target: PWA installable, Performance ≥ 90, Accessibility ≥ 90 (kontras teks memadai, label pada tombol ikon, fokus terlihat).

## 8. Kriteria penerimaan dan uji

Buat `tests/program.test.mjs` (Node, tanpa library) yang memverifikasi:

**Posisi awal** (`startPosition(new Date(y, m, d))`, `m` berbasis 0):

| Tanggal | Hasil |
|---|---|
| 27 Des 2026 | `w=1, s=0` |
| 29 Des 2026 (Selasa) | `w=1, s=1` (Rabu) |
| 30 Des 2026 | `w=1, s=1` |
| 3 Jan 2027 (Minggu) | `w=1, s=3` (Sabtu, sesi terakhir) |
| 4 Jan 2027 | `w=2, s=0` |
| 5 Des 2027 | `w=49, s=4` (RACE DAY) |
| 6 Des 2027 | `w=49, s=4` |

**Target km per minggu** (`weekTarget(w)`):

| Minggu | Km | Minggu | Km | Minggu | Km | Minggu | Km |
|---|---|---|---|---|---|---|---|
| 1 | 25 | 14 | 41 | 27 | 50 | 40 | 39 |
| 2 | 26 | 15 | 42 | 28 | 37 | 41 | 57 |
| 3 | 29 | 16 | 31 | 29 | 49 | 42 | 56 |
| 4 | 25 | 17 | 43 | 30 | 50 | 43 | 58 |
| 5 | 30 | 18 | 42 | 31 | 50.5 | 44 | 40 |
| 6 | 32 | 19 | 41 | 32 | 37 | 45 | 57 |
| 7 | 35 | 20 | 31 | 33 | 51 | 46 | 56 |
| 8 | 25 | 21 | 44 | 34 | 52 | 47 | 45 |
| 9 | 35 | 22 | 43 | 35 | 54 | 48 | 34 |
| 10 | 37 | 23 | 47 | 36 | 40 | 49 | 16 (tanpa race) |
| 11 | 38 | 24 | 33 | 37 | 55 | | |
| 12 | 29 | 25 | 46 | 38 | 54 | | |
| 13 | 38 | 26 | 49 | 39 | 57 | | |

**Isi card (contoh)**:
- Minggu 1, sesi 1: `EASY RUN`, 5 km, pace `6:30–7:10 /km`, `RPE 3–4`, tanggal `MONDAY — 28 DECEMBER 2026`.
- Minggu 1, sesi 2: `EASY RUN + STRIDES`, 5 km, instruksi diawali `Easy 3 km. Lanjut 4 strides`.
- Minggu 4 adalah minggu recovery (chip `RECOVERY WEEK`), sesi Rabu `LIGHT TEMPO RUN` 6 km.
- Minggu 13, sesi Rabu: `INTERVAL`, `k = 8`.
- Minggu 34, sesi Sabtu: `LONG RUN` 25 km, instruksi memuat `21 km pertama santai, lalu 4 km terakhir di pace maraton 6:35–6:55 /km (RPE 5)`.
- Minggu 43 dan 46, sesi Sabtu: catatan memuat `Jarak ini hanya dijalankan jika pemulihan baik`.
- Minggu 49: 5 sesi; sesi ke-5 `RACE DAY — MARATHON`, `k = 42.2`, tanggal `SUNDAY — 5 DECEMBER 2027`.

**Perilaku UI (cek manual)**: kartu pertama tampil < 1 detik tanpa layar login; navigasi lintas minggu benar; tandai selesai, edit, batalkan berfungsi dan bertahan setelah aplikasi ditutup dan dibuka lagi; rekap Minggu, Bulan, dan Total menghitung angka yang benar dari data contoh; ekspor lalu impor mengembalikan data yang sama; aplikasi terbuka offline; tampilan rapi di lebar 360 px dan 430 px tanpa scroll horizontal.

## 9. Menjalankan, deploy, dan pasang di HP

Tulis di `README.md`:

1. Jalankan lokal: `npx serve .` (atau server statis apa saja), buka `http://localhost:3000`.
2. Deploy ke hosting statis berbasis HTTPS (PWA hanya bisa dipasang lewat HTTPS selain localhost): GitHub Pages, Netlify, Cloudflare Pages, atau Vercel. Tidak perlu build command; folder publish = root proyek. Sertakan langkah singkat untuk satu opsi.
3. Pasang di HP: Android (Chrome, menu ⋮, Install app atau Add to Home screen); iPhone (Safari, tombol Share, Add to Home Screen). Buka dari ikon layar utama, lalu mulai mencatat.
4. Cadangkan data lewat menu Pengaturan secara berkala, terutama sebelum mengganti HP atau menghapus data browser.

## 10. Urutan kerja yang diminta

1. Buat struktur proyek dan `js/program.js` (salin persis), lalu `tests/program.test.mjs`; jalankan dan pastikan lulus sebelum membuat UI.
2. Bangun design tokens, font lokal, dan komponen dasar.
3. Bangun layar Jadwal sampai identik dengan bagian 3, termasuk bottom sheet pencatatan dan penyimpanan.
4. Bangun Rekap dan Pengaturan.
5. Tambahkan manifest, ikon, service worker, dan uji offline.
6. Jalankan uji bagian 8 dan Lighthouse, perbaiki temuan.
7. Tulis `README.md`. Ringkas apa yang dibuat dan hal yang kamu putuskan sendiri.

Jangan menambah fitur di luar dokumen ini.
