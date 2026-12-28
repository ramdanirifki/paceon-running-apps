// js/app.js — navigasi tab dan state
import { startPosition } from './program.js';
import * as storage from './storage.js';
import { ICON } from './util.js';
import * as jadwal from './screens/jadwal.js';
import * as rekap from './screens/rekap.js';
import * as pengaturan from './screens/pengaturan.js';

storage.init();

export const state = { tab: 'jadwal', ...startPosition(new Date()) };

const TABS = [
  { id: 'jadwal', label: 'Jadwal', icon: ICON.cal, screen: jadwal },
  { id: 'rekap', label: 'Rekap', icon: ICON.chart, screen: rekap },
  { id: 'pengaturan', label: 'Pengaturan', icon: ICON.gear, screen: pengaturan },
];

const view = document.getElementById('view');
const nav = document.getElementById('tabs');

export function render() {
  nav.innerHTML = TABS.map((t) =>
    `<button data-tab="${t.id}" ${t.id === state.tab ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span></button>`).join('');
  const banner = storage.isPersistent() ? '' :
    '<div class="banner" role="alert">Penyimpanan perangkat tidak tersedia (mode privat?). Data hanya disimpan sementara di memori dan hilang saat aplikasi ditutup.</div>';
  view.innerHTML = banner + '<div id="screen"></div>';
  TABS.find((t) => t.id === state.tab).screen.render(document.getElementById('screen'), { state, render });
}

nav.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-tab]');
  if (!b || b.dataset.tab === state.tab) return;
  state.tab = b.dataset.tab;
  render();
  window.scrollTo(0, 0);
});

render();

const splash = document.getElementById('splash');
if (splash) {
  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => splash.remove(), 260);
  }, 800);
}

if ('serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloading) { reloading = true; location.reload(); }
  });
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {})
  );
}
