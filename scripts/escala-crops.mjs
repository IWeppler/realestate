// Crops the focal region of each scene (where the previous scene lands) as a
// 16:9 reference for a sharp AI re-render. Writes crop geometry to crops.json.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
const W = 1672, H = 941;
const jobs = [
  { name: '02-ser-humano', focal: [0.447, 0.56], frac: 1 / 4 },
  { name: '03-tierra', focal: [0.535, 0.665], frac: 1 / 7 },
  { name: '04-sistema-solar', focal: [0.4265, 0.506], frac: 1 / 6 },
  { name: '05-via-lactea', focal: [0.62, 0.585], frac: 1 / 7 },
];
const out = [];
for (const j of jobs) {
  const w = Math.round(W * j.frac), h = Math.round(w * H / W);
  const left = Math.round(Math.min(W - w, Math.max(0, j.focal[0] * W - w / 2)));
  const top = Math.round(Math.min(H - h, Math.max(0, j.focal[1] * H - h / 2)));
  await sharp(`public/escala/${j.name}.webp`).extract({ left, top, width: w, height: h })
    .resize(1672, 941, { kernel: 'lanczos3' }).png().toFile(`scripts/escala-detail/${j.name}-crop.png`);
  out.push({ name: j.name, x: left / W, y: top / H, w: w / W, h: h / H });
}
await writeFile('scripts/escala-detail/crops.json', JSON.stringify(out, null, 2));
console.log(out);
