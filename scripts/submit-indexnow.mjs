import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const CACHE_PATH = path.join(ROOT, 'content', 'seo', '.indexnow-cache.json');
const LOG_PATH = path.join(ROOT, 'content', 'seo', 'indexnow-log.json');

const HOST = 'jichangtz.blog';
const KEY = '7b4e9a2c8d1f4e6a9b3c5d7e8f0a1b2c';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

// 写错的参数直接报错，不当作正式提交
const unknownArgs = process.argv.slice(2).filter((a) => a !== '--dry-run' && !a.startsWith('--since='));
if (unknownArgs.length > 0) {
  console.error(`Unknown argument: ${unknownArgs.join(' ')}. Use --dry-run or --since=YYYY-MM-DD.`);
  process.exit(1);
}
// npm 会吞掉“npm run indexnow --dry-run”里的参数，只留下 npm_config_* 环境变量，所以两种写法都认
const isDryRun = process.argv.includes('--dry-run') || process.env.npm_config_dry_run === 'true';
// 首次提交没有缓存可比对，用 --since=YYYY-MM-DD 只提交 sitemap lastmod 不早于该日期的页面
const since =
  (process.argv.find((a) => a.startsWith('--since=')) || '').slice('--since='.length) || process.env.npm_config_since || '';
if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) {
  console.error('Invalid --since value, expected YYYY-MM-DD.');
  process.exit(1);
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const parseSitemap = (xml) =>
  new Map(Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)).map((m) => [m[1], m[2]]));
const lastmods = parseSitemap(sitemapXml);
const locs = Array.from(lastmods.keys());

// “页面有没有变”和“改动有没有上线”都看同一份内容：标题、描述，加上 <main> 到页脚之间的文字、链接和图片地址，不含侧栏。
// 只改样式不算内容变化。Cloudflare 会把页面里的邮箱换成占位文字，两边统一成 @ 再比较。
const pageText = (html) => {
  const body = (html.match(/<main[\s\S]*?(?=<footer class="gazette-footer")/i) || [html])[0]
    .replace(/<aside class="gazette-sidebar"[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<a\b[^>]*?\shref="(?!mailto:|\/cdn-cgi\/)([^"]*)"[^>]*>/gi, ' $1 ')
    .replace(/<img\b[^>]*?\ssrc="([^"]*)"[^>]*>/gi, ' $1 ')
    .replace(/<[^>]+>/g, ' ');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
  const description = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1];
  return [title, description, body]
    .join(' ')
    .replace(/\[email(?:&#160;|&nbsp;|\s)protected\]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/gi, '@')
    .replace(/\s+/g, '');
};

const hasCache = fs.existsSync(CACHE_PATH);
if (!hasCache && !since) {
  console.error(
    'No IndexNow cache yet. Run: npm run indexnow -- --since=YYYY-MM-DD, using the day after the newest lastmod of the sitemap that was live before this deployment. Pages with an older lastmod are stored as known and are not submitted later.'
  );
  process.exit(1);
}

const prevCache = hasCache ? JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')) : {};

const nextCache = {};
const changedUrls = [];

for (const url of locs) {
  const relPath = url.replace(`https://${HOST}`, '');
  const htmlPath = path.join(DIST_DIR, relPath === '/' ? 'index.html' : path.join(relPath, 'index.html'));
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const hash = crypto.createHash('sha256').update(pageText(html)).digest('hex');
  nextCache[url] = hash;
  if (prevCache[url] !== hash) {
    if (!since || lastmods.get(url) >= since) {
      changedUrls.push(url);
    } else if (hasCache) {
      // 已有缓存时，被 --since 排除的改动不能记成“已提交”，否则以后不会再推送
      delete nextCache[url];
    }
  }
}

// 只提交已经上线的改动：线上 sitemap 的 lastmod 与本地一致，且线上页面的内容与本地构建相同。未上线的留到下次。
async function keepDeployed(urls) {
  const sitemapRes = await fetch(`https://${HOST}/sitemap.xml`);
  // 线上找不到文件时可能返回 200 加首页内容，所以还要看里面有没有网址
  const live = parseSitemap(sitemapRes.ok ? await sitemapRes.text() : '');
  if (live.size === 0) {
    console.error(`Cannot read the live sitemap (HTTP ${sitemapRes.status}): cannot tell what is deployed, nothing submitted.`);
    process.exit(1);
  }
  const ready = [];
  for (const url of urls) {
    if (live.get(url) !== lastmods.get(url)) continue;
    const res = await fetch(url, { redirect: 'manual' });
    if (res.status !== 200) continue;
    const localHtml = fs.readFileSync(path.join(DIST_DIR, new URL(url).pathname, 'index.html'), 'utf8');
    if (pageText(await res.text()) === pageText(localHtml)) ready.push(url);
  }
  return ready;
}

const notDeployed = [];
if (!isDryRun && changedUrls.length > 0) {
  const ready = new Set(await keepDeployed(changedUrls));
  for (const url of changedUrls.filter((u) => !ready.has(u))) {
    notDeployed.push(url);
    delete nextCache[url];
  }
  changedUrls.splice(0, changedUrls.length, ...ready);
  if (notDeployed.length > 0) {
    console.log(`Skipped ${notDeployed.length} URLs whose changes are not live yet.`);
  }
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: changedUrls,
};

let statusRecord = {
  timestamp: new Date().toISOString(),
  mode: isDryRun ? 'dry-run' : 'live-submit',
  totalSitemapUrls: locs.length,
  since: since || null,
  changedUrlsCount: changedUrls.length,
  notDeployedCount: notDeployed.length,
  submitted: false,
  httpStatus: null,
  note: 'IndexNow submission only notifies search engines of URL changes; it does not guarantee indexing or ranking.',
};

if (changedUrls.length === 0) {
  statusRecord.note =
    notDeployed.length > 0
      ? `Nothing submitted: ${notDeployed.length} changed URLs are not deployed yet.`
      : since
        ? `Nothing submitted: no changed page has a sitemap lastmod of ${since} or later.`
        : 'No URL content changes detected since last IndexNow state; skipped duplicate submission.';
  console.log(statusRecord.note);
} else if (isDryRun) {
  statusRecord.note = `Dry run ready: ${changedUrls.length} new/changed URLs queued for IndexNow after deployment.`;
  console.log(statusRecord.note);
} else {
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    statusRecord.submitted = res.ok;
    statusRecord.httpStatus = res.status;
    // 已经收到状态码；正文读取中断不影响结果，否则会漏写缓存，下次重复提交
    statusRecord.responseText = await res.text().catch(() => '');
    if (res.ok) {
      fs.writeFileSync(CACHE_PATH, JSON.stringify(nextCache, null, 2), 'utf8');
    }
    if (res.ok) {
      console.log(`IndexNow accepted ${changedUrls.length} URLs (HTTP ${res.status}).`);
    } else {
      console.error(`IndexNow submission failed: HTTP ${res.status} for ${changedUrls.length} URLs. Nothing was recorded as submitted; run the same command again later.`);
      process.exitCode = 1;
    }
  } catch (err) {
    statusRecord.error = String(err);
    console.error('IndexNow submission error:', err.message);
    process.exitCode = 1;
  }
}

// --dry-run 只看结果，不写日志也不写缓存
if (!isDryRun) {
  const existingLogs = fs.existsSync(LOG_PATH) ? JSON.parse(fs.readFileSync(LOG_PATH, 'utf8')) : [];
  existingLogs.push(statusRecord);
  fs.writeFileSync(LOG_PATH, JSON.stringify(existingLogs, null, 2), 'utf8');
}
