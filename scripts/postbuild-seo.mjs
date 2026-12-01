import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOMAIN = 'https://jichangtz.blog';

const airports = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'data', 'airports.json'), 'utf8'));
const brandDates = Object.fromEntries(airports.map((a) => [a.url, a.updatedAt]));

const articleDates = {};
const articlesDir = path.join(ROOT, 'content', 'articles', 'published');
if (fs.existsSync(articlesDir)) {
  for (const file of fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
    const slug = (raw.match(/^slug:\s*"?([^"\r\n]+)"?/m) || [])[1];
    const updated = (raw.match(/^updated_at:\s*"?([^"\r\n]+)"?/m) || [])[1] || '2026-11-30';
    if (slug) articleDates[`/articles/${slug}/`] = updated;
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

const lastmodFor = (r) => {
  if (brandDates[r]) return brandDates[r];
  if (articleDates[r]) return articleDates[r];
  if (r === '/brands/') return '2026-11-28';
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
