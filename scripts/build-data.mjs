import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, 'content', 'airports', 'raw');
const OUT_CONTENT_DATA = path.join(ROOT, 'content', 'data');
const OUT_SRC_DATA = path.join(ROOT, 'src', 'data');

fs.mkdirSync(OUT_CONTENT_DATA, { recursive: true });
fs.mkdirSync(OUT_SRC_DATA, { recursive: true });

// D 级材料：站长提供的截图。与品牌页、测评页共用 node-tests.json，避免摘要写“暂无记录”、页面下方却有图
const NODE_TESTS = JSON.parse(fs.readFileSync(path.join(OUT_SRC_DATA, 'node-tests.json'), 'utf8'));

const EXPECTED_AFF = {
  lingdongyun: 'https://varnexa.lingdongaff.com/#/?code=veW0Ycp3',
  twilight: 'https://varnexa.twilightaff.com/#/?code=1V9N5bZk',
  breezenet: 'https://downloadshare.breezenetttt.sbs/#/?code=EZe9QO9X',
  flycat: 'https://flycat1.flycatvipaff.cc/#/?code=TMZMD5UI',
  dalaoyun: 'https://a01vipaff.dalaoyunaff.com/#/?code=1NKFDD5G',
  flyv: 'https://varnexa.flyvaff.com/#/?code=l1kLW8Sp',
  wavenet: 'https://varnexa.wavenetaff.com/#/?code=AzGyav4q',
  invisible: 'https://varnexa.invisibleaff.com/#/?code=O8PoN6KV',
  laddercloud: 'https://varnexa.ladderaff.com/#/?code=NSTRhs22',
  worryfree: 'https://wep01.worryfreeaff.com/#/?code=gsK3LVKy',
  firefly: 'https://fly.fireflyxx.cfd/#/?code=x5HhNhJY',
  globalcloud: 'https://n3oplhjnm.quanqiugttt1.club/#/?code=0O1N72H7',
  civet: 'https://vip02.civetaff.com/#/?code=jRoJkmfS',
  flashleap: 'https://vip02.flashleapaff.com/#/?code=K8RO2aLG',
  kuajie: 'https://vip02.kuajieaff.com/#/?code=7qwKLTS6',
  sogo: 'https://jbvfh.sogotztz2.sbs/#/?code=57H7JOKU',
  u1s1: 'https://pkdj7.vipaff.cc/#/?code=rACCvchj',
  v2yun: 'https://fast.v2yunvipaff.com/#/?code=6AvCkPrF',
  xingdaomeng: 'https://vip05.xdmaffvip.com/#/?code=8OfXD5OF',
  lightspeed: 'https://mdlky.gsyaff.com/#/?code=F7n0RNQb',
  jilianyun: 'https://kdjhao.jlyvipaff.com/#/?code=CLXGwx9n',
  guangnianti: 'https://ggmq.gntaff.com/#/?code=ntDL4Jt7',
  yuzhouyun: 'https://wzjc.yuzoucloud.cc/#/?code=5LyV2wPs',
  ermaoyun: 'https://waaa.2maoyunaff.cc/#/?code=eWzdVBUV',
  yifanyun: 'https://wzjc.1flyunaff.cc/#/?code=6kvuXWSh',
  edgenova: 'https://work.edgenovaaff.cc/#/?code=nkZgzbw6',
  kexinyun: 'https://work.kosingaff.com/#/?code=Ho0l8Dcm',
  sujie: 'https://work.speedworldaff.cc/#/?code=sRNgp64F',
  kuaili: 'https://work.kuailicloud.cc/#/?code=Tmt2KQBn',
  liulianyun: 'https://yicrjyds.liulianyunzxcz.sbs/#/?code=7JG5S0RH',
  shandianyun: 'https://a01vipaff.shandianshuaff.com/#/?code=SEVGoCjd',
  huanqiuyun: 'https://a01vipaff.huanqiutiaff.com/#/?code=VC0t5blF',
  shenxingyun: 'https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs',
  yunjieyun: 'https://a01vipaff.yunjiexianaff.com/#/?code=s8G5Saqx',
};

// 档案正文（第 02–04 章）写明了另一条不同的价格、容量或在售状态，但套餐表单元格没有标注的档位。
// 逐条补到该档位旁并标“待核实”；它是入门档时，也随入门价一起显示，避免单个数字看起来像唯一记录。
// 内容只取自原档，不推断，也不替读者取舍。键为“套餐名”，同名多周期时用“套餐名|周期”。
const PLAN_NOTES = {
  lingdongyun: { 至尊私人定制: '另有¥620旧报道' },
  breezenet: { 乘风: '11月记录为¥25' },
  invisible: { 历史小流量包: '11月资料称没有不限时包', 历史标准流量包: '11月资料称没有不限时包', 历史精英流量包: '11月资料称没有不限时包' },
  worryfree: { 历史100GB总量包: '异常旧记录，可能是折扣价误录' },
  civet: { 历史不限时包: '仅见于11月资料' },
  kuajie: { 历史不限时包: '11月资料称没有不限时包' },
  sogo: { 历史入门A: '同价另记120GB', 历史入门B: '同价另记150GB', 历史入门C: '另有版本入门价为¥25' },
  u1s1: { 历史一次性流量包: '10月目录另有不同记录' },
  v2yun: { 限时月付: '是否续售不明', 年付加强专线: '每月刷新仅见于一个来源' },
  lightspeed: { '极速版11月记录|月付': '另记148GB' },
  huanqiuyun: { 轻享: '另记140GB', 畅游: '另记280GB' },
  shenxingyun: { 尝鲜包10月: '11月记录为120GB', 基础包10月: '11月记录为260GB', 尊享包10月: '11月记录为520GB' },
  yunjieyun: { 轻云基础版: '说明价为¥25', 凌云进阶版: '说明价为¥45', 御云高级版: '说明价为¥75', 闲云随心包: '另记300GB' },
};
const planNoteKeysUsed = new Set();

const COUPON_SUMMARY = {
  lingdongyun: { code: 'ld888', note: '8折历史记录（排除穿云、不限时包、定制）；本轮未实际试券，以结算页为准' },
  twilight: { code: 'mm88', note: '历史活动标识，未试券；以服务商当期结算为准' },
  breezenet: { code: 'weifeng90', note: '历史活动标识，未试券；以服务商当期结算为准' },
  flycat: { code: 'flycat888', note: '外部资料称新用户季付及以上8折，11月导航未列此码；未试券，以服务商当期结算为准' },
  dalaoyun: { code: '无可靠记录', note: '没有可靠优惠码：档案里的两个历史活动标识来源不同、均未试券；以服务商当期结算为准' },
  flyv: { code: 'fly20', note: '历史活动标识，未试券；以服务商当期结算为准' },
  wavenet: { code: 'lw888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  invisible: { code: 'yxr888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  laddercloud: { code: 'tzy888', note: '历史活动标识；11月来源另列2hy80、2hy85分周期优惠，均未试券，以服务商当期结算为准' },
  worryfree: { code: '79元mini', note: '历史活动描述，不是通用优惠码；资料另列标识wuyou666，均未试券，以服务商当期结算为准' },
  firefly: { code: 'firefly', note: '历史活动标识，未试券；以服务商当期结算为准' },
  globalcloud: { code: 'qq88', note: '历史活动标识，未试券；以服务商当期结算为准' },
  civet: { code: 'lingmao', note: '历史活动标识，未试券；以服务商当期结算为准' },
  flashleap: { code: 'shanyue', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kuajie: { code: 'kuajie', note: '历史活动标识，未试券；以服务商当期结算为准' },
  sogo: { code: 'SOGO10000', note: '历史活动标识，未试券；以服务商当期结算为准' },
  u1s1: { code: 'U1S1', note: '历史活动标识，未试券；以服务商当期结算为准' },
  v2yun: { code: 'rabbit', note: '历史活动标识，未试券；以服务商当期结算为准' },
  xingdaomeng: { code: 'nmw888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  lightspeed: { code: 'AMM', note: '历史活动标识；公开记录另有GSY888，两者均未试券，以服务商当期结算为准' },
  jilianyun: { code: 'JLY888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  guangnianti: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  yuzhouyun: { code: 'YUZHOU553', note: '新客8折历史记录，限常规四档，小包与不限时包除外；未试券，以服务商当期结算为准' },
  ermaoyun: { code: 'ermao888', note: '85折历史记录，适用套餐未注明；未试券，以服务商当期结算为准' },
  yifanyun: { code: '1FLYYUN', note: '公开资料称9折，适用套餐未注明；未试券，以服务商当期结算为准' },
  edgenova: { code: 'xk808', note: '历史活动标识；另有eoht888的不同报道，两者均未试券，以服务商当期结算为准' },
  kexinyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  sujie: { code: 'sujie888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kuaili: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  liulianyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  shandianyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  huanqiuyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  shenxingyun: { code: 'sx0077', note: '新客7折历史记录，适用套餐未注明；未试券，以服务商当期结算为准' },
  yunjieyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
};

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error('Missing YAML frontmatter');
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([a-zA-Z0-9_]+):\s*(.+)$/);
    if (m) {
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      data[m[1]] = val;
    }
  }
  return data;
}

function parseMarkdownTables(sectionText) {
  const lines = sectionText.split(/\r?\n/);
  const tables = [];
  let current = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      current.push(trimmed);
    } else if (current.length > 0) {
      if (current.length >= 3) tables.push(current);
      current = [];
    }
  }
  if (current.length >= 3) tables.push(current);

  return tables.map((tbl) => {
    const splitRow = (r) =>
      r
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
    const headers = splitRow(tbl[0]);
    const rows = tbl
      .slice(2)
      .filter((r) => !/^\|[\s:-]+\|$/.test(r))
      .map((r) => {
        const cols = splitRow(r);
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = cols[i] ?? '';
        });
        return { cols, obj };
      });
    return { headers, rows };
  });
}

