// Salin font self-hosted dan hasilkan ikon. Jalankan: node tools/build-assets.mjs
import fs from 'node:fs';
import sharp from 'sharp';

const nm = 'node_modules/';
const fonts = {
  'archivo-wdth-italic.woff2': nm + '@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2',
  'archivo-wdth-normal.woff2': nm + '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
  'space-grotesk-wght.woff2': nm + '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  'space-mono-400.woff2': nm + '@fontsource/space-mono/files/space-mono-latin-400-normal.woff2',
};
fs.mkdirSync('fonts', { recursive: true });
for (const [k, v] of Object.entries(fonts)) fs.copyFileSync(v, 'fonts/' + k);

// Glyph "M" italic tebal (path buatan sendiri), area aman di tengah.
const glyph = (s) => `<g transform="translate(256 256) scale(${s}) translate(-256 -256)">
  <path fill-rule="evenodd" d="M170 130 H300 Q370 130 370 200 Q370 270 300 270 H230 V390 H170 Z M230 182 V218 H292 Q316 218 316 200 Q316 182 292 182 Z" fill="#CCFF00" transform="translate(22 0) skewX(-8)"/></g>`;
const svg = (bg, s, rx) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" rx="${rx}" fill="${bg}"/>${glyph(s)}</svg>`);

fs.mkdirSync('icons', { recursive: true });
const out = async (name, size, s, rx = 0) =>
  sharp(svg('#0B0C0B', s, rx)).resize(size, size).png().toFile('icons/' + name);
await out('icon-192.png', 192, 1.1);
await out('icon-512.png', 512, 1.1);
await out('maskable-512.png', 512, 0.8); // padding aman maskable
await out('apple-touch-180.png', 180, 1.1);
await out('favicon-32.png', 32, 1.2);
fs.writeFileSync('icons/favicon.svg', svg('#0B0C0B', 1.2, 96));
console.log('assets ok');
