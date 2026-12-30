import pageUpdates from '../../content/data/page-updates.json';
import { getAllArticles } from './articles';

/**
 * 首页、栏目页和说明页的更新日期，与 sitemap 的 lastmod 同一条规则（scripts/postbuild-seo.mjs）。
 * 文章和品牌页不在台账的 pages 里，返回 undefined，日期由各自的页面写出。
 */
export function pageDateOf(path: string): string | undefined {
  const pages = pageUpdates.pages as Record<string, { date: string }>;
  return [
    pages[path]?.date,
    // 首页和文章目录会列出新文章，日期不早于最新一篇的发布日
    ...(['/', '/articles/'].includes(path) ? getAllArticles().map((a) => a.publishedAt) : []),
  ]
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);
}
