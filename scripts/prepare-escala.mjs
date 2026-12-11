// Compresses the /escala illustrations for the scroll-driven zoom.
// Usage: node scripts/prepare-escala.mjs
import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';

const src = 'public/escala';
const out = 'public/escala/fx';
const images = (await readdir(src)).filter((file) => /^\d{2}(?:-.+)?\.png$/.test(file));
await mkdir(out, { recursive: true });

for (const file of images) {
  const image = sharp(`${src}/${file}`);
  // Lift the night side while preserving the black surrounding the planet.
  if (file === '03-vation.png') image.gamma(1, 1.24);

  await image
    .webp({ quality: 90, effort: 6 })
    .toFile(`${out}/${file.replace(/\.png$/, '.webp')}`);
}
