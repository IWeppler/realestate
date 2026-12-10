// Prepares the /escala scene images for the continuous zoom:
// crushes each image's near-black background to true black and bakes a soft
// radial alpha falloff, so layers blend without any visible rectangle.
// Usage: node scripts/prepare-escala.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const names = ['01-particula', '02-ser-humano', '03-tierra', '04-sistema-solar', '05-via-lactea'];
const src = 'public/escala';
const out = 'public/escala/fx';
await mkdir(out, { recursive: true });

for (const name of names) {
  const image = sharp(`${src}/${name}.webp`).removeAlpha();
  const { width, height } = await image.metadata();

  // Black point: the brightest of the border samples, plus a small margin.
  const { data } = await image.clone().raw().toBuffer({ resolveWithObject: true });
  let black = 0;
  const sample = (x, y) => {
    const i = (y * width + x) * 3;
    black = Math.max(black, data[i], data[i + 1], data[i + 2]);
  };
  for (let x = 0; x < width; x += 7) { sample(x, 2); sample(x, height - 3); }
  for (let y = 0; y < height; y += 7) { sample(2, y); sample(width - 3, y); }
  black = Math.min(black + 4, 40);
  const gain = 255 / (255 - black);

  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><radialGradient id="g" cx="50%" cy="50%" r="50%">
      <stop offset="0.58" stop-color="#fff"/>
      <stop offset="0.8" stop-color="#fff" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/></svg>`);

  await image
    .linear(gain, -black * gain)
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .webp({ quality: 90, alphaQuality: 80, effort: 6 })
    .toFile(`${out}/${name}.webp`);

  console.log(`${name}: black point ${black}`);
}
