// 为大体积测速原图生成列表缩略图（WebP，宽 640px），原图保留用于“点击放大”查看。
// 用法：node scripts/generate-thumbs.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const files = [
  'public/images/tests/lingdongyun/lingdongyun-cloudflare-4nodes.png',
  'public/images/tests/lingdongyun/lingdongyun-bandwidth-infographic.png',
  'public/images/tests/lingdongyun/lingdongyun-full-report-light.png',
];

for (const rel of files) {
  const src = path.join(process.cwd(), rel);
  const out = src.replace(/\.png$/, '-thumb.webp');
  const info = await sharp(src).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
  console.log(`${path.basename(out)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB  (原图 ${Math.round(fs.statSync(src).size / 1024)}KB)`);
}
