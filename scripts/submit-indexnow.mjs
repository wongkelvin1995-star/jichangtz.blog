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

const isDryRun = process.argv.includes('--dry-run');

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const locs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

let prevCache = {};
if (fs.existsSync(CACHE_PATH)) {
  prevCache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
}

const nextCache = {};
const changedUrls = [];

for (const url of locs) {
  const relPath = url.replace(`https://${HOST}`, '');
  const htmlPath = path.join(DIST_DIR, relPath === '/' ? 'index.html' : path.join(relPath, 'index.html'));
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const mainSlice = (html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  const hash = crypto.createHash('sha256').update(mainSlice).digest('hex');
  nextCache[url] = hash;
  if (prevCache[url] !== hash) {
    changedUrls.push(url);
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
  changedUrlsCount: changedUrls.length,
  submitted: false,
  httpStatus: null,
  note: 'IndexNow submission only notifies search engines of URL changes; it does not guarantee indexing or ranking.',
};

if (changedUrls.length === 0) {
  statusRecord.note = 'No URL content changes detected since last IndexNow state; skipped duplicate submission.';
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
    statusRecord.responseText = await res.text();
    if (res.ok) {
      fs.writeFileSync(CACHE_PATH, JSON.stringify(nextCache, null, 2), 'utf8');
    }
    console.log(`IndexNow response: HTTP ${res.status} for ${changedUrls.length} URLs.`);
  } catch (err) {
    statusRecord.error = String(err);
    console.error('IndexNow submission error:', err.message);
  }
}

const existingLogs = fs.existsSync(LOG_PATH) ? JSON.parse(fs.readFileSync(LOG_PATH, 'utf8')) : [];
existingLogs.push(statusRecord);
fs.writeFileSync(LOG_PATH, JSON.stringify(existingLogs, null, 2), 'utf8');
