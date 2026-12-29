import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOMAIN = 'https://jichangtz.blog';

const airports = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'data', 'airports.json'), 'utf8'));
// 品牌页的 lastmod 取核对日期与原始资料整理日期中较晚的一个，和页面里的 dateModified 一致
const brandDates = Object.fromEntries(airports.map((a) => [a.url, [a.updatedAt, a.archivedAt].filter(Boolean).sort().at(-1)]));

const articleDates = {};
const publishedDates = [];
const articlesDir = path.join(ROOT, 'content', 'articles', 'published');
if (fs.existsSync(articlesDir)) {
  for (const file of fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
    const slug = (raw.match(/^slug:\s*"?([^"\r\n]+)"?/m) || [])[1];
    const updated = (raw.match(/^updated_at:\s*"?([^"\r\n]+)"?/m) || [])[1] || '2026-11-30';
    if (slug) articleDates[`/articles/${slug}/`] = updated;
    publishedDates.push((raw.match(/^published_at:\s*"?([^"\r\n]+)"?/m) || [])[1]);
  }
}

function collectHtmlRoutes(dir, base = '') {
  const routes = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '_astro') continue;
      routes.push(...collectHtmlRoutes(full, `${base}/${entry.name}`));
    } else if (entry.name === 'index.html') {
      const route = base === '' ? '/' : `${base}/`;
      const html = fs.readFileSync(full, 'utf8');
      // Exclude empty pages or noindex pages
      if (html.length > 500 && !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) {
        routes.push(route);
      }
    }
  }
  return routes;
}

const routes = Array.from(new Set(collectHtmlRoutes(DIST_DIR))).sort((a, b) => {
  if (a === '/') return -1;
  if (b === '/') return 1;
  return a.localeCompare(b);
});

const priorityFor = (r) => {
  if (r === '/') return '1.0';
  if (['/ranking/', '/compare/', '/best-airports/', '/stable/', '/value/', '/reviews/', '/brands/'].includes(r)) return '0.9';
  if (r.startsWith('/brands/') || r.startsWith('/articles/')) return '0.8';
  if (['/about/', '/editorial-policy/', '/disclosure/', '/corrections/', '/privacy/', '/terms/'].includes(r)) return '0.5';
  return '0.7';
};

// 页面内容实际变动台账（content/data/page-updates.json），不使用构建当天日期
const pageUpdatesFile = path.join(ROOT, 'content', 'data', 'page-updates.json');
const pageUpdates = fs.existsSync(pageUpdatesFile) ? JSON.parse(fs.readFileSync(pageUpdatesFile, 'utf8')) : {};
const maxDate = (...dates) => dates.filter(Boolean).sort().at(-1);

// 没有登记日期的页面：沿用默认日期，并在构建结束时提示
const missingDates = [];
const lastmodFor = (r) => {
  if (brandDates[r]) {
    return maxDate(brandDates[r], pageUpdates.brands?.[r]?.date, pageUpdates.brandsAll?.date);
  }
  if (articleDates[r]) return articleDates[r];
  // 首页和文章目录会列出新文章，日期不早于最新一篇的发布日
  if (r === '/' || r === '/articles/') return maxDate(pageUpdates.pages?.[r]?.date, ...publishedDates);
  if (pageUpdates.pages?.[r]) return pageUpdates.pages[r].date;
  missingDates.push(r);
  return '2026-11-30';
};

const urlEntries = routes
  .map(
    (r) => `  <url>
    <loc>${DOMAIN}${r}</loc>
    <lastmod>${lastmodFor(r)}</lastmod>
    <changefreq>${r.startsWith('/brands/') ? 'weekly' : 'weekly'}</changefreq>
    <priority>${priorityFor(r)}</priority>
  </url>`
  )
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Generated sitemap.xml with ${routes.length} canonical URLs.`);
if (missingDates.length) {
  console.warn(`提示：以下页面没有登记修订日期，lastmod 使用默认值 2026-11-30，请补到 content/data/page-updates.json：${missingDates.join(' ')}`);
}
