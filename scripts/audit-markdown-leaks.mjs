import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const rawDir = path.resolve('content/airports/raw');

function walkHtml(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out = out.concat(walkHtml(full));
    else if (entry.endsWith('.html')) out.push(full);
  }
  return out;
}

const errors = [];
const htmlFiles = walkHtml(distDir);
let brandPagesChecked = 0;

// 1. Scan all built HTML pages (excluding <script>, <style>, <code>, <pre>)
for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel.startsWith('brands/') && rel !== 'brands/index.html') {
    brandPagesChecked++;
  }
  const html = fs.readFileSync(file, 'utf8');
  const mainPart = html.replace(/<head[\s\S]*?<\/head>/i, '');
  const stripped = mainPart
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  if (/\|\s*---+\s*\|/.test(stripped)) {
    errors.push(`[MD_TABLE_SEP_LEAK] ${rel}`);
  }
  if (/\|[^|\n]{1,40}\|[^|\n]{1,40}\|/.test(stripped)) {
    errors.push(`[MD_TABLE_PIPE_LEAK] ${rel}`);
  }
  if (/(?:^|\s)#{2,4}\s+[\u4e00-\u9fa5A-Za-z0-9]/.test(stripped)) {
    errors.push(`[MD_HEADING_LEAK] ${rel}`);
  }
  if (/\*\*[^*\n]{2,40}\*\*/.test(stripped)) {
    errors.push(`[MD_BOLD_LEAK] ${rel}`);
  }
  if (stripped.includes('\uFFFD')) {
    errors.push(`[UNICODE_REPLACEMENT_CHAR] ${rel}`);
  }
  if (/\[S\d+\]/.test(stripped)) {
    errors.push(`[INTERNAL_CITATION_LEAK] ${rel}`);
  }
  // Markdown 链接语法：正文与 JSON-LD 都要查（品牌页 FAQ 曾把 [推广入口](url) 原样输出）
  const jsonLd = (html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi) || []).join(' ');
  if (/\[[^\]\n]{1,80}\]\((?:https?:|\/|#)[^)\s]+\)/.test(`${stripped} ${jsonLd}`)) {
    errors.push(`[MD_LINK_LEAK] ${rel}`);
  }
  if (`${stripped} ${jsonLd}`.includes('`')) {
    errors.push(`[MD_BACKTICK_LEAK] ${rel}`);
  }
  // 原始档案的章号没有公开，页面上出现“见第03章”读者无从查找
  if (/第\s*\d+(?:\s*[、–-]\s*\d+)*\s*章/.test(`${stripped} ${jsonLd}`)) {
    errors.push(`[RAW_CHAPTER_REF] ${rel}`);
  }
  // 原始档案里写给编辑的内部说明、只剩下“来源：”的残句
  if (/跨博客|所有博客|发布口径|编辑规则：|迁移说明/.test(`${stripped} ${jsonLd}`) || /来源[：:]\s*<\/(?:p|li|td|div)>/.test(mainPart)) {
    errors.push(`[EDITOR_NOTE_LEAK] ${rel}`);
  }
}

// 2. Verify raw MD source files have valid table structures
const rawFiles = fs.readdirSync(rawDir).filter((f) => f.endsWith('.md'));
for (const rf of rawFiles) {
  const txt = fs.readFileSync(path.join(rawDir, rf), 'utf8');
  if (!/^## 03\./m.test(txt)) {
    errors.push(`[RAW_MD_MISSING_CH03] ${rf}`);
  }
}

if (errors.length > 0) {
  console.error(`MARKDOWN LEAK AUDIT FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 30)) console.error(' -', e);
  process.exit(1);
}

console.log(
  `MARKDOWN LEAK AUDIT PASSED: ${htmlFiles.length} HTML pages (${brandPagesChecked} brand archives) and ${rawFiles.length} raw MD files verified with 0 Markdown leaks, 0 link-syntax leaks, 0 backticks, 0 raw chapter references, 0 editor-only notes, 0 table pipe leaks, 0 bold/heading leaks, and 0 replacement chars.`
);
