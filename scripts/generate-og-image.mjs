// 生成全站默认 Open Graph 分享图（1200×630 PNG），沿用报刊式配色。
// 用法：node scripts/generate-og-image.mjs  → public/og/jichangtz-2027.png
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT = path.join(process.cwd(), 'public', 'og', 'jichangtz-2027.png');
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 1200px; height: 630px; background: #F7F5F0; font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; color: #292929; }
  .frame { position: absolute; inset: 28px; border: 2px solid #292929; padding: 46px 56px; display: flex; flex-direction: column; }
  .frame::after { content: ""; position: absolute; inset: 6px; border: 1px solid #292929; pointer-events: none; }
  .kicker { font-size: 24px; letter-spacing: 6px; color: #842C3B; font-weight: 700; }
  .rule { height: 4px; background: #842C3B; width: 120px; margin: 22px 0 26px; }
  h1 { font-size: 76px; line-height: 1.15; font-weight: 800; letter-spacing: 2px; }
  .sub { margin-top: 24px; font-size: 32px; line-height: 1.5; color: #3d3d3d; }
  .foot { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: 24px; color: #5a5a5a; border-top: 1px solid #292929; padding-top: 18px; }
  .foot strong { color: #842C3B; font-size: 28px; }
</style></head><body><div class="frame">
  <div class="kicker">CLASSIC RECOMMENDATION GAZETTE · 2027</div>
  <div class="rule"></div>
  <h1>机场推荐 2027</h1>
  <div class="sub">34 家品牌档案 · 年度排行榜 · 横向比较与选购指南</div>
  <div class="foot"><span>历史报价注明资料日期 · 不虚构测速与评价</span><strong>jichangtz.blog</strong></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: OUT, type: 'png' });
await browser.close();
console.log('OG image written:', path.relative(process.cwd(), OUT), fs.statSync(OUT).size, 'bytes');
