// js/screens/pengaturan.js
import { START, RACE_DATE } from '../program.js';
import * as storage from '../storage.js';
import { toast, askConfirm, withLoading, allSessions, fmtDur, fmtPace, pad2 } from '../util.js';
import { buildXlsx } from '../xlsx.js';

export const APP_VERSION = '1.0.0';

export function render(root, { state, render: rerender }) {
  root.innerHTML = `
    <h1 class="h2">Pengaturan</h1>
    <section class="panel"><div class="mono">EKSPOR DATA</div>
      <p class="hint">Unduh cadangan data latihan. File .json dipakai untuk memulihkan data, file Excel hanya untuk dibaca.</p>
      <div class="set-btns">
        <button class="btn-sec" id="exp">Ekspor (.json)</button>
        <button class="btn-sec" id="xls">Ekspor Excel (.xlsx)</button>
      </div></section>
    <section class="panel"><div class="mono">IMPOR DATA</div>
      <p class="hint">Pulihkan data dari file cadangan .json hasil ekspor. Data yang ada sekarang akan ditimpa.</p>
      <div class="set-btns">
        <button class="btn-sec" id="imp">Impor (.json)</button>
        <input type="file" id="file" accept="application/json,.json" hidden>
      </div></section>
    <section class="panel"><div class="mono">HAPUS SEMUA DATA</div>
      <p class="hint">Menghapus seluruh catatan latihan dari perangkat ini. Tidak bisa dibatalkan.</p>
      <div class="set-btns"><button class="btn-danger" id="wipe">Hapus semua data</button></div></section>
    <section class="panel"><div class="mono" style="margin-bottom:6px">INFO PROGRAM</div>
      <div class="kv"><span>Mulai</span><span>Senin 28 Desember 2026</span></div>
      <div class="kv"><span>Marathon</span><span>Minggu 29 Agustus 2027</span></div>
      <div class="kv"><span>Versi aplikasi</span><span>${APP_VERSION}</span></div></section>`;

  const $ = (i) => root.querySelector(i);
  const json = () => JSON.stringify(storage.exportObject(), null, 2);

  $('#exp').onclick = async () => {
    await withLoading('Menyiapkan cadangan...', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' }));
      a.download = 'marathon-coach-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    toast('Cadangan diunduh.');
  };
  $('#xls').onclick = async () => {
    await withLoading('Membuat file Excel...', () => {
      const logs = storage.getLogs();
      const rows = [['Minggu', 'Sesi', 'Tanggal', 'Nama sesi', 'Target km', 'Status', 'Jarak aktual km', 'Durasi', 'Pace', 'RPE', 'Selesai pada', 'Keluhan', 'Catatan']];
      for (const x of allSessions()) {
        const g = logs[x.id] || {};
        const d = x.date;
        rows.push([x.w, x.s + 1, `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`, x.t, x.k,
          g.done ? 'Selesai' : 'Belum', g.done ? (g.km !== undefined ? g.km : null) : null,
          g.dur ? fmtDur(g.dur) : '', g.km && g.dur ? fmtPace(g.dur, g.km) : '', g.rpe || null,
          g.doneAt || '', g.cond || '', g.note || '']);
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(buildXlsx(rows));
      a.download = 'marathon-coach-' + new Date().toISOString().slice(0, 10) + '.xlsx';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    toast('File Excel diunduh.');
  };
  $('#imp').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    let obj;
    try { obj = JSON.parse(await f.text()); } catch (err) { return toast('Berkas bukan JSON yang valid.'); }
    const err = storage.validate(obj);
    if (err) return toast(err);
    const n = Object.keys(obj.logs).length;
    if (!(await askConfirm(`Impor ${n} sesi? Data saat ini akan ditimpa.`, { okText: 'Impor' }))) return;
    await withLoading('Mengimpor data...', () => {
      storage.importObject(obj); rerender();
    });
    toast('Impor berhasil.');
  };
  $('#wipe').onclick = async () => {
    if (!(await askConfirm('Hapus semua data latihan? Tindakan ini tidak bisa dibatalkan.', { okText: 'Hapus', danger: true }))) return;
    await withLoading('Menghapus semua data...', () => {
      storage.clearAll(); rerender();
    });
    toast('Semua data dihapus.');
  };
}
