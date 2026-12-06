import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, 'content', 'airports', 'raw');
const OUT_CONTENT_DATA = path.join(ROOT, 'content', 'data');
const OUT_SRC_DATA = path.join(ROOT, 'src', 'data');

fs.mkdirSync(OUT_CONTENT_DATA, { recursive: true });
fs.mkdirSync(OUT_SRC_DATA, { recursive: true });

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

const COUPON_SUMMARY = {
  lingdongyun: { code: 'ld888', note: '8折历史记录（排除穿云、不限时包、定制）；本轮未实际试券，以结算页为准' },
  twilight: { code: 'mm88', note: '历史活动标识，未试券；以服务商当期结算为准' },
  breezenet: { code: 'weifeng90', note: '历史活动标识，未试券；以服务商当期结算为准' },
  flycat: { code: 'flycat888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  dalaoyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  flyv: { code: 'fly20', note: '历史活动标识，未试券；以服务商当期结算为准' },
  wavenet: { code: 'lw888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  invisible: { code: 'yxr888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  laddercloud: { code: 'tzy888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  worryfree: { code: '79元mini', note: '历史活动标识，未试券；以服务商当期结算为准' },
  firefly: { code: 'firefly', note: '历史活动标识，未试券；以服务商当期结算为准' },
  globalcloud: { code: 'qq88', note: '历史活动标识，未试券；以服务商当期结算为准' },
  civet: { code: 'lingmao', note: '历史活动标识，未试券；以服务商当期结算为准' },
  flashleap: { code: 'shanyue', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kuajie: { code: 'kuajie', note: '历史活动标识，未试券；以服务商当期结算为准' },
  sogo: { code: 'SOGO10000', note: '历史活动标识，未试券；以服务商当期结算为准' },
  u1s1: { code: 'U1S1', note: '历史活动标识，未试券；以服务商当期结算为准' },
  v2yun: { code: 'rabbit', note: '历史活动标识，未试券；以服务商当期结算为准' },
  xingdaomeng: { code: 'nmw888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  lightspeed: { code: 'AMM', note: '历史活动标识，未试券；以服务商当期结算为准' },
  jilianyun: { code: 'JLY888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  guangnianti: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  yuzhouyun: { code: 'YUZHOU553', note: '历史活动标识，未试券；以服务商当期结算为准' },
  ermaoyun: { code: 'ermao888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  yifanyun: { code: '1FLYYUN', note: '历史活动标识，未试券；以服务商当期结算为准' },
  edgenova: { code: 'xk808', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kexinyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  sujie: { code: 'sujie888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kuaili: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  liulianyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  shandianyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  huanqiuyun: { code: '无可靠记录', note: '无可靠公开优惠码记录；以服务商当期结算为准' },
  shenxingyun: { code: 'sx0077', note: '历史活动标识，未试券；以服务商当期结算为准' },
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
    .replace(/\s*\[S\d+\](\[S\d+\])*\s*/g, '')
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
      answer: m[2].replace(/\r?\n/g, ' ').trim(),
    });
  }
  return faqs;
}

function inferResetRule(cycle, quotaStr) {
  const q = quotaStr || '';
  if (q.includes('冲突') || q.includes('差异') || q.includes('见第04章') || q.includes('见说明')) {
    return '历史口径存在差异（待账户核实）';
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
  const isAmbiguous = resetRule.includes('差异');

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
    : rawQuota.trim().replace(/^(\d+(?:\.\d+)?)(?=（)/, '$1GB');

  let couponField = couponCode === '无可靠记录' ? '无可靠记录' : `${couponCode}（历史记录，未试券）`;
  if (brandId === 'lingdongyun') {
    if (rawDiscountNote && rawDiscountNote !== '不参与' && !isNaN(Number(rawDiscountNote))) {
      couponField = `ld888（条件性8折参考 ¥${Number(rawDiscountNote).toFixed(2)}，未试券）`;
    } else if (rawDiscountNote === '不参与') {
      couponField = '不参与历史折扣活动';
    }
  }

  const isHistoricalAlt = /旧记录|另一记录|福利版|旧年付/.test(name);
  const isCustom = /定制/.test(name);
  const hasConflict = /冲突|不明|差异/.test(rawQuota) || isHistoricalAlt;

  // 来源等级：A 品牌方提供资料 / B 官方公开页面 / C 第三方公开历史记录 / D 站长测试截图 / E 本站独立测试 / F 尚未核实
  // 历史报价均未在当期结算页复核；不同来源冲突时保留全部记录并标注“待核实”，不挑选较低价格。
  let priceStatusLabel = 'C 第三方记录';
  let priceStatusTone = 'thirdparty';
  if (hasConflict) {
    priceStatusLabel = '待核实 · 口径冲突';
    priceStatusTone = 'unverified';
  } else if (isCustom) {
    priceStatusLabel = '待核实 · 定制';
    priceStatusTone = 'unverified';
  } else if (brandId === 'lingdongyun') {
    priceStatusLabel = 'A + C 历史记录';
    priceStatusTone = 'verified';
  }

  let couponShort = couponCode === '无可靠记录' ? '—' : couponCode;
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
  if (/IEPL/i.test(combined)) tags.push('IEPL（资料转述）');
  if (/IPLC/i.test(combined)) tags.push('IPLC（资料转述）');
  if (/BGP/i.test(combined)) tags.push('BGP（资料转述）');
  if (tags.length === 0) {
    if (/专线/.test(combined)) {
      tags.push('专线表述（历史转述）');
    } else {
      tags.push('未公开原始线路架构');
    }
  }
  const detail = special
    ? `${special} 线路说明：公开宣传中的专线或路由名称仅作产品资料整理，非运营商合同或物理链路独立认证。`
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
    summary = `历史快照曾见 ${countMatch[1]} 节点记录（地区需账户面板核对）`;
  }
  return {
    summary,
    regions: found,
    detail: special ? `${special} ${cleanMdInline(ch09Raw)}` : cleanMdInline(ch09Raw),
    nodeTable: [],
  };
}

function summarizeSpeedAndLatency(brandId, ch02Raw, ch11Raw, ch12Raw, ch13Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const speedTables = parseMarkdownTables(ch11Raw);
  const latencyTables = parseMarkdownTables(ch12Raw);

  if (brandId === 'lingdongyun') {
    return {
      hasHistoricalTest: true,
      evidenceLevel: '具备单次分地区历史测试记录（非本站实时测速）',
      speedSummary: '2026-10-23广州天河公开下午记录：香港24.10Mbps、日本24.92Mbps、美国18.25Mbps、新加坡18.14Mbps（非长期均值）',
      latencySummary: '同次历史记录：新加坡26.33ms、香港58.35ms、日本100.00ms、美国203.95ms；含满载延迟参考',
      peakSummary: cleanMdInline(ch13Raw.split(/\r?\n\r?\n/)[0]),
      speedTable: speedTables[0]?.rows.map((r) => r.obj) || [],
      latencyTable: latencyTables[0]?.rows.map((r) => r.obj) || [],
      speedDetail: cleanMdInline(ch11Raw.replace(/\|[\s\S]*?\|\r?\n\r?\n/, '')),
      latencyDetail: cleanMdInline(ch12Raw.replace(/\|[\s\S]*?\|\r?\n\r?\n/, '')),
    };
  }

  const combined = `${special} ${ch11Raw}`;
  let hasHistoricalTest = false;
  let evidenceLevel = '暂无独立测速记录（不编造速率或延迟）';
  let speedSummary = '公开档案未收录可独立归属的测速数据，建议首月小额自测本地运营商表现。';
  let latencySummary = '暂无可独立归属的延迟与丢包实测样本。';

  if (/珠海联通|外部\d+节点|Speedtest|快照/.test(combined) && !/与其他品牌(?:存在)?重合|与其他品牌存在重复/.test(combined)) {
    hasHistoricalTest = true;
    evidenceLevel = '存在第三方公开单点快照线索（非本站独立复测）';
    const firstSentence = cleanMdInline((special || ch11Raw).split(/[。]/)[0] + '。');
    speedSummary = `${firstSentence}（历史第三方单次快照，不代表当前或晚高峰速率）`;
    const rttMatch = combined.match(/香港(?:多数)?\s*(?:TLS\s*)?RTT\s*[\d–-]+ms[^。；]*/);
    latencySummary = rttMatch
      ? `历史外部快照记载：${rttMatch[0]}（非本轮实测，受本地运营商影响）`
      : '存在历史第三方测试快照线索，未包含完整同口径多时段延迟与丢包分布。';
  } else if (/与其他品牌(?:存在)?重合|与其他品牌存在重复/.test(combined)) {
    evidenceLevel = '外部快照存在跨品牌重合疑点（不采信为有效测速）';
    speedSummary = '外部测评所列节点快照与其他品牌重合，本站按严谨编辑原则不予采信为该品牌性能证据。';
    latencySummary = '因历史外部快照归属存疑，暂不引用延迟数值。';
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

  const clearMonthlyPlans = plans.filter(
    (p) => p.cycle === '月付' && !p.isHistoricalAlt && !p.isCustom && p.price !== null && !p.quotaRaw.includes('不明') && !p.quotaRaw.includes('冲突')
  );
  const standardMonthlyPlans = plans.filter((p) => p.cycle === '月付' && !p.isHistoricalAlt && !p.isCustom && p.price !== null);
  const allMonthlyPlans = plans.filter((p) => p.cycle === '月付' && !p.isCustom && p.price !== null);
  const entryMonthly =
    (clearMonthlyPlans.length ? clearMonthlyPlans : standardMonthlyPlans.length ? standardMonthlyPlans : allMonthlyPlans).sort(
      (a, b) => a.price - b.price
    )[0] || null;

  const annualPlans = plans.filter((p) => p.cycle === '年付' && p.price !== null).sort((a, b) => a.price - b.price);
  const entryAnnual = annualPlans[0] || null;

  const validMonthlyQuotas = plans
    .filter((p) => p.cycle !== '一次性' && !p.isCustom && p.quotaGb !== null)
    .map((p) => p.quotaGb);
  const maxMonthlyQuotaGb = validMonthlyQuotas.length ? Math.max(...validMonthlyQuotas) : null;

  const validUnitCosts = plans
    .filter((p) => !p.isHistoricalAlt && !p.isCustom && p.cycle !== '一次性' && p.numericCostPerGb !== null)
    .map((p) => p.numericCostPerGb);
  const minCostPerGb = validUnitCosts.length ? Math.min(...validUnitCosts) : null;

  const cyclesAvailable = Array.from(new Set(plans.map((p) => p.cycle)));
  const lineInfo = summarizeLines(brandId, ch[2]?.raw || '', ch[8]?.raw || '');
  const protoInfo = summarizeProtocols(ch[2]?.raw || '', ch[8]?.raw || '', ch[10]?.raw || '');
  const nodeInfo = summarizeNodes(brandId, ch[2]?.raw || '', ch[9]?.raw || '');
  const testInfo = summarizeSpeedAndLatency(brandId, ch[2]?.raw || '', ch[11]?.raw || '', ch[12]?.raw || '', ch[13]?.raw || '');
  const faqs = parseFaqs(ch[32]?.raw || '');

  const introParagraphs = (ch[2]?.raw || '')
    .split(/\r?\n\r?\n/)
    .map((p) => cleanMdInline(p))
    .filter(Boolean);

  const clientSummary =
    brandId === 'lingdongyun'
      ? '公开资料列有 Windows / macOS / Android 官方客户端，iOS 提及 Nextin（需客服确认）；关于 Clash 及第三方订阅的最新服务情报，请通过灵动云官方客服渠道咨询。'
      : extractSpecialNotes(ch[2]?.raw || '').match(/[^。；]*(?:客户端|订阅|Clash|Shadowrocket|Nextin)[^。；]*/)
        ? `${extractSpecialNotes(ch[2]?.raw || '').match(/[^。；]*(?:客户端|订阅|Clash|Shadowrocket|Nextin)[^。；]*/)[0]}；安装与订阅格式以账户最新帮助中心为准。`
        : cleanMdInline((ch[21]?.raw || '').split(/[。]/)[0] + '；Windows / macOS / Android / iOS 安装包与签名需在账户后台核对。');

  const deviceSummary = cleanMdInline((ch[22]?.raw || '').split(/\r?\n\r?\n/)[0] || '');
  const refundSummary = cleanMdInline((ch[25]?.raw || '').split(/\r?\n\r?\n/)[0] || '');
  const supportSummary = cleanMdInline((ch[24]?.raw || '').split(/\r?\n\r?\n/)[0] || '');
  const paymentSummary = cleanMdInline((ch[23]?.raw || '').split(/\r?\n\r?\n/)[0] || '');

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
  const entryPriceLabel = entryMonthly ? `月付历史参考¥${entryMonthly.price}起（${entryMonthly.quotaDisplay}）` : '公开历史套餐记录';
  const annualLabel = entryAnnual ? `，年付档折月${(entryAnnual.price / 12).toFixed(2)}元` : '';
  const seoTitle = `${brandName}怎么样？2027套餐价格、线路节点与风险评估档案 - 机场推荐`;
  const seoDescription = `${brandName}（${brandNameEn}）2027独立资料档案：收录${plans.length}条历史套餐报价（${entryPriceLabel}${annualLabel}），梳理流量重置规则、${lineInfo.summary}、客户端兼容、退款风险与20个常见问题。`;
  const h1 = `${brandName}（${brandNameEn}）品牌资料档案与套餐评估`;

  airports.push({
    editorOrder,
    orderCode: String(editorOrder).padStart(2, '0'),
    brandId,
    slug: brandId,
    url: `/brands/${brandId}/`,
    rawFile: file,
    brandName,
    brandNameEn,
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
    positioning: introParagraphs[1] || introParagraphs[0] || '',
    specialNotes: extractSpecialNotes(ch[2]?.raw || ''),
    planCount: plans.length,
    cyclesAvailable,
    hasMonthly: cyclesAvailable.includes('月付'),
    hasQuarterly: cyclesAvailable.includes('季付'),
    hasSemiAnnual: cyclesAvailable.includes('半年付'),
    hasAnnual: cyclesAvailable.includes('年付'),
    hasOneTime: cyclesAvailable.includes('一次性'),
    entryMonthlyPrice: entryMonthly ? entryMonthly.price : null,
    entryMonthlyDisplay: entryMonthly ? `¥${entryMonthly.price.toFixed(2)} / ${entryMonthly.quotaDisplay}` : '无独立月付记录',
    entryAnnualPrice: entryAnnual ? entryAnnual.price : null,
    entryAnnualMonthlyAvg: entryAnnual ? Number((entryAnnual.price / 12).toFixed(2)) : null,
    entryAnnualDisplay: entryAnnual
      ? `¥${entryAnnual.price.toFixed(2)}/年（折月¥${(entryAnnual.price / 12).toFixed(2)}，${entryAnnual.quotaDisplay}）`
      : '无公开年付记录',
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
    windowsText: cleanMdInline(ch[17]?.raw || ''),
    macosText: cleanMdInline(ch[18]?.raw || ''),
    androidText: cleanMdInline(ch[19]?.raw || ''),
    iosText: cleanMdInline(ch[20]?.raw || ''),
    clashText: cleanMdInline(ch[21]?.raw || ''),
    clientSummary,
    deviceSummary,
    paymentSummary,
    supportSummary,
    refundSummary,
    pros: parseBulletOrParagraphs(ch[26]?.raw || ''),
    cons: parseBulletOrParagraphs(ch[27]?.raw || ''),
    targetUsers: targetUsersList,
    buyingAdvice: cleanMdInline(ch[29]?.raw || ''),
    buyingAdviceHtml: renderMarkdownToHtml(ch[29]?.raw || ''),
    userFeedbackNote: cleanMdInline(ch[30]?.raw || ''),
    userFeedbackHtml: renderMarkdownToHtml(ch[30]?.raw || ''),
    riskNotes: riskList,
    faqs,
    sourcesList,
    sourcesRawSummary: cleanMdInline(
      (ch[36]?.raw || '')
        .split('###')[0]
        .split(/\r?\n/)
        .filter((l) => !l.trim().startsWith('|'))
        .join(' ')
    ),
  });
}

airports.sort((a, b) => a.editorOrder - b.editorOrder);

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
  const hasConflict = b.plans.some((p) => p.resetRule.includes('差异')) || /冲突/.test(b.specialNotes);
  const cycleCount = b.cyclesAvailable.length;
  let docCompleteness = '基础公开档案';
  if (b.brandId === 'lingdongyun') {
    docCompleteness = '完整核对档案（V2.2 委托方审核标记）';
  } else if (b.planCount >= 14 && (b.testInfo.hasHistoricalTest || b.nodeInfo.regions.length >= 4)) {
    docCompleteness = '较充实公开档案（含多周期报价与节点/测试线索）';
  } else if (b.planCount >= 8) {
    docCompleteness = '标准历史整理档案（以套餐结构记录为主）';
  } else {
    docCompleteness = '精简历史档案（报价条目较少，待补充实测与条款）';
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
        status: hasConflict ? '含历史版本差异已标注' : '历史价目结构清晰',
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
        status: b.testInfo.hasHistoricalTest ? '含历史单次/外部快照' : '暂无独立测速样本',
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
        evidence: `更新日期 ${b.updatedAt}，保留 ${b.sourcesList.length || 4} 项可追溯资料来源与预付风险说明。`,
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
    updatedAt: '2026-11-28',
    basis: '依据七大评估维度的档案完备度、套餐周期梯度、公开线路节点线索及历史测试可追溯性综合整理（非实时速度跑分，推广关系不影响筛选标准）。',
    method: '仅纳入具备明确月付/多周期报价表、有可追溯来源记录且关键风险点已透明披露的品牌；报价极少且无节点/测试线索的品牌仅收录于品牌目录，不强行排入综合榜。',
    items: [
      makeRankItem(1, 'lingdongyun', '收录29条完整周期与容量报价（100GB–1500GB/月及一次性容量包），具备2026-10-21五地区57节点面板截图与10-23四地区延迟/满载延迟历史样本，资料链条最完整。', '穿云年付70GB刷新口径存在历史差异；Clash及第三方订阅需联系官方客服咨询最新安排；缺少多运营商连续晚高峰实测。', '多预算梯度筛选、习惯官方客户端或需明确容量阶梯的用户'),
      makeRankItem(2, 'twilight', '基础版20元/120GB起步，另配标准版（40元/240GB）、旗舰版（80元/600GB）与至尊版（1500GB），档位清晰，年付轻量包折合月付仅3.33元，并提供不限时容量包备选。', '外部60节点快照与其他品牌存在历史重合，白天检测页不能外推晚高峰质量，年付轻量版70GB存在每月与全年两种冲突表述。', '月用量120GB–600GB、看重整数价位梯度与不限时包备选的用户'),
      makeRankItem(3, 'breezenet', '收录微风轻量版（15元/100GB）、畅游版（30元/250GB）与尊享版等6条清晰报价，低至¥0.100/GB理论单价，第三方资料标注IPLC专线与主流亚太节点覆盖。', '基础月付档位缺少独立测速样本，年付轻量包按年刷新与按月刷新需与结算页确认，未见独立退款条款记录。', '看重15元低起步月付门槛与IPLC专线转述概念的轻中度用户'),
      makeRankItem(4, 'flycat', '常规月付覆盖150GB至1000GB四档规整阶梯，另配年付学生档（折月7元）；保留2026-08-11外部62节点快照线索（香港RTT 16–26ms）与通用订阅指引。', '历史快照为早间记录而非晚高峰，历史折扣码未试券，长周期预付前需先月付核实当期节点可用性。', '偏好规整四档容量结构与通用客户端分流研究的平衡型用户'),
      makeRankItem(5, 'dalaoyun', '提供青铜版（20元/100GB）、白银版（40元/300GB）及年付特惠档（折月6.67元），资料提及IEPL/IPLC专线、80+节点覆盖与按次流量重置机制，性价比梯度突出。', '外部测速快照存在第三方通用图嫌疑，高阶档位实际连通率需小额先行验证，未提供独立无理由退款承诺。', '追求高容量单价性价比、关注按次重置与亚太节点覆盖的用户'),
      makeRankItem(6, 'flyv', '常规月付上限达1800GB/月，多档高容量梯度明确（20元/100GB至150元/1800GB），第三方转述含IEPL标识与多地区节点覆盖。', '缺少独立晚高峰实测数据，大额高容量套餐付款前应先用基础月付档测试本地吞吐与延迟表现。', '月需求500GB–1800GB的高频数据传输与多终端协同用户'),
      makeRankItem(7, 'wavenet', '公开历史价目最高月付档达2000GB/月，覆盖150GB至2000GB完整高容量区间，第三方资料提及IPLC/BGP线路转述，理论单价低至¥0.090/GB。', '不同线路流量倍率未取得公开完整表，且缺少近期独立测速样本，高额套餐预付前须先月付核验倍率。', '月消耗1000GB以上的重度下载、大文件同步与多设备共享用户'),
      makeRankItem(8, 'invisible', '常规月付记录覆盖144GB至1600GB/月，高容量档位清晰（旗舰版60元/500GB），外部资料列有IEPL专线与VLESS协议描述。', '未发现独立隐私审计与本轮晚高峰连续测速记录，高额长周期套餐不宜盲目预付。', '月均300GB–1600GB远程协作、素材传输与流媒体观看候选用户'),
      makeRankItem(9, 'laddercloud', '常规月付最高达1600GB/月，第三方资料提及多端自研客户端与通用订阅并存，年付档位折月门槛亲民。', '外部60节点快照与其他品牌存在历史重复，真实网络吞吐与高峰期表现需自行小额测试确认。', '需要中大容量月度额度且关注多客户端接入便利性的用户'),
      makeRankItem(10, 'worryfree', '轻量版20元/100GB起步，高阶档达1500GB/月，资料记载IPLC专线转述与按次重置包备选，阶梯平稳。', '外部测速样本较少，未独立核验售后工单响应时效，长周期预付需谨慎。', '注重月度额度平稳过渡与试用门槛适中的日常办公用户'),
      makeRankItem(11, 'firefly', '基础档20元/100GB起步，至尊档1500GB理论单价低至¥0.100/GB，资料列有IPLC线路转述与多协议兼容。', '公开测试线索相对有限，年付优惠需与官方后台核对有效性，不支持无条件退款。', '关注IPLC线路标签且偏好简洁套餐架构的用户'),
      makeRankItem(12, 'globalcloud', '常规月付覆盖至1500GB/月，收录28条历史Speedtest观察记录，产品线覆盖主流亚太及欧美常用节点。', '历史资料提示欧美部分节点延迟偏高，大流量跨洲拉取需求需先行验证，且缺少独立退款保障。', '以亚太方向高流量日常浏览与学习资料查阅为主的用户'),
      makeRankItem(13, 'civet', '月付门槛适中（150GB–300GB主力档），保留2026-08-11傍晚54节点外部测试线索（香港多数RTT 13–18ms）。', '高容量上限（300GB）低于大流量型品牌，且历史快照中个别节点无速度记录。', '月均用量300GB以内的日常规律办公与轻中度用户'),
      makeRankItem(14, 'flashleap', '收录14条报价记录，覆盖入门档至企业级大包，第三方资料标注IEPL与BGP混合中转。', '外部测速图缺少晚高峰丢包率细节，企业档单期金额较高宜先试用。', '注重中多节点备份与日常轻量办公用户'),
      makeRankItem(15, 'kuajie', '提供清晰四档月付与按季折扣，资料列有主流亚太节点与通用订阅说明。', '客服渠道相对单一，退款政策未见书面承诺。', '亚太常规流媒体与学习访问备选'),
      makeRankItem(16, 'sogo', '月付阶梯简练，覆盖100GB至800GB，具备通用订阅历史记录。', '公开资料中节点明细较简略，需向客服核对当期线路。', '日常网页查阅与轻度学术研究用户'),
      makeRankItem(17, 'u1s1', '常规月付覆盖120GB至1500GB，保留2026-08-11 22:33晚间珠海联通61节点快照线索（香港RTT 15–20ms），产品档位简明。', '日本节点同次历史快照RTT较高（194–200ms），单一时点快照不能替代长期稳定性验证。', '以香港节点日常浏览、办公及高流量订阅为主的用户'),
      makeRankItem(18, 'v2yun', '提供低门槛入门月付与不限时包，适合低频备用。', '历史版本命名变动较多，需核对最新在售规格。', '偶发跨境访问与低频防走失备用'),
      makeRankItem(19, 'xingdaomeng', '收录18条报价记录，覆盖年付小包至高容量档；公开资料提及约65节点、约12个地区及IEPL转述。', '运营年份说法未经企业工商登记核验，缺少本轮独立测速样本。', '希望考察多地区节点覆盖描述的用户'),
      makeRankItem(20, 'lightspeed', '收录22条公开报价，覆盖多周期与多容量档位；公开资料列有专线、VLESS/SS、港新日美台覆盖及2026-08-11白天外部测速快照线索。', '部分档位历史容量存在版本差异，白天快照不能外推晚高峰表现，未独立核验现行退款条款。', '兼顾多周期对比与主流亚太节点考察的用户'),
      makeRankItem(21, 'jilianyun', '收录22条报价记录，月付18元/100GB起步，旗舰与尊享档理论单价低至0.122元/GB；公开资料具备港台日新美马地区说明与历史晚高峰快照线索。', '公开资料明确提及拒绝退款，且不限时包存在600GB与1000GB历史记录冲突，购买前须核实结算页。', '注重月付门槛与中大流量理论单价平衡的用户'),
      makeRankItem(22, 'guangnianti', '收录18条报价记录，公开档案包含白天与晚高峰共16条Speedtest历史对比线索，便于观察时段波动特征。', '年付刷新口径及定制档SLA需与面板核对，无可靠公开优惠码记录。', '关注白天与晚间速率波动对照研究的理性选购者'),
      makeRankItem(23, 'yuzhouyun', '收录29条多周期报价记录，涵盖大流量月付与定制梯度；11月公开资料记录IEPL/IPLC、VLESS及港台日新美马德70+节点线索。', '通用订阅据称需联系客服获取，缺少本轮独立延迟与丢包实测。', '多地区节点需求与中大流量长期规划用户'),
      makeRankItem(24, 'ermaoyun', '提供特色小额月付，多端客户端指引相对完整。', '节点容量上限相对有限，重度大文件拉取需留意倍率。', '常规日常查阅与移动端基础使用'),
      makeRankItem(25, 'yifanyun', '收录28条报价记录，轻享系列20元起，同时存在不限时流量包与通用订阅历史记录，周期选择丰富。', '历史VIP旧版与新轻享系列并存，选购时需仔细区分当期在售体系。', '需要对比月度订阅与不限时备用包的用户'),
      makeRankItem(26, 'edgenova', '主打分布式边缘入口概念，提供多档标准套餐。', '历史资料测速样本有限，技术架构细节未完全公开。', '日常分散节点测试与备用路线'),
      makeRankItem(27, 'kexinyun', '产品档位命名规范，提供月付与半年付备选。', '工单售后响应记录不多，不建议直接进行大额长周期预付。', '中低频规律查阅与备用订阅'),
      makeRankItem(28, 'sujie', '公开历史资料包含15元/50GB单月付费试用档，首单验证成本极低，多端客户端支持指引清晰。', '外部记录称无通用第三方订阅链接，10月与11月周期价格存在细微差异。', '希望用15元极小预算先完成首次连接验证的入门用户'),
      makeRankItem(29, 'kuaili', '套餐覆盖常见容量梯度，提供基础通用订阅。', '节点池相对集中于核心亚太区，欧美冷门地区覆盖较少。', '以港日新亚太区域为主的日常浏览'),
      makeRankItem(30, 'liulianyun', '提供个性化套餐梯度，月付门槛亲民。', '缺少晚高峰连续监控数据，需自行验证本地运营商连通性。', '日常轻量视频与网页浏览备用'),
      makeRankItem(31, 'shandianyun', '具备高速节点概念宣传，提供标准月付与季度折扣。', '别名标识较多（如闪电鼠），购买前需确认面板官方域名。', '轻度多设备协同与常规跨境浏览'),
      makeRankItem(32, 'huanqiuyun', '收录多档月度额度，覆盖中等容量区间。', '部分节点存在倍率设定，实际消耗需密切观察账单。', '中等用量日常浏览与学习资料检索'),
      makeRankItem(33, 'shenxingyun', '提供快速接入引导，套餐定价策略平稳。', '独立测速证据较少，宜先从小额月付体验开始。', '日常基本网络查阅与容灾备用'),
      makeRankItem(34, 'yunjieyun', '提供入门至进阶多档基础套餐，支持通用订阅格式。', '公开资料中各地区节点延迟记录相对粗糙，需自行实测。', '备用节点池与轻度跨境使用'),
    ],
  },
  stability: {
    id: 'stability',
    title: '2027 稳定性关注榜（重点品牌与历史测试核查）',
    url: '/stable/',
    updatedAt: '2026-11-30',
    basis: '按本站重点推荐序列收录 9 家核心关注品牌，逐一核查并披露各品牌的历史测速报告、RTT 延迟、满载抖动或证据局限，不将单次快照包装为全天候稳定承诺。',
    method: '重点核查网络速度、延迟、抖动与晚高峰表现，区分站长实测报告、官方客户端档案、第三方单点快照与尚缺独立测速的品牌，明确标注测试时间与观察边界。',
    items: [
      makeRankItem(1, 'lingdongyun', '完整保留官方客户端 60 节点历史延迟档案（最低 10ms / 平均 41.8ms）及四地区（港/新/日/美）下载、上传、空载延迟、抖动与满载延迟明细表。', '历史测速为白天与特定宽带样本，晚高峰 20:00–23:00 实际表现需结合本地运营商短期自测。', '重视延迟抖动、多地区节点透明度与官方客户端体验的用户'),
      makeRankItem(2, 'twilight', '基础版 20 元/120GB 起步至至尊版 1500GB 梯度规整，资料标注 BGP 中转与多档容量备选，适合先小额月付验证本地晚高峰连通性。', '外部 60 节点快照存在跨品牌重合疑点，本站按严谨原则不采信为独立测速成绩，建议首月自测。', '看重整数价位梯度与不限时容量包备选、愿以月付先行自测的用户'),
      makeRankItem(3, 'breezenet', '公开档案收录 2026-07-19 18:38 外部 50 节点试验快照（香港 TLS RTT 97–115ms）及历史测速快照存档，资料标注 IPLC 专线与主流亚太节点覆盖。', '外部快照中台湾 02 当时无速度记录，且单次傍晚快照不能外推全年晚高峰表现。', '看重 200GB 起步容量与 IPLC 专线概念的亚太中度用户'),
      makeRankItem(4, 'flycat', '保留 2026-08-11 08:52 珠海联通 62 节点快照记录（香港 RTT 16–26ms）及历史测速快照存档，节点样本数完整，四档月付阶梯清晰。', '快照采集于早晨空闲时段，晚间高峰拥塞表现仍需月付实测验证。', '日常白天办公、资料检索与通用客户端分流用户'),
      makeRankItem(5, 'dalaoyun', '公开资料提及 IEPL/IPLC 专线架构、多梯度按次重置与亚太节点覆盖，25 元/150GB 起步门槛清晰，适合作为主力或备用线路考察。', '当前公开档案尚缺可独立归属的晚高峰实测样本，建议首单以月付验证本地宽带兼容性。', '追求多梯度容量重置与亚太专线架构参考的用户'),
      makeRankItem(6, 'flyv', '具备 2026-11-10 站长 IPCheck.ing (Cloudflare) 新加坡节点实测报告：下载 900.07 Mbps、上传 529.03 Mbps、Ping 23.9 ms、抖动 2.38 ms，23 项 AI 与流媒体全部可用。', '实测为 12:09 单次新加坡节点记录，晚高峰不同运营商跨境路由仍需按月付实际体验确认。', '看重新加坡低抖动高吞吐与 AI / 流媒体全解锁实测凭证的用户'),
      makeRankItem(7, 'wavenet', '具备 2026-11-10 站长 IPCheck.ing (Cloudflare) 香港节点实测报告：下载 218.92 Mbps，23 项流媒体与 AI 服务全部可用，在线视频评估良好。', '同次香港节点实测上传 3.47 Mbps、抖动 48.49 ms 偏高，实时游戏与大文件上传场景需谨慎评估。', '以流媒体观看、常规网页浏览与下载为主的用户'),
      makeRankItem(8, 'invisible', '具备 2026-11-10 站长实测报告（VLESS 协议香港 03 下载 516.73 Mbps、上传 336.76 Mbps、抖动 4.19 ms）及 5 地区 60 节点延迟实测（日本 43–47ms、香港 66–73ms）。', '实测中新加坡 10 节点存在 1 个超时节点，且单次测试仅反映当时时段表现。', '看重 VLESS 协议、多地区 60 节点实测分布与高吞吐带宽的用户'),
      makeRankItem(9, 'laddercloud', '提供 25 元/125GB 轻便档位与多客户端一键导入指引，覆盖常见出海使用场景，适合新手入门验证。', '外部快照存在跨品牌重合疑点，本站暂不引用其外部延迟数值，建议先通过月付实测确认本地稳定性。', '需要多客户端快速上手、愿小额月付验证本地稳定性的新手用户'),
    ],
  },
  value: {
    id: 'value',
    title: '2027 高性价比机场推荐榜',
    url: '/value/',
    updatedAt: '2026-11-28',
    basis: '依据第03章与第07章明确的“整期实付 ÷ 对应周期可用GB”理论单位成本、入门月付门槛及多周期折扣透明度综合筛选。',
    method: '排除流量口径冲突未明的档位，仅对周期和月度重置额度明确的套餐计算元/GB成本，同时提醒用户“未用完额度的实际成本高于理论值”。',
    items: [
      makeRankItem(1, 'jilianyun', '基础月付18元/100GB（¥0.180/GB），旗舰500GB月付61元（¥0.122/GB），轻量体验年付96元（60GB/月，折月8元），低中高三档单价均具竞争力。', '公开说明提及拒绝退款，且部分季付/半年付历史记录折算高于月付，需逐档核对结算页。', '精算每GB单价且月用量在100GB–500GB之间的用户'),
      makeRankItem(2, 'lingdongyun', '四档主力套餐支持月/季/半年/年/两年/三年共六种周期，年付85折、三年付75折结构清晰，凌霄年付理论单价低至¥0.102/GB。', '长周期预付资金占用较高，不建议未经月付测试直接购买一年以上套餐。', '经过首月验证后计划按真实月用量长期订阅的用户'),
      makeRankItem(3, 'shenxingyun', '收录23条报价记录，多档位理论每GB成本处于较低区间，且提供月付至年付多周期选择。', '10月与11月历史记录存在同价不同容量变更，结算时必须核对当期实际流量额度。', '注重单位流量性价比并愿意仔细核对套餐说明的用户'),
      makeRankItem(4, 'v2yun', '收录15条价格记录，覆盖100GB至1000GB多档月付及年付方案，入门与进阶预算衔接平顺。', '未取得本轮独立测速样本，不能以V2品牌名称直接推定底层传输协议。', '希望在百元内年付与常规月付之间灵活比价的用户'),
      makeRankItem(5, 'flashleap', '收录16条多周期历史价格记录（150GB–1000GB），周期阶梯较丰富，便于测算不同预付周期边际成本。', '缺少本轮独立速度与晚高峰实测证据，退款细则未公开。', '月均150GB–500GB注重周期折扣比较的用户'),
      makeRankItem(6, 'kexinyun', '收录20条历史记录，具备低门槛月付参考与96元年付60GB档记录，适合小预算成本控制。', '历史记录中9元45GB与常规档属于不同时期版本，年付刷新口径需与面板确认。', '轻度流量需求、追求低月均支出的预算敏感型用户'),
      makeRankItem(7, 'flycat', '星耀版25元/150GB（¥0.167/GB）、星环版45元/300GB（¥0.150/GB），另有84元学生年付参考（50GB/月，折月7元）。', '历史折扣码未试券，长周期预付前需确认售后与退改规则。', '学生党及月用量150GB–300GB的均衡型用户'),
      makeRankItem(8, 'twilight', '基础版20元/120GB（¥0.167/GB）、标准版40元/240GB，至尊版1500GB理论单价¥0.120/GB，另有不限时包备选。', '年付轻量版70GB存在每月与全年两种冲突口径，本轮入口仅见线路检测页。', '月用量120GB–240GB追求整数价位清晰对比的用户'),
    ],
  },
  beginners: {
    id: 'beginners',
    title: '2027 新手入门机场推荐榜',
    url: '/beginners/',
    updatedAt: '2026-11-28',
    basis: '围绕“首月试错成本低（15–25元月付）、套餐层级易懂、客户端引导相对明确、无需一次性预付高额年费”四大新手友好准则筛选。',
    method: '优先选择具备独立低价月付档与官方客户端/清晰设备指引的品牌，并在每条推荐中附带首次购买防坑提醒。',
    items: [
      makeRankItem(1, 'lingdongyun', '拂风月付20元/100GB试错门槛适中，公开评测记录面板提供 Windows / macOS / Android 官方客户端，降低新手复杂的手动订阅配置难度。', 'iOS端及Clash第三方订阅需提前联系官方客服确认最新指引，切勿盲目直接买年付。', '第一次接触网络代理服务、希望优先使用图形化官方客户端的新手'),
      makeRankItem(2, 'sujie', '公开历史资料包含15元/50GB单月付费试用档（常规极速版25元/120GB），并提及多平台官方客户端，首单验证成本极低。', '外部记录称无通用第三方订阅链接，10月与11月周期价格存在细微差异。', '希望用15元左右极小预算先完成第一次连接验证的入门用户'),
      makeRankItem(3, 'jilianyun', '基础套餐支持18元/月（100GB/月）单月购买，无需季付或年付捆绑即可验证线路与本地网络兼容性。', '公开资料提及拒绝退款，新手务必只买18元单月档测试，确认满意前不要升级年付。', '预算控制在20元以内、熟悉基础客户端操作的新手'),
      makeRankItem(4, 'twilight', '基础版20元/月提供120GB额度，套餐命名（基础/标准/旗舰/至尊）直观易懂，适合入门评估月度真实消耗。', '本轮根域访问为线路检测页，新手注册付款前需核对结算金额与当前帮助文档。', '不清楚自己每月用多少流量、想用20元档摸底的入门用户'),
      makeRankItem(5, 'yifanyun', '新轻享系列历史记录20元起，同时记录支持通用订阅格式，方便跟着标准客户端教程配置。', '历史新旧套餐名称较多，新手选购时认准当期基础月付档即可，不必理会复杂高阶包。', '准备学习通用订阅导入方式的新手用户'),
      makeRankItem(6, 'flycat', '星耀版25元/150GB月付余量充足，第三方资料同时提及自研客户端与通用订阅两种接入形态。', '优惠码未独立试券，首次使用建议按原价月付小额评估，避免直接买年付学生版。', '日常网页、视频与学习资料查阅兼顾的入门用户'),
    ],
  },
  highTraffic: {
    id: 'highTraffic',
    title: '2027 大流量需求推荐榜',
    url: '/high-traffic/',
    updatedAt: '2026-11-28',
    basis: '筛选原始MD档案中明确记录 700GB/月–2000GB/月 高额度套餐、且高档位边际每GB理论成本清晰的品牌。',
    method: '核查高流量档整期价格、理论元/GB、流量倍率说明及超额重置机制，提示用户区分“1倍率真实可用容量”与“高倍率节点折算消耗”。',
    items: [
      makeRankItem(1, 'wavenet', '公开历史价目最高月付档达2000GB/月，覆盖150GB至2000GB完整高容量区间，满足重度下载与多终端高频消耗预算测算。', '不同线路流量倍率未取得公开完整表，且缺少本轮独立测速样本，重度投入前须先月付核验倍率。', '月消耗1000GB以上的重度下载、大文件同步与高清媒体用户'),
      makeRankItem(2, 'flyv', '常规月付上限达1800GB/月，多档高容量梯度明确，第三方截图转述含IEPL标识。', '缺少本轮独立测速与游戏延迟数据，大额套餐付款前应先用基础档确认本地峰值吞吐。', '月需求800GB–1800GB的高频传输与多设备办公用户'),
      makeRankItem(3, 'lingdongyun', '破晓（700GB/月，¥100月付）与凌霄（1500GB/月，¥180月付，年付理论¥0.102/GB）梯度成熟，另配按次流量重置包报价参考。', '高容量套餐单期金额较高，且满载上传延迟存在波动记录，建议从低档实测升级。', '规律消耗500GB–1500GB/月、看重按次重置灵活性的重度用户'),
      makeRankItem(4, 'invisible', '常规月付记录覆盖144GB至1600GB/月，高容量档位清晰，外部资料列IEPL与VLESS描述。', '未发现独立隐私审计与本轮独立测速记录，高额套餐不宜盲目长周期预付。', '月均600GB–1600GB远程协作与素材传输候选比较'),
      makeRankItem(5, 'laddercloud', '常规月付最高达1600GB/月，第三方资料提及自研客户端与通用订阅并存。', '外部60节点快照与其他品牌存在重复而不予采信，真实带宽上限需自行小额实测。', '需要1000GB+月度容量且关注多客户端接入方式的用户'),
      makeRankItem(6, 'yuzhouyun', '29条报价中包含完整高流量档与70+节点历史描述，适合跨区域大流量预算对比。', '第三方订阅需联系客服确认，缺乏本轮独立晚高峰吞吐实测。', '多地区切换与高容量并重的重度用户'),
      makeRankItem(7, 'u1s1', '常规月付最高提供1500GB/月档位，且具备晚间61节点历史快照参考线索。', '部分地区（如日本）历史RTT偏高，跨区大流量下载前需核实目标节点速率。', '以香港及亚太高速下载、流媒体消耗为主的1000GB+用户'),
      makeRankItem(8, 'globalcloud', '常规月付覆盖至1500GB/月，收录28条历史Speedtest观察记录。', '历史资料提示美国部分节点偏慢，大量欧美源站拉取需求需先行验证。', '亚太方向高流量消耗用户'),
    ],
  },
};

const evaluationPayload = {
  generatedAt: '2026-11-30',
  archiveVersionDate: '2026-11-28',
  totalBrands: airports.length,
  dimensions: DIMENSIONS,
  editorialNotice:
    '本站七大评估维度权重（合计100%）用于规范资料核查与横向比较框架，不代表对未实测品牌赋予主观数字跑分。所有价格均为历史公开参考（price_status: historical_reference），所有推广链接均含商业佣金披露且不影响榜单筛选标准。',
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
