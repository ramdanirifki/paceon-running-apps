# Marathon Coach

PWA sederhana untuk jadwal latihan marathon 49 minggu (28 Des 2026 – race 5 Des 2027). HTML/CSS/JS murni (ES modules), tanpa framework, tanpa build, tanpa login, tanpa backend, dan tanpa request jaringan saat runtime. Data tersimpan di `localStorage` (`mc.logs.v1`).

## Menjalankan lokal

```
npx serve .
```
Buka `http://localhost:3000`. Uji: `node tests/program.test.mjs`.

## Deploy (contoh: Netlify / Cloudflare Pages / GitHub Pages)

Tanpa build command; folder publish = root proyek. Contoh GitHub Pages: push repo, lalu *Settings → Pages → Deploy from branch → main / (root)*. Hosting harus HTTPS agar bisa dipasang. Jika deploy di subpath, semua path sudah relatif sehingga tetap berjalan.
Folder `node_modules/` dan `tools/` hanya dipakai untuk membuat font/ikon dan tidak perlu dipublikasikan.

## Pasang di HP

- Android (Chrome): menu ⋮ → *Install app* / *Add to Home screen*.
- iPhone (Safari): tombol Share → *Add to Home Screen*. Data aplikasi yang dipasang terpisah dari Safari: pasang dulu, baru mulai mencatat.
- Ekspor cadangan lewat Pengaturan secara berkala, terutama sebelum ganti HP atau menghapus data browser.

## Aset

`node tools/build-assets.mjs` menyalin font (Archivo, Space Grotesk, Space Mono dari paket `@fontsource`) ke `fonts/` dan membuat ikon dengan `sharp`. Hasilnya sudah ada di repo.
Jika mengubah berkas yang di-cache, naikkan `CACHE` (`mc-v1`) di `sw.js`.

## Keputusan yang saya ambil sendiri

- Tambahan berkas `js/util.js` (helper bersama). Selain itu struktur sesuai spesifikasi.
- Rekap **Minggu** mengecualikan race dari target dan aktual (sesuai aturan target minggu 49 = 16 km). Rekap **Bulan** dan **Total** menyertakan race.
- Pace rata-rata = total durasi / total jarak dari sesi yang mengisi jarak aktual dan durasi.
- Sesi "selesai tanpa detail" dihitung dengan jarak target dan ditandai `~` di riwayat.
- Bulan default di Rekap = bulan berjalan jika dalam Des 2026–Des 2027, jika tidak Desember 2026.
- Konfirmasi hapus/impor memakai dialog `confirm()` bawaan browser.
- Tombol sheet saat mode edit: `Simpan`, `Batal`, dan `Batalkan selesai` (merah).
- Glyph ikon "M" italic dibuat sebagai path SVG sederhana.
- Lighthouse belum dijalankan di lingkungan ini; jalankan manual dari Chrome DevTools.