function cleanMdInline(str) {
  return str
    .split(/\r?\n/)
    .filter((l) => !l.trim().startsWith('|') && !/^#{1,4}\s+/.test(l.trim()))
    .join(' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\s*来源[：:]\s*(?:\[S\d+\]\s*)+。?/g, '')
    .replace(/\s*\[S\d+\](\[S\d+\])*\s*。?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineHtml(str) {
  let s = String(str)
    .replace(/\s*来源[：:]\s*(?:\[S\d+\]\s*)+。?/g, '')
    .replace(/\s*\[S\d+\](\[S\d+\])*\s*/g, '')
    .replace(/。{2,}/g, '。') // 去掉“。[S12]。”里的来源号后，只留一个句号
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .trim();
  s = escapeHtml(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  return s;
}

function renderMarkdownToHtml(rawMd) {
  if (!rawMd || !rawMd.trim()) return '';
  const lines = rawMd.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Subheadings ### / ####
    const hMatch = trimmed.match(/^(#{3,4})\s+(.+)$/);
    if (hMatch) {
      const tag = hMatch[1].length === 3 ? 'h4' : 'h5';
      out.push(`<${tag} class="md-subhead">${formatInlineHtml(hMatch[2])}</${tag}>`);
      i++;
      continue;
    }

    // GFM Markdown table: header row + separator row
    if (
      trimmed.startsWith('|') &&
      trimmed.endsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      const splitCells = (row) =>
        row
          .trim()
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());

      const headers = splitCells(trimmed);
      i += 2; // skip header + separator
      const bodyRows = [];
      while (i < lines.length) {
        const rowTrimmed = lines[i].trim();
        if (!rowTrimmed.startsWith('|') || !rowTrimmed.endsWith('|')) break;
        if (!/^\|[\s:|-]+\|$/.test(rowTrimmed)) {
          bodyRows.push(splitCells(rowTrimmed));
        }
        i++;
      }

      const thHtml = headers
        .map((h) => `<th>${formatInlineHtml(h)}</th>`)
        .join('');
      const tbHtml = bodyRows
        .map((cols) => {
          const tds = headers
            .map((_, idx) => {
              const cell = cols[idx] ?? '';
              const isCompact =
                /^(¥|￥)?\d[\d.,/元月年季GBms%–-]*$/.test(cell) ||
                /^(月付|季付|半年付|年付|两年付|三年付|一次性|ld888|bc888)$/.test(cell);
              return `<td${isCompact ? ' class="md-td-nowrap"' : ''}>${formatInlineHtml(cell)}</td>`;
            })
            .join('');
          return `<tr>${tds}</tr>`;
        })
        .join('');

      out.push(
        `<div class="gazette-table-wrap md-table-wrap"><table class="gazette-table brand-md-table"><thead><tr>${thHtml}</tr></thead><tbody>${tbHtml}</tbody></table></div>`
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul class="md-list">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInlineHtml(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol class="md-list">${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (
        !t ||
        /^#{3,4}\s+/.test(t) ||
        /^[-*]\s+/.test(t) ||
        /^\d+\.\s+/.test(t) ||
        (t.startsWith('|') && t.endsWith('|'))
      ) {
        break;
      }
      paraLines.push(t);
      i++;
    }
    if (paraLines.length > 0) {
      out.push(`<p>${formatInlineHtml(paraLines.join(' '))}</p>`);
    } else {
      i++;
    }
  }

  return out.join('\n');
}

function getChapters(content) {
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, '');
  const regex = /^## (\d{2})\.\s*([^\r\n]+)\r?\n([\s\S]*?)(?=^## \d{2}\.\s|(?![\s\S]))/gm;
  const chapters = {};
  let m;
  while ((m = regex.exec(body)) !== null) {
    chapters[Number(m[1])] = {
      num: Number(m[1]),
      title: m[2].trim(),
      raw: m[3].trim(),
    };
  }
  return chapters;
}

function parseFaqs(faqRaw) {
  const faqs = [];
  const regex = /\*\*Q\d+[：:]\s*([^\n*]+)\*\*\s*\r?\n+\s*A[：:]\s*([\s\S]*?)(?=\r?\n+\*\*Q\d+[：:]|$)/g;
  let m;
  while ((m = regex.exec(faqRaw)) !== null) {
    faqs.push({
      question: cleanMdInline(m[1]),
      // 答案会直接显示并写入 FAQPage，Markdown 链接只留文字
      answer: m[2].replace(/\r?\n/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim(),
    });
  }
  return faqs;
}

// 原档写明“刷新口径不明 / 重置口径未公开”的档位：不推断刷新周期，也不计算每 GB 成本（原档该列为“不计算”）
const isResetUnknown = (quotaStr) => /不明|未公开/.test(quotaStr || '');

function inferResetRule(cycle, quotaStr) {
  const q = quotaStr || '';
  if (q.includes('冲突') || q.includes('差异') || q.includes('见第04章') || q.includes('见说明')) {
    return '历史口径存在差异（待账户核实）';
  }
  if (isResetUnknown(q)) {
    return '刷新口径未公开（待账户核实）';
  }
  if (cycle === '一次性' || q.includes('总量')) {
    return '一次性累计总量（无月度重置）';
  }
  if (q.includes('/月') || q.includes('周期月') || ['月付', '季付', '半年付', '年付', '两年付', '三年付'].includes(cycle)) {
    return '按月/每30天周期重置（历史口径）';
  }
  return '以结算页说明为准';
}

function parseQuotaGb(quotaStr) {
  if (!quotaStr) return null;
  if (quotaStr.includes('冲突') || quotaStr.includes('差异')) return null;
  const m = quotaStr.match(/(\d+(?:\.\d+)?)\s*(?:GB)?/);
  return m ? Number(m[1]) : null;
}

function parsePlanRow(row, brandId, couponCode) {
  const cols = row.cols;
  const name = cols[0] || '';
  const cycle = cols[1] || '';
  const rawPrice = Number(String(cols[2] || '').replace(/[^\d.]/g, ''));
  const rawQuota = cols[3] || '';
  const rawMonthlyAvg = cols[4] || '';
  const rawCostPerGb = cols[5] || '';
  const rawDiscountNote = cols[6] || '';

  const resetRule = inferResetRule(cycle, rawQuota);
  const quotaGb = parseQuotaGb(rawQuota);
  const isAmbiguous = resetRule.includes('待账户核实');

  let annualMonthlyAvg = '—';
  if (cycle === '年付' && Number.isFinite(rawPrice) && rawPrice > 0) {
    annualMonthlyAvg = `¥${(rawPrice / 12).toFixed(2)}/月（年付折月）`;
  } else if (['季付', '半年付', '两年付', '三年付'].includes(cycle) && rawMonthlyAvg && !isNaN(Number(rawMonthlyAvg))) {
    annualMonthlyAvg = `¥${Number(rawMonthlyAvg).toFixed(2)}/月（周期折月）`;
  } else if (cycle === '月付' && Number.isFinite(rawPrice)) {
    annualMonthlyAvg = `¥${rawPrice.toFixed(2)}/月（单月实付）`;
  } else if (cycle === '一次性') {
    annualMonthlyAvg = '不适用（一次性总量）';
  }

  // Strictly follow formula: 每GB成本 = 套餐价格 ÷ 对应可用流量 (only when cycle & quota are unambiguous)
  let computedCostPerGb = '口径待核实，暂不计算';
  let numericCostPerGb = null;
  if (!isAmbiguous && quotaGb && quotaGb > 0 && Number.isFinite(rawPrice) && rawPrice > 0) {
    const cycleMonths = {
      月付: 1,
      季付: 3,
      半年付: 6,
      年付: 12,
      两年付: 24,
      三年付: 36,
    }[cycle];
    if (cycle === '一次性' || rawQuota.includes('总量')) {
      numericCostPerGb = rawPrice / quotaGb;
      computedCostPerGb = `¥${numericCostPerGb.toFixed(3)}/GB`;
    } else if (cycleMonths) {
      const totalAvailableGb = quotaGb * cycleMonths;
      numericCostPerGb = rawPrice / totalAvailableGb;
      computedCostPerGb = `¥${numericCostPerGb.toFixed(3)}/GB`;
    }
  } else if (!isNaN(Number(rawCostPerGb)) && Number(rawCostPerGb) > 0 && !isAmbiguous) {
    numericCostPerGb = Number(rawCostPerGb);
    computedCostPerGb = `¥${numericCostPerGb.toFixed(3)}/GB`;
  }

  const quotaDisplay = /^\d+(\.\d+)?$/.test(rawQuota.trim())
    ? `${rawQuota.trim()}GB/月`
    : rawQuota.trim().replace(/^(\d+(?:\.\d+)?)(?=（|总量)/, '$1GB');
  const noteKey = [`${name}|${cycle}`, name].find((k) => PLAN_NOTES[brandId]?.[k]);
  const planNote = noteKey ? PLAN_NOTES[brandId][noteKey] : '';
  if (noteKey) planNoteKeysUsed.add(`${brandId}/${noteKey}`);

  let couponField = couponCode === '无可靠记录' ? '无可靠记录' : `${couponCode}（历史记录，未试券）`;
  if (brandId === 'lingdongyun') {
    if (rawDiscountNote && rawDiscountNote !== '不参与' && !isNaN(Number(rawDiscountNote))) {
      couponField = `ld888（条件性8折参考 ¥${Number(rawDiscountNote).toFixed(2)}，未试券）`;
    } else if (rawDiscountNote === '不参与') {
      couponField = '不参与历史折扣活动';
    }
  }

  // 同一档位在不同来源有另一个价格或容量：全部保留并标“待核实”，不参与入门价和最低单价
  const isHistoricalAlt = /旧记录|另一记录|另一周期记录|另一历史价格|另一来源|福利版|旧年付/.test(name);
  const isCustom = /定制/.test(name);
  const hasConflict = /冲突|差异/.test(rawQuota) || isHistoricalAlt;

  // 来源等级：A 品牌方提供资料 / B 官方公开页面 / C 第三方公开历史记录 / D 站长测试截图 / E 本站独立测试 / F 尚未核实
  // 历史报价均未在当期结算页复核；不同来源冲突时保留全部记录并标注“待核实”，不挑选较低价格。
  let priceStatusLabel = 'C 第三方记录';
  let priceStatusTone = 'thirdparty';
  if (hasConflict) {
    priceStatusLabel = '待核实 · 口径冲突';
    priceStatusTone = 'unverified';
  } else if (isResetUnknown(rawQuota)) {
    priceStatusLabel = '待核实 · 刷新口径';
    priceStatusTone = 'unverified';
  } else if (isCustom) {
    priceStatusLabel = '待核实 · 定制';
    priceStatusTone = 'unverified';
  } else if (planNote) {
    priceStatusLabel = '待核实 · 见备注';
    priceStatusTone = 'unverified';
  }

  let couponShort = couponCode === '无可靠记录' ? '—' : couponCode;
  // 档案写明适用范围的优惠码，不标在范围外的档位：宇宙云限常规四档，飞猫云限季付及以上，无忧的“79元mini”只是年付 MINI 的活动描述
  if (brandId === 'yuzhouyun' && /小包|不限时/.test(name)) couponShort = '不参与';
  if (brandId === 'flycat' && !/季付|年付/.test(cycle)) couponShort = '—';
  if (brandId === 'worryfree' && name !== 'MINI') couponShort = '—';
  if (brandId === 'lingdongyun') {
    if (rawDiscountNote === '不参与') {
      couponShort = '不参与';
    } else if (rawDiscountNote && !isNaN(Number(rawDiscountNote))) {
      couponShort = 'ld888';
    }
  }

  return {
    name,
    cycle,
    price: Number.isFinite(rawPrice) ? rawPrice : null,
    priceDisplay: Number.isFinite(rawPrice) ? `¥${rawPrice.toFixed(2)}` : cols[2],
    quotaRaw: rawQuota,
    quotaDisplay,
    quotaGb,
    resetRule,
    annualMonthlyAvg,
    costPerGbDisplay: computedCostPerGb,
    numericCostPerGb,
    couponInfo: couponField,
    couponShort,
    priceStatus: '历史参考报价（2026-10/11整理，未登录当期结算核验）',
    priceStatusLabel,
    priceStatusTone,
    isHistoricalAlt,
    isCustom,
    planNote,
  };
}

function extractSpecialNotes(ch02Raw) {
  const m = ch02Raw.match(/\*\*品牌专项资料（历史转述）：\*\*\s*([\s\S]*?)(?:\r?\n\r?\n|$)/);
  return m ? cleanMdInline(m[1]) : '';
}

function summarizeLines(brandId, ch02Raw, ch08Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const cleanedCh08 = ch08Raw
    .replace(/若无明确线路记录，不认定采用专线；IEPL\/IPLC等名称不是线路认证或SLA。/g, '')
    .replace(/线路及宣传证据见第02章专项资料。/g, '')
    .replace(/专线名称只能作为产品描述[^。]*。/g, '')
    .replace(/IEPL\/IPLC名称也不能推出[^。]*。/g, '')
    .replace(/BGP是路由机制[^。]*。/g, '');
  const combined = `${special} ${cleanedCh08}`;
  const tags = [];
  // 唯兔云档案第08章：IEPL 只见于“年付加强专线”一档，不能写成全品牌线路
  if (/IEPL/i.test(combined)) tags.push(brandId === 'v2yun' ? 'IEPL（仅年付加强专线档，资料转述）' : 'IEPL（资料转述）');
  if (/IPLC/i.test(combined)) tags.push('IPLC（资料转述）');
  if (/BGP/i.test(combined)) tags.push('BGP（资料转述）');
  if (tags.length === 0) {
    if (/专线/.test(combined)) {
      tags.push('专线表述（历史转述）');
    } else {
      tags.push('未公开原始线路架构');
    }
  }
  // 专项资料全文已列在“专项档案记录”，这里只留写到线路的分句
  const lineRecord = (special.match(/[^。；]*(?:IEPL|IPLC|BGP|专线)[^。；]*/g) || []).map((s) => `${s.trim()}。`).join('');
  const detail = special
    ? `${lineRecord}线路说明：公开宣传中的专线或路由名称仅作产品资料整理，非运营商合同或物理链路独立认证。`
    : cleanMdInline(ch08Raw.split(/\r?\n\r?\n/)[0] || ch08Raw);
  return { tags, summary: tags.join(' / '), detail };
}

function summarizeProtocols(ch02Raw, ch08Raw, ch10Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const combined = `${special} ${ch08Raw} ${ch10Raw}`;
  const protos = [];
  // Avoid matching boilerplate warning "不增加SS、VLESS、Trojan或VMess的支持承诺"
  const cleanCombined = combined
    .replace(/不增加SS、VLESS、Trojan或VMess的支持承诺/g, '')
    .replace(/不认定额外支持\s*Trojan、VMess\s*或其他格式/g, '');
  if (/\bSS\b|Shadowsocks/i.test(cleanCombined)) protos.push('Shadowsocks (SS)');
  if (/VLESS/i.test(cleanCombined)) protos.push('VLESS');
  if (/Trojan/i.test(cleanCombined)) protos.push('Trojan');
  if (/VMess/i.test(cleanCombined)) protos.push('VMess');
  if (protos.length === 0) protos.push('未公开具体协议原文（以账户面板为准）');
  return {
    list: protos,
    summary: protos.join(' / '),
    detail: cleanMdInline(ch10Raw),
  };
}

function summarizeNodes(brandId, ch02Raw, ch09Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const tables = parseMarkdownTables(ch09Raw);
  if (brandId === 'lingdongyun') {
    return {
      summary: '香港20 / 台湾10 / 美国10 / 日本9 / 新加坡8（2026-10-21历史截图57节点）',
      regions: ['香港', '台湾', '美国', '日本', '新加坡'],
      detail: cleanMdInline(ch09Raw.split('|可追溯截图地区|')[0]),
      nodeTable: tables[0]?.rows.map((r) => r.obj) || [],
    };
  }
  const regionSource = special || ch09Raw;
  const regionMap = [
    ['港', '香港'],
    ['香港', '香港'],
    ['台', '台湾'],
    ['台湾', '台湾'],
    ['日', '日本'],
    ['日本', '日本'],
    ['新', '新加坡'],
    ['新加坡', '新加坡'],
    ['美', '美国'],
    ['美国', '美国'],
    ['韩', '韩国'],
    ['马', '马来西亚'],
    ['德', '德国'],
  ];
  const found = [];
  if (/港|香港|台湾|日本|新加坡|美国/.test(regionSource) && !/没有可归属的现行完整节点清单/.test(regionSource)) {
    for (const [k, label] of regionMap) {
      if (regionSource.includes(k) && !found.includes(label)) found.push(label);
    }
  }
  const countMatch = regionSource.match(/(?:约\s*)?(\d+\+?)\s*个?节点/);
  let summary = '未公开完整现行节点清单（需面板核实）';
  if (found.length > 0 && countMatch) {
    summary = `历史资料提及 ${countMatch[1]} 节点（${found.join(' / ')} 等，未独立复核）`;
  } else if (found.length > 0) {
    summary = `历史资料提及 ${found.join(' / ')} 等地区（实时覆盖以面板为准）`;
  } else if (countMatch) {
    summary = `公开资料称约 ${countMatch[1]} 个节点（转述，地区需账户面板核对）`;
  }
  return {
    summary,
    regions: found,
    // 专项资料全文已列在“专项档案记录”，这里不再重复；没写到地区或节点数的，直接说明没有记录
    detail: cleanMdInline(ch09Raw).replace(
      '第02章保留已发现的地区或节点数报道；未列地区不表示不存在，',
      found.length > 0 || countMatch ? '已发现的地区或节点数报道见第02章；未列地区不表示不存在，' : '档案没有记录节点地区或数量；'
    ),
    nodeTable: [],
  };
}

// 快照里会影响解读、而摘要句没有写到的事实（逐条对过原图或原始档案）
const SNAPSHOT_NOTES = {
  breezenet: '原图另见香港09 为 211ms、日本05 平均仅 8KB/s。',
  globalcloud: '档案没有收录逐条数值。',
  jilianyun: '档案没有收录具体数值。',
  guangnianti: '档案没有收录这些记录的具体数值。',
};

function ownerEvidence(brandId) {
  const shot = NODE_TESTS.speedScreenshots.find((s) => s.brandId === brandId);
  const report = NODE_TESTS.reports.find((r) => r.brandId === brandId && r.status === 'ready');
  const latency = [];
  if (shot) {
    latency.push(
      `站长截图（${shot.date}，${shot.node}节点）延迟 ${shot.latency} ms、抖动 ${shot.jitter} ms，工具对在线游戏评为“${shot.gaming}”`
    );
  }
  if (report) {
    const k = report.kpis;
    latency.push(
      `站长节点延迟图（${report.slot.replace(/\s/g, '')}，${report.testDate || '未标测试日期'}）中有读数的 ${k.responded} 个节点平均 ${k.avg} ms${k.timeouts ? `，另有 ${k.timeouts} 个超时` : ''}`
    );
  }
  return {
    any: Boolean(shot || report),
    speed: shot
      ? `站长提供的单次截图（${shot.date} ${shot.time}，${shot.node}节点）：下载 ${shot.download} Mbps、上传 ${shot.upload} Mbps。`
      : '',
    latency: latency.length ? `${latency.join('；')}。` : '',
  };
}

function summarizeSpeedAndLatency(brandId, ch02Raw, ch11Raw, ch12Raw, ch13Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const speedTables = parseMarkdownTables(ch11Raw);
  const latencyTables = parseMarkdownTables(ch12Raw);
  const owner = ownerEvidence(brandId);

  if (brandId === 'lingdongyun') {
    return {
      hasHistoricalTest: true,
      evidenceLevel: 'C 第三方历史记录 + D 站长提供的截图（均非本站测试）',
      speedSummary: `第三方公开记录（2026-10-23 下午，广州天河，单次；发布站点有推广关系）：下载香港24.10、日本24.92、美国18.25、新加坡18.14 Mbps。${owner.speed}`,
      latencySummary: `第三方公开记录（2026-10-23 下午，广州天河，单次）：新加坡26.33ms、香港58.35ms、日本100.00ms、美国203.95ms，上传满载时升至291.7–751.45ms。${owner.latency}`,
      // 站长后来提供的四次晚间测速不在原始档案里，写在这里，免得晚高峰一栏漏掉现有的晚间记录
      peakSummary: cleanMdInline(ch13Raw.split(/\r?\n\r?\n/)[0]).replace(
        '现有资料不足以',
        '站长另提供10月28日、31日晚间（21:26–21:43）四次网页测速，下载7.07–13.31 Mbps，均为单次记录。现有资料不足以'
      ),
      speedTable: speedTables[0]?.rows.map((r) => r.obj) || [],
      latencyTable: latencyTables[0]?.rows.map((r) => r.obj) || [],
      speedDetail: cleanMdInline(ch11Raw.replace(/\|[\s\S]*?\|\r?\n\r?\n/, '')),
      latencyDetail: cleanMdInline(ch12Raw.replace(/\|[\s\S]*?\|\r?\n\r?\n/, '')),
    };
  }

  const combined = `${special} ${ch11Raw}`;
  const overlap = /与其他品牌(?:存在)?重合|与其他品牌存在重复/.test(combined);
  const hasHistoricalTest = !overlap && /珠海联通|外部\d+节点|Speedtest|快照/.test(combined);
  // 等级字母与测评页、评选方法页的 A–F 来源分级一致；本站没有 E 级独立测试
  let evidenceLevel = owner.any ? 'D 站长提供的截图（非本站测试）' : '暂无测速记录（不编造速率或延迟）';
  let speedSummary = owner.speed
    ? `${owner.speed}没有晚高峰下载记录。`
    : owner.any
      ? '站长只提供了延迟图，没有下载速度记录。'
      : '档案里没有可归属的测速记录，建议首月小额自测本地运营商表现。';
  let latencySummary = owner.latency || '没有可归属的延迟与丢包记录。';

  if (hasHistoricalTest) {
    // 取第一句真正提到测试的话；极连云档案的首句讲的是计费与退款，不能当作测速记录
    const sentences = (special || ch11Raw).split(/[。]/);
    const isTestText = (s) => /快照|Speedtest|RTT|节点/.test(s);
    const picked = isTestText(sentences[0]) ? sentences[0] : sentences.find(isTestText) || sentences[0];
    const testClauses = picked.split('；').filter((s) => /快照|Speedtest|RTT|节点|速度|均速|测|时点|高峰/.test(s));
    const firstSentence = cleanMdInline((testClauses.length ? testClauses.join('；') : picked) + '。');
    const isSingleSnapshot = !/\d+条Speedtest/.test(combined) && !/晚高峰快照/.test(firstSentence);
    evidenceLevel = owner.any
      ? 'C 第三方历史记录 + D 站长提供的截图（均非本站测试）'
      : isSingleSnapshot
        ? 'C 第三方单次快照（非本站测试）'
        : 'C 第三方历史记录（非本站测试）';
    speedSummary = `${firstSentence}${SNAPSHOT_NOTES[brandId] || ''}${
      isSingleSnapshot ? '（第三方单次快照，不代表当前或晚高峰速率）' : '（第三方历史记录，不代表当前表现）'
    }${owner.speed}`;
    const rttMatch = combined.match(/香港(?:多数)?\s*(?:TLS\s*)?RTT\s*约?[\d–-]+ms[^。；]*/);
    latencySummary = `${
      rttMatch
        ? `第三方快照记载：${rttMatch[0]}（非本站测试，受测试端网络影响）。`
        : '有第三方测试记录，但档案没有可引用的延迟与丢包数值。'
    }${owner.latency}`;
  } else if (overlap) {
    evidenceLevel = owner.any
      ? 'D 站长提供的延迟图（非本站测试）；外部快照与其他品牌重合，不采信'
      : '外部快照与其他品牌重合，不采信';
    speedSummary = `外部测评所列的节点快照与其他品牌重合，本站不采信。${owner.any && !owner.speed ? '站长只提供了延迟图，没有下载速度记录。' : owner.speed}`;
    latencySummary = owner.latency || '外部快照归属存疑，不引用延迟数值。';
  }

  return {
    hasHistoricalTest,
    evidenceLevel,
    speedSummary,
    latencySummary,
    peakSummary: cleanMdInline(ch13Raw),
    speedTable: [],
    latencyTable: [],
    speedDetail: special ? `${special} ${cleanMdInline(ch11Raw)}` : cleanMdInline(ch11Raw),
    latencyDetail: cleanMdInline(ch12Raw),
  };
}

// 原始档案各章用“见第03章”互相引用，网站没有公开章号。生成页面数据时换成页面上真实存在的栏目名；原始 MD 不改。
const CHAPTER_REF_RULES = [
  [/按第04章来源口径确认/g, '按本页套餐表“流量重置周期”一栏与流量规则说明确认'],
  [/对照第03、07章的整期金额和真实用量/g, '对照本页套餐表、成本分析中的整期金额和自己的真实用量'],
  [/第13章没有本次连续测试，不保证稳定/g, '没有同一线路连续多日的晚高峰测试，不保证稳定'],
  [/以第15章证据、账号地区和实际功能为准/g, '本站没有 AI 平台的功能测试记录；以账号地区和实际功能为准，说明见本页“AI 平台支持边界”'],
  [/第14章区分访问、播放及画质/g, '本页“流媒体支持边界”区分访问、播放及画质'],
  [/以第21章历史记录和服务商现行客服说明为准/g, '目前查到的情况见本页“客户端与多平台兼容边界”，能否使用以服务商现行客服说明为准'],
  [/见第17、18章，/g, '见本页“客户端与多平台兼容边界”，'],
  [/查看第19、20章及当前官方帮助/g, '查看本页“客户端与多平台兼容边界”和当前官方帮助'],
  [/以第22章和当前账户条款为准/g, '以本页“设备规则”和当前账户条款为准'],
  [/第25章有历史资料与限制/g, '目前查到的情况见本页“退款政策”'],
  [/筛选第03章/g, '筛选本页套餐表'],
  [/第03章可计算预算/g, '预算可按历史套餐表计算'],
  [/第02章(?=有(?:明确)?(?:来源|出处))/g, '“专项档案记录”中'],
  [/第02章明确的历史记录/g, '“专项档案记录”中明确的历史记录'],
  [/第02章/g, '“专项档案记录”'],
  [/第03章/g, '历史套餐表'],
];

// 原始档案里有少数句子是写给编辑的（发布口径、更新流程、迁移说明），读者用不上。
// 生成页面数据时删去，或改成读者能用的说法；原始 MD 不改。
const EDITOR_NOTE_RULES = [
  [/\s*统一发布口径：\s*如需了解灵动云是否支持 Clash 或获取相关订阅信息，请联系灵动云官方客服，咨询最新服务安排。/g, ''],
  [/跨博客编辑规则：[\s\S]*?均应采用上述口径。/g, '旧资料里的申请门槛、指定套餐资格、固定金额限制和发放时限，都不代表现行政策。'],
  [/两种口径并存，公开页面采用较新口径时必须标注来源，最终以账户显示为准/g, '两种口径并存，最终以账户显示为准'],
  [/发布时分别保留“套餐标注SS”和“历史节点记录VLESS”，不声称所有节点都支持双协议。/g, '“套餐标注SS”和“历史节点记录VLESS”是两条分开的记录，不代表所有节点都支持两种协议。'],
  [/\s*发布体验文章须注明地区及实际测试日期。/g, ''],
  [/不能将旧下载步骤或共享账号写成当前统一政策。/g, '旧的下载步骤或共享账号不代表当前政策。'],
  [/\s*后续收集用户反馈应保留日期、来源、使用档位、网络环境、授权及正负面样本，不选择性删除真实差评。/g, ''],
  [/明确披露，独立区分测试和推荐/g, '把推荐顺序与测试结果分开看'],
  [/用户提供的原始推广入口：访问；本轮根域访问结果：/g, '本站使用的推广入口；整理档案时访问根域的结果：'],
  [/用户本轮链接（2026-11-28，指定AFF）/g, '本站使用的推广链接（2026-11-28）'],
  [/\s*未来更新时应保留历史版本、记录实际结算日期及来源；如发现冲突先标记差异，不能用推测覆盖。/g, ''],
  [/2026-11-28迁移说明：\s*复用2026-11-27历史档案并映射到灵动云V2\.2结构；推广链接已更新，旧档中的检索时间和测试限制仍有效。/g, '2026-11-28 沿用 11-27 整理的历史档案，检索时间和测试限制不变。'],
  [/品牌映射基于外部资料及指定推广域名含shandianshu，不能误写为其他同名服务/g, '品牌对应关系依据外部资料和推广域名（含 shandianshu）判断，请与其他同名服务区分'],
  // 原档第 07–18 号的“编辑展示名次”比目录序号小 1（飞V、浪网同为 6），与榜单名次对不上，页面只留结论、不印数字
  [/编辑名次\s*\d+\s*不等于质量排名/g, '编辑名次不等于质量排名'],
  [/无配置文件证据时不增加SS、VLESS、Trojan或VMess的支持承诺/g, '没有配置文件可以核对，除已记录的线索外，本站不另写支持哪些协议'],
  [/平台支持只采用“专项档案记录”中有来源的宣传或测试，Netflix、Disney\+、YouTube需区分能打开、能播放、地区及画质。没有实测不标为已解锁/g, 'Netflix、Disney+、YouTube 要分开看能否打开、能否播放、地区和画质。本站没有实测，不标为已解锁；档案没有记录流媒体支持情况'],
  [/只引用“专项档案记录”中有出处的声明；没有本次ChatGPT、Claude或Gemini功能测试/g, '本站没有 ChatGPT、Claude 或 Gemini 的功能测试记录，档案也没有记录这些平台能否使用'],
  [/不得从缺乏证据推断停运或可靠/g, '缺乏证据时，既不能说它停运，也不能说它可靠'],
  [/无本次任务完成测试/g, '没有功能测试记录'],
  [/不限时包600GB与1000GB冲突，不能取较高值承诺/g, '不限时包有600GB与1000GB两种记录，待核实'],
  [/则¥1\.414\/GB。不得混用。/g, '则¥1.414/GB，两种算法不能混用。'],
  [/不得默认与其他优惠叠加/g, '不要默认可以与其他优惠叠加'],
  [/不得保证绕过地区限制、注册成功或账号不受风控/g, '能连通不代表可以绕过地区限制，也不保证注册成功或账号不受风控'],
  [/不能声称降低所有游戏延迟或保证跨区商店可用/g, '本页不表示它能降低所有游戏的延迟，也不保证跨区商店可用'],
  [/未取得同口径多日样本前不宣称全天稳定/g, '没有同口径的多日样本，不能说明全天稳定'],
  [/历史数量不应作为当前覆盖宣传/g, '历史数量不代表当前覆盖'],
  [/协议、订阅格式和软件兼容性应分开记录/g, '协议、订阅格式和软件兼容性要分开看'],
  [/因此不制造用户姓名、五星评论、满意率或所谓真实口碑截图/g, '因此本页不写用户姓名、五星评论、满意率或口碑截图'],
  [/因此不制作虚构好评、星级、满意率或用户引语/g, '因此本页不写好评、星级、满意率或用户引语'],
  [/不制作虚构星级、好评、引语或满意度/g, '本页不写星级、好评、引语或满意度'],
  [/专项研究方向为/g, '选择前可重点核对'],
  [/不公开用户订阅凭证/g, '不要公开自己的订阅凭证'],
  [/记录下载\/上传速率时必须注明Mbps或MB\/s，禁止估算峰值/g, '对照速度时先看清单位，1 MB/s 等于 8 Mbps'],
  [/未录入可靠价格；不宣称存在或不存在/g, '档案没有可靠的价格记录，有没有这类套餐以当期套餐页为准'],
  [/无不限时包的公开说法与通用宣传不一致，不宣称有/g, '公开资料称没有不限时包，与通用宣传的说法不一致，本页没有列出'],
  [/VIP旧版和新轻享系列不得合并/g, 'VIP旧版与新轻享系列是两套套餐，本页分开列出'],
  [/暂按较小值列，必须保留差异/g, '本页暂按较小值列出，另一个数值写在备注里'],
  [/GSY888另有公开记录，用户早期指定AMM，两者未试券/g, '优惠码有两个记录：本站早期收录的AMM，以及公开资料里的GSY888，两者都未试券'],
  [/\s*评价内容可按时间、设备、付费档、问题经过与可验证证据归档。/g, ''],
  [/<p>\s*<\/p>/g, ''],
  [/。；/g, '；'],
];

// 第 19–34 号原档的“客户服务”只写了引用规则；专项资料里记到客服的，换成实际记录
const SUPPORT_RECORDS = [
  [/订阅链接据称联系客服10:00–22:00/, '第三方资料称，订阅链接要在 10:00–22:00 联系客服取得，未独立核实。'],
  [/免费试用需客服/, '第三方资料称，免费试用需联系客服，未独立核实；没有记录客服时间。'],
  [/第三方订阅联系客服/, '第三方资料称，第三方订阅需联系客服，未独立核实；没有记录客服时间。'],
];

// 专项资料里有没有写到第三方订阅、品牌客户端
const SUB_RECORD = /订阅|Clash|Shadowrocket/;
const CLIENT_RECORD = /客户端|Nextin|兼容政策/;

// 原档这四章以“Windows：”等开头，品牌页已经有同样的标签，去掉一份
const stripOsLabel = (text) => text.replace(/^(?:Windows|macOS|Android|iOS)：\s*/, '');

// 依次套用两组规则：先换章号，再处理写给编辑的句子
function localizeForReaders(value) {
  if (typeof value === 'string') return [...CHAPTER_REF_RULES, ...EDITOR_NOTE_RULES].reduce((s, [re, to]) => s.replace(re, to), value);
  if (Array.isArray(value)) return value.map(localizeForReaders);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeForReaders(v)]));
  }
  return value;
}

function parseBulletOrParagraphs(raw) {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const bullets = lines.filter((l) => l.startsWith('- ')).map((l) => cleanMdInline(l.slice(2)));
  if (bullets.length > 0) return bullets;
  return raw
    .split(/\r?\n\r?\n/)
    .map((p) => cleanMdInline(p))
    .filter((p) => p.length > 4 && !p.startsWith('|'));
}

const files = fs
  .readdirSync(RAW_DIR)
  .filter((f) => f.endsWith('.md'))
  .sort();

if (files.length !== 34) {
  throw new Error(`Expected 34 raw MD files in content/airports/raw, found ${files.length}`);
}

const airports = [];

for (const file of files) {
  const fullPath = path.join(RAW_DIR, file);
  const content = fs.readFileSync(fullPath, 'utf8');
  const fm = parseFrontmatter(content);
  const ch = getChapters(content);

  const brandId = fm.brand_id;
  const brandName = fm.brand_name;
  const brandNameEn = fm.brand_name_en || brandName;
  const editorOrder = Number(fm.editor_order);
  const affiliateUrl = fm.affiliate_url;

  if (EXPECTED_AFF[brandId] !== affiliateUrl) {
    throw new Error(`Affiliate URL mismatch for ${brandId}: expected ${EXPECTED_AFF[brandId]}, got ${affiliateUrl}`);
  }

  const couponMeta = COUPON_SUMMARY[brandId];
  const planTables = parseMarkdownTables(ch[3]?.raw || '');
  const plans = (planTables[0]?.rows || []).map((r) => parsePlanRow(r, brandId, couponMeta.code));

  // 入门月付：先取口径清楚的常规档；没有时取口径清楚的旧记录并注明（一翻云档案第32章即以轻享版旧记录作答），最后才用口径不明的档位
  const allMonthlyPlans = plans.filter((p) => p.cycle === '月付' && !p.isCustom && p.price !== null);
  const clearMonthlyPlans = allMonthlyPlans.filter((p) => !isResetUnknown(p.quotaRaw) && !p.quotaRaw.includes('冲突'));
  const currentMonthlyPlans = clearMonthlyPlans.filter((p) => !p.isHistoricalAlt);
  const entryMonthly =
    (currentMonthlyPlans.length ? currentMonthlyPlans : clearMonthlyPlans.length ? clearMonthlyPlans : allMonthlyPlans).sort(
      (a, b) => a.price - b.price
    )[0] || null;
  // 入门价旁的说明：旧记录、试用或限时档、以及档案写明的另一条记录
  const entryKind = !entryMonthly
    ? ''
    : /试用/.test(entryMonthly.name)
      ? '付费试用档'
      : /限时体验/.test(entryMonthly.name)
        ? '限时体验档'
        : /限时/.test(entryMonthly.name)
          ? '限时档'
          : '';
  const entryRemark = entryMonthly
    ? [entryMonthly.isHistoricalAlt && '旧记录', entryKind, entryMonthly.planNote && `${entryMonthly.planNote}，待核实`].filter(Boolean).join('，')
    : '';

  const annualPlans = plans.filter((p) => p.cycle === '年付' && p.price !== null).sort((a, b) => a.price - b.price);
  const entryAnnual = annualPlans[0] || null;
  // 最低年付价对应多条额度记录时（Sogo云 98 元有 60GB 与 30GB 两条）全部写出，不取其一
  const annualTies = entryAnnual ? annualPlans.filter((p) => p.price === entryAnnual.price) : [];
  const annualQuotas = [...new Set(annualTies.map((p) => p.quotaDisplay))];
  const entryAnnualQuotaDisplay =
    annualQuotas.length > 1
      ? `${annualQuotas.map((q) => q.replace(/（.+）$/, '')).join(' 或 ')}${annualQuotas[0].match(/（.+）$/)?.[0] ?? ''}`
      : annualQuotas[0] || '';
  const annualRefreshUnclear = annualTies.some((p) => /冲突|差异/.test(p.quotaRaw) || isResetUnknown(p.quotaRaw));

  const validMonthlyQuotas = plans
    .filter((p) => p.cycle !== '一次性' && !p.isCustom && p.quotaGb !== null && !isResetUnknown(p.quotaRaw))
    .map((p) => p.quotaGb);
  const maxMonthlyQuotaGb = validMonthlyQuotas.length ? Math.max(...validMonthlyQuotas) : null;

  const validUnitCosts = plans
    .filter((p) => !p.isHistoricalAlt && !p.isCustom && !p.planNote && p.cycle !== '一次性' && p.numericCostPerGb !== null)
    .map((p) => p.numericCostPerGb);
  const minCostPerGb = validUnitCosts.length ? Math.min(...validUnitCosts) : null;

  const cyclesAvailable = Array.from(new Set(plans.map((p) => p.cycle)));
  const lineInfo = summarizeLines(brandId, ch[2]?.raw || '', ch[8]?.raw || '');
  const protoInfo = summarizeProtocols(ch[2]?.raw || '', ch[8]?.raw || '', ch[10]?.raw || '');
  const nodeInfo = summarizeNodes(brandId, ch[2]?.raw || '', ch[9]?.raw || '');
  const testInfo = summarizeSpeedAndLatency(brandId, ch[2]?.raw || '', ch[11]?.raw || '', ch[12]?.raw || '', ch[13]?.raw || '');
  const specialNotes = extractSpecialNotes(ch[2]?.raw || '');
  const faqs = parseFaqs(ch[32]?.raw || '');
  const conflictClause = cleanMdInline((ch[3]?.raw || '').match(/\*\*差异与限制：\*\*\s*([^。；]+)/)?.[1] || '');
  // 原档这几题只写“见第NN章”。改用本页已有的档案数据直接作答，页面与 FAQPage 结构化数据同步
  for (const f of faqs) {
    if (/^参见第08章/.test(f.answer)) f.answer = `资料摘要：${lineInfo.summary}。来源说明见本页“线路资料”，不把专线宣传当性能认证。`;
    else if (/^第09章/.test(f.answer)) f.answer = `${nodeInfo.summary}。${/以面板为准/.test(nodeInfo.summary) ? '' : '实时覆盖以账户为准。'}`;
    else if (/^第11章/.test(f.answer)) f.answer = testInfo.speedSummary;
    // 第 21 章只写“见第 02 章”、第 02 章又没提到订阅的品牌，直接作答，与“Clash / 第三方订阅”一项一致
    else if (/^以第21章/.test(f.answer) && /第02章/.test(ch[21]?.raw || '') && !SUB_RECORD.test(specialNotes))
      f.answer = '档案没有记录能否使用 Clash 等第三方订阅，以服务商现行客服说明为准。';
    else if (/^本轮指定推广入口/.test(f.answer)) f.answer = '可从本页的指定推广入口注册，本站可能因此获得佣金；注册前请核对跳转域名与实际订单。';
    else if (/最低月付/.test(f.question)) {
      // 这一档另有不同记录的，和入门价一样写明，不只给一个数字
      const asked = plans.find((p) => p.cycle === '月付' && p.planNote && f.answer.startsWith(`${p.name}：`));
      if (asked) f.answer = f.answer.replace('（历史参考）', `（历史参考；${asked.planNote}，待核实）`);
      // 最低的一档是旧记录或来源冲突时，入门参考取的是另一档：两条都写，免得读者看到两个数字却不知道原因
      else if (entryMonthly && plans.some((p) => p.cycle === '月付' && f.answer.startsWith(`${p.name}：`)) && !f.answer.startsWith(`${entryMonthly.name}：`))
        f.answer = `${f.answer.replace(/。$/, '')}。本页的入门参考不采用旧记录或来源冲突的档位，取的是${entryMonthly.name}：${entryMonthly.price.toFixed(2)}元/月，${entryMonthly.quotaDisplay}${entryRemark ? `（${entryRemark}）` : ''}。`;
    } else if (/有年付吗|有一次性/.test(f.question)) {
      const cycle = /年付/.test(f.question) ? '年付' : '一次性';
      const parts = f.answer.split('；');
      const notes = parts.map((part) => plans.find((p) => p.cycle === cycle && p.planNote && part.includes(`${p.name} `))?.planNote);
      f.answer =
        parts.length > 1 && notes[0] && notes.every((n) => n === notes[0])
          ? `${f.answer}（${notes[0]}，以上均待核实）`
          : parts.map((part, i) => (notes[i] ? `${part}（${notes[i]}，待核实）` : part)).join('；');
    } else if (/^历史标识 /.test(f.answer) && !couponMeta.note.startsWith('历史活动标识，未试券')) {
      // 档案另有适用范围或第二个标识的，答案与本页“历史优惠码”一节一致
      f.answer = `历史标识 ${couponMeta.code}；${couponMeta.note.replace(/^历史活动标识；/, '')}。`;
    }
    // “见说明”离开套餐表就没有着落（FAQ 还会单独进入结构化数据），直接写出档案记录的冲突
    if (conflictClause)
      f.answer = f.answer
        .replace('（来源冲突，见说明）（历史参考）', `（历史参考；待核实：${conflictClause}）`)
        .replace('（来源冲突，见说明）', `（待核实：${conflictClause}）`);
    // 原档把别名一律写在括号里，别名与品牌名相同时会变成“极连云（极连云）”
    f.answer = f.answer
      .replace(/([\u4e00-\u9fa5A-Za-z0-9]{2,12})（\1）/g, '$1')
      .replace(/(([\u4e00-\u9fa5A-Za-z0-9]{2,10})（([^（）]{2,12})）)（(?:\2|\3)）/g, '$1')
      .replace(/（([^（）]{2,12})（(面板别名|相关公开名称)）\s*）/g, '（$2：$1）');
  }

  const introParagraphs = (ch[2]?.raw || '')
    .split(/\r?\n\r?\n/)
    .map((p) => cleanMdInline(p))
    .filter(Boolean);

  const clientRecord = specialNotes.match(/[^。；]*(?:客户端|订阅|Clash|Shadowrocket|Nextin|兼容政策)[^。；]*/)?.[0];
  // 记录里一口气列了线路、节点、付款等多项的，客户端一栏只留客户端和订阅
  const clientOnly = clientRecord?.includes('、')
    ? `${clientRecord.split('、')[0].replace(/称[^称]*$/, '')}提到${clientRecord.split('、').filter((s) => /客户端/.test(s) || SUB_RECORD.test(s)).join('、')}`
    : clientRecord;
  const clientSummary =
    brandId === 'lingdongyun'
      ? '公开资料列有 Windows / macOS / Android 官方客户端，iOS 提及 Nextin（需客服确认）；关于 Clash 及第三方订阅的最新服务情报，请通过灵动云官方客服渠道咨询。'
      : clientRecord
        ? `${clientOnly}；安装与订阅格式以账户最新帮助中心为准。`
        : `${cleanMdInline(ch[21]?.raw || '')
            .split('。')[0]
            .replace(/^Clash、Clash Meta等第三方订阅资格以第02章.+$/, '档案没有记录客户端或订阅格式，能否使用 Clash 等第三方客户端以当前客服答复为准')}${/第三方订阅和官方客户端说法冲突/.test(ch[21]?.raw || '') ? '；第三方订阅和官方客户端说法冲突' : ''}；Windows / macOS / Android / iOS 安装包与签名需在账户后台核对。`;
  // 第 10、13 章也让读者去看第 02 章；第 02 章没写到协议或晚高峰的品牌，直接说明没有记录
  if (/^未公开具体协议/.test(protoInfo.summary) && !CLIENT_RECORD.test(specialNotes)) {
    protoInfo.detail = protoInfo.detail
      .replace('已发现的协议或客户端口径见第02章。', '档案没有记录协议或客户端口径。')
      .replace('无配置文件证据时不增加SS、VLESS、Trojan或VMess的支持承诺', '没有配置文件可以核对，本站不写支持哪些协议');
  }
  if (!/历史晚高峰|与晚高峰共/.test(specialNotes)) {
    testInfo.peakSummary = testInfo.peakSummary.replace('；以第02章明确的历史记录为限，', '，档案也没有晚高峰记录；');
  }
  // 第 17–21 章让读者去看第 02 章的客户端说明；第 02 章没写的品牌，直接说明没有记录
  // 02–18 号第 17–20 章的第二段四章相同，页面在系统清单里只印一次；首句与上方客户端说明重复，去掉
  const platformParas = (n) => (ch[n]?.raw || '').split(/\r?\n\r?\n/).map((p) => p.trim()).filter(Boolean);
  const sharedPlatformParas = platformParas(17).filter((p) => [18, 19, 20].every((n) => platformParas(n).includes(p)));
  const platformNote = cleanMdInline(sharedPlatformParas.join('\n\n'))
    .replace(`${cleanMdInline(ch[21]?.raw || '').split('。')[0]}。`, '')
    .trim();
  const clientChapter = (n) => {
    let text = stripOsLabel(cleanMdInline(platformParas(n).filter((p) => !sharedPlatformParas.includes(p)).join('\n\n')));
    // 02–18 号第 21 章夹着价格和优惠码备注（套餐表与流量规则另有），只留提到订阅或客户端的分句
    if (n === 21) {
      text = text.replace(
        /^([^。]*。)([\s\S]*?)\s*(?=订阅资格、获取渠道和格式)/,
        (_, head, notes) => head + (notes.match(/[^。；]*(?:订阅|客户端)[^。；]*[。；]/g) || []).join('')
      );
    }
    // 写到订阅格式（如“通用订阅”）不等于有品牌客户端，写到客户端也不等于能用第三方订阅，分开判断
    if ((n === 21 ? SUB_RECORD : CLIENT_RECORD).test(specialNotes)) return text;
    return text
      .replace(/^已发现的品牌客户端说明见第02章/, '档案没有记录品牌客户端')
      .replace(/^Clash、Clash Meta等第三方订阅资格以第02章有来源的历史说明及当前客服答复为准/, '档案没有记录能否使用Clash、Clash Meta等第三方订阅，以当前客服答复为准');
  };

  // 19–34 号第22、25章开头是写给编辑的规则，不给读者看；换成该档案专项资料里实际记到的内容
  const deviceRecord = /不限设备|设备不限/.test(specialNotes)
    ? '第三方资料称不限设备，未独立核实；'
    : /多设备/.test(specialNotes)
      ? '第三方资料提到多设备，没有写明数量；'
      : /设备字段未设置/.test(specialNotes)
        ? '部分来源没有填写设备数，不能理解为不限设备；'
        : '档案没有写明设备数；';
  const deviceSummary = cleanMdInline((ch[22]?.raw || '').split(/\r?\n\r?\n/)[0] || '')
    // 02–18 号第 22 章夹着价格和优惠码备注（套餐表与流量规则另有），设备一栏只留提到设备的分句
    .replace(
      /^(本轮未读取完整现行设备数条款。)([\s\S]*?)\s*(?=设备安装数、)/,
      (_, head, notes) => head + (notes.match(/[^。；]*设备[^。；]*[。；]/g) || []).join('')
    )
    .replace('设备政策仅可采用第02章有明确来源的描述；', deviceRecord)
    .replace('未给出数值的品牌不宣称不限设备。', '');
  const refundSummary = cleanMdInline((ch[25]?.raw || '').split(/\r?\n\r?\n/)[0] || '').replace(
    '若第02章提及退款限制，应保留原有条件和日期。',
    /拒绝退款/.test(specialNotes) ? '第三方资料转述的公开说明写有“拒绝退款”，未独立核实。' : ''
  );
  const supportRecord = SUPPORT_RECORDS.find(([re]) => re.test(specialNotes))?.[1] || '档案没有记录客服时间。';
  const supportSummary = cleanMdInline((ch[24]?.raw || '').split(/\r?\n\r?\n/)[0] || '').replace(
    '使用账户内工单或客服渠道；仅在第02章有来源时引用服务时间。',
    `，使用账户内的工单或客服渠道。${supportRecord}`
  );
  const paymentSummary = cleanMdInline((ch[23]?.raw || '').split(/\r?\n\r?\n/)[0] || '').replace(
    '仅采用第02章明确提及的历史支付渠道；当前结算页决定可用方式，本次没有实际付款。',
    `${/支付宝\/微信\/USDT/.test(specialNotes) ? '第三方资料提到支付宝、微信和 USDT，未独立核实；' : '档案没有记录支付渠道；'}可用方式以当前结算页为准，本站没有实际付款。`
  );

  const targetTable = parseMarkdownTables(ch[28]?.raw || '');
  const targetUsersList =
    targetTable.length > 0
      ? targetTable[0].rows.map((r) => `${r.cols[0]}：候选 ${r.cols[1]}（${r.cols[2]}）`)
      : parseBulletOrParagraphs(ch[28]?.raw || '');

  const riskTable = parseMarkdownTables(ch[31]?.raw || '');
  const riskList =
    riskTable.length > 0
      ? riskTable[0].rows.map((r) => `${r.cols[0]}：${r.cols[1]}（建议：${r.cols[2]}）`)
      : parseBulletOrParagraphs(ch[31]?.raw || '');

  const sourceTable = parseMarkdownTables(ch[36]?.raw || '');
  const sourcesList =
    sourceTable.length > 0
      ? sourceTable[0].rows.map((r) => `${r.cols[0]} ${cleanMdInline(r.cols[1])}（${cleanMdInline(r.cols[2])}）`)
      : (ch[36]?.raw || '')
          .split(/\r?\n/)
          .filter((l) => l.trim().startsWith('- '))
          .map((l) => cleanMdInline(l.trim().slice(2)));

  // Unique SEO metadata per brand (strictly unique Title, Description, H1 for all 34 brands)
  const entryPriceLabel = entryMonthly
    ? `月付历史参考¥${entryMonthly.price}，${entryMonthly.quotaDisplay}${entryRemark ? `，${entryRemark}` : ''}`
    : '公开历史套餐记录';
  const annualLabel = entryAnnual
    ? `；年付档折月${(entryAnnual.price / 12).toFixed(2)}元${annualRefreshUnclear ? '，流量刷新口径待核实' : ''}`
    : '';
  // 描述里的线路一项：没有架构资料时写明未公开，多条线路只括注一次“资料转述”
  const lineTopic =
    lineInfo.summary === '未公开原始线路架构'
      ? '线路资料（架构未公开）'
      : /^[A-Z]+（资料转述）( \/ [A-Z]+（资料转述）)*$/.test(lineInfo.summary)
        ? `${lineInfo.summary.replace(/（资料转述）/g, '').replace(/ \/ /g, '/')}线路（资料转述）`
        : lineInfo.summary;
  const seoTitle = `${brandName}怎么样？2027套餐价格、线路节点与风险评估档案 - 机场推荐`;
  // 别名与品牌名相同或已写在品牌名里时，不再重复括注；“闪电鼠（面板别名）”改写成“面板别名：闪电鼠”，避免括号套括号
  const aliasParts = brandNameEn.match(/^(.+?)（(.+)）$/);
  const nameLabel =
    brandNameEn === brandName || brandName.includes(`（${brandNameEn}）`) || brandName.startsWith(`${brandNameEn}（`)
      ? brandName
      : `${brandName}（${aliasParts ? `${aliasParts[2]}：${aliasParts[1]}` : brandNameEn}）`;
  const seoDescription = `${nameLabel}2027资料档案：收录${plans.length}条历史套餐报价（${entryPriceLabel}${annualLabel}），梳理流量重置规则、${lineTopic}、客户端兼容、退款风险与20个常见问题。`;
  const h1 = `${nameLabel}品牌资料档案与套餐评估`;

  airports.push({
    editorOrder,
    orderCode: String(editorOrder).padStart(2, '0'),
    brandId,
    slug: brandId,
    url: `/brands/${brandId}/`,
    rawFile: file,
    brandName,
    brandNameEn,
    nameLabel,
    schemaVersion: fm.schema_version,
    revision: fm.revision,
    reviewStatus: fm.review_status,
    reviewStatusBasis: fm.review_status_basis || '公开/历史资料结构化整理，未登录当期结算后台独立复核',
    reviewDate: fm.review_date,
    updatedAt: fm.updated_at,
    currency: fm.currency,
    priceStatus: fm.price_status,
    affiliateUrl,
    seoTitle,
    seoDescription,
    h1,
    intro: introParagraphs[0] || '',
    // 第 19–34 号原档第二段就是专项资料，品牌页已单独列在“专项档案记录”，不再当作“品牌定位”重复一遍
    positioning: (introParagraphs.slice(1).find((p) => !p.startsWith('品牌专项资料')) || '').replace(/^编辑定位：/, ''),
    specialNotes: extractSpecialNotes(ch[2]?.raw || ''),
    planCount: plans.length,
    cyclesAvailable,
    hasMonthly: cyclesAvailable.includes('月付'),
    hasQuarterly: cyclesAvailable.includes('季付'),
    hasSemiAnnual: cyclesAvailable.includes('半年付'),
    hasAnnual: cyclesAvailable.includes('年付'),
    hasOneTime: cyclesAvailable.includes('一次性'),
    entryMonthlyPrice: entryMonthly ? entryMonthly.price : null,
    entryMonthlyDisplay: entryMonthly
      ? `¥${entryMonthly.price.toFixed(2)} / ${entryMonthly.quotaDisplay}${entryRemark ? `（${entryRemark}）` : ''}`
      : '无独立月付记录',
    entryAnnualPrice: entryAnnual ? entryAnnual.price : null,
    entryAnnualMonthlyAvg: entryAnnual ? Number((entryAnnual.price / 12).toFixed(2)) : null,
    entryAnnualDisplay: entryAnnual
      ? `¥${entryAnnual.price.toFixed(2)}/年（折月¥${(entryAnnual.price / 12).toFixed(2)}，${entryAnnualQuotaDisplay.replace(/（(.+)）$/, '，$1')}）`
      : '无公开年付记录',
    entryAnnualQuotaDisplay,
    annualRefreshUnclear,
    maxMonthlyQuotaGb,
    minCostPerGb: minCostPerGb !== null ? Number(minCostPerGb.toFixed(3)) : null,
    minCostPerGbDisplay: minCostPerGb !== null ? `¥${minCostPerGb.toFixed(3)}/GB` : '待核实',
    plans,
    trafficRulesText: cleanMdInline(ch[4]?.raw || ''),
    trafficRulesHtml: renderMarkdownToHtml(ch[4]?.raw || ''),
    billingCyclesText: cleanMdInline(ch[5]?.raw || ''),
    billingCyclesHtml: renderMarkdownToHtml(ch[5]?.raw || ''),
    couponCode: couponMeta.code,
    couponNote: couponMeta.note,
    couponDetailText: cleanMdInline(ch[6]?.raw || ''),
    couponDetailHtml: renderMarkdownToHtml(ch[6]?.raw || ''),
    valueAnalysisText: cleanMdInline(ch[7]?.raw || ''),
    valueAnalysisHtml: renderMarkdownToHtml(ch[7]?.raw || ''),
    lineInfo,
    nodeInfo,
    protoInfo,
    testInfo,
    streamingText: cleanMdInline(ch[14]?.raw || ''),
    streamingHtml: renderMarkdownToHtml(ch[14]?.raw || ''),
    aiText: cleanMdInline(ch[15]?.raw || ''),
    aiHtml: renderMarkdownToHtml(ch[15]?.raw || ''),
    gamingText: cleanMdInline(ch[16]?.raw || ''),
    gamingHtml: renderMarkdownToHtml(ch[16]?.raw || ''),
    windowsText: clientChapter(17),
    macosText: clientChapter(18),
    androidText: clientChapter(19),
    iosText: clientChapter(20),
    platformNote,
    clashText: clientChapter(21),
    clientSummary,
    deviceSummary,
    paymentSummary,
    supportSummary,
    refundSummary,
    pros: parseBulletOrParagraphs(ch[26]?.raw || ''),
    cons: parseBulletOrParagraphs(ch[27]?.raw || ''),
    // 02–18 号的“风险说明”重复了“不足”与“适用场景”里的整段，页面各印一次
    targetUsers: targetUsersList.filter((u) => !riskList.includes(u)),
    buyingAdvice: cleanMdInline(ch[29]?.raw || ''),
    buyingAdviceHtml: renderMarkdownToHtml(ch[29]?.raw || ''),
    userFeedbackNote: cleanMdInline(ch[30]?.raw || ''),
    userFeedbackHtml: renderMarkdownToHtml(ch[30]?.raw || ''),
    riskNotes: riskList.filter((r) => !parseBulletOrParagraphs(ch[27]?.raw || '').includes(r)),
    faqs,
    sourcesList,
    sourcesRawSummary: cleanMdInline(
      (ch[36]?.raw || '')
        .split('###')[0]
        .split(/\r?\n/)
        .filter((l) => !/^(\||- )/.test(l.trim()))
        .join(' ')
    ),
  });
}

const unusedNotes = Object.entries(PLAN_NOTES).flatMap(([id, m]) => Object.keys(m).map((k) => `${id}/${k}`)).filter((k) => !planNoteKeysUsed.has(k));
if (unusedNotes.length) throw new Error(`PLAN_NOTES 里的套餐名在档案套餐表中找不到：${unusedNotes.join('、')}`);

airports.sort((a, b) => a.editorOrder - b.editorOrder);
airports.forEach((a, i) => {
  airports[i] = localizeForReaders(a);
});
const danglingRef = JSON.stringify(airports).match(/.{0,24}第\s*\d+(?:\s*[、–-]\s*\d+)*\s*章.{0,24}/);
if (danglingRef) throw new Error(`页面数据里仍有原始档案章号，请补充 CHAPTER_REF_RULES：${danglingRef[0]}`);
const editorNote = JSON.stringify(airports).match(/.{0,24}(?:跨博客|所有博客|发布口径|编辑规则|迁移说明|未来更新时应|编辑名次\s*\d|应保留原有条件|政策仅可采用|引用服务时间|仅采用“专项|只引用“专项|支持承诺|不得合并|必须保留|用户早期|不得保证|不得混用|不能声称|不能取较高|不宣称全天|必须注明|不应作为当前|专项研究方向|来源[：:]\s*(?:"|。|<)).{0,24}/);
if (editorNote) throw new Error(`页面数据里仍有写给编辑的内部说明，请补充 EDITOR_NOTE_RULES：${editorNote[0]}`);

// Build 7-dimension Editorial Evidence Assessment & 5 Curated Rankings
// Strictly NO fabricated performance scores; grades reflect archive documentation completeness & verifiable attributes
const DIMENSIONS = [
  { id: 'pricing_transparency', name: '价格与套餐透明度', weight: 15, desc: '套餐周期、整期实付、历史版本差异标注清晰度' },
  { id: 'plan_flexibility', name: '套餐灵活性', weight: 15, desc: '月付试用、长周期折扣梯度、轻量年付与容量包覆盖度' },
  { id: 'line_node_docs', name: '线路与节点资料', weight: 20, desc: '线路类型说明、可追溯节点地区记录与倍率说明透明度' },
  { id: 'stability_evidence', name: '稳定性测试证据', weight: 20, desc: '是否存在可归属的历史速度、延迟、满载抖动或时段快照记录' },
  { id: 'client_compatibility', name: '客户端与设备兼容', weight: 10, desc: '主流桌面与移动系统指引、官方客户端或第三方订阅边界说明' },
  { id: 'service_terms', name: '客服及服务条款', weight: 10, desc: '工单/在线客服说明、退款限制披露与计费刷新规则清晰度' },
  { id: 'risk_transparency', name: '资料更新与风险透明度', weight: 10, desc: '来源可追溯性、价格冲突披露及预付费风险提示完整度' },
];

function buildBrandEvaluation(b) {
  const hasConflict = b.plans.some((p) => p.resetRule.includes('差异') || p.isHistoricalAlt || p.planNote) || /冲突/.test(b.specialNotes);
  const hasUnknownReset = b.plans.some((p) => isResetUnknown(p.quotaRaw));
  const cycleCount = b.cyclesAvailable.length;
  let docCompleteness = '基础公开档案';
  if (b.brandId === 'lingdongyun') {
    docCompleteness = '较充实档案（V2.2，审核标记由委托方指定，未逐项核验）';
  } else if (b.planCount >= 14 && (b.testInfo.hasHistoricalTest || b.nodeInfo.regions.length >= 4)) {
    // 只写档案里实际有的线索：没有测速记录的品牌不写“测试”
    const clues = [b.nodeInfo.regions.length > 0 && '节点地区', b.testInfo.hasHistoricalTest && '测试'].filter(Boolean).join('、');
    docCompleteness = `较充实公开档案（含多周期报价与${clues}线索）`;
  } else if (b.planCount >= 8) {
    docCompleteness = '标准历史整理档案（以套餐结构记录为主）';
  } else {
    docCompleteness = '精简历史档案（报价条目较少，条款与测试资料不全）';
  }

  return {
    brandId: b.brandId,
    brandName: b.brandName,
    updatedAt: b.updatedAt,
    reviewStatus: b.reviewStatus,
    docCompleteness,
    eligibleForMainRanking: b.planCount >= 7 && (b.testInfo.hasHistoricalTest || cycleCount >= 3 || b.nodeInfo.regions.length >= 4),
    dimensions: {
      pricing_transparency: {
        status: hasConflict ? '含历史版本差异已标注' : hasUnknownReset ? '部分档位刷新口径待核实' : '历史价目结构清晰',
        evidence: `收录 ${b.planCount} 条历史价格记录，入门参考 ${b.entryMonthlyDisplay}${hasConflict ? '；档案已显式标注不同来源口径冲突' : ''}。`,
      },
      plan_flexibility: {
        status: cycleCount >= 4 ? '多周期梯度完整' : cycleCount >= 2 ? '覆盖基础周期' : '周期单一',
        evidence: `已记录付款周期：${b.cyclesAvailable.join('、')}；最高月流量参考 ${b.maxMonthlyQuotaGb ? `${b.maxMonthlyQuotaGb}GB` : '待核实'}。`,
      },
      line_node_docs: {
        status: b.nodeInfo.regions.length > 0 ? '具备历史地区线索' : '待后台面板核实',
        evidence: `线路资料：${b.lineInfo.summary}；节点资料：${b.nodeInfo.summary}。`,
      },
      stability_evidence: {
        status: b.testInfo.evidenceLevel,
        evidence: b.testInfo.speedSummary,
      },
      client_compatibility: {
        status: '需结合账户帮助核对',
        evidence: b.clientSummary,
      },
      service_terms: {
        status: '未取得完整合同级SLA',
        evidence: b.refundSummary,
      },
      risk_transparency: {
        status: '已附风险提示与来源',
        evidence: `更新日期 ${b.updatedAt}，保留 ${b.sourcesList.length} 项可追溯资料来源与预付风险说明。`,
      },
    },
  };
}

const brandEvaluations = airports.map(buildBrandEvaluation);
const byId = Object.fromEntries(airports.map((a) => [a.brandId, a]));
const evalById = Object.fromEntries(brandEvaluations.map((e) => [e.brandId, e]));

function makeRankItem(rank, brandId, reason, limitation, scenarioFit) {
  const b = byId[brandId];
  const ev = evalById[brandId];
  return {
    rank,
    brandId,
    brandName: b.brandName,
    brandNameEn: b.brandNameEn,
    nameLabel: b.nameLabel,
    url: b.url,
    affiliateUrl: b.affiliateUrl,
    updatedAt: b.updatedAt,
    reviewStatus: b.reviewStatus,
    docCompleteness: ev.docCompleteness,
    evidenceStatus: b.testInfo.evidenceLevel,
    entryMonthlyDisplay: b.entryMonthlyDisplay,
    entryAnnualDisplay: b.entryAnnualDisplay,
    minCostPerGbDisplay: b.minCostPerGbDisplay,
    maxMonthlyQuotaGb: b.maxMonthlyQuotaGb,
    lineSummary: b.lineInfo.summary,
    nodeSummary: b.nodeInfo.summary,
    reason,
    limitation,
    scenarioFit,
  };
}

const RANKINGS = {
  overall: {
    id: 'overall',
    title: '2027 年度综合推荐榜',
    url: '/ranking/',
    updatedAt: '2026-12-26',
    basis: '列出已建档的全部34家品牌，顺序沿用资料库目录编号；原始档案注明，第02–18号的名次由资料委托方指定，不是性能测试结论。',
    method: '七个维度用来说明每份档案写了什么、缺了什么，权重不换算成总分，也不决定名次。报价较少或缺少测试线索的品牌同样列入，并在条目里注明。各品牌注册入口均为推广链接。',
    items: [
      makeRankItem(1, 'lingdongyun', '收录29条报价，四档月度套餐（100GB–1500GB）各有六种付款周期，另有年付穿云与一次性总量包；测试资料有2026-10-21五地区57节点面板截图、10-23四地区测速，以及站长提供的60节点延迟图（2026-11-29）。', '2026-11-10日本节点截图上传仅2.17Mbps、抖动121.6ms；穿云年付70GB有“每月刷新”和“全年总量”两种口径，待核实；Clash及第三方订阅需先问官方客服；缺少多运营商连续晚高峰测试。', '想按预算和容量逐档比较、习惯使用官方客户端的用户'),
      makeRankItem(2, 'twilight', '常规月付四档：基础版20元/120GB、标准版40元/240GB、旗舰版100元/700GB、至尊版180元/1500GB；年付轻量版整年109元，折月约9.08元（非月付价）；另有150GB、400GB、800GB三种一次性总量包。', '外部60节点快照与其他品牌重合，不予采信；站长提供的节点图测于凌晨01:00–02:00，不能外推晚高峰；年付轻量版70GB有每月与全年两种说法，待核实。', '月用量120GB–700GB、看重整数价位，或想备一份总量包的用户'),
      makeRankItem(3, 'breezenet', '月付三档：乘风27元/200GB（10月记录）、破风57元/500GB、御风127元/1200GB，最低约¥0.106/GB；年付清风137元（每月100GB），另有270GB、570GB两种总量包；第三方资料标注IPLC，未独立验证。', '入门档10月记27元、11月记25元（均为200GB），以结算页为准；测速仅有2026-07-19傍晚的一份第三方快照；未取得现行退款条款。', '月用量200GB–500GB、愿意先用月付验证线路的用户'),
      makeRankItem(4, 'flycat', '月付四档从25元/150GB到150元/1000GB，另有学生版年付84元（每月50GB，折月7元）；测试资料有2026-08-11第三方62节点快照（香港RTT 16–26ms）和站长提供的19节点延迟图。', '两份节点记录都测于中午以前，不代表晚高峰；历史折扣码未试券；长周期预付前宜先用月付核对节点。', '偏好规整四档容量、打算用通用订阅并会先确认支持范围的用户'),
      makeRankItem(5, 'dalaoyun', '常规月付三档：初云·进阶版25元/150GB、凌云·基础版43元/300GB、御云·高级版73元/600GB（约¥0.122/GB）；年付活动包整年96元（每月60GB，折月8元）；10月结算页转述列有IEPL/IPLC，未独立验证。', '没有可归属的测速记录，也没有可靠的节点清单；福利版19.99元的额度有100GB、120GB两种记载，待核实；未取得现行退款条款。', '月用量150GB–600GB、看重单位流量价格并愿意先小额验证的用户'),
      makeRankItem(6, 'flyv', '常规月付四档，25元/150GB至190元/1800GB（约¥0.106/GB）；第三方截图转述标注IEPL，未独立验证；站长提供的节点延迟图含五个地区60个节点。', '测速与节点图都是单次记录，缺少晚高峰数据；大容量套餐付款前，宜先用基础月付档测试本地速度。', '月用量500GB–1800GB的大流量用户；多设备同时使用须先确认在线数规则'),
      makeRankItem(7, 'wavenet', '常规月付四档为30元/150GB、70元/400GB、120元/800GB、200元/2000GB，商业档理论单价约¥0.100/GB；11月第三方资料列有IPLC与BGP，未独立验证。', '各线路倍率没有公开完整表；测速仅有站长提供的2026-11-10香港单次截图，节点延迟图待补；付大额前先用低档核对倍率。', '月用量1000GB以上、以大文件下载为主的用户；大量上传或多设备共用须先确认'),
      makeRankItem(8, 'invisible', '常规月付四档为24元/144GB、48元/360GB、105元/750GB、185元/1600GB（约¥0.116/GB）；外部资料列有VLESS与IEPL，线路名称未独立验证。', '未见独立隐私审计；站长提供的测试都在中午以前，缺少晚高峰数据；年付80GB有每月与全年两种说法，待核实。', '月用量300GB–1600GB、以文件下载和素材传输为主的用户；视频会议须先自测'),
      makeRankItem(9, 'laddercloud', '常规月付四档，25元/125GB至190元/1600GB（约¥0.119/GB）；年付天梯随行整年89元（60GB口径待核实）；第三方资料列有自研客户端与通用订阅。', '外部60节点快照与其他品牌重复，不予采信；站长提供的49节点图只有下午的延迟数据；下载速度与晚高峰表现需自行小额测试。', '需要中大容量月度额度、会先确认客户端支持范围的用户'),
      makeRankItem(10, 'worryfree', '月付从舒心链接19元/100GB到忘忧链接117元/1000GB，另有年付MINI 79元（每月40GB，折月约6.58元）；第三方资料列有IPLC与VLESS，未独立验证。', '200GB与500GB档各有两种历史价格，待核实；外部评测未提供测速记录，退款与设备条款尚未读到原文。', '月用量100GB–200GB、想先试19元月付的用户'),
      makeRankItem(11, 'firefly', '月付四档，Lite 25元/150GB至Nova 150元/1000GB，单价以Blaze（85元/600GB）的¥0.142/GB最低；年付版整年96元（每月60GB）；第三方资料列有IPLC与VLESS，未独立验证。', '有资料库对套餐归属提出疑问，付款前须与当前面板核对；所查评测未提供独立测速，退款条款未取得完整原文。', '偏好四档简单月付、愿意先核对面板信息的用户'),
      makeRankItem(12, 'globalcloud', '月付从入门方案20元/120GB到商业方案180元/1500GB（¥0.120/GB），另有100GB、400GB、800GB三种一次性总量包；第三方档案载有28条Speedtest记录，本站未复测。', '第三方记录称美国部分结果偏慢；常规档的季付、半年付、年付没有完整实付金额；退款条款未取得完整原文。', '月用量120GB–700GB、主要用亚太节点的用户'),
      makeRankItem(13, 'civet', '月付两档：Small 25元/150GB、Big 45元/300GB，另有年付小包85元（每月45GB）；第三方有2026-08-11傍晚54节点快照，香港多数RTT 13–18ms。', '月付最高300GB；季付与部分年付档的刷新口径未公开，待核实；第三方订阅和官方客户端的说法互相冲突。', '月用量300GB以内的日常办公与轻中度用户'),
      makeRankItem(14, 'flashleap', '收录16条报价，月付从Flicker 24元/150GB到Warp 134元/1000GB，季付、半年付、年付也有报价；第三方资料列有IPLC，未独立验证。', '外部评测没有测速记录，也没有可确认的节点清单；300GB档未见年付报价；退款条款未取得完整原文。', '月用量150GB–1000GB、想比较周期价格的用户'),
      makeRankItem(15, 'kuajie', '月付四档从轻云Lite 20元/120GB到无界Infinity 130元/1800GB（¥0.072/GB），另有六条年付报价和一条一次性总量包记录。', '六条年付报价都没有写明额度按月还是按年刷新，待核实；线路与节点没有原始说明，退款条款未取得完整原文。', '月用量较大、愿意先用20元月付自测的用户'),
      makeRankItem(16, 'sogo', '收录14条报价，月付从15元/60GB到200元/1000GB，另有100GB至1000GB四种一次性总量包；第三方有一份傍晚快照，香港RTT约14–23ms。', '25元月付有120GB、150GB两种记录，98元年付有30GB、60GB两种记录，均待核实；通用订阅没有直接证据。', '轻度浏览查资料、会先核对当期额度的用户'),
      makeRankItem(17, 'u1s1', '月付从基础20元/120GB到尊享大户版180元/1500GB（¥0.120/GB）；第三方有2026-08-11 22:33晚间61节点快照，香港RTT 15–20ms。', '同一快照里日本RTT为194–200ms，单次快照不能代表长期表现；300GB档有38元、40元两种价格，年付60GB刷新口径未公开，均待核实。', '以香港节点日常浏览和办公为主的用户'),
      makeRankItem(18, 'v2yun', '月付五档从14.9元/100GB到119.9元/1000GB，年付限量款79.9元（每月45GB，折月约6.66元），另有100GB、200GB、500GB三种一次性总量包。', '限时14.9元档是否仍在售不明；年付100GB档刷新口径未公开，75GB档也需确认；没有可用于比较的独立测速。', '想用百元内年付或总量包低频备用的用户'),
      makeRankItem(19, 'xingdaomeng', '收录18条报价，月付从25元/150GB到130元/1000GB，年付小包96元（每月60GB）；第三方资料称约65个节点、12个地区，并标注IEPL，均为转述。', '2020年开始运营的说法没有核实；节点数量不是实时数据；没有独立测速。', '月用量150GB–1000GB、想比较付款周期的用户'),
      makeRankItem(20, 'lightspeed', '收录22条报价，月付从17元/110GB（旧记录）到130元/900GB，年付轻量版99元（每月59GB）；第三方有2026-08-11下午54节点快照，香港多数RTT 14–33ms。', '23元档有138GB、148GB两种记录，34元档有220GB、238GB两种记录，均待核实；快照测于14:32，不代表晚高峰，其中有一个201ms的离群节点。', '想比较月付到年付多种周期价格的用户'),
      makeRankItem(21, 'jilianyun', '收录22条报价，月付18元/100GB起，尊享1000GB档为122元；公开资料列有港、台、日、新、美、马等地区，并提到一份历史晚高峰快照，本站未复测。', '公开说明提及拒绝退款；500GB档月付有61元、65.5元两种记录，不限时包有600GB、1000GB两种记录，均待核实。', '想用18元月付起步、再按用量升级的用户'),
      makeRankItem(22, 'guangnianti', '收录18条报价，月付从18元/110GB到130元/900GB；公开档案载有白天与晚高峰共16条Speedtest历史记录，本站未复测。', '年付限时套餐（89元/50GB）的刷新口径不明，待核实；定制档的独立带宽与服务承诺需书面确认。', '月用量110GB–900GB、想参考分时段记录的用户'),
      makeRankItem(23, 'yuzhouyun', '收录29条报价，月付从25元/160GB到200元/1500GB，四档各有月付至三年付六种周期；11月第三方资料称有70多个节点，列有港、台、日、新、美、马、德。', '订阅链接据称要在10:00–22:00联系客服获取；节点数与线路名称均为转述，没有独立测速。', '月用量160GB–1500GB、想比较多种周期的用户'),
      makeRankItem(24, 'ermaoyun', '收录20条报价，月付从白猫20元/130GB到黑猫160元/850GB，季付、半年付、年付也有报价；11月第三方资料称IEPL、30天刷新，未独立验证。', '80元档有400GB、430GB两种记录，160元档有800GB、850GB两种记录，年付小包60GB刷新口径不明，均待核实；档案里没有测速记录。', '月用量130GB–230GB、想先用月付试用的用户'),
      makeRankItem(25, 'yifanyun', '收录28条报价；轻享系列旧记录为20元/150GB、35元/350GB、55元/600GB，另有VIP旧版多周期报价；第三方资料称IEPL并支持通用订阅，未独立验证。', 'VIP旧版与轻享系列不能合并比较；VIP各档和98元年付的刷新口径不明，待核实，不计算每GB单价。', '月用量150GB–600GB、会先核对在售套餐的用户'),
      makeRankItem(26, 'edgenova', '收录19条报价，月付从限时体验15元/50GB、标准25元/120GB到极限200元/1000GB；10月第三方资料称VLESS、IPLC、1倍率，另一来源称IEPL，均未独立验证。', '线路名称各来源说法不一；限时年付108元/45GB刷新口径不明，标准套餐有22元、25元两种月付记录，均待核实；档案里没有测速记录。', '想先用小额月付试连、再决定是否升级的用户'),
      makeRankItem(27, 'kexinyun', '收录20条报价，月付从小包15元/60GB、基础版25元/150GB到旗舰版200元/1200GB，四个主力档各有月付至年付四种周期；第三方资料称IEPL，未独立验证。', '96元年付的60GB在不同来源里分别写成每月和全年，待核实；9元/45GB是另一历史版本，不能当作现价；档案里没有测速记录。', '月用量60GB–300GB、想先小额月付试用的用户'),
      makeRankItem(28, 'sujie', '收录30条报价，付费试用15元/50GB，极速版25元/120GB，最高档跃迁版200元/1000GB；第三方资料在iOS端提及Nextin，称其他平台有官方客户端。', '外部记录称没有通用订阅链接；同一档位的季付、半年付、年付有两组不同价格，待核实；免费试用需联系客服。', '想花15元先试一个月连接情况的新手'),
      makeRankItem(29, 'kuaili', '收录18条报价，月付从月狸15元/50GB、小狸22元/100GB到天狸180元/1000GB，灵狸35元/250GB约¥0.140/GB；11月第三方资料称IEPL、30天刷新，未独立验证。', '有资料指出官网未公开全部兼容政策，2026-09还有过Android下载证书问题的记录，下载前先核对来源；夜狸季付折合每月96.67元，反而高于95元月付。', '月用量50GB–250GB、想先小额月付试用的用户'),
      makeRankItem(30, 'liulianyun', '收录19条报价，月付从轻享包24元/140GB到大黑刺100元/750GB，各档另有半年付、年付和两年付；10月第三方面板记录称IPLC，未独立验证。', '资料称2026年9月才出现，可参考的运营记录很短；公开说明不保证线路质量，设备数没有明确规定；档案里没有测速记录。', '月用量140GB–260GB、只打算按月付试用的用户'),
      makeRankItem(31, 'shandianyun', '收录5条报价，月付四档从性价版19.9元/100GB到雷霆版70元/500GB（¥0.140/GB），另有限时年付小包96元（每月60GB）。', '结算面板名称是“闪电鼠”，购买前要核对域名与品牌是否对应；没有独立测速。', '月用量100GB–500GB、偏好简单月付的用户'),
      makeRankItem(32, 'huanqiuyun', '收录6条报价，月付三档为21元/120GB、39元/240GB、69元/600GB（¥0.115/GB），另有学生年付96元（每月60GB）和两种365天流量包。', '轻享卡片写140GB、说明写120GB，畅游写280GB与240GB，暂按较小值记录，待核实；流量包365天到期；结算面板名称是“环球梯”，需核对。', '月用量120GB–600GB、会先核对额度的用户'),
      makeRankItem(33, 'shenxingyun', '收录23条报价，10月月付为23元/150GB、40元/300GB、72元/666GB，年付特惠版96元（每月60GB）；11月第三方资料称IEPL、VLESS、50多个节点，未独立验证。', '11月记录价格相同，额度却变成120GB、260GB、520GB，付款前须核对当期额度；第三方订阅需联系客服；档案里没有测速记录。', '月用量120GB–300GB、愿意逐次核对额度的用户'),
      makeRankItem(34, 'yunjieyun', '收录6条报价，月付三档为22元/150GB、40元/300GB、66元/600GB（¥0.110/GB），另有年付小包96元（每月60GB）和两种一次性总量包。', '10月结算页卡片价为22/40/66元，说明写25/45/75元，闲云总量包有80GB、300GB两种写法，均待核实；推广域名与面板的对应关系需核对。', '月用量150GB–600GB、会先核对结算价的用户'),
    ],
  },
  stability: {
    id: 'stability',
    title: '2027 稳定性关注榜（重点品牌与历史测试核查）',
    url: '/stable/',
    updatedAt: '2026-12-26',
    basis: '收录综合推荐榜第1–9位，逐家列出现有的历史测速、延迟与抖动记录，以及还缺哪些证据；顺序与综合榜一致，不代表稳定性高低。',
    method: '区分站长提供的截图、第三方单次快照和没有测速记录的品牌，写明测试时段与日期。目前没有本站独立测试，也没有任何一家的连续晚高峰数据。',
    items: [
      makeRankItem(1, 'lingdongyun', '站长提供官方客户端 60 节点延迟截图（2026-11-29，最低 10ms、平均 41.8ms；20:00–21:00 时段由站长后来补充）；另有 2026-10-23 下午港、新、日、美四地的第三方测速，含抖动与满载延迟。', '各份记录都是单次样本：2026-10-28 与 10-31 晚间四组联通宽带测速，下载为 7.07–13.31 Mbps；2026-11-10 上午日本节点截图上传仅 2.17 Mbps、抖动 121.6 ms，视频会议被工具评为“差”；缺少多运营商连续晚高峰数据。', '想参考多份节点与测速记录、习惯使用官方客户端的用户'),
      makeRankItem(2, 'twilight', '站长提供的 60 节点延迟图（2026-12-02 收录，01:00–02:00）全部有读数，平均 71.8ms、日本平均 44.5ms；可先用 20 元/120GB 月付档自测晚高峰。', '节点图为凌晨单次截图，未标注测试日期，不含下载速度，不能代表晚高峰；此前与其他品牌重合的外部快照仍不采信。', '看重整数价位梯度与不限时容量包备选、愿以月付先行自测的用户'),
      makeRankItem(3, 'breezenet', '收录一份第三方 50 节点快照（2026-07-19 18:38），涉及港、新、日、美、台；15 个香港节点中 14 个 TLS RTT 为 97–115ms，香港 09 为 211ms；第三方资料标注 IPLC，未独立验证。', '快照中台湾 02 没有速度记录，日本 05 平均仅 8KB/s；单次傍晚快照不能代表晚高峰或长期表现。', '月用量 200GB 起、愿意先用月付自测晚高峰的用户'),
      makeRankItem(4, 'flycat', '有两份口径不同的记录：2026-08-11 08:52 珠海联通 62 节点第三方快照（香港 RTT 16–26ms），以及站长提供的 19 节点延迟图（2026-12-02 收录，11:00–12:00，18 个有读数，平均 73.1ms）。', '两份记录都在中午以前，节点图不含下载速度；晚高峰表现需用月付档自测。', '以白天办公、查资料为主，愿意自测晚间表现的用户'),
      makeRankItem(5, 'dalaoyun', '10 月结算页转述列有 IEPL/IPLC、1 倍率与不限速，均未独立验证；目前没有可归属的测速记录，因属综合榜第1–9位而列入，可先用 25 元/150GB 月付档自测。', '没有任何时段的延迟或下载速度记录，也没有可靠的现行节点清单；首单宜选月付，在常用时段自测。', '愿意先小额月付、自行验证线路与时段表现的用户'),
      makeRankItem(6, 'flyv', '站长提供两份记录：2026-11-10 12:09 新加坡节点 IPCheck.ing 截图（下载 900.07 Mbps、上传 529.03 Mbps、延迟 23.9 ms、抖动 2.38 ms，23 项网站与应用可连通）；2026-12-02 收录的 60 节点延迟图（17:00–18:00，59 个有读数，平均 39.6ms）。', '均为单次样本：测速只涉及一个新加坡节点，工具对在线游戏评为“一般”；缺少 20:00 以后的数据，晚高峰需月付自测。', '常用新加坡节点、愿意先用月付档在自己宽带上验证的用户'),
      makeRankItem(7, 'wavenet', '站长提供的 2026-11-10 13:31 香港节点 IPCheck.ing 截图显示下载 218.92 Mbps、延迟 112.75 ms，23 项网站与应用可连通，工具对在线视频评为“良好”；仅此一次记录。', '同次记录上传仅 3.47 Mbps、抖动 48.49 ms，在线游戏与视频会议均被工具评为“较差”；节点延迟图尚未提供，没有多地区延迟数据。', '以网页浏览和下载为主、愿意自测视频播放的用户'),
      makeRankItem(8, 'invisible', '站长提供两份记录：2026-11-10 11:43 香港 03 节点测速（VLESS，下载 516.73 Mbps、上传 336.76 Mbps、延迟 138.45 ms）与同日 60 节点延迟；2026-12-02 收录的 60 节点图（07:00–08:00，57 个有读数，平均 74.0ms）。', '两份记录分别有 1 个和 3 个节点超时，IPCheck.ing 对在线游戏评为“差”、视频会议评为“较差”；均为单次样本，缺少晚高峰数据。', '想参考多地区延迟分布、愿意自测晚高峰的用户'),
      makeRankItem(9, 'laddercloud', '站长提供的节点延迟图（2026-12-02 收录，14:00–15:00）中，49 个可识别节点有 48 个返回读数，平均 81.8ms；可先用 25 元/125GB 月付档自测。', '节点图为下午单次截图，未标注测试日期，不含下载速度；香港 04、香港 20 超过 200ms，图中唯一的日本节点超时；此前与其他品牌重合的外部快照仍不采信。', '愿意先用 25 元月付档、在常用时段验证稳定性的用户'),
    ],
  },
  value: {
    id: 'value',
    title: '2027 高性价比机场推荐榜',
    url: '/value/',
    updatedAt: '2026-12-26',
    basis: '编辑从档案中挑选8家，用“整期实付 ÷ 对应周期可用GB”列出理论单价，并参考入门月付价格和多周期报价；排列顺序不是单价高低的排名。',
    method: '流量口径冲突或刷新规则不明的档位不计算单价，只对周期和月度额度都明确的套餐算元/GB；如果每月用不完额度，实际单价会高于理论值。',
    items: [
      makeRankItem(1, 'jilianyun', '基础月付18元/100GB（¥0.180/GB）；旗舰500GB月付有61元与65.5元两条记录（¥0.122与¥0.131/GB），待核实；尊享1000GB月付122元（¥0.122/GB，旧记录120.5元）；轻量体验年付96元（60GB/月，折月8元）。', '公开说明提及拒绝退款；部分季付、半年付记录折算后高于月付，需逐档核对结算页。', '月用量在100GB–500GB之间、想逐档比较单价的用户'),
      makeRankItem(2, 'lingdongyun', '四档主力套餐有月付、季付、半年付、年付、两年付、三年付六种周期，年付为月付总价的85折、三年付为75折；凌霄1500GB年付约¥0.102/GB。', '长周期预付占用资金较多，不建议没有用月付测试就直接购买一年以上套餐。', '先用一个月、再按真实用量决定付款周期的用户'),
      makeRankItem(3, 'shenxingyun', '收录23条报价；10月尊享包72元/666GB约¥0.108/GB，11月同价记录为520GB，约¥0.138/GB；11月记录含月付到三年付多种周期。', '10月与11月记录同价不同容量，结算时必须核对当期实际流量额度。', '看重单位流量价格、愿意仔细核对套餐说明的用户'),
      makeRankItem(4, 'v2yun', '收录15条报价：月付五档（100GB至1000GB）、年付七档、一次性包三种；500GB专业版月付59.9元（¥0.120/GB），年付575.04元（¥0.096/GB）。', '没有可用于比较的独立测速，不能凭V2品牌名称推断底层传输协议。', '想在百元内年付与常规月付之间比价的用户'),
      makeRankItem(5, 'flashleap', '收录16条报价，含月付、季付、半年付与年付，每月额度60GB–1000GB；以1000GB的Warp为例，月付134元（¥0.134/GB），年付1315元（¥0.110/GB）。', '外部评测没有测速记录，300GB档未见年付报价；退款条款未取得完整原文。', '月用量150GB–1000GB、想比较季付至年付折扣的用户'),
      makeRankItem(6, 'kexinyun', '收录20条报价；小包15元/60GB（¥0.250/GB），基础版25元/150GB（¥0.167/GB），旗舰版1200GB年付2040元约¥0.142/GB；96元年付的60GB口径待核实，不计算单价。', '9元/45GB与常规档属于不同时期的版本，不能当作现价；年付刷新口径需与面板确认。', '流量需求不大、想控制每月支出的用户'),
      makeRankItem(7, 'flycat', '星耀版25元/150GB（¥0.167/GB）、星环版45元/300GB（¥0.150/GB），另有84元学生年付（50GB/月，折月7元）。', '历史折扣码未试券，长周期预付前需确认售后与退改规则。', '学生，或月用量150GB–300GB的用户'),
      makeRankItem(8, 'twilight', '基础版20元/120GB（¥0.167/GB）、标准版40元/240GB（¥0.167/GB），至尊版180元/1500GB（¥0.120/GB），另有三种一次性总量包。', '年付轻量版70GB有每月与全年两种说法，待核实，不计算单价；本轮访问入口只看到线路检测页。', '月用量120GB–240GB、偏好整数价位的用户'),
    ],
  },
  beginners: {
    id: 'beginners',
    title: '2027 新手入门机场推荐榜',
    url: '/beginners/',
    updatedAt: '2026-12-26',
    basis: '由编辑按三点挑选：有15–25元的月付档、套餐层级容易看懂、不必一次付清年费。多数品牌的客户端说明没有取得完整清单，购买前要自己确认。',
    method: '每条都写明第一个月可选的低价档，以及首次购买前要核对的事项；顺序不代表客户端好用程度。',
    items: [
      makeRankItem(1, 'lingdongyun', '拂风月付20元/100GB；11月公开评测记录用户面板提供Windows、macOS、Android官方客户端，用它登录可以省去手动导入订阅。', 'iOS端及Clash第三方订阅需先向官方客服确认，不要没测试就直接买年付。', '第一次使用、希望直接用图形化客户端的新手'),
      makeRankItem(2, 'sujie', '付费试用15元/50GB，常规极速版25元/120GB；第三方资料在iOS端提及Nextin，称其他平台有官方客户端。', '外部记录称没有通用订阅链接；同一档位的季付、半年付、年付有两组不同价格，待核实。', '想花15元左右先试一个月连接情况的新手'),
      makeRankItem(3, 'jilianyun', '基础套餐可单月购买，18元/100GB，不必先付季付或年付，就能测试本地网络是否连得上。', '公开说明提及拒绝退款；新手先只买18元单月档，确认满意再考虑更长周期。', '预算在20元以内、会基本客户端操作的新手'),
      makeRankItem(4, 'twilight', '基础版月付20元，每月120GB；四档按基础、标准、旗舰、至尊命名，容易看懂，适合先摸清自己一个月用多少流量。', '本轮访问入口只看到线路检测页，付款前需核对结算金额与帮助文档。', '不清楚自己每月用多少流量、想先用20元档摸底的新手'),
      makeRankItem(5, 'yifanyun', '轻享系列旧记录为20元/150GB；第三方资料称支持通用订阅，可配合常见客户端导入，购买前先向客服确认。', '新旧套餐名称较多，首次选购先确认当期在售的基础月付档；VIP旧版的刷新口径不明，不要当作现价。', '准备学习通用订阅导入方法的新手'),
      makeRankItem(6, 'flycat', '星耀版月付25元/150GB；第三方资料提及自研客户端与通用订阅两种接入方式。', '优惠码未试券，首次使用按原价月付小额测试，不要直接买年付学生版。', '以网页、视频和查资料为主的新手'),
    ],
  },
  highTraffic: {
    id: 'highTraffic',
    title: '2027 大流量需求推荐榜',
    url: '/high-traffic/',
    updatedAt: '2026-12-26',
    basis: '收录档案中有700GB–2000GB月付档、且价格与额度都写明的品牌，由编辑挑选8家；排列顺序不代表速度快慢。',
    method: '列出高流量档的实付价格与理论元/GB。倍率高于1的节点会多扣流量，而多数档案没有完整的倍率说明，付大额前要先核对。',
    items: [
      makeRankItem(1, 'wavenet', '商业档200元/2000GB（约¥0.100/GB），其下为120元/800GB，中间没有其他常规档；2000GB额度不等于不限设备或独享带宽。', '各线路倍率没有公开完整表，宜先用低档核对；测速仅有站长提供的2026-11-10香港单次截图（下载218.92、上传3.47 Mbps），节点延迟图待补。', '月用量1000GB以上、以大文件下载为主的用户；大量上传或多设备共用须先确认'),
      makeRankItem(2, 'flyv', '高端方案110元/800GB，商业方案190元/1800GB（约¥0.106/GB）；第三方截图转述标注IEPL，未独立验证。', '测速仅有站长提供的单次记录，缺少晚高峰与游戏延迟数据；付大额前先用25元档确认本地速度。', '月用量800GB–1800GB的大流量用户；多设备同时使用须先确认在线数规则'),
      makeRankItem(3, 'lingdongyun', '破晓月付100元/700GB，凌霄月付180元/1500GB（年付约¥0.102/GB）；资料另记有按次流量重置包，凌霄档为180元。', '高容量套餐单期金额较高；站长提供的2026-11-10日本节点截图上传仅2.17 Mbps，第三方测速显示上传满载时延迟明显上升，宜从低档试起。', '月用量500GB–1500GB、偶尔需要补一次流量的用户'),
      makeRankItem(4, 'invisible', '铂金至臻105元/750GB，钻石穹顶185元/1600GB（约¥0.116/GB）；外部资料列有IEPL与VLESS，未独立验证。', '未见独立隐私审计；测速仅有站长提供的单次记录，缺少晚高峰数据；750GB与1600GB两档只见月付报价，宜先用低档试一个月。', '月用量600GB–1600GB、以文件下载和素材传输为主的用户；视频会议须先自测'),
      makeRankItem(5, 'laddercloud', '高阶专线110元/750GB，顶阶商业190元/1600GB（约¥0.119/GB）；第三方资料列有自研客户端与通用订阅。', '外部60节点快照与其他品牌重复，不予采信；站长提供的49节点图只有延迟，没有下载速度，需自行小额测试。', '月用量750GB–1600GB、会先确认客户端支持的用户'),
      makeRankItem(6, 'yuzhouyun', '星系专业版100元/700GB，寰宇旗舰版200元/1500GB（¥0.133/GB，年付约¥0.110/GB）；第三方资料称有70多个节点，未独立验证。', '订阅链接据称需联系客服获取；没有独立测速，晚高峰表现未知。', '月用量700GB–1500GB、需要在多个地区间切换的用户'),
      makeRankItem(7, 'u1s1', '高端档100元/700GB，尊享大户版180元/1500GB（¥0.120/GB）；第三方有2026-08-11晚间61节点快照，香港RTT 15–20ms。', '同一快照里日本RTT为194–200ms；档案只记录了延迟，下载速度需自测。', '月用量700GB–1500GB、以香港节点为主并愿先用月付自测的用户'),
      makeRankItem(8, 'globalcloud', '高端方案100元/700GB，商业方案180元/1500GB（¥0.120/GB）；第三方档案载有28条Speedtest记录，本站未复测。', '第三方记录称美国部分结果偏慢，未经复测；主要从美国方向大流量下载的，应先用月付验证。', '月用量700GB–1500GB、主要用亚太节点的用户'),
    ],
  },
};

const evaluationPayload = {
  generatedAt: '2026-11-30',
  archiveVersionDate: '2026-11-28',
  totalBrands: airports.length,
  dimensions: DIMENSIONS,
  editorialNotice:
    '本站七大评估维度权重（合计100%）用于规范资料核查与横向比较框架，不换算成总分，也不是性能跑分；本站没有自行测速。所有价格均为历史公开参考。34家品牌的注册入口均为推广链接，本站可能获得佣金。',
  rankings: RANKINGS,
  brandEvaluations,
};

fs.writeFileSync(path.join(OUT_CONTENT_DATA, 'airports.json'), JSON.stringify(airports, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_SRC_DATA, 'airports.json'), JSON.stringify(airports, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_CONTENT_DATA, 'evaluation.json'), JSON.stringify(evaluationPayload, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_SRC_DATA, 'evaluation.json'), JSON.stringify(evaluationPayload, null, 2), 'utf8');

console.log(`Successfully built structured data for ${airports.length} airports.`);
console.log(`Total plan rows parsed: ${airports.reduce((s, a) => s + a.planCount, 0)}`);
console.log(`Total FAQs parsed: ${airports.reduce((s, a) => s + a.faqs.length, 0)}`);
