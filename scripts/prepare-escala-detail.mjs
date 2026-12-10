// Turns the AI super-resolution renders (scripts/escala-detail/*-gen.png) into
// zoom detail layers: colour-matched to the original crop (per-channel mean/std),
// resized to the crop's exact aspect, edges feathered to transparent.
// Usage: node scripts/prepare-escala-detail.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const dir = 'scripts/escala-detail';
const crops = JSON.parse(await readFile(`${dir}/crops.json`, 'utf8'));
// Same black points prepare-escala.mjs found for the base images.
const BLACK = { '02-ser-humano': 12, '03-tierra': 10, '04-sistema-solar': 8, '05-via-lactea': 9 };
const W = 2048, H = Math.round(W * 941 / 1672);

for (const { name } of crops) {
  const ref = await sharp(`${dir}/${name}-crop.png`).removeAlpha().stats();
  const gen = sharp(`${dir}/${name}-gen.png`).removeAlpha().resize(W, H, { fit: 'fill' });
  const st = await gen.clone().stats();
  const a = [], b = [];
  for (let c = 0; c < 3; c++) {
    const g = ref.channels[c].stdev / Math.max(1, st.channels[c].stdev);
    a.push(g);
    b.push(ref.channels[c].mean - st.channels[c].mean * g);
  }
  const k = BLACK[name], g = 255 / (255 - k);
  for (let c = 0; c < 3; c++) { a[c] *= g; b[c] = (b[c] - k) * g; }
  const f = 0.14; // feather width as a fraction of each side
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="x"><stop offset="0" stop-color="#000"/><stop offset="${f}" stop-color="#fff"/><stop offset="${1 - f}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="${f}" stop-color="#fff"/><stop offset="${1 - f}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="m"><rect width="100%" height="100%" fill="url(#y)"/></mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#x)" mask="url(#m)"/></svg>`);
  const alpha = await sharp(mask).extractChannel(0).toBuffer();
  await gen.linear(a, b).joinChannel(alpha, { raw: undefined }).webp({ quality: 86, alphaQuality: 70, effort: 6 })
    .toFile(`public/escala/fx/${name}-detail.webp`);
  console.log(name, a.map((v) => v.toFixed(2)), b.map((v) => v.toFixed(1)));
}
