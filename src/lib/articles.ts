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
  summary: string;
  primaryKeyword: string;
  charCount: number;
  html: string;
}

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles', 'published');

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
  return {
    order: Number(fm.order || 99),
    slug,
    url: `/articles/${slug}/`,
    title: fm.title,
    seoTitle: fm.seo_title || `${fm.title} - 机场推荐`,
    description: fm.description,
    category: fm.category || '选购指南',
    publishedAt: fm.published_at || '2026-11-30',
    updatedAt: fm.updated_at || '2026-11-30',
    testCondition: fm.test_condition || '基于 34 家机场 2026-11-28 公开与历史档案整理（非实时测速）',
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
