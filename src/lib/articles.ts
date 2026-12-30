import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

export interface ArticleMeta {
  order: number;
  slug: string;
  url: string;
  title: string;
  seoTitle: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  testCondition: string;
  /** 文首“编辑声明”：说明本文依据什么写成；frontmatter 未填写时使用默认说明 */
  basisNote: string;
  summary: string;
  primaryKeyword: string;
  charCount: number;
  html: string;
}

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles', 'published');

const DEFAULT_BASIS_NOTE =
  '本文依据 34 家机场 2026-11-28 归档资料撰写，引用的报价在 2026 年 12 月与公开来源逐条对照过；价格与测速均为历史记录，不代表当期结算价或实时表现，也不含虚构的用户口碑。';

function parseArticleFile(filename: string): ArticleMeta {
  const fullPath = path.join(ARTICLES_DIR, filename);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n*([\s\S]*)$/);
  if (!m) {
    throw new Error(`Invalid frontmatter in article: ${filename}`);
  }
  const fm: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.+)$/);
    if (kv) {
      let v = kv[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      fm[kv[1]] = v;
    }
  }

  const bodyMd = m[2].trim();
  const cjkCount = (bodyMd.match(/[\u4e00-\u9fff]/g) || []).length;
  const rendered = marked.parse(bodyMd, { async: false }) as string;
  const html = rendered
    .replace(/<table>/g, '<div class="gazette-table-wrap"><table class="gazette-table">')
    .replace(/<\/table>/g, '</table></div>');

  const slug = fm.slug;
  // 缺少日期时直接报错，不用默认日期顶替，避免新文章显示错误的发布日期
  if (!slug || !fm.published_at || !fm.updated_at) {
    throw new Error(`文章缺少 slug、published_at 或 updated_at：${filename}`);
  }
  return {
    order: Number(fm.order || 99),
    slug,
    url: `/articles/${slug}/`,
    title: fm.title,
    seoTitle: fm.seo_title || `${fm.title} - 机场推荐`,
    description: fm.description,
    category: fm.category || '选购指南',
    publishedAt: fm.published_at,
    updatedAt: fm.updated_at,
    testCondition: fm.test_condition || '基于 34 家机场 2026-11-28 公开与历史档案整理（非实时测速）',
    basisNote: fm.basis_note || DEFAULT_BASIS_NOTE,
    summary: fm.summary || fm.description,
    primaryKeyword: fm.primary_keyword || '',
    charCount: cjkCount,
    html,
  };
}

let cachedArticles: ArticleMeta[] | null = null;

export function getAllArticles(): ArticleMeta[] {
  if (cachedArticles) return cachedArticles;
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md')).sort();
  cachedArticles = files.map(parseArticleFile).sort((a, b) => a.order - b.order);
  return cachedArticles;
}

export function getArticleBySlug(slug: string): ArticleMeta | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

/** 文章卡片上的日期：更新过的写更新日期，没有更新过的写发布日期；两个日期都印在文章页文首 */
export function articleDate(a: ArticleMeta): string {
  return a.updatedAt > a.publishedAt ? `更新 ${a.updatedAt}` : `发布 ${a.publishedAt}`;
}

/** 按发布日期取最新文章；同一天发布的按篇次倒序 */
export function getLatestArticles(count: number): ArticleMeta[] {
  return [...getAllArticles()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.order - a.order)
    .slice(0, count);
}

/** 按篇次取上一篇与下一篇 */
export function getAdjacentArticles(slug: string): { prev?: ArticleMeta; next?: ArticleMeta } {
  const all = getAllArticles();
  const i = all.findIndex((a) => a.slug === slug);
  return i < 0 ? {} : { prev: all[i - 1], next: all[i + 1] };
}

// 延伸阅读：按主题人工指定。新文章写入本表即可，未指定时回退为篇次最近的文章。
const RELATED_SLUGS: Record<string, string[]> = {
  '2027-airport-recommendation': ['beginner-airport-guide', 'airport-data-usage-budget', 'airport-buying-checklist', '34-airport-comparison'],
  '2027-airport-ranking': ['airport-review-method', '34-airport-comparison', 'airport-speed-test-authenticity', 'stable-airport-selection'],
  'stable-airport-selection': ['peak-hour-performance', 'airport-connection-troubleshooting', 'airport-speed-test-authenticity', 'long-term-airport-guide'],
  'value-airport-guide': ['airport-data-usage-budget', 'budget-airport-guide', 'high-traffic-airport-guide', '34-airport-comparison'],
  'budget-airport-guide': ['value-airport-guide', 'airport-data-usage-budget', 'beginner-airport-guide', 'airport-buying-checklist'],
  'high-speed-airport-guide': ['peak-hour-performance', 'airport-speed-test-authenticity', 'stable-airport-selection', 'high-traffic-airport-guide'],
  '34-airport-comparison': ['2027-airport-ranking', 'value-airport-guide', 'airport-review-method', 'airport-use-cases'],
  'airport-review-method': ['2027-airport-ranking', 'airport-speed-test-authenticity', 'peak-hour-performance', '34-airport-comparison'],
  'beginner-airport-guide': ['airport-buying-checklist', 'airport-connection-troubleshooting', '2027-airport-recommendation', 'budget-airport-guide'],
  'high-traffic-airport-guide': ['airport-data-usage-budget', 'value-airport-guide', 'airport-use-cases', 'long-term-airport-guide'],
  'long-term-airport-guide': ['airport-connection-troubleshooting', 'stable-airport-selection', 'airport-buying-checklist', 'value-airport-guide'],
  'peak-hour-performance': ['stable-airport-selection', 'airport-speed-test-authenticity', 'high-speed-airport-guide', 'airport-connection-troubleshooting'],
  'airport-speed-test-authenticity': ['peak-hour-performance', 'airport-review-method', 'stable-airport-selection', 'high-speed-airport-guide'],
  'airport-use-cases': ['airport-data-usage-budget', 'high-traffic-airport-guide', 'high-speed-airport-guide', 'beginner-airport-guide'],
  'airport-buying-checklist': ['beginner-airport-guide', 'long-term-airport-guide', 'budget-airport-guide', '2027-airport-recommendation'],
  'airport-data-usage-budget': ['high-traffic-airport-guide', 'value-airport-guide', 'airport-use-cases', 'airport-connection-troubleshooting'],
  'airport-connection-troubleshooting': ['stable-airport-selection', 'long-term-airport-guide', 'beginner-airport-guide', 'airport-data-usage-budget'],
};

export function getRelatedArticles(slug: string, count = 4): ArticleMeta[] {
  const all = getAllArticles();
  const current = all.find((a) => a.slug === slug);
  if (!current) return [];
  const picked = (RELATED_SLUGS[slug] || []).map((s) => {
    const found = all.find((a) => a.slug === s);
    if (!found) throw new Error(`Related article not found: ${s} (listed for ${slug})`);
    return found;
  });
  const nearest = all
    .filter((a) => a.slug !== slug && !picked.includes(a))
    .sort((a, b) => Math.abs(a.order - current.order) - Math.abs(b.order - current.order));
  return [...picked, ...nearest].slice(0, count);
}
