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

// 资料核对台账：每条报价与公开来源逐条对照的结果。只影响来源标注、备注和“资料核对记录”，不改动原始档案的价格与额度
const CHECK = JSON.parse(fs.readFileSync(path.join(OUT_CONTENT_DATA, 'verification.json'), 'utf8'));
// 站长在建档之后提供的更正：换过的推广链接、按套餐页截图整理的报价。原始档案保持原样，在这里覆盖
const OWNER = JSON.parse(fs.readFileSync(path.join(OUT_CONTENT_DATA, 'owner-updates.json'), 'utf8'));
// 台账里代表“站长提供的套餐页截图”的来源名。它不是网站，页面上要和公开来源分开写
const PLAN_PAGE_SOURCE = '套餐页截图';
const CYCLE_MONTHS = { 月付: 1, 季付: 3, 半年付: 6, 年付: 12, 两年付: 24, 三年付: 36 };
// 每 GB 单价四舍五入到三位小数。直接用 toFixed 会受浮点误差影响：¥16.15/100GB 会写成 0.161，实际是 0.162
const roundCost = (n) => Math.round(n * 1000 + 1e-6) / 1000;
const perGb = (n) => `¥${roundCost(n).toFixed(3)}/GB`;
const staleChecks = [];
const checkKeysUsed = new Set();
// 台账里的 brief 是榜单和表格用的短说法，只给原始档案没有写的栏目用。里面的线路名、协议名、数字和地区，都要在同一栏目的 facts 里找得到
const BRIEF_TOPICS = { line: '线路', protocol: '协议', nodes: '节点' };
const REGION_NAMES = '香港|台湾|日本|新加坡|美国|马来西亚|韩国|英国|德国|法国|土耳其|泰国|越南|菲律宾|印度|巴西|阿根廷|澳大利亚|加拿大|俄罗斯';
const briefTokens = (text) => text.match(new RegExp(`[A-Za-z][\\w.+]*|\\d+|${REGION_NAMES}`, 'g')) || [];
// 词要完整相同：“6”不能算在“60”里，“SS”不能算在“VLESS”里
const hasToken = (fact, token) => new RegExp(`(?<![A-Za-z0-9])${token.replace(/[.+]/g, '\\$&')}(?![A-Za-z0-9])`).test(fact);
// “香港 20，台湾、日本各 10” → 香港 20、台湾 10、日本 10。地区和数量要成对比对，写反了也能发现
const regionCounts = (text) =>
  [...text.matchAll(new RegExp(`((?:${REGION_NAMES})(?:、(?:${REGION_NAMES}))*)\\s*各?\\s*(\\d+)`, 'g'))].flatMap(([, names, n]) => names.split('、').map((name) => `${name} ${n}`));
const briefsUsed = new Set();
// 台账每一家、每一条刷新规则能写的项目。写错名称（例如 couponExclud）会被当作没有写，所以逐个比对
const BRAND_KEYS = ['date', 'sources', 'dates', 'plans', 'previous', 'previousDate', 'reset', 'coupon', 'couponNote', 'couponExclude', 'brief', 'facts'];
const RESET_KEYS = ['plan', 'month', 'ask', 'year', 'unknown', 'note'];
// 文字里写到了哪些对照过的来源。先去掉碰巧含有网站名称的普通词语：“机场选购”“机场选择”不是机场选，“得知路线”“通知路由器”不是知路
const sitesIn = (text) => {
  const said = text.replace(/机场选[购择]|[得通告获已未感不]知路[线由径]|认知路径/g, '');
  return Object.keys(CHECK.sites).filter((name) => said.includes(name));
};
// 来源名写错、漏写文字时直接报错，否则页面会印出“undefined”或空句子
for (const [id, b] of Object.entries(CHECK.brands)) {
  if (!b.coupon || ![b.sources, b.facts, b.reset].every(Array.isArray) || !b.plans) throw new Error(`${id}：台账缺少 sources、plans、reset、coupon 或 facts`);
  const wrongKey = Object.keys(b).find((k) => !BRAND_KEYS.includes(k)) ?? b.reset.flatMap((r) => Object.keys(r)).find((k) => !RESET_KEYS.includes(k));
  if (wrongKey) throw new Error(`${id}：台账没有“${wrongKey}”这一项，请检查名称`);
  for (const [key, r] of [...Object.entries(b.previous || {}), ...Object.entries(b.plans)]) {
    if (!Array.isArray(r.same)) throw new Error(`${id}/${key}：台账缺少 same（没有找到来源时写 []）`);
    if ((r.other || []).some((o) => !(o.price > 0) || !(o.gb > 0) || !o.sites?.length)) throw new Error(`${id}/${key}：other 的每一项都要写 price、gb 和 sites`);
    const oddKey = Object.keys(r).find((k) => !['price', 'quota', 'same', 'other', 'note', 'current', 'twoWays'].includes(k));
    if (oddKey) throw new Error(`${id}/${key}：台账没有“${oddKey}”这一项，请检查名称`);
  }
  if (b.reset.some((r) => !r.plan)) throw new Error(`${id}：reset 的每一项都要写 plan（哪一档）`);
  const notPlan = (b.couponExclude || []).find((key) => !b.plans[key]);
  if (notPlan) throw new Error(`${id}：couponExclude 里的“${notPlan}”不在 plans 里`);
  for (const name of b.sources) if (!CHECK.sites[name]) throw new Error(`${id}：来源“${name}”没有写进台账的 sites`);
  const named = [
    ...[...Object.values(b.plans), ...Object.values(b.previous || {})].flatMap((r) => [...r.same, ...(r.other || []).flatMap((o) => o.sites)]),
    ...b.reset.flatMap((r) => [r.month, r.ask, r.year, r.unknown].flat().filter(Boolean)),
  ];
  for (const name of [...named, ...Object.keys(b.dates || {})]) if (!b.sources.includes(name)) throw new Error(`${id}：“${name}”不在这一家的 sources 里`);
  // 说明文字里写到的来源也要列进 sources，否则页面上引用了它，来源列表里却没有
  const written = [b.coupon, b.couponNote, ...b.facts, ...Object.values(b.brief || {}), ...[...b.reset, ...Object.values(b.plans), ...Object.values(b.previous || {})].map((r) => r.note), OWNER.planPages[id] && JSON.stringify(OWNER.planPages[id])];
  const unlisted = sitesIn(written.filter(Boolean).join('\n')).find((name) => !b.sources.includes(name));
  if (unlisted) throw new Error(`${id}：文字里写到“${unlisted}”，它不在这一家的 sources 里`);
  for (const f of b.facts) if (!/^[^：]+：./.test(f)) throw new Error(`${id}：facts 要写成“栏目：说法”，这一条不是：${f}`);
  for (const [key, text] of Object.entries(b.brief || {})) {
    const fact = BRIEF_TOPICS[key] && factOf(id, BRIEF_TOPICS[key]);
    if (!fact) throw new Error(`${id}：brief.${key} 没有对应的 facts`);
    const said = new Set(regionCounts(fact));
    const odd =
      briefTokens(text).find((t) => !hasToken(fact, t) && !(/^(?:SS|Shadowsocks)$/.test(t) && /(?<![A-Za-z])SS(?![A-Za-z])|Shadowsocks/.test(fact))) ??
      regionCounts(text).find((pair) => !said.has(pair));
    if (odd) throw new Error(`${id}：brief.${key} 里的“${odd}”在 facts 里找不到`);
  }
}
// 登记更正时容易漏写、写错的几项。漏写会印出“undefined”，单位或周期写错会算错单价，所以直接报错
const isDate = (text) => /^20\d\d-\d\d-\d\d$/.test(text || '');
if (!isDate(CHECK.date) || !isDate(CHECK.dateTo) || CHECK.dateTo < CHECK.date)
  throw new Error(`台账的 date 和 dateTo 要写全站核对开始和补查完的日期，dateTo 不能早于 date；现在写的是 ${CHECK.date}、${CHECK.dateTo}`);
for (const [id, link] of Object.entries(OWNER.links)) {
  if (!isDate(link.date) || !/^https:\/\/[^\s/]+\/#\/\?code=[A-Za-z0-9]+$/.test(link.url || ''))
    throw new Error(`owner-updates.json 的 links.${id}：要写更换日期 date 和完整的 url（https://域名/#/?code=邀请码，前后没有空格）`);
}
for (const [id, page] of Object.entries(OWNER.planPages)) {
  const fail = (why) => {
    throw new Error(`owner-updates.json 的 planPages.${id}：${why}`);
  };
  const missing = ['date', 'images', 'imageNote', 'plans', 'previousNote', 'answers', 'texts'].filter((key) => !page[key]);
  if (missing.length) fail(`缺少 ${missing.join('、')}`);
  if (!isDate(page.date)) fail(`date 写的是“${page.date}”，要写成 2026-12-27 这样的日期`);
  if (page.lines && (!page.lines.tags?.length || !page.lines.detail)) fail('lines 要写 tags 和 detail');
  if (page.nodes && (!page.nodes.summary || !page.nodes.regions?.length || !page.nodes.detail)) fail('nodes 要写 summary、regions 和 detail');
  if (page.texts.some((t) => !Array.isArray(t) || t.length !== 2 || !t[0] || typeof t[1] !== 'string')) fail('texts 的每一条都要写成 ["旧句子", "新句子"]');
  const rowKeys = page.plans.flatMap((p) => Object.keys(p.prices || {}).map((c) => `${p.name}|${c}`));
  const twice = rowKeys.find((k, i) => rowKeys.indexOf(k) !== i);
  if (twice) fail(`“${twice}”写了两次`);
  for (const p of page.plans) {
    if (!p.reset) fail(`“${p.name}”缺少 reset（流量刷新规则）`);
    if (!/^\d+(\.\d+)?GB(\/月|总量|（刷新口径不明）)$/.test(p.quota || ''))
      fail(`“${p.name}”的 quota 写的是“${p.quota}”，只能写成“168GB/月”“247GB总量”或“60GB（刷新口径不明）”，TB 先换算成 GB`);
    const cycles = Object.keys(p.prices || {});
    const odd = cycles.find((c) => c !== '一次性' && !CYCLE_MONTHS[c]);
    if (odd) fail(`“${p.name}”的付款周期“${odd}”写错了，只能用 ${Object.keys(CYCLE_MONTHS).join('、')}、一次性`);
    if (!cycles.length || cycles.some((c) => !(p.prices[c] > 0))) fail(`“${p.name}”的 prices 要写每个付款周期的整期实付价，只写数字`);
  }
}
// 按截图更正过的品牌，每一档都要在台账里登记；其他品牌不能把截图写成来源
for (const id of new Set([...Object.keys(OWNER.planPages), ...Object.keys(CHECK.brands)])) {
  const page = OWNER.planPages[id];
  const records = CHECK.brands[id]?.plans || {};
  const keys = (page?.plans || []).flatMap((p) => Object.keys(p.prices).map((cycle) => `${p.name}|${cycle}`));
  const bad = page
    ? keys.find((k) => !records[k]?.same.includes(PLAN_PAGE_SOURCE))
    : Object.keys(records).find((k) => records[k].same.includes(PLAN_PAGE_SOURCE));
  if (bad) throw new Error(`${id}：“${bad}”在 owner-updates.json 和 verification.json 里对不上（来源“${PLAN_PAGE_SOURCE}”）`);
  if (!page) continue;
  const { previous, previousDate, date } = CHECK.brands[id];
  if (!previous || !isDate(previousDate)) throw new Error(`${id}：台账缺少 previous（更正前的旧记录）或 previousDate（旧记录的核对日期）`);
  if ((date || CHECK.date) < page.date) throw new Error(`${id}：截图是 ${page.date} 收到的，台账里这一家的 date 却是 ${date || CHECK.date}`);
  const lost = Object.keys(records).filter((k) => !keys.includes(k));
  if (lost.length) throw new Error(`${id}：台账登记了、owner-updates.json 里却没有的报价：${lost.join('、')}`);
}

// 台账 facts 写成“栏目：说法”，栏目可以合写（“线路与协议”“协议、节点、设备数和退款”）；取出某一栏目的说法
function factOf(brandId, topic) {
  const fact = CHECK.brands[brandId]?.facts.find((f) => f.split('：')[0].split(/[、与和]/).includes(topic));
  return fact ? fact.slice(fact.indexOf('：') + 1) : '';
}

// 同一说法写进品牌页各栏目时用的整句；台账没有这一栏目时返回空字符串
const NOT_SAID = '核对的来源都没有写到';
function checkedSay(brandId, topic) {
  const fact = factOf(brandId, topic);
  if (!fact) return '';
  return fact === NOT_SAID ? `核对的来源也没有写到${topic}。` : `核对的来源里，${fact}。`;
}

// 只在原始档案没有写这一栏目时调用。来源写到了、台账却没有短说法时报错，否则表格会漏掉已经查到的说法
function briefOf(brandId, key) {
  const text = CHECK.brands[brandId]?.brief?.[key] || '';
  const fact = factOf(brandId, BRIEF_TOPICS[key]);
  if (!text && fact && fact !== NOT_SAID) throw new Error(`${brandId}：原始档案没有写${BRIEF_TOPICS[key]}，核对的来源有说法，台账要补 brief.${key}`);
  if (text) briefsUsed.add(`${brandId}.${key}`);
  return text;
}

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
// 逐条补到该档位旁；它是入门档时，也随入门价一起显示，避免单个数字看起来像唯一记录。
// 内容取自原档，核对时弄清楚了来历的按核对结果写，不替读者取舍。键为“套餐名”，同名多周期时用“套餐名|周期”。
const PLAN_NOTES = {
  lingdongyun: { 至尊私人定制: '另有¥620旧报道' },
  invisible: Object.fromEntries(['历史小流量包', '历史标准流量包', '历史精英流量包'].map((name) => [name, '灵猫机场导航11月、机场观察站12月写没有不限时包'])),
  worryfree: { 历史100GB总量包: '异常旧记录，可能是折扣价误录' },
  kuajie: { 历史不限时包: '灵猫机场导航写没有不限时包，jichangtuijian1.com 11月10日看到仍在售' },
  sogo: { 历史入门A: '同价另记120GB', 历史入门B: '同价另记150GB', 历史入门C: '另有版本入门价为¥25' },
  u1s1: { 历史一次性流量包: '知路、梯子GPT 等 4 个来源写没有不限时包；jichangceshi.com 12月另记¥168/288GB' },
  shenxingyun: { 尝鲜包10月: '旧额度120GB', 基础包10月: '旧额度260GB', 尊享包10月: '旧额度520GB' },
  yunjieyun: { 轻云基础版: '套餐说明写¥25', 凌云进阶版: '套餐说明写¥45', 御云高级版: '套餐说明写¥75', 闲云随心包: '另记300GB' },
};
const planNoteKeysUsed = new Set();

// 原始档案里的优惠码记录。核对后的说法写在台账的 couponNote 里，有就优先使用，不在这里重复写
const COUPON_SUMMARY = {
  lingdongyun: { code: 'ld888', note: '8折历史记录（排除穿云、不限时包、定制）；未试券，以结算页为准' },
  twilight: { code: 'mm88', note: '历史活动标识，未试券；以服务商当期结算为准' },
  breezenet: { code: 'weifeng90', note: '历史活动标识，未试券；以服务商当期结算为准' },
  flycat: { code: 'flycat888', note: '外部资料称新用户季付及以上8折，11月导航未列此码；未试券，以服务商当期结算为准' },
  dalaoyun: { code: '无可靠记录', note: '档案有dly88、dly888两个标识，均未试券，套餐表暂不列出' },
  flyv: { code: 'fly20', note: '历史活动标识，未试券；以服务商当期结算为准' },
  wavenet: { code: 'lw888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  invisible: { code: 'yxr888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  laddercloud: { code: 'tzy888', note: '历史活动标识；灵猫机场导航11月页面另列2hy80（年付及以上8折）、2hy85（年付以下85折），均未试券，以服务商当期结算为准' },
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
  guangnianti: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  yuzhouyun: { code: 'YUZHOU553', note: '新客8折历史记录，限常规四档，小包与不限时包除外；未试券，以服务商当期结算为准' },
  ermaoyun: { code: 'ermao888', note: '85折历史记录，适用套餐未注明；未试券，以服务商当期结算为准' },
  yifanyun: { code: '1FLYYUN', note: '公开资料称9折，适用套餐未注明；未试券，以服务商当期结算为准' },
  edgenova: { code: 'xk808', note: '历史活动标识；另有eoht888的不同报道，两者均未试券，以服务商当期结算为准' },
  kexinyun: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  sujie: { code: 'sujie888', note: '历史活动标识，未试券；以服务商当期结算为准' },
  kuaili: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  liulianyun: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  shandianyun: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  huanqiuyun: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
  shenxingyun: { code: 'sx0077', note: '新客7折历史记录，适用套餐未注明；未试券，以服务商当期结算为准' },
  yunjieyun: { code: '无可靠记录', note: '原始档案没有优惠码记录' },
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
      // 品牌名以字母结尾时会和系统名连成“飞VWindows”，中间补一个空格
      question: cleanMdInline(m[1]).replace(/([A-Za-z0-9])(?=(?:Windows|iPhone)和)/g, '$1 '),
      // 答案会直接显示并写入 FAQPage，Markdown 链接只留文字
      answer: m[2].replace(/\r?\n/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim(),
    });
  }
  return faqs;
}

// 原档写明“刷新口径不明 / 重置口径未公开”的档位：不推断刷新周期，也不计算每 GB 成本（原档该列为“不计算”）
const isResetUnknown = (quotaStr) => /不明|未公开/.test(quotaStr || '');
// 原档写明额度有两种说法的档位（“来源冲突”“刷新口径有差异”），同样不计算每 GB 成本
const isQuotaDisputed = (quotaStr) => /冲突|差异|见第04章|见说明/.test(quotaStr || '');

function inferResetRule(cycle, quotaStr) {
  const q = quotaStr || '';
  if (isQuotaDisputed(q)) {
    return '额度有两种写法，见下方核对记录';
  }
  if (isResetUnknown(q)) {
    return '档案没有写明，见下方核对记录';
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

// 套餐页截图里的档位，整理成和原始档案套餐表一样的行，后面用同一套算法
const planPageRows = (page) =>
  page.plans.flatMap((shot) =>
    Object.entries(shot.prices).map(([cycle, price]) => ({
      cols: [shot.name, cycle, String(price), shot.quota, CYCLE_MONTHS[cycle] ? (price / CYCLE_MONTHS[cycle]).toFixed(2) : '', '', ''],
      shot: { ...shot, date: page.date },
    }))
  );

// ledger：核对结果写在台账的哪一栏。plans = 现在的报价，previous = 按截图更正前的旧记录
function parsePlanRow(row, brandId, couponCode, ledger = 'plans') {
  const { cols, shot } = row;
  const name = cols[0] || '';
  const cycle = cols[1] || '';
  const rawPrice = Number(String(cols[2] || '').replace(/[^\d.]/g, ''));
  const rawQuota = cols[3] || '';
  const rawCostPerGb = cols[5] || '';
  const rawDiscountNote = cols[6] || '';

  // 套餐表写“刷新口径不明”，专项资料里却写明有来源写每月、有来源写全年的（可信云的 ¥96 年付），台账这一档写 twoWays，按“两种写法”处理
  const twoWays = isQuotaDisputed(rawQuota) || Boolean(CHECK.brands[brandId]?.[ledger]?.[`${name}|${cycle}`]?.twoWays);
  const resetUnknown = !twoWays && isResetUnknown(rawQuota);

  const resetRule = shot ? shot.reset : inferResetRule(cycle, twoWays ? '来源冲突' : rawQuota);
  const quotaGb = parseQuotaGb(rawQuota);
  const isAmbiguous = twoWays || resetUnknown;

  let annualMonthlyAvg = '—';
  if (cycle === '年付' && Number.isFinite(rawPrice) && rawPrice > 0) {
    annualMonthlyAvg = `¥${(rawPrice / 12).toFixed(2)}/月（年付折月）`;
  } else if (['季付', '半年付', '两年付', '三年付'].includes(cycle) && Number.isFinite(rawPrice) && rawPrice > 0) {
    annualMonthlyAvg = `¥${(rawPrice / CYCLE_MONTHS[cycle]).toFixed(2)}/月（周期折月）`;
  } else if (cycle === '月付' && Number.isFinite(rawPrice)) {
    annualMonthlyAvg = `¥${rawPrice.toFixed(2)}/月（单月实付）`;
  } else if (cycle === '一次性') {
    annualMonthlyAvg = '不适用（一次性总量）';
  }

  // Strictly follow formula: 每GB成本 = 套餐价格 ÷ 对应可用流量 (only when cycle & quota are unambiguous)
  let computedCostPerGb = resetUnknown ? `不计算（${shot ? '套餐页' : '档案'}没有写明刷新规则）` : twoWays ? '不计算（额度写法不一）' : '不计算';
  let numericCostPerGb = null;
  if (!isAmbiguous && quotaGb && quotaGb > 0 && Number.isFinite(rawPrice) && rawPrice > 0) {
    const cycleMonths = CYCLE_MONTHS[cycle];
    if (cycle === '一次性' || rawQuota.includes('总量')) {
      numericCostPerGb = rawPrice / quotaGb;
      computedCostPerGb = perGb(numericCostPerGb);
    } else if (cycleMonths) {
      const totalAvailableGb = quotaGb * cycleMonths;
      numericCostPerGb = rawPrice / totalAvailableGb;
      computedCostPerGb = perGb(numericCostPerGb);
    }
  } else if (!isNaN(Number(rawCostPerGb)) && Number(rawCostPerGb) > 0 && !isAmbiguous) {
    numericCostPerGb = Number(rawCostPerGb);
    computedCostPerGb = perGb(numericCostPerGb);
  }

  // 原档的“周期月”就是按付款日算的每个月，页面一律写“/月”。额度后面写的“来源冲突，见说明”“刷新口径不明”等，换成指向说明的写法；quotaRaw 保留原文
  const quotaDisplay = /^\d+(\.\d+)?$/.test(rawQuota.trim())
    ? `${rawQuota.trim()}GB/月`
    : rawQuota
        .trim()
        .replace('/周期月', '/月')
        .replace(/^(\d+(?:\.\d+)?)(?=（|总量)/, '$1GB')
        .replace(/（(?:来源冲突，见说明|刷新口径有差异)）/, '（两种写法，见说明）')
        .replace(/（(?:重置口径未公开|刷新口径不明)）/, twoWays ? '（两种写法，见说明）' : '（刷新规则见说明）');
  const noteKey = shot ? undefined : [`${name}|${cycle}`, name].find((k) => PLAN_NOTES[brandId]?.[k]);
  if (noteKey) planNoteKeysUsed.add(`${brandId}/${noteKey}`);
  // 原始档案的价格或额度改动后，旧的核对结果不再适用，要重新核对并更新台账
  const checkKey = `${name}|${cycle}`;
  const record = CHECK.brands[brandId]?.[ledger]?.[checkKey];
  const check = record && record.price === rawPrice && record.quota === rawQuota ? record : null;
  if (record) checkKeysUsed.add(`${brandId}/${ledger}/${checkKey}`);
  if (!check) staleChecks.push(`${brandId}/${checkKey}`);
  if (shot && !check) throw new Error(`${brandId}/${checkKey}：截图里的价格或额度与台账 verification.json 不一致（owner-updates.json 写 ${rawPrice}、${rawQuota}，台账写 ${record?.price}、${record?.quota}，quota 两处要写得完全一样）`);
  const planNote = [noteKey && PLAN_NOTES[brandId][noteKey], shot?.note, check?.note].filter(Boolean).join('；');
  // 别的来源写了不同数字，档位旁却没有写出来，读者会以为没有出入。截图档位的不同数字统一列在“资料核对记录”的表里
  const ownGb = Number(rawQuota.match(/\d+(?:\.\d+)?/)?.[0]);
  const unsaid = (shot ? [] : check?.other || []).filter(
    (o) => (o.price !== rawPrice && !planNote.includes(String(o.price))) || (o.gb !== ownGb && !planNote.includes(String(o.gb)))
  );
  if (unsaid.length) throw new Error(`${brandId}/${checkKey}：台账写有不同数字，note 没有写出来：${JSON.stringify(unsaid)}`);

  let couponField = couponCode === '无可靠记录' ? '无可靠记录' : `${couponCode}（历史记录，未试券）`;
  if (brandId === 'lingdongyun') {
    if (rawDiscountNote && rawDiscountNote !== '不参与' && !isNaN(Number(rawDiscountNote))) {
      couponField = `ld888（条件性8折参考 ¥${Number(rawDiscountNote).toFixed(2)}，未试券）`;
    } else if (rawDiscountNote === '不参与') {
      couponField = '不参与历史折扣活动';
    }
  }
  if (shot?.noDiscount) couponField = '不支持优惠打折（套餐页写明）';

  // 同一档位在不同来源有另一个价格或容量：全部保留，单列一行，不参与入门价和最低单价。这些字眼是原档的写法，截图里的套餐名不按它判断。
  // 名称带“旧记录”“另一记录”、核对时却看到仍在售的，台账这一档写 current，不算旧记录
  const isHistoricalAlt = !shot && !check?.current && /旧记录|另一记录|另一周期记录|另一历史价格|另一来源|旧年付|旧版/.test(name);
  const isCustom = /定制/.test(name);

  // “已核实”只表示价格、周期和额度至少与一个公开来源（或站长提供的套餐页截图）相同，不代表服务商确认，也不是当期结算价。
  // 后半段写这一档要留意什么，每一种的含义列在 src/lib/archive.ts 的 CHECK_NOTES，品牌页摘要用的说法在下面的 CHECK_NOTE_TEXT，三处要一起改。
  // 没有公开来源写着相同数字的，不能标“已核实”，只写“仅见原始档案”；不同来源的数字全部保留，不挑较低的价格。
  const checkNote = !check?.same.length
    ? ''
    : shot
      ? PLAN_PAGE_SOURCE
      : isHistoricalAlt
        ? '历史版本'
        : twoWays
          ? '两种写法'
          : resetUnknown
            ? '刷新见说明'
            : isCustom
              ? '定制套餐'
              : planNote
                ? '见备注'
                : check.same.length === 1
                  ? '单一来源'
                  : '来源一致';
  if (checkNote && checkNote !== PLAN_PAGE_SOURCE && !CHECK_NOTE_TEXT[checkNote]) throw new Error(`标签“${checkNote}”没有写进 CHECK_NOTE_TEXT，品牌页的摘要会漏数这一类`);
  const priceStatusLabel = checkNote ? `已核实 · ${checkNote}` : check ? '仅见原始档案' : '尚未核对';
  // noted 里只有“见备注”的一部分参与最低单价（见 validUnitCosts），archive 都不参与
  const priceStatusTone = { [PLAN_PAGE_SOURCE]: 'shot', 来源一致: 'verified', 单一来源: 'single', '': 'archive' }[checkNote] ?? 'noted';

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
  // 截图没有优惠码一栏。档案写明优惠码不适用的档位（灵动云的穿云、不限时包和定制，宇宙云的不限时包），和原来一样标“不参与”
  const outsideCoupon = (brandId === 'lingdongyun' && (cycle === '一次性' || /穿云|定制/.test(name))) || (brandId === 'yuzhouyun' && cycle === '一次性');
  if (shot?.noDiscount || (shot && outsideCoupon)) couponShort = '不参与';
  // 核对的来源写明不能用优惠码的档位，逐家登记在台账的 couponExclude。放在最后判断，不让上面的写法盖掉
  if (CHECK.brands[brandId]?.couponExclude?.includes(checkKey)) couponShort = '不参与';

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
    priceStatus: shot ? `套餐页截图报价（站长 ${shot.date} 提供，付款前以结算页为准）` : '历史参考报价（2026-10/11整理，付款前以结算页为准）',
    priceStatusLabel,
    priceStatusTone,
    checkNote,
    isHistoricalAlt,
    isCustom,
    planNote,
    // 写有相同记录的公开来源数量；null 表示还没有核对
    sourceCount: check ? check.same.length : null,
    // 只有一个来源写着相同数字时，写出是哪一个；截图档位不算
    onlySource: !shot && check?.same.length === 1 ? check.same[0] : '',
  };
}

const formatMoney = (n) => `¥${Number.isInteger(n) ? n : n.toFixed(2)}`;

// “已核实 · 某某”里的简写，在核对记录里写成完整说法，并按这里的顺序列出
const CHECK_NOTE_TEXT = {
  来源一致: '至少两个来源写的数字相同',
  单一来源: '只有一个来源写到、没有看到别的写法',
  见备注: '另有备注',
  两种写法: '流量有两种写法',
  刷新见说明: '档案没有写明刷新规则',
  历史版本: '是旧记录或另一组记录',
  定制套餐: '是定制套餐',
};

// 价格取自套餐页截图的品牌：说明价格从哪里来，再写公开来源里相同、不同和没有写到的各有几条（三项相加等于总数）
function planPageSummary(record, plans, page) {
  const inPublic = (p) => record.plans[`${p.name}|${p.cycle}`].same.some((s) => s !== PLAN_PAGE_SOURCE);
  const hasOther = (p) => record.plans[`${p.name}|${p.cycle}`].other?.length > 0;
  const same = plans.filter(inPublic).length;
  const both = plans.filter((p) => inPublic(p) && hasOther(p)).length;
  const differ = plans.filter((p) => !inPublic(p) && hasOther(p)).length;
  const alone = plans.length - same - differ;
  const counts = [
    same ? `${same} 条有相同记录${both ? `（其中 ${both} 条另有来源写了别的数字）` : ''}` : '没有一条写着相同的数字',
    differ && `${differ} 条只写了别的数字`,
    alone && `${alone} 条没有写到`,
  ].filter(Boolean);
  return {
    basis: `${page.date} 按站长提供的套餐页截图更正，${plans.length} 条报价都取自截图，${same ? `其中 ${same} 条在公开来源也有相同记录` : '公开来源里没有相同记录'}；截图上${page.imageNote}，本站也没有登录结算页核对，不代表服务商确认`,
    summary: `${plans.length} 条报价都取自站长 ${page.date} 提供的 ${page.images} 张套餐页截图，图上${page.imageNote}。公开来源里，${counts.join('，')}${both + differ ? '；不同的数字列在下表' : ''}。`,
  };
}

// 只有一个来源写到的报价，按来源写出是哪几档。这个来源若是原始档案自己引用过的，相同只能说明抄录一致，要写明
function singleSourceText(plans, sourcesList) {
  const single = plans.filter((p) => p.onlySource);
  if (single.length === 0) return '';
  const sites = [...new Set(single.map((p) => p.onlySource))];
  // 付款周期相同的档位合在一起写：“行星基础版、恒星标准版（半年付、两年付）”
  const plansOf = (site) => {
    const byName = new Map();
    for (const p of single) if (p.onlySource === site) byName.set(p.name, [...(byName.get(p.name) || []), p.cycle]);
    const byCycles = new Map();
    for (const [name, cycles] of byName) byCycles.set(cycles.join('、'), [...(byCycles.get(cycles.join('、')) || []), name]);
    return [...byCycles].map(([cycles, names]) => `${names.join('、')}（${cycles}）`).join('、');
  };
  const cited = sites.filter((name) => sourcesList.some((s) => s.includes(name)));
  const list = sites.map((site) => `${site.replace(/([A-Za-z])$/, '$1 ')}写有${plansOf(site)}`).join('；');
  return `有 ${single.length} 条只在一个来源找到相同记录：${list}。${cited.length ? `原始档案本来就引用过${cited.join('、')}，所以${sites.length > cited.length ? '这部分' : ''}只能说明抄录一致。` : ''}`;
}

// 把核对台账整理成品牌页“资料核对记录”的内容
function buildVerification(brandId, plans, sourcesList) {
  const record = CHECK.brands[brandId];
  if (!record) return null;
  const page = OWNER.planPages[brandId];
  // 只重新核对某一家时，日期写在那一家下面，不影响其他品牌；之后又全站核对过的，取较晚的一天
  const date = [record.date, CHECK.date].filter(Boolean).sort().at(-1);
  // sourceCount：0 = 核对过，只见于原始档案；null = 档案改动后还没有重新核对，两者分开写
  const archiveOnly = plans.filter((p) => p.sourceCount === 0);
  const unchecked = plans.filter((p) => p.sourceCount === null).length;
  const found = plans.length - archiveOnly.length - unchecked;
  // “档案已核实”指每条报价都和公开来源对照过：找到相同记录的逐条标“已核实”，没有找到的标“仅见原始档案”，两种条数都写进说明
  const status = unchecked ? '尚未核对' : found ? '已核实' : '仅见原始档案';
  const label = status === '已核实' ? '档案已核实' : unchecked && unchecked < plans.length ? `${unchecked} 条报价尚未核对` : status;
  const noteCounts = Object.entries(CHECK_NOTE_TEXT)
    .map(([key, text]) => [plans.filter((p) => p.checkNote === key).length, text])
    .filter(([n]) => n > 0);
  const foundText =
    found === plans.length
      ? `${plans.length} 条报价全部找到相同记录`
      : `${plans.length} 条报价中 ${[
          `${found} 条找到相同记录`,
          archiveOnly.length && `${archiveOnly.length} 条只见于原始档案`,
          unchecked && `${unchecked} 条在档案改动后还没有重新核对`,
        ]
          .filter(Boolean)
          .join('，')}`;
  const others = (p) => (p.sourceCount === null ? [] : record.plans[`${p.name}|${p.cycle}`].other || []);
  const sameSites = (p) => record.plans[`${p.name}|${p.cycle}`].same;
  const listSites = (sites) => (sites.length > 3 ? `${sites.slice(0, 2).join('、')}等 ${sites.length} 个来源` : sites.join('、'));
  // 来源名以英文字母结尾（如 Siilas）时，和后面的中文之间留一个空格
  const sitesSay = (sites, text) => listSites(sites).replace(/([A-Za-z])$/, '$1 ') + text;
  // 额度有冲突的档位没有 quotaGb（不参与计算），显示时取原文里的数字
  const quotaOf = (p) => p.quotaGb ?? p.quotaRaw.match(/\d+(?:\.\d+)?/)?.[0];
  // 只有一种情况时不必逐项数
  const detail =
    noteCounts.length === 1
      ? `${noteCounts[0][1]}。`
      : `${found === plans.length ? '其中 ' : `找到的 ${found} 条里，`}${noteCounts.map(([n, text]) => `${n} 条${text}`).join('，')}。`;
  return {
    date,
    status,
    label,
    found,
    basis: `${date} 逐条对照公开来源，${foundText}；没有登录结算页，不代表服务商确认`,
    summary: `${foundText}。${found ? detail : ''}`,
    ...(page && planPageSummary(record, plans, page)),
    singleSource: singleSourceText(plans, sourcesList),
    diffs: plans
      .filter((p) => others(p).length > 0)
      .map((p) => ({
        plan: p.name,
        cycle: p.cycle,
        ours: { record: `${formatMoney(p.price)} / ${quotaOf(p)}GB`, sources: p.sourceCount ? listSites(sameSites(p)) : '仅见原始档案' },
        others: others(p).map((o) => ({ record: `${formatMoney(o.price)} / ${o.gb}GB`, sources: listSites(o.sites) })),
      })),
    // 只见于原始档案的档位。第 19–34 号档案引用的“11月品牌价目汇总”已经打不开，找到的网页存档里没有这一家时，说明出处为什么查不到
    archiveOnly: archiveOnly
      .map((p) => `${p.name}（${p.cycle}，${formatMoney(p.price)}）`)
      .join('、')
      .concat(archiveOnly.some((p) => others(p).length > 0) ? '；公开来源写的数字见上表' : '')
      .concat(
        archiveOnly.length && !record.sources.includes('品牌价目汇总') && sourcesList.some((s) => s.includes('11月品牌价目汇总'))
          ? '；原始档案引用的“11月品牌价目汇总”页面已经打不开，找到的 2026-10-04 网页存档里没有这一家'
          : ''
      ),
    reset: record.reset.map(
      (r) =>
        `${r.plan}：${[
          r.month && sitesSay(r.month, '写每月刷新'),
          r.ask && sitesSay(r.ask, '写每月，但提醒付款前先确认'),
          r.note,
          r.year && sitesSay(r.year, '写全年总量'),
          r.unknown && sitesSay(r.unknown, '没有写明'),
        ]
          .filter(Boolean)
          .join('，')}`
    ),
    coupon: record.coupon,
    facts: record.facts,
    sources: record.sources.map((name) => `${name}（${record.dates?.[name] || CHECK.sites[name]}）`),
  };
}

function extractSpecialNotes(ch02Raw) {
  const m = ch02Raw.match(/\*\*品牌专项资料（历史转述）：\*\*\s*([\s\S]*?)(?:\r?\n\r?\n|$)/);
  return m ? cleanMdInline(m[1]) : '';
}

// 只属于部分档位的线路，不能写成全品牌线路：唯兔云依据档案第08章，神行云依据核对台账（三个来源写法一致）
const SCOPED_LINES = {
  v2yun: ['IEPL（仅年付加强专线档，资料转述）', 'IPLC（常规套餐，来源说法）'],
  shenxingyun: ['IEPL（仅年付特惠版，资料转述）', 'IPLC（月付三档，资料转述）'],
};
// 核对的来源写到、摘要里却没有的名称。摘要只写原始档案（或截图）的说法，来源另写的单独一栏，由比较表和协议说明注明，免得读者以为没有出入
const LINE_NAMES = [['IEPL', /IEPL/], ['IPLC', /IPLC/], ['BGP', /BGP/]];
const PROTOCOL_NAMES = [['SS', /\bSS\b|Shadowsocks/], ['VLESS', /VLESS/], ['Trojan', /Trojan/], ['VMess', /VMess/], ['Hysteria2', /Hysteria2/]];
const alsoSaid = (brandId, topic, names, summary) => {
  if (brandId === 'lingdongyun') return [];
  // “没有写明 IEPL 还是 IPLC”这样的分句不算写到
  const said = factOf(brandId, topic).split(/[；，]/).filter((s) => !/没有写明|没有公开/.test(s)).join('；');
  return names.filter(([, re]) => re.test(said) && !re.test(summary)).map(([name]) => name);
};
// 2026-11 的原始档案没有写线路的品牌，摘要用台账的 brief.line（核对时看到的来源说法）；没有写 brief 的才用这一句
const LINE_UNSTATED = '档案没有写明线路（来源说法见核对记录）';
// 第 08、10 章的首句如果只写客户端和订阅（Sogo云），已列在客户端一节，线路和协议说明里不再重复
const dropClientLead = (text) => text.replace(/^(?![^。]*(?:线路|专线|IEPL|IPLC|BGP|协议|VLESS))[^。]*客户端[^。]*。\s*/, '');

function summarizeLines(brandId, ch02Raw, ch08Raw) {
  const special = extractSpecialNotes(ch02Raw);
  const cleanedCh08 = ch08Raw
    .replace(/若无明确线路记录，不认定采用专线；IEPL\/IPLC等名称不是线路认证或SLA。/g, '')
    .replace(/线路及宣传证据见第02章专项资料。/g, '')
    .replace(/专线名称只能作为产品描述[^。]*。/g, '')
    .replace(/IEPL\/IPLC名称也不能推出[^。]*。/g, '')
    .replace(/BGP是路由机制[^。]*。/g, '');
  const combined = `${special} ${cleanedCh08}`;
  const tags = [...(SCOPED_LINES[brandId] || [])];
  if (tags.length === 0) {
    if (/IEPL/i.test(combined)) tags.push('IEPL（资料转述）');
    if (/IPLC/i.test(combined)) tags.push('IPLC（资料转述）');
    if (/BGP/i.test(combined)) tags.push('BGP（资料转述）');
  }
  const brief = tags.length === 0 ? briefOf(brandId, 'line') : '';
  if (tags.length === 0) tags.push(brief || (/专线/.test(combined) ? '专线表述（历史转述）' : LINE_UNSTATED));
  // 专项资料全文已列在“专项档案记录”，这里只留写到线路的分句
  const lineRecord = (special.match(/[^。；]*(?:IEPL|IPLC|BGP|专线)[^。；]*/g) || []).map((s) => `${s.trim()}。`).join('');
  // 各来源写的线路名称常和档案不一样，也可能只对应部分档位，一并写出。灵动云的来源说法较长，只列在“资料核对记录”
  const said = brandId === 'lingdongyun' ? '' : checkedSay(brandId, '线路');
  const scopedNote = brief ? `原始档案没有写明线路。${said}` : said;
  const detail = special
    ? `${lineRecord}${scopedNote}线路说明：公开宣传中的专线或路由名称仅作产品资料整理，非运营商合同或物理链路独立认证。`
    : `${dropClientLead(cleanMdInline(ch08Raw.split(/\r?\n\r?\n/)[0] || ch08Raw))}${scopedNote}`;
  const summary = tags.join(' / ');
  return { tags, summary, others: alsoSaid(brandId, '线路', LINE_NAMES, summary), detail, ...(brief && { fromSources: true }) };
}

function summarizeProtocols(brandId, ch02Raw, ch08Raw, ch10Raw) {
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
  const inArchive = protos.length > 0;
  const brief = inArchive ? '' : briefOf(brandId, 'protocol');
  if (!inArchive) protos.push(brief || `${factOf(brandId, '协议') ? '档案和核对的来源都' : '档案'}没有写到协议（以账户面板为准）`);
  // 线路和协议写在同一条说法里的，上面的“线路资料”已经印过全文，这里不再重复一遍
  const fact = factOf(brandId, '协议');
  const said = !(inArchive || brief) || brandId === 'lingdongyun' ? '' : fact && fact === factOf(brandId, '线路') ? '各来源写到的协议见“线路资料”。' : checkedSay(brandId, '协议');
  const archived = protos.join(' / ');
  const others = alsoSaid(brandId, '协议', PROTOCOL_NAMES, archived);
  return {
    list: protos,
    summary: inArchive && others.length ? `${archived}（另有来源写 ${others.join('、')}）` : archived,
    // 摘要已经写明“都没有写到”的，不再重复；灵动云的来源说法只列在“资料核对记录”
    detail: `${dropClientLead(cleanMdInline(ch10Raw))}${said}`,
    inArchive,
  };
}

// 站长提供的延迟图列出了各地区的节点数；档案没有写节点的品牌，用图里的数字
const REGION_ORDER = ['香港', '台湾', '日本', '新加坡', '美国', '马来西亚'];
function nodesFromReport(brandId) {
  const report = NODE_TESTS.reports.find((r) => r.brandId === brandId && r.status === 'ready');
  if (!report) return null;
  const list = [...report.regions].sort((a, b) => REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region));
  // 图里没有显示全的（梯子云少了新加坡01、06），跟着数目一起写，免得读成只有这些节点
  const hidden = report.countNote?.match(/未展示的[^（）]+不计入/)?.[0];
  return {
    regions: list.map((r) => r.region),
    summary: `${list.map((r) => `${r.region}${r.nodes}`).join(' / ')}（${NODE_TESTS.archivedAt} 收录的延迟图，列出 ${report.kpis.nodes} 个节点${hidden ? `，${hidden}` : ''}）`,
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
  let summary = '没有公开完整的现行节点清单（以账户面板为准）';
  if (found.length > 0 && countMatch) {
    summary = `历史资料提及 ${countMatch[1]} 节点（${found.join(' / ')} 等，资料转述）`;
  } else if (found.length > 0) {
    summary = `历史资料提及 ${found.join(' / ')} 等地区（实时覆盖以面板为准）`;
  } else if (countMatch) {
    summary = `公开资料称约 ${countMatch[1]} 个节点（资料转述，地区以账户面板为准）`;
  }
  // 档案没有写地区和节点数的，先用本站收录的延迟图，再用核对时看到的来源说法
  const inArchive = found.length > 0 || Boolean(countMatch);
  const report = inArchive ? null : nodesFromReport(brandId);
  const brief = inArchive || report ? '' : briefOf(brandId, 'nodes');
  const said = inArchive && factOf(brandId, '节点') === NOT_SAID ? '' : checkedSay(brandId, '节点');
  return {
    summary: report?.summary || brief || summary,
    regions: report?.regions || (brief ? REGION_ORDER.filter((r) => brief.includes(r)) : found),
    // 专项资料全文已列在“专项档案记录”，这里不再重复；没写到地区或节点数的，直接说明没有记录
    detail: `${cleanMdInline(ch09Raw).replace(
      '第02章保留已发现的地区或节点数报道；未列地区不表示不存在，',
      inArchive ? '已发现的地区或节点数报道见第02章；未列地区不表示不存在，' : '档案没有记录节点地区或数量；'
    )}${said}`,
    nodeTable: [],
    ...(brief && { fromSources: true }),
  };
}

// 快照里会影响解读、而摘要句没有写到的事实（逐条对过原图或原始档案）
const SNAPSHOT_NOTES = {
  breezenet: '原图另见香港09 为 211ms、日本05 平均仅 8KB/s。',
  globalcloud: '档案没有收录逐条数值。',
  jilianyun: '档案没有收录具体数值。',
};

// “晚高峰表现”开头引用的第三方记录，原档没有说明时段的补一句，免得读成晚高峰成绩
const PEAK_NOTES = {
  globalcloud: '档案没有写明测试时段。',
  civet: '测于 18:45，不在 20:00–23:00 的晚高峰时段。',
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
      speedSummary: `公开记录（2026-10-23 下午，广州天河，单次；发布站点有推广关系）：下载香港24.10、日本24.92、美国18.25、新加坡18.14 Mbps。${owner.speed}`,
      latencySummary: `公开记录（2026-10-23 下午，广州天河，单次）：新加坡26.33ms、香港58.35ms、日本100.00ms、美国203.95ms，上传满载时升至291.7–751.45ms。${owner.latency}`,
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
  let evidenceLevel = owner.any ? 'D 站长提供的截图（非本站测试）' : '暂无测速记录';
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
    peakSummary: cleanMdInline(ch13Raw).replace('如需判断晚高峰', (s) => (PEAK_NOTES[brandId] || '') + s),
    speedTable: [],
    latencyTable: [],
    speedDetail: special ? `${special} ${cleanMdInline(ch11Raw)}` : cleanMdInline(ch11Raw),
    latencyDetail: cleanMdInline(ch12Raw),
  };
}

// 原始档案各章用“见第03章”互相引用，页面上没有显示章号。生成页面数据时换成页面上真实存在的栏目名；原始 MD 不改。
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

// 句子里写“等 N 个来源”的，数目从台账取，补了来源不用再改句子。这些句子说的是原始档案的报价，按截图更正以后在 previous 里，所以先查 previous
function sameCount(brandId, key) {
  const record = CHECK.brands[brandId]?.previous?.[key] ?? CHECK.brands[brandId]?.plans[key];
  if (!record) throw new Error(`${brandId}：EDITOR_NOTE_RULES 用到的“${key}”不在台账的 plans 或 previous 里，请检查名称`);
  return record.same.length;
}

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
  [/重置包历史报价（独立于29条套餐）/g, '重置包报价（不算在 29 条套餐里，来源见“资料核对记录”）'],
  [/用户提供的原始推广入口：访问；本轮根域访问结果：/g, '本站使用的推广入口；整理档案时访问根域的结果：'],
  [/用户本轮链接（2026-11-28，指定AFF）/g, '本站使用的推广链接（2026-11-28）'],
  [/\s*未来更新时应保留历史版本、记录实际结算日期及来源；如发现冲突先标记差异，不能用推测覆盖。/g, ''],
  [/2026-11-28迁移说明：\s*复用2026-11-27历史档案并映射到灵动云V2\.2结构；推广链接已更新，旧档中的检索时间和测试限制仍有效。/g, '2026-11-28 沿用 11-27 整理的历史档案，检索时间和测试限制不变。'],
  [/品牌映射基于外部资料及指定推广域名含shandianshu，不能误写为其他同名服务/g, '品牌对应关系依据外部资料和推广域名（含 shandianshu）判断，请与其他同名服务区分'],
  // 原档第 07–18 号的“编辑展示名次”比目录序号小 1；综合榜按目录序号排列，所以这一句只写“编辑名次不等于质量排名”
  [/编辑名次\s*\d+\s*不等于质量排名/g, '编辑名次不等于质量排名'],
  [/无配置文件证据时不增加SS、VLESS、Trojan或VMess的支持承诺/g, '没有配置文件可以核对，除已记录的线索外，本站不另写支持哪些协议'],
  [/平台支持只采用“专项档案记录”中有来源的宣传或测试，Netflix、Disney\+、YouTube需区分能打开、能播放、地区及画质。没有实测不标为已解锁/g, 'Netflix、Disney+、YouTube 要分开看能否打开、能否播放、地区和画质。本站没有实测，不标为已解锁；档案没有记录流媒体支持情况'],
  [/只引用“专项档案记录”中有出处的声明；没有本次ChatGPT、Claude或Gemini功能测试/g, '本站没有 ChatGPT、Claude 或 Gemini 的功能测试记录，档案也没有记录这些平台能否使用'],
  [/不得从缺乏证据推断停运或可靠/g, '缺乏证据时，既不能说它停运，也不能说它可靠'],
  [/无本次任务完成测试/g, '没有功能测试记录'],
  [/不限时包600GB与1000GB冲突，不能取较高值承诺/g, '不限时包有600GB与1000GB两种记录：梯子GPT、机场选、品牌价目汇总写600GB，机场实测写1000GB'],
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
  [/GSY888另有公开记录，用户早期指定AMM，两者未试券/g, '优惠码有两个记录：AMM（知路2026-10也写这个码，限新用户首次8折）和GSY888，两者都未试券'],
  [/\s*评价内容可按时间、设备、付费档、问题经过与可验证证据归档。/g, ''],
  // “本轮”“本次”原指 2026-11 的整理工作。页面另有核对记录，照抄会让人以为说的是核对当天的事
  [/本轮未安装验证/g, '本站没有安装验证'],
  [/本轮没有以自己的设备对该服务发起实测，因此不提供虚构的峰值/g, '本站没有用自己的设备对该服务做过实测，因此不提供峰值'],
  [/本轮没有成功进入结算页试券/g, '没有登录结算页，也没有试券'],
  [/没有本轮直接验证的 ChatGPT、Claude、Gemini 登录及功能结果/g, '本站没有直接验证过 ChatGPT、Claude、Gemini 的登录及功能'],
  [/本轮未进行Steam下载或游戏内测试/g, '本站没有做过Steam下载或游戏内测试'],
  [/本轮未进行 (.+?) 的实际登录、播放、地区片库验证/g, '本站没有对 $1 做过实际登录、播放、地区片库验证'],
  [/本轮未读取完整现行设备数条款/g, '2026-11 整理档案时没有读到完整的设备数条款'],
  [/本轮未看到可读的现行结算支付渠道，因此不声称支持/g, '整理档案时没有看到现行的结算支付渠道，因此不写支持'],
  [/本轮未取得/g, '没有取得'],
  [/本轮查到的是/g, '能查到的是'],
  // 02–18 号“用户评价”一段夹着一句测速记录，和前后文接不上；测速另有一节，这里只留评价的说明
  [/(能查到的是公开资料站的编辑分析)和部分外部测试(，不是可验证的独立付费用户评价样本)。[^<]*?因此本页不写/g, '$1$2，因此本页不写'],
  [/本轮没有登录付费面板/g, '没有登录付费面板'],
  [/本轮没有重新验证旧品牌的现行结算价格/g, '当时没有重新验证现行的结算价格'],
  [/本轮找到\s*(\d+)\s*条价格记录/g, '原始资料（2026-11 整理）收录 $1 条价格记录'],
  [/本次未自行测速/g, '本站没有自行测速'],
  // 原档写“公开档案有……16条”，指的是别人的资料；直接印出来会读成本站档案里有这些数值
  [/公开档案有白天与晚高峰共16条Speedtest历史记录/g, '公开资料提到有白天与晚高峰共16条Speedtest历史记录，原始档案没有收录具体数值'],
  [/没有本次实测RTT/g, '没有本站实测的RTT'],
  [/缺乏本次独立性能测试/g, '缺乏独立性能测试'],
  [/本轮来源为/g, '资料来源为'],
  [/公开整理非本次独立测试/g, '公开整理，非本站独立测试'],
  [/本轮检索日期\s*/g, '建档检索日期 '],
  [/没有本次同口径连续晚高峰测试/g, '没有同口径的连续晚高峰测试'],
  [/本轮没有可靠的可归属优惠码记录/g, '原始档案没有可靠的优惠码记录；核对结果见本页“资料核对记录”'],
  [/未在本轮独立复测/g, '本站没有复测'],
  [/(不是|不能当作|非)本[次轮]实测/g, '$1本站实测'],
  [/本轮未实际试券/g, '没有试券'],
  [/视作本次独立验证结果/g, '视作本站独立验证的结果'],
  [/并非本轮通过运营商合同或路由测试验证的物理线路/g, '并非经运营商合同或路由测试验证过的物理线路'],
  [/没有本次独立面板确认/g, '没有独立的面板确认'],
  [/不是本次播放或账号验证/g, '不是本站的播放或账号验证'],
  [/本轮无可追溯的/g, '没有可追溯的'],
  [/无本次登录、生成测试/g, '没有做过登录、生成测试'],
  [/本轮无各版本兼容测试/g, '没有各版本的兼容测试'],
  [/本次不将微信或USDT认定为/g, '本站不把微信或USDT当作'],
  [/本轮找到的是/g, '能找到的是'],
  [/没有本轮独立安全审计/g, '没有独立安全审计'],
  [/委托方本轮推广链接/g, '委托方提供的推广链接'],
  [/含本次委托方更新/g, '含委托方更新'],
  [/本次指定入口根域/g, '委托方指定入口的根域'],
  // 入口状态是整理档案时看到的，不是核对当天的
  [/(?<!整理时)入口状态为/g, '2026-11 整理时入口状态为'],
  [/说明价25\/45\/75元/g, '套餐说明里写25/45/75元'],
  // 唯兔云的 100GB 是只在节假日开放的限时档。无忧也有同样的句子，那边是常年在售的，不能一起改
  [/(唯兔云（V2云）\s*的公开价目[^。]*。)常规月付记录从 100GB 至 1000GB。/g, '$1常规月付记录从 150GB 至 1000GB，另有只在节假日开放的 100GB 限时月付。'],
  // 活动标识的出处统一写成“原始档案记录的活动标识”
  [/历史记录\/委托方此前提供的活动标识：/g, '原始档案记录的活动标识：'],
  [/历史活动，不作为当前可用券发布/g, '历史活动，现在不能当作可用优惠码'],
  // “11月14品牌”容易读成 11 月 14 日
  [/11月(\d+)品牌总表（/g, '11 月总表（收录 $1 个品牌；'],
  // 来源标题“机场推荐”和本站名称相同，改用网站域名
  [/机场推荐：灵动云（页面称2026-11-10核对后台）/g, 'jichangtuijian1.com：灵动云（页面称 2026-11-10 核对后台）'],
  // 核对时看到来源写有这些周期的价格（列在“资料核对记录”里），档案里的“没有”只能算整理当时的情况
  [/未取得明确报价的周期：/g, '2026-11 整理档案时没有取得明确报价的周期：'],
  [/周期包有季付、半年付、年付的记录但没有完整实付金额/g, '四档常规套餐的季付、半年付、年付，2026-11 整理档案时没有完整的实付金额（知路、机场观察站写有，见“资料核对记录”）'],
  [/未找到300GB年付价格，不补算/g, '2026-11 整理档案时没有找到300GB年付价格，不补算'],
  [/其他周期没有可靠报价就不按折扣外推/g, '其他周期档案没有收录，不按折扣外推'],
  // 核对后不再准确的句子
  [/限时14\.9元是否继续销售不明/g, '限时14.9元档，机场选、品牌价目汇总等4个来源写只在节假日开放，知路写购买列表里已经没有'],
  [/75GB档按知路记录为每月但原汇总未注明，购买前应确认/g, '75GB档的流量，知路等5个来源写每月刷新，付款前以结算页为准'],
  // 14.9 元档平时买不到，“先小额验证”“常规月付参考”换成常年在售的普通版
  [/限时月付：¥14\.9 \/ 月付，100GB\/周期月，适合先小额验证/g, '普通版：¥19.9 / 月付，150GB/月，适合先小额验证（限时月付¥14.9/100GB 只在节假日开放）'],
  [/以 限时月付：¥14\.9 \/ 月付，100GB\/周期月 为常规月付参考/g, '以 普通版：¥19.9 / 月付，150GB/月 为常规月付参考'],
  [/可把 限时月付（¥14\.9，100GB\/月历史参考）列为候选/g, '可把 普通版（¥19.9，150GB/月历史参考）列为候选，限时月付¥14.9 只在节假日开放'],
  [/入门参考¥14\.9、高容量档可达1000GB/g, '入门参考¥14.9（限时档；常年在售的从¥19.9起）、高容量档可达1000GB'],
  [/普通月付记录中最低理论单价为 御风（¥0\.106\/GB）/g, '普通月付记录中最低理论单价为 御风（¥0.106/GB；知路另记¥125）'],
  [/普通月付记录中最低理论单价为 随心链接（另一历史价格）（¥0\.105\/GB）/g, '普通月付记录中最低理论单价为 忘忧链接（¥0.117/GB）；省心链接 ¥22.44、随心链接 ¥52.36 的记录折合 ¥0.112/GB、¥0.105/GB，更像折扣后的价格，不计入'],
  [/普通月付记录中最低理论单价为 无界 Infinity（¥0\.072\/GB）/g, '普通月付记录中最低理论单价为 无界 Infinity（¥0.072/GB；品牌价目汇总另记¥180/1500GB）'],
  [/普通月付记录中最低理论单价为 顶阶商业·全球骨干（¥0\.119\/GB）/g, '普通月付记录中最低理论单价为 顶阶商业·全球骨干（¥0.119/GB；品牌价目汇总另记800GB）'],
  [/较新公开资料称每30天70GB，另有全年70GB旧记载(?:；以账户规则为准)?/g, '说法不一：多数来源写每30天70GB，机场实测、云途集写全年共70GB，付款前以结算页和账户显示为准'],
  [/面板截图公开核验涉及57个在线节点/g, '机场实测核对的面板截图显示57个在线节点'],
  [/11月资料称年付Big每月300GB/g, '灵猫机场导航11月页面写年付Big每月300GB'],
  [/10月表未列后者，且部分周期未明/g, '机场实测10月表未列后者，知路10月页面也有列出；部分周期未明'],
  [/11月品牌相关导航列/g, '灵猫机场导航11月页面列'],
  [/11月来源另列2hy80/g, '灵猫机场导航11月页面另列2hy80'],
  [/11月资料称没有不限时包/g, '灵猫机场导航11月页面写没有不限时包，jichangtuijian1.com 11月30日在后台看到两种（¥150/100GB、¥288/300GB）'],
  [/公开资料未提供明确一次性包报价，不能据此认定永久不提供。/g, '原始档案没有收录一次性包的报价。'],
  [/11月导航称没有不限时包，10月表列200元\/300GB，作为历史而非现售/g, '灵猫机场导航11月页面写没有不限时包，机场实测10月表和 jichangtuijian1.com 11月10日看到的后台都列有200元/300GB，是否在售以当期套餐页为准'],
  [/当前线路与协议没有可读取原始说明，不使用其他品牌配置代替。/g, '原始档案没有写明线路和协议。'],
  [/(原始档案没有写明线路)和协议(。[^。]*。[^。]*。)原始档案没有写明线路。/g, '$1$2'],
  [/11月导航记录入门25元\/200GB，与10月27元\/200GB不同/g, `乘风有 ¥27 和 ¥25 两种价格，流量同为 200GB：¥27 见于机场实测等 ${sameCount('breezenet', '乘风|月付')} 个来源，¥25 见于知路10月页面和灵猫机场导航11月页面`],
  [/第三方快照记载：香港 TLS RTT 97–115ms，台湾02无速度/g, '第三方快照记载：15 个香港节点中 14 个 TLS RTT 为 97–115ms，香港09 为 211ms'],
  [/台湾02无速度/g, '台湾02 没有测出速度'],
  [/商业档容量2000GB，但不意味着不限设备或独享带宽。年付80GB\/月是外部记录/g, '商业档的2000GB是流量额度，不代表独享带宽；年付每月80GB来自公开来源的记录'],
  [/11月第三方列 IPLC、BGP、SS；不同线路的流量倍率没有公开完整表/g, '11月第三方列 IPLC、BGP、SS；流量倍率没有公开完整表，jichangtuijian1.com 11月11日在后台看到的60个节点都是1倍率'],
  [/保守按100GB。周期包称每30天刷新。/g, '本页按100GB列出。资料称周期套餐每30天刷新。'],
  // 飞V 和 Firefly 名称相近，写成完整的句子；流量规则里与此无关，只在“不足”一栏写
  [/(应从订单页取得。)与 Firefly（飞为）不同。/g, '$1'],
  [/与 Firefly（飞为）不同。/g, '飞V 与 Firefly（飞为）是两个品牌，资料和优惠码不要混用。'],
  [/Firefly绝非FlyV/g, 'Firefly 与飞V（FlyV）是两个品牌'],
  [/部分较贵档流量反而少，可能配置不同，不作最低价宣传/g, '部分较贵的档位流量反而少，可能是配置不同'],
  [/没有取得可以验证的客服邮箱、Telegram账号及服务时间，不发布猜测联系方式/g, '没有查到可以确认的客服邮箱、Telegram 账号和服务时间'],
  [/有来源记录98元年付但与108元档未确认同一产品，不合并/g, '另有来源记限时年付为98元，并称108元是官网介绍页的旧标价，付款前以结算页为准'],
  [/列 IEPL\/IPLC、1倍率、不限速；未独立验证/g, '列 IEPL/IPLC、1倍率、不限速，都是服务商自述'],
  [/1倍率、不限设备；独立验证缺失/g, '1倍率、不限设备，均为资料转述'],
  [/另一来源称IEPL，不能认证/g, '另一来源称IEPL'],
  [/非晚高峰，未独立测试/g, '非晚高峰，本站没有复测'],
  [/刷新口径不明不作每GB计算/g, '没有写明刷新规则的档位，不计算每GB价格'],
  [/（重置口径未公开）/g, '（档案没有写明刷新规则）'],
  [/年付重置规则未明确/g, '档案没有写明年付的刷新规则'],
  [/年付轻量档的历史刷新口径冲突/g, '年付轻量档的刷新规则有两种写法'],
  [/年付刷新口径应与面板核对/g, '年付的刷新规则应与面板核对'],
  // 套餐表里同一档位的额度写法，正文里也跟着改
  [/（来源冲突，见说明）/g, '（两种写法，见说明）'],
  [/\/周期月/g, '/月'],
  // 第 02–18 号原始档案的来源表注明，11 月的导航资料是灵猫机场导航（收录 14 个品牌的 11 月总表）
  [/11月导航(?=记录|未列|称)/g, '灵猫机场导航11月页面'],
  // “不认定额外支持 Trojan”这句套话和有的来源写法不合，改成说明协议从哪里来
  [/没有原始配置时不认定额外支持\s*Trojan、VMess\s*或其他格式。/g, '本站没有配置文件可以核对，列出的协议都是资料里的说法。'],
  // 入口状态：把记录用的词换成读者看得懂的句子
  [/2026-11 整理时入口状态为(线路检测|加载)页?，(?:无可读套餐|可读页面无套餐)/g, '2026-11 整理时打开推广入口，只看到$1页，读不到套餐'],
  [/2026-11 整理时入口状态为跳转至 (\S+) 后工具无法访问/g, '2026-11 整理时打开推广入口，跳转到 $1 后打不开'],
  [/整理档案时访问根域的结果：(线路检测|加载)页?，(?:无可读套餐|可读页面无套餐)/g, '整理档案时打开根域，只看到$1页，读不到套餐'],
  [/整理档案时访问根域的结果：跳转至 (\S+) 后工具无法访问/g, '整理档案时打开根域，跳转到 $1 后打不开'],
  // 各家专项资料里写得太省的句子
  [/进阶价格38\/40元不一致；10月目录对一次性包有不同记录，不能保证当前销售/g, '300GB 档，原始档案有¥40、¥38两种记录，¥38只见于原始档案，jichangceshi.com 12月3日看到的是¥36.50；一次性包有的来源写没有，jichangceshi.com 12月3日看到的是¥168/288GB，是否在售以当期套餐页为准'],
  [/知路第三方列 BGP、IEPL、SS及不限设备的描述，未获得当前服务条款/g, '知路列有 BGP、IEPL、SS，并写不限设备；没有取得当前服务条款'],
  [/委托方历史客服说明涉及个案无退款权限/g, '灵动云客服以前的说明提到，个别情况没有退款权限'],
  [/季付以上据称购买日起每30天刷新/g, '季付以上的套餐，据称从购买日起每 30 天刷新'],
  [/历史晚高峰快照存在，不是本站实测/g, '有一份历史晚高峰快照，不是本站实测'],
  [/年付的刷新规则应与面板核对；定制档须核对独立带宽及SLA/g, '年付的刷新规则应与面板核对；定制档的独立带宽和服务承诺要书面确认'],
  [/订阅链接据称联系客服10:00–22:00/g, '订阅链接据称要在 10:00–22:00 联系客服领取'],
  [/为新客8折记录，常规四档适用，小包及不限时排除，未试券/g, '是新客8折的记录，适用于常规四档，小包和不限时包不能用，未试券'],
  [/牛奶猫400\/430GB、黑猫800\/850GB存在冲突；/g, '牛奶猫有400GB、430GB两种写法，黑猫有800GB、850GB两种写法，小鱼网络称较小的是早期额度；'],
  [/相似名称网站的零元模板未纳入/g, '名称相近的另一个网站列着0元的套餐模板，本页没有收录'],
  [/旧年付与体验、永久包描述存在差异/g, '年付、体验包和永久包，各来源的写法不一样'],
  [/xk808及eoht888为不同历史优惠报道/g, 'xk808 和 eoht888 来自不同的优惠记录'],
  [/iOS提及Nextin，其他平台官方客户端，外部记录称无通用订阅/g, 'iOS 端提到 Nextin，其他平台有官方客户端，有没有通用订阅说法不一'],
  [/年付90元50GB\/月、10元重置为历史口径。11月另有周期价差，不能混用/g, '年付90元（每月50GB）、付10元重置流量都是历史说法。季付到三年付在 11 月另有一组不同的价格，本页分开列出'],
  [/其他资料指出官网未公开全部兼容政策，曾有Android下载证书问题（2026-09历史记录，不代表今天）/g, '另有资料指出官网没有公开全部兼容政策；安卓安装包的下载证书，小鱼网络写 9 月 22 日过期、10 月 19 日仍未更新'],
  [/2026-10-20外部面板读取记录7档，称2026年9月出现；10月19新增两款一次性包/g, '2026-10-20 的外部面板记录有 7 档，称这个品牌 2026 年 9 月出现；10 月 19 日新增两款一次性包'],
  [/部分来源写设备字段未设置，不能直接推导无限设备/g, '有来源写面板没有设置设备数，不能当作不限设备'],
  [/10月与11月不同容量，价格相同不代表权益相同/g, '档案里标为 10 月和 11 月的两组容量不同，价格相同不代表权益相同；哪一组较早，见“资料核对记录”'],
  [/11月资料以神行加速名称称IEPL、VLESS、50\+节点、港\/台\/日\/新\/美、自研客户端、第三方订阅联系客服、支付宝\/微信\/USDT/g, '11 月资料用的名称是“神行加速”，写有 IEPL、VLESS、50 多个节点（港、台、日、新、美）和自研客户端，第三方订阅要联系客服，付款方式有支付宝、微信和 USDT'],
  [/与指定域名对应关系须由服务商确认/g, '它和本页的推广域名是不是同一家，以服务商的说明为准'],
  [/11月资料以神行加速名称提到自研客户端、第三方订阅联系客服/g, '11 月资料（用的名称是“神行加速”）提到自研客户端，第三方订阅要联系客服'],
  [/闲云80GB与300GB冲突，按较低值保守记录，不承诺现行权益。推广域名含yunjiexian，面板对应关系须核对/g, '闲云总量包有80GB、300GB两种写法，本页按较小的80GB列出。推广域名含 yunjiexian，多个来源写的名称是“云界线”，付款前核对面板名称'],
  [/预算敏感者先研究最低月付；规律使用者比较各档真实用量；低频备用者仅在确有总量包时评估有效期。需要特定客户端或企业SLA的人先核对资格/g, '想省钱的人先看最低月付；每月用量固定的人，按自己的真实用量比较各档；偶尔备用的人，先看有没有总量包、有效期多长。需要特定客户端或企业 SLA 的，付款前先问客服'],
  // 品牌名和“节点”连在一起，读起来像多打了两个字
  [/边缘节点节点有哪些地区/g, '边缘节点（EdgeNova）的节点有哪些地区'],
  // 来源条目括号里的说明统一写“公开整理、含历史记录”
  [/（第三方整理、含历史记录）/g, '（公开整理、含历史记录）'],
  // “机场实测”是资料网站的名称，加上引号，以免读成本站做过测试
  [/(?<![“‘])机场实测/g, '“机场实测”'],
  [/<p>\s*<\/p>/g, ''],
  [/。；/g, '；'],
  [/以 (.+?)：¥([\d.]+) \/ 月付，(\S+?) 为常规月付参考，(.+?)：¥([\d.]+) \/ 月付，(\S+?) 为高用量参考/g, '以$1（月付¥$2，$3）为常规月付参考，$4（月付¥$5，$6）为高用量参考'],
  [/以(?=[A-Za-z][\w ]*（月付¥)/g, '以 '],
  // 原档第 13 号有几处写成“灵猫网络”，和页面标题统一
  [/灵猫网络/g, '灵猫'],
  // 原档在品牌名、套餐名两边留了空格（“飞猫云 的”“单价为 至尊版”），中文之间不需要
  [/(?<=[\u4e00-\u9fa5）]) +(?=[\u4e00-\u9fa5])/g, ''],
];

// 第 19–34 号原档的“客户服务”只写了引用规则；专项资料里记到客服的，换成实际记录
const SUPPORT_RECORDS = [
  [/订阅链接据称联系客服10:00–22:00/, '第三方资料称，订阅链接要在每天 10:00–22:00 联系客服领取；jichangtuijian1.com 9 月 30 日看到的公告写法相同。'],
  [/免费试用需客服/, '第三方资料称，免费试用需联系客服；没有记录客服时间。'],
  [/第三方订阅联系客服/, '第三方资料称，第三方订阅需联系客服；没有记录客服时间。'],
];

// 专项资料里有没有写到第三方订阅、品牌客户端
const SUB_RECORD = /订阅|Clash|Shadowrocket/;
const CLIENT_WORDS = /客户端|订阅/;
// 站长提供的测速图上写着客户端、原始档案却没有写的：客户端一栏先写图上的，免得说成没有记录
const CLIENT_SHOTS = { invisible: '站长 2026-11-10 的测速图写着客户端 V3.0.0，原始档案没有写订阅格式' };
const CLIENT_RECORD = /客户端|Nextin|兼容政策/;

// 原档这四章以“Windows：”等开头，品牌页已经有同样的标签，去掉一份
const stripOsLabel = (text) => text.replace(/^(?:Windows|macOS|Android|iOS)：\s*/, '');

// 按截图更正过的品牌，原档第 32 章的答案仍是旧价格。这四题按截图的套餐重新作答，其余题目的答案写在 owner-updates.json 的 answers 里
function answerFromPlanPage(page, plans, question) {
  const written = Object.entries(page.answers).find(([key]) => question.includes(key));
  if (written) return written[1];
  const listOf = (cycle) => plans.filter((p) => p.cycle === cycle && !p.isCustom).sort((a, b) => a.price - b.price);
  const say = (p) => `${p.name} ${p.price.toFixed(2)}元/${p.quotaDisplay}`;
  if (question.includes('最低月付')) {
    const [lowest] = listOf('月付');
    return lowest ? `${lowest.name}：${lowest.price.toFixed(2)}元/月，${lowest.quotaDisplay}（取自站长 ${page.date} 提供的套餐页截图）。` : '套餐页截图没有列出按月付款的套餐。';
  }
  if (question.includes('有哪些套餐')) return `套餐页截图列有${[...new Set(plans.map((p) => p.name))].join('、')}；完整价目见本页套餐表。`;
  if (question.includes('有年付吗')) return listOf('年付').length ? `有。套餐页截图列有：${listOf('年付').map(say).join('；')}，都是整年价格。` : '套餐页截图没有列出年付套餐。';
  if (question.includes('一次性'))
    return listOf('一次性').length
      ? `有。套餐页截图列有：${listOf('一次性').map((p) => `${say(p)}（${p.resetRule}）`).join('；')}。`
      : '套餐页截图没有列出一次性流量包，有没有这类套餐以服务商当期套餐页为准。';
  return '';
}

// 把一份页面数据里的旧句子换成新说法。每条规则至少要用到一次，否则说明旧句子已经改过，要停下来检查。
// 套餐表、旧记录、截图说明和核对台账不是正文，不跟着改
function rewriteTexts(airport, rules) {
  const used = new Set();
  const walk = (value) => {
    if (typeof value === 'string')
      return rules.reduce((s, [from, to]) => {
        const next = typeof from === 'string' ? s.replaceAll(from, () => to) : s.replace(from, to);
        if (next !== s) used.add(from);
        return next;
      }, value);
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, ['plans', 'previousPlans', 'planPage', 'verification'].includes(k) ? v : walk(v)]));
    return value;
  };
  return { airport: walk(airport), unused: rules.filter(([from]) => !used.has(from)).map(([from]) => String(from)) };
}

// 每一家按截图更正后都不再成立的两句套话
const PLAN_PAGE_RULES = [
  ['不同历史版本不参与同档最低价比较', '更正前的旧记录不参与最低单价比较'],
  ['历史套餐表', '本页套餐表'],
];
// 第 02–18 号每一页都有的句子，写着更正前的条数、流量范围和单价，更正后要在 texts 里改写
const OLD_FIGURE_SENTENCES = [
  '条价格记录',
  '适合先小额验证',
  '入门参考每GB',
  '历史高容量月付参考为',
  '条历史价格记录带来的预算选择空间',
  '月历史参考）列为候选',
  '为常规月付参考',
];

// 同一段文字有两份：品牌页印的是名字带 Html 的一份，另一份是纯文字（Text、Note 或不带后缀）
const textKeys = (htmlKey) => ['Text', '', 'Note'].map((end) => htmlKey.replace(/Html$/, end));

// texts 的旧句子跨了段落或带反引号时，只改得到纯文字那一份，页面上还是旧句子
function assertHtmlChanged(before, after) {
  const words = (t) => t.replace(/<[^>]+>|`|\s/g, '');
  for (const html of Object.keys(after).filter((key) => key.endsWith('Html'))) {
    const text = textKeys(html).find((key) => key in after);
    if (words(before[html]) === words(before[text]) && words(after[html]) !== words(after[text]))
      throw new Error(`${after.brandId}：texts 只改到了 ${text}，没有改到品牌页印的 ${html}。旧句子不要跨段落，也不要带反引号，请拆成几条`);
  }
}

// 按截图更正过的品牌，正文和台账里不能再把更正前的档位、价格、流量当作现在的套餐，也不能写着另一次截图的日期
function assertCorrectedTexts(airport) {
  const { brandId, plans, previousPlans, verification, planPage, ...rest } = airport;
  const has = (want) => plans.some((p) => Object.keys(want).every((key) => p[key] === want[key]));
  const names = [...new Set(plans.map((p) => p.name))];
  const gone = [...new Set(previousPlans.map((p) => p.name))].filter((n) => !names.includes(n));
  // 现在的套餐表里已经没有的写法，加上那几句套话
  const signs = [
    ...previousPlans.flatMap((p) => [
      !has({ name: p.name, price: p.price }) && `${p.name}：¥${p.price}`,
      !has({ cycle: p.cycle, price: p.price }) && `¥${p.price} / ${p.cycle}`,
      // 名称和价格没变，只改了流量
      !has({ name: p.name, cycle: p.cycle, price: p.price, quotaGb: p.quotaGb }) && `${p.name}：¥${p.price} / ${p.cycle}，${p.quotaDisplay}`,
    ]),
    ...OLD_FIGURE_SENTENCES,
  ].filter(Boolean);
  // 新档位名里含有旧名字（“性价版Pro”）不算；英文档位名按整词比对，免得撞上 FlashLeap 这样的品牌名
  const says = (text, name) => {
    const t = names.filter((n) => n.includes(name)).reduce((x, n) => x.replaceAll(n, ''), text);
    return /^[A-Za-z]+$/.test(name) ? new RegExp(`(?<![A-Za-z])${name}(?![A-Za-z])`).test(t) : t.includes(name);
  };
  // 灵动云的价格表只在 Html 字段里，所以两份都看；纯文字那一份已经报过的，不重复报
  const plain = (key, value) => (key.endsWith('Html') ? value.replace(/<\/(?:p|li|t[dhr]|h\d)>/g, ' ').replace(/<[^>]+>/g, '') : JSON.stringify(value ?? ''));
  const fields = Object.entries(rest).map(([key, value]) => [key, plain(key, value)]);
  const listed = (found) =>
    found
      .filter(([key]) => !key.endsWith('Html') || !found.some(([k]) => textKeys(key).includes(k)))
      .map(([key, sign]) => `${key}（${sign}）`)
      .join('、');
  const left = fields.map(([key, text]) => [key, signs.find((t) => text.includes(t)) || gone.find((n) => n.length > 2 && says(text, n))]).filter(([, sign]) => sign);
  if (left.length) throw new Error(`${brandId}：正文里还写着更正前的档位或价格，请在 owner-updates.json 的 texts 里改掉（含有括号里这些字的句子要整句改写，只换数字不够）：${listed(left)}`);
  // 付款周期一段列着更正前的周期
  const said = rest.billingCyclesText.match(/(?:已记录周期|周期比较)：([^。]+)。/)?.[1].split('、');
  const now = [...new Set(plans.map((p) => p.cycle))];
  if (said && (said.length !== now.length || said.some((c) => !now.includes(c))))
    throw new Error(`${brandId}：billingCyclesText 写的付款周期是“${said.join('、')}”，套餐表里是“${now.join('、')}”，请在 texts 里改写这一句`);
  // 台账里的刷新规则还写着更正前的档位名
  const oldReset = verification.reset.find((r) => gone.some((n) => says(r, n)));
  if (oldReset) throw new Error(`${brandId}：台账 verification.json 的 reset 还写着更正前的档位，请改写：${oldReset}`);
  // “没有收录的报价”写到的付款周期，现在的套餐表里可能已经有了
  const hasCycle = (text, c) => (c === '年付' ? /(?<![半两三])年付/.test(text) : text.includes(c));
  const oldFact = verification.facts.find((f) => f.startsWith('没有收录的报价：') && now.some((c) => hasCycle(f, c)));
  if (oldFact) console.warn(`⚠️ ${brandId}：台账 facts 的“没有收录的报价”是更正前写的，请对照截图改写，开头改成“截图里没有的报价：”`);
  const otherDay = JSON.stringify({ ...rest, facts: verification.facts })
    .match(/站长 ?20\d\d-\d\d-\d\d ?提供/g)
    ?.find((t) => !t.includes(planPage.date));
  if (otherDay) throw new Error(`${brandId}：正文写着“${otherDay}”，截图的收到日期是 ${planPage.date}`);
  if (!verification.sources.some((s) => s.startsWith(`${planPage.sourceName}（${planPage.date}`)))
    throw new Error(`${brandId}：台账这一家的 dates 要写截图的收到日期，例如 "${planPage.sourceName}": "${planPage.date} 收到，图上${planPage.imageNote}"`);
  // 两个字的旧档位名，以及“15元”“¥15”“60GB”这样的旧数字，也可能出现在合理的说明里，只提醒，不中断；写明“更正前”的句子不提醒
  const oldPrices = [...new Set(previousPlans.map((p) => p.price))].filter((price) => price !== null && !has({ price }));
  const oldQuotas = [...new Set(previousPlans.map((p) => p.quotaGb))].filter((gb) => gb !== null && !has({ quotaGb: gb }));
  const maybe = fields.flatMap(([key, whole]) => {
    const text = whole.split(/(?<=[。；])/).filter((t) => !t.includes('更正前')).join('');
    const price = oldPrices.find((n) => {
      const digits = String(n).replace('.', '\\.');
      return new RegExp(`(?<![\\d.])${digits}(?:\\.0+)? ?元|¥ ?${digits}(?:\\.0+)?(?![\\d.])`).test(text);
    });
    const quota = oldQuotas.find((n) => new RegExp(`(?<![\\d.])${String(n).replace('.', '\\.')} ?GB`).test(text));
    const hit = gone.find((n) => n.length === 2 && says(text, n)) || (price !== undefined && `${price}元`) || (quota !== undefined && `${quota}GB`);
    return hit ? [[key, hit]] : [];
  });
  if (maybe.length) console.warn(`⚠️ ${brandId}：正文里有更正前的档位名、价格或流量数字，请人工看一下是否还要改：${listed(maybe)}`);
}

// 换过推广链接的品牌：档案里写的入口状态说的是旧入口
const linkRules = (date) => [
  [/2026-11 整理时入口状态为HTTP (\d+)/g, `2026-11 整理时旧推广入口打不开（服务器报错 $1），${date} 已换成新入口`],
  [/2026-11 整理时入口状态为(访问超时)/g, `2026-11 整理时旧推广入口打不开（$1），${date} 已换成新入口`],
  [/整理档案时访问根域的结果：HTTP (\d+)/g, `整理档案时访问根域的结果：服务器报错 $1`],
  [/2026-11 整理时入口状态为(?!HTTP|访问超时)([^；。]+)/g, `2026-11 整理时打开旧推广入口的结果是：$1，${date} 已换成新入口`],
  // 入口状态已经写成“打开推广入口，只看到线路检测页”这种句子的
  [/2026-11 整理时打开推广入口，([^；。]+)/g, `2026-11 整理时打开旧推广入口，$1，${date} 已换成新入口`],
  [/本站使用的推广入口；整理档案时打开根域，/g, `本站使用的推广入口（${date} 更换）；整理档案时打开旧入口的根域，`],
  [/本站使用的推广入口；整理档案时访问根域的结果：/g, `本站使用的推广入口（${date} 更换）；整理档案时访问旧入口根域的结果：`],
  [/本站使用的推广链接（2026-11-28）/g, `本站使用的推广链接（${date} 更换）`],
  // 灵动云的来源列表写法不同
  [/委托方提供的推广链接与此前客服说明（2026-11-28；/g, `委托方提供的推广链接（${date} 更换）与此前客服说明（2026-11-28；`],
  [/委托方指定入口的根域（2026-11-28访问）/g, '委托方指定的旧入口的根域（2026-11-28访问）'],
];

// 依次套用两组规则：先换章号，再处理写给编辑的句子
function localizeForReaders(value) {
  if (typeof value === 'string') return [...CHAPTER_REF_RULES, ...EDITOR_NOTE_RULES].reduce((s, [re, to]) => s.replace(re, to), value);
  if (Array.isArray(value)) return value.map(localizeForReaders);
  if (value && typeof value === 'object') {
    // 套餐行里的 name 和 quotaRaw 是套餐表的原文，要和核对台账对得上，不改写
    const asWritten = 'quotaRaw' in value ? ['name', 'quotaRaw'] : [];
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, asWritten.includes(k) ? v : localizeForReaders(v)]));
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
  // 原始档案里的链接仍要和登记的一致；站长后来换过的，用 owner-updates.json 里的新链接
  if (EXPECTED_AFF[brandId] !== fm.affiliate_url) {
    throw new Error(`Affiliate URL mismatch for ${brandId}: expected ${EXPECTED_AFF[brandId]}, got ${fm.affiliate_url}`);
  }
  const newLink = OWNER.links[brandId];
  const affiliateUrl = newLink?.url || fm.affiliate_url;

  const couponMeta = { ...COUPON_SUMMARY[brandId], note: CHECK.brands[brandId]?.couponNote || COUPON_SUMMARY[brandId].note };
  const planTables = parseMarkdownTables(ch[3]?.raw || '');
  const archiveRows = planTables[0]?.rows || [];
  // 站长提供过套餐页截图的品牌：报价取自截图，原档案的报价留作“更正前的旧记录”
  const page = OWNER.planPages[brandId];
  const plans = (page ? planPageRows(page) : archiveRows).map((r) => parsePlanRow(r, brandId, couponMeta.code));
  const previousPlans = page ? archiveRows.map((r) => parsePlanRow(r, brandId, couponMeta.code, 'previous')) : [];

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
  // 某一档要一起写出来的备注。入门价、年付价和常见问题共用，免得同一个数字在不同地方说法不同
  const openNote = (p) =>
    [p.sourceCount === 0 && '只见于原始档案', p.sourceCount === null && '档案改动后尚未核对', p.planNote].filter(Boolean).join('，');
  // 还有更便宜、但额度有两种写法的月付档（大佬云 ¥19.99 福利版），入门价没有采用，在旁边写明
  const cheaperTwoWays = entryMonthly && allMonthlyPlans.find((p) => !p.isHistoricalAlt && p.checkNote === '两种写法' && p.price < entryMonthly.price);
  const entryRemark = entryMonthly
    ? [
        entryMonthly.isHistoricalAlt && '旧记录',
        entryKind,
        openNote(entryMonthly),
        cheaperTwoWays && `另有¥${cheaperTwoWays.price}${cheaperTwoWays.name.split('·').at(-1)}，额度有两种写法`,
      ]
        .filter(Boolean)
        .join('，')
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
  const annualRefreshUnclear = annualTies.some((p) => isQuotaDisputed(p.quotaRaw) || isResetUnknown(p.quotaRaw));
  // 最低年付档在别的来源有不同数字时，和入门月付一样写明
  const annualRemark = entryAnnual && openNote(entryAnnual) ? `，${openNote(entryAnnual)}` : '';

  const validMonthlyQuotas = plans
    .filter((p) => p.cycle !== '一次性' && !p.isCustom && p.quotaGb !== null && !p.quotaRaw.includes('总量') && !isResetUnknown(p.quotaRaw))
    .map((p) => p.quotaGb);
  const maxMonthlyQuotaGb = validMonthlyQuotas.length ? Math.max(...validMonthlyQuotas) : null;

  // 最低单价不计一次性包、定制、标着“历史版本”或“仅见原始档案”的档位，以及流量有两种写法或刷新规则不明的档位。
  // 有来源写了不同数字的档位，写相同数字的来源至少是写不同数字的两倍才计入：一份资料抄错一个数字，不至于让整档落选；说法真的对半时也不取较低的一个
  const agreed = (p) => {
    if (['verified', 'single', 'shot'].includes(p.priceStatusTone)) return true;
    if (p.checkNote !== '见备注') return false;
    const { same, other = [] } = CHECK.brands[brandId].plans[`${p.name}|${p.cycle}`];
    return same.length >= 2 * new Set(other.flatMap((o) => o.sites)).size;
  };
  const validUnitCosts = plans
    .filter((p) => agreed(p) && !p.isCustom && p.cycle !== '一次性' && p.numericCostPerGb !== null)
    .map((p) => p.numericCostPerGb);
  const minCostPerGb = validUnitCosts.length ? Math.min(...validUnitCosts) : null;

  // 同一档位、同样流量，按更长的周期付款，折合每月反而更贵的（极连云、快狸），成本分析和“年付划算吗”里写明
  const regularMonthly = plans.filter((p) => p.cycle === '月付' && !p.isCustom && !p.isHistoricalAlt && p.price !== null);
  const sameTier = (m, cycles) => plans.filter((p) => p.name === m.name && p.quotaGb === m.quotaGb && !p.isHistoricalAlt && cycles.includes(p.cycle));
  const dearerNote = regularMonthly
    .map((m) => {
      const longer = sameTier(m, ['季付', '半年付', '年付', '两年付', '三年付']).filter((p) => p.price / CYCLE_MONTHS[p.cycle] > m.price + 0.005);
      return longer.length ? `${m.name}月付${m.price}元，${longer.map((p) => `${p.cycle}折合每月${(p.price / CYCLE_MONTHS[p.cycle]).toFixed(2)}元`).join('、')}` : '';
    })
    .filter(Boolean)
    .join('；');
  // “年付划算吗”：同一档位的年付和连续月付 12 个月比，没有对应月付的年付档写折月，都从套餐表算出
  const annualAnswer = () => {
    const pairs = regularMonthly.flatMap((m) => sameTier(m, ['年付']).map((y) => ({ y, ratio: y.price / (m.price * 12) })));
    const solo = annualPlans.filter((y) => !y.isHistoricalAlt && !pairs.some((p) => p.y === y));
    const percent = pairs.map((p) => Math.round(p.ratio * 100)).sort((a, b) => a - b);
    const say = [
      pairs.length > 0 &&
        `${page ? '按套餐页截图的价格' : '按档案价格'}，${pairs.length > 1 ? `${pairs.length} 个档位既有月付也有年付，年付` : `${pairs[0].y.name}的年付`}是连续月付 12 个月的 ${percent[0] === percent.at(-1) ? '' : `${percent[0]}% 到 `}${percent.at(-1)}%`,
      dearerNote && `要留意有的长周期并不便宜：${dearerNote}`,
      solo.length > 0 &&
        `${solo
          .slice(0, 2)
          .map((y) => `${y.name}整年${y.price}元，折合每月${(y.price / 12).toFixed(2)}元，流量${y.quotaDisplay.replace(/（.+）$/, '')}${page && isResetUnknown(y.quotaRaw) ? '（套餐页没有写明刷新规则）' : ({ 两种写法: '（每月还是全年，说法不一）', 刷新见说明: '（档案没有写明刷新规则，见本页“资料核对记录”）' }[y.checkNote] ?? '')}`)
          .join('；')}${entryMonthly && !pairs.length ? `；入门月付是${entryMonthly.price}元/${entryMonthly.quotaDisplay}` : ''}`,
    ].filter(Boolean);
    return say.length ? `${say.join('。')}。年付要一次付清，先用月付确认合适再考虑。` : `${page ? '套餐页截图没有列出年付套餐' : '档案没有收录年付报价'}，无法比较。`;
  };

  const cyclesAvailable = Array.from(new Set(plans.map((p) => p.cycle)));
  const lineInfo = page?.lines
    ? { tags: page.lines.tags, summary: page.lines.tags.join(' / '), detail: page.lines.detail }
    : summarizeLines(brandId, ch[2]?.raw || '', ch[8]?.raw || '');
  const protoInfo = summarizeProtocols(brandId, ch[2]?.raw || '', ch[8]?.raw || '', ch[10]?.raw || '');
  const nodeInfo = page?.nodes ? { ...page.nodes, nodeTable: [] } : summarizeNodes(brandId, ch[2]?.raw || '', ch[9]?.raw || '');
  const testInfo = summarizeSpeedAndLatency(brandId, ch[2]?.raw || '', ch[11]?.raw || '', ch[12]?.raw || '', ch[13]?.raw || '');
  const specialNotes = extractSpecialNotes(ch[2]?.raw || '');
  const faqs = parseFaqs(ch[32]?.raw || '');
  const conflictClause = cleanMdInline((ch[3]?.raw || '').match(/\*\*差异与限制：\*\*\s*([^。；]+)/)?.[1] || '');
  // 02–18 号第 21 章的首句是档案对这一家的概括，多数只写线路和协议；写到客户端或订阅的，才放进客户端各栏目
  const lead21 = cleanMdInline(ch[21]?.raw || '').split('。')[0];
  const subConflict = /第三方订阅和官方客户端说法冲突/.test(ch[21]?.raw || '') ? '第三方订阅和官方客户端说法冲突' : '';
  // 原档这几题只写“见第NN章”。改用本页已有的档案数据直接作答，页面与 FAQPage 结构化数据同步
  const clientFact = [factOf(brandId, '客户端'), factOf(brandId, '订阅')].find((t) => t && t !== NOT_SAID) || '';
  const oneTimeFact = (factOf(brandId, '一次性包') || factOf(brandId, '不限时包')).replace(/，本站没有收录/, '');
  for (const f of faqs) {
    const pageAnswer = page && answerFromPlanPage(page, plans, f.question);
    if (pageAnswer) f.answer = pageAnswer;
    else if (/^参见第08章/.test(f.answer))
      f.answer =
        lineInfo.fromSources || lineInfo.summary === LINE_UNSTATED
          ? `档案没有写明线路。${checkedSay(brandId, '线路')}专线名称只是产品描述，不代表性能认证。`
          : `资料摘要：${lineInfo.summary}${lineInfo.others?.length ? `，另有来源写 ${lineInfo.others.join('、')}` : ''}。来源说明见本页“线路资料”，不把专线宣传当性能认证。`;
    else if (/^第09章/.test(f.answer)) f.answer = `${nodeInfo.summary}。${/以(?:账户)?面板为准/.test(nodeInfo.summary) ? '' : '实时覆盖以账户为准。'}`;
    else if (/^第11章/.test(f.answer)) f.answer = testInfo.speedSummary;
    // 原档最多列八个套餐名，后面的漏了，也没有写“等”；改成套餐表里的全部名称
    else if (/^历史记录包括/.test(f.answer)) f.answer = f.answer.replace(/^历史记录包括[^；]+/, `历史记录包括${[...new Set(plans.map((p) => p.name))].join('、')}`);
    else if (/年付划算/.test(f.question)) f.answer = annualAnswer();
    // 原档没有一次性包的价格，核对时看到来源写有的，把情况写出来
    else if (/有一次性/.test(f.question) && /^未录入可靠价格/.test(f.answer) && oneTimeFact) f.answer = `原始档案没有收录。核对公开来源时看到：${oneTimeFact}。有没有在售以当期套餐页为准。`;
    // 核对时看到来源写明能否使用第三方订阅的，直接写出各来源的说法
    else if (/^以第21章/.test(f.answer) && clientFact) f.answer = `核对公开来源时看到：${clientFact}。付款前先问客服。`;
    // 第 21 章（或它指向的第 02 章）没有提到订阅的品牌，直接作答，与“Clash / 第三方订阅”一项一致
    else if (/^以第21章/.test(f.answer) && !SUB_RECORD.test(/第02章/.test(ch[21]?.raw || '') ? specialNotes : `${lead21}${subConflict}`))
      f.answer = '档案没有记录能否使用 Clash 等第三方订阅，以服务商现行客服说明为准。';
    else if (/^本轮指定推广入口/.test(f.answer)) f.answer = '可从本页的指定推广入口注册，本站可能因此获得佣金；注册前请核对跳转域名与实际订单。';
    // 原档只写“没有可靠券码”；核对时看到来源写有码的，把情况说清楚
    else if (/^当前档案没有可靠券码/.test(f.answer)) f.answer = `${couponMeta.note}，见本页“资料核对记录”。`;
    else if (/最低月付/.test(f.question)) {
      const asked = plans.find((p) => p.cycle === '月付' && f.answer.startsWith(`${p.name}：`));
      // 这一题的数字写在原档第 32 章，套餐表改了价格或名称而这里没有跟着改时，要停下来
      const said = f.answer.match(/^(.+?)：(\d+(?:\.\d+)?)元\/月/);
      if (said && Number(said[2]) !== asked?.price) throw new Error(`${brandId}：原档第 32 章写“${said[1]} ${said[2]}元/月”，套餐表里没有这个名称和价格`);
      // 这一档有备注的，和入门价一样写明，不只给一个数字；“来源冲突，见说明”的在下面另写
      if (asked && openNote(asked) && !f.answer.includes('（来源冲突，见说明）')) f.answer = f.answer.replace('（历史参考）', `（历史参考；${openNote(asked)}）`);
      // 最低的一档是旧记录或额度有两种写法时，入门参考取的是另一档：两条都写，免得读者看到两个数字却不知道原因
      if (asked && entryMonthly && asked !== entryMonthly)
        f.answer = `${f.answer.replace(/。$/, '')}。本页的入门参考${
          entryMonthly.priceStatusTone === 'noted' ? '' : '不采用旧记录或额度有两种写法的档位，'
        }取的是${entryMonthly.name}：${entryMonthly.price.toFixed(2)}元/月，${entryMonthly.quotaDisplay}${entryRemark ? `（${entryRemark}）` : ''}。`;
    } else if (/有年付吗|有一次性/.test(f.question) && f.answer.startsWith('历史记录：')) {
      const cycle = /年付/.test(f.question) ? '年付' : '一次性';
      const all = plans.filter((p) => p.cycle === cycle && p.price !== null).sort((a, b) => a.price - b.price);
      const parts = f.answer
        .replace('历史记录：', '')
        .split('；')
        .map((text) => {
          const said = text.match(/^(.+?)\s+(\d+(?:\.\d+)?)元/);
          const plan = said && all.find((p) => p.name === said[1] && p.price === Number(said[2]));
          if (said && !plan) throw new Error(`${brandId}：原档第 32 章写“${said[1]} ${said[2]}元”（${cycle}），套餐表里没有这个名称和价格`);
          return { text, plan };
        });
      // 原档最多列四档；漏掉最便宜的一档时补在最前面，还有没列出的就说明
      if (all.length > parts.length && !parts.some((p) => p.plan?.price === all[0].price))
        parts.unshift({ text: `${all[0].name} ${all[0].price.toFixed(2)}元/${all[0].quotaDisplay}`, plan: all[0] });
      const notes = parts.map(({ plan }) => (plan ? openNote(plan) : ''));
      const listed =
        parts.length > 1 && notes[0] && notes.every((n) => n === notes[0])
          ? `${parts.map((p) => p.text).join('；')}（${notes[0]}）`
          : parts
              .map((part, i) => {
                if (!notes[i]) return part.text;
                // 额度后面已有括注的，并进同一个括号
                return part.text.endsWith('）') ? `${part.text.slice(0, -1)}；${notes[i]}）` : `${part.text}（${notes[i]}）`;
              })
              .join('；');
      f.answer = `历史记录：${listed}${all.length > parts.length ? `；其余${cycle}档见历史套餐表` : ''}${cycle === '年付' ? '；都是整年价格' : ''}`;
    } else if (/^历史标识 /.test(f.answer) && !couponMeta.note.startsWith('历史活动标识，未试券')) {
      // 档案另有适用范围或第二个标识的，答案与本页“历史优惠码”一节一致
      f.answer = `历史标识 ${couponMeta.code}；${couponMeta.note.replace(/^历史活动标识；/, '')}。`;
    }
    // “见说明”离开套餐表就没有着落（FAQ 还会单独进入结构化数据），直接写出档案记录的两种写法
    if (conflictClause)
      f.answer = f.answer
        .replace('（来源冲突，见说明）（历史参考）', `（历史参考；${conflictClause}）`)
        .replace('（来源冲突，见说明）', `（${conflictClause}）`);
    // “刷新口径不明”也一样，改成完整的说法，并指到各来源的写法
    if (/（(?:刷新口径不明|重置口径未公开|刷新规则见说明)/.test(f.answer))
      f.answer = `${f.answer.replace(/（(?:刷新口径不明|重置口径未公开|刷新规则见说明)/g, `（${page ? '套餐页' : '档案'}没有写明刷新规则`)}；各来源写的刷新规则见本页“资料核对记录”`;
    // 原档把别名一律写在括号里，别名与品牌名相同时会变成“极连云（极连云）”
    f.answer = f.answer
      .replace(/([\u4e00-\u9fa5A-Za-z0-9]{2,12})（\1）/g, '$1')
      .replace(/(([\u4e00-\u9fa5A-Za-z0-9]{2,10})（([^（）]{2,12})）)（(?:\2|\3)）/g, '$1')
      .replace(/（([^（）]{2,12})（(面板别名|相关公开名称)）\s*）/g, '（$2：$1）');
    if (!/[。！？](（[^（）]*）)?$/.test(f.answer)) f.answer += '。';
  }

  // 02–18 号原档每一家都写“包含历史差异版本”，只有原档的套餐表里真的列了同一档另一版本的才保留
  const hasOtherVersion = (page ? previousPlans : plans).some((p) => p.isHistoricalAlt || /^历史入门[A-Z]$/.test(p.name));
  const introParagraphs = (ch[2]?.raw || '')
    .replace('（包含历史差异版本）', (s) => (hasOtherVersion ? s : ''))
    .split(/\r?\n\r?\n/)
    .map((p) => cleanMdInline(p))
    .filter(Boolean);
  // 02–18 号第 6 章夹着价格、流量和品牌归属的备注（流量规则和不足说明里都有），优惠码一节只留写到优惠码的分句
  const couponRaw = (ch[6]?.raw || '').replace(/(因此不保证有效、折扣比例或适用范围。)([\s\S]*?)(?=\s*结算时核对是否新客专用)/, (_, head, notes) => {
    const kept = (notes.match(/[^。；]+[。；]/g) || []).filter((s) => /优惠|码/.test(s) || s.includes(couponMeta.code)).join('');
    return head + kept.replace(/；$/, '。');
  });

  const clientRecord = specialNotes.match(/[^。；]*(?:客户端|订阅|Clash|Shadowrocket|Nextin|兼容政策)[^。；]*/)?.[0];
  // 记录里一口气列了线路、节点、付款等多项的，客户端一栏只留客户端和订阅
  const clientOnly = clientRecord?.includes('、')
    ? `${clientRecord.split('、')[0].replace(/称[^称]*$/, '')}提到${clientRecord.split('、').filter((s) => /客户端/.test(s) || SUB_RECORD.test(s)).join('、')}`
    : clientRecord;
  const clientArchive =
    brandId === 'lingdongyun'
      ? '公开资料列有 Windows / macOS / Android 官方客户端，iOS 提及 Nextin（需客服确认）；关于 Clash 及第三方订阅的最新服务情报，请通过灵动云官方客服渠道咨询。'
      : clientRecord
        ? `${clientOnly}；安装与订阅格式以账户最新帮助中心为准。`
        : `${[
            CLIENT_WORDS.test(lead21)
              ? lead21.replace(/^Clash、Clash Meta等第三方订阅资格以第02章.+$/, '档案没有记录客户端或订阅格式，能否使用 Clash 等第三方客户端以当前客服答复为准')
              : !subConflict && (CLIENT_SHOTS[brandId] ?? '档案没有记录客户端或订阅格式'),
            subConflict,
          ]
            .filter(Boolean)
            .join('；')}；Windows / macOS / Android / iOS 安装包与签名需在账户后台核对。`;
  // 灵动云用上面一句概括（沿用原始档案，以官方客服答复为准）；核对台账没有登记这一家的客户端或订阅说法，所以没有来源说法可附
  const clientSummary =
    brandId === 'lingdongyun' ? clientArchive : `${clientArchive}${checkedSay(brandId, '客户端') || checkedSay(brandId, '订阅')}`;
  // 第 10、13 章也让读者去看第 02 章；第 02 章没写到协议或晚高峰的品牌，直接说明没有记录
  if (!protoInfo.inArchive && !CLIENT_RECORD.test(specialNotes)) {
    protoInfo.detail = protoInfo.detail
      .replace('已发现的协议或客户端口径见第02章。', '档案没有记录协议或客户端口径。')
      .replace('无配置文件证据时不增加SS、VLESS、Trojan或VMess的支持承诺', '没有配置文件可以核对，以账户面板为准');
  }
  testInfo.peakSummary = testInfo.peakSummary.replace(
    '；以第02章明确的历史记录为限，',
    /历史晚高峰|与晚高峰共/.test(specialNotes) ? '；档案提到过历史晚高峰记录，但没有收录具体数值；' : '，档案也没有晚高峰记录；'
  );
  // 第 17–21 章让读者去看第 02 章的客户端说明；第 02 章没写的品牌，直接说明没有记录
  // 02–18 号第 17–20 章的第二段四章相同，页面在系统清单里只印一次；首句与上方客户端说明重复，去掉
  const platformParas = (n) => (ch[n]?.raw || '').split(/\r?\n\r?\n/).map((p) => p.trim()).filter(Boolean);
  const sharedPlatformParas = platformParas(17).filter((p) => [18, 19, 20].every((n) => platformParas(n).includes(p)));
  const platformNote = cleanMdInline(sharedPlatformParas.join('\n\n'))
    .replace(`${lead21}。`, '')
    .trim();
  const clientChapter = (n) => {
    let text = stripOsLabel(cleanMdInline(platformParas(n).filter((p) => !sharedPlatformParas.includes(p)).join('\n\n')));
    // 02–18 号第 21 章夹着线路、价格和优惠码备注（线路资料、套餐表与流量规则另有），只留提到订阅或客户端的句子
    if (n === 21) {
      text = text.replace(
        /^([^。]*。)([\s\S]*?)\s*(?=订阅资格、获取渠道和格式)/,
        (_, head, notes) => (CLIENT_WORDS.test(head) ? head : '') + (notes.match(/[^。；]*(?:订阅|客户端)[^。；]*[。；]/g) || []).join('')
      );
    }
    // 写到订阅格式（如“通用订阅”）不等于有品牌客户端，写到客户端也不等于能用第三方订阅，分开判断
    if ((n === 21 ? SUB_RECORD : CLIENT_RECORD).test(specialNotes)) return text;
    return text
      .replace(/^已发现的品牌客户端说明见第02章/, '档案没有记录品牌客户端')
      .replace(/^Clash、Clash Meta等第三方订阅资格以第02章有来源的历史说明及当前客服答复为准/, '档案没有记录能否使用Clash、Clash Meta等第三方订阅，以当前客服答复为准');
  };

  // 19–34 号第22、25章开头是编辑写稿的规则，对选购没有用；换成该档案专项资料里实际记到的内容，再写核对时各来源的说法
  const deviceRecord = /不限设备|设备不限/.test(specialNotes)
    ? '原始档案转述“不限设备”。'
    : /多设备/.test(specialNotes)
      ? '原始档案提到多设备，没有写明数量。'
      : /设备字段未设置/.test(specialNotes)
        ? '原始档案注明部分来源没有填写设备数。'
        : '原始档案没有写明设备数。';
  // 19–34 号原档的“品牌介绍”“优势”“不足”只列了待核对的要点。前两项换成从套餐表算出来的事实，
  // “不足”在榜单写好以后换成综合榜里这一家的短板说明。按截图更正过的品牌也按新的套餐表算；owner-updates.json 的 texts 另写了的（光速云），用那里的
  const research = /品牌研究重点：/.test(ch[2]?.raw || '');
  const rawPros = parseBulletOrParagraphs(ch[26]?.raw || '');
  const rewritten = (text) => Boolean(page?.texts.some(([from]) => localizeForReaders(text).includes(from)));
  const introFromPlans = research && !rewritten(introParagraphs[0] || '');
  const prosFromPlans = research && !rewritten(rawPros.join('\n'));
  const cycleWords = (list) => `${list.filter((c) => CYCLE_MONTHS[c]).sort((a, b) => CYCLE_MONTHS[a] - CYCLE_MONTHS[b]).join('、')}${list.includes('一次性') ? '，另有一次性流量包' : ''}`;
  // 独享私人专线（光年梯 ¥680/500GB）另外说，不算进流量档位
  const isDedicated = (p) => /独享|私人/.test(p.name);
  const sharedMonthly = currentMonthlyPlans.filter((p) => !isDedicated(p));
  const tiers = [...new Set(sharedMonthly.map((p) => p.quotaGb))];
  const [cheapest, biggest] = [sharedMonthly[0], sharedMonthly.at(-1)];
  const monthlySay = tiers.length
    ? `月付有${tiers.length}档流量，${cheapest.price}元/${cheapest.quotaDisplay}起，最高${biggest.price}元/${biggest.quotaDisplay}${currentMonthlyPlans.filter(isDedicated).map((p) => `，另有${p.name}${p.price}元/${p.quotaDisplay}`).join('')}`
    : entryMonthly
      ? `月付参考${entryMonthly.price}元/${entryMonthly.quotaDisplay}${entryRemark ? `（${entryRemark}）` : ''}`
      : '没有按月付款的套餐';
  // 套餐表里有单价更低、却没有计入最低单价的档位时，写出它们标着什么，免得读者以为算错了
  const cheaperLabels = [
    ...new Set(
      plans
        .filter((p) => minCostPerGb !== null && !p.isCustom && p.cycle !== '一次性' && p.numericCostPerGb !== null && roundCost(p.numericCostPerGb) < roundCost(minCostPerGb))
        .map((p) => `“${p.checkNote || p.priceStatusLabel}”`)
    ),
  ];
  const factIntro = `${brandName}${page ? `按站长 ${page.date} 提供的套餐页截图整理${plans.length}条报价` : `收录${plans.length}条历史报价`}，付款周期有${cycleWords(cyclesAvailable)}。资料里的线路写法：${lineInfo.summary}；节点：${nodeInfo.summary}。都是来源的说法，本站没有测试过。`;
  const factPros = `可描述的产品优势在于价格和容量选择：${monthlySay}${
    minCostPerGb !== null
      ? `；按月刷新的档位里，理论单价最低约${perGb(minCostPerGb)}${cheaperLabels.length ? `（套餐表里更低的标着${cheaperLabels.join('或')}${cheaperLabels.every((label) => /见备注|历史版本/.test(label)) ? '，各来源数字不一致' : ''}，没有计入）` : ''}`
      : ''
  }${entryAnnual ? `；年付最低${entryAnnual.price}元（折月${(entryAnnual.price / 12).toFixed(2)}元，${entryAnnualQuotaDisplay.replace(/（(.+)）$/, '，$1')}）` : ''}。这些只说明套餐结构，不代表速度或稳定性。`;
  // 流量规则一章照抄了一遍专项资料，页面上方已经有“专项档案记录”，这里改成指路
  const resetNotes = CHECK.brands[brandId]?.reset || [];
  const trafficRaw = (ch[4]?.raw || '').replace(/(刷新口径不明不作每GB计算。)[\s\S]*$/, (_, head) =>
    page ? _ : `${head}${resetNotes.length ? '各来源写的刷新规则见上方“资料核对记录”的“流量刷新”一项；' : ''}和流量有关的其他记录见上方“专项档案记录”。`
  );
  const valueRaw = `${ch[7]?.raw || ''}${dearerNote ? `\n\n付款周期越长不一定越便宜：${dearerNote}。买长周期以前，先按月数折算一遍。` : ''}`;
  const deviceChecked = checkedSay(brandId, '设备数');
  const deviceSummary = cleanMdInline((ch[22]?.raw || '').split(/\r?\n\r?\n/)[0] || '')
    // 02–18 号第 22 章夹着价格和优惠码备注（套餐表与流量规则另有），设备一栏只留提到设备的分句
    .replace(
      /^(本轮未读取完整现行设备数条款。)([\s\S]*?)\s*(?=设备安装数、)/,
      (_, head, notes) => head + (notes.match(/[^。；]*设备[^。；]*[。；]/g) || []).filter((s) => !s.includes('独享带宽')).join('') + deviceChecked
    )
    .replace('设备政策仅可采用第02章有明确来源的描述；', () => deviceRecord + deviceChecked)
    .replace('未给出数值的品牌不宣称不限设备。', '');
  const refundChecked = /拒绝退款/.test(specialNotes) ? `${factOf(brandId, '退款') || '原始档案记有“拒绝退款”'}。` : checkedSay(brandId, '退款');
  const refundSummary = cleanMdInline((ch[25]?.raw || '').split(/\r?\n\r?\n/)[0] || '')
    .replace('若第02章提及退款限制，应保留原有条件和日期。', () => refundChecked)
    .replace('不承诺可以退款或升级。', (s) => s + refundChecked);
  const supportRecord = SUPPORT_RECORDS.find(([re]) => re.test(specialNotes))?.[1] || '档案没有记录客服时间。';
  const supportSummary = cleanMdInline((ch[24]?.raw || '').split(/\r?\n\r?\n/)[0] || '').replace(
    '使用账户内工单或客服渠道；仅在第02章有来源时引用服务时间。',
    `，使用账户内的工单或客服渠道。${supportRecord}`
  );
  const paymentSummary = cleanMdInline((ch[23]?.raw || '').split(/\r?\n\r?\n/)[0] || '').replace(
    '仅采用第02章明确提及的历史支付渠道；当前结算页决定可用方式，本次没有实际付款。',
    `${/支付宝\/微信\/USDT/.test(specialNotes) ? '第三方资料提到支付宝、微信和 USDT；' : '档案没有记录支付渠道；'}可用方式以当前结算页为准，本站没有实际付款。`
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
  if (page) {
    const no = sourceTable.length > 0 ? `S${String(sourcesList.length + 1).padStart(2, '0')} ` : '';
    sourcesList.push(`${no}站长提供的套餐页截图（${page.images} 张，${page.date} 收到，图上${page.imageNote}）`);
    const unusedAnswers = Object.keys(page.answers).filter((key) => !faqs.some((f) => f.question.includes(key)));
    if (unusedAnswers.length) throw new Error(`${brandId}：owner-updates.json 的 answers 没有对应的问题：${unusedAnswers.join('、')}`);
  }

  // Unique SEO metadata per brand (strictly unique Title, Description, H1 for all 34 brands)
  const entryPriceLabel = entryMonthly
    ? `${page ? '最低月付' : '月付历史参考'}¥${entryMonthly.price}，${entryMonthly.quotaDisplay}${entryRemark ? `，${entryRemark.replace(/；/g, '，')}` : ''}`
    : page ? '没有月付套餐' : '公开历史套餐记录';
  // 截图档位写出套餐名和流量，免得和前面的入门月付档混为一谈
  const annualLabel = entryAnnual
    ? `；${page ? `${entryAnnual.name}年付` : '年付档'}折月${(entryAnnual.price / 12).toFixed(2)}元${page ? `，${entryAnnual.quotaDisplay}` : ''}${annualRefreshUnclear ? '，流量刷新规则见正文' : page ? '' : annualRemark}`
    : '';
  // 描述里的线路一项：没有架构资料时写明档案没有写，多条线路只括注一次“资料转述”
  const lineTopic = page?.lines
    ? `${page.lines.tags.map((t) => t.replace(/（.*$/, '')).join('/')}线路（${page.lines.tags.some((t) => t.includes('仅')) ? '按档位不同，' : ''}套餐页说法）`
    : lineInfo.fromSources
      ? lineInfo.summary.replace(/ \/ /g, '/').replace(/(?<!专线)（/, '线路（')
    : lineInfo.summary === LINE_UNSTATED
      ? '线路资料（档案未写明）'
      : /^[A-Z]+（资料转述）( \/ [A-Z]+（资料转述）)*$/.test(lineInfo.summary)
        ? `${lineInfo.summary.replace(/（资料转述）/g, '').replace(/ \/ /g, '/')}线路（资料转述）`
        : SCOPED_LINES[brandId]
          ? 'IEPL/IPLC线路（按档位不同，资料转述）'
          : lineInfo.summary;
  const seoTitle = `${brandName}怎么样？2027套餐价格、线路节点与风险评估档案 - 机场推荐`;
  // 别名与品牌名相同或已写在品牌名里时，不再重复括注；“闪电鼠（面板别名）”改写成“面板别名：闪电鼠”，避免括号套括号
  const aliasParts = brandNameEn.match(/^(.+?)（(.+)）$/);
  const nameLabel =
    brandNameEn === brandName || brandName.includes(`（${brandNameEn}）`) || brandName.startsWith(`${brandNameEn}（`)
      ? brandName
      : `${brandName}（${aliasParts ? `${aliasParts[2]}：${aliasParts[1]}` : brandNameEn}）`;
  const seoDescription = `${nameLabel}2027资料档案：${page ? `按套餐页截图整理${plans.length}条报价` : `收录${plans.length}条历史套餐报价`}（${entryPriceLabel}${annualLabel}），梳理流量重置规则、${lineTopic}、客户端兼容、退款风险与20个常见问题。`;
  const h1 = `${nameLabel}品牌资料档案与套餐评估`;
  const verification = buildVerification(brandId, plans, sourcesList);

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
    // 原始档案的审核标记保留在 MD 里；页面只显示核对台账得出的结果，台账没有的品牌写“尚未核对”，不沿用委托方的标记
    reviewStatus: verification?.status || '尚未核对',
    reviewLabel: verification?.label || '尚未核对',
    reviewStatusBasis: verification?.basis || '这份档案还没有与公开来源对照，也没有登录结算页核验',
    reviewDate: verification?.date || '',
    // 更新日期就是最近一次核对的日期；archivedAt 是原始资料的整理日期，不随核对改变
    updatedAt: verification?.date || fm.updated_at,
    archivedAt: fm.updated_at,
    verification,
    currency: fm.currency,
    priceStatus: fm.price_status,
    affiliateUrl,
    // 站长更换推广链接的日期；没有换过的留空
    affiliateChangedAt: newLink?.date || '',
    // 报价取自套餐页截图的品牌，写明收到日期、张数、图上有没有日期，以及旧记录的说明和核对日期；其他品牌为 null
    planPage: page
      ? {
          date: page.date,
          images: page.images,
          imageNote: page.imageNote,
          sourceName: PLAN_PAGE_SOURCE,
          previousNote: page.previousNote,
          previousDate: CHECK.brands[brandId].previousDate,
        }
      : null,
    seoTitle,
    seoDescription,
    h1,
    intro: introFromPlans ? factIntro : introParagraphs[0] || '',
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
      ? `¥${entryAnnual.price.toFixed(2)}/年（折月¥${(entryAnnual.price / 12).toFixed(2)}，${entryAnnualQuotaDisplay.replace(/（(.+)）$/, '，$1')}${annualRemark}）`
      : '无公开年付记录',
    entryAnnualQuotaDisplay,
    entryAnnualNote: annualRemark.replace(/^，/, ''),
    annualRefreshUnclear,
    maxMonthlyQuotaGb,
    minCostPerGb: minCostPerGb !== null ? roundCost(minCostPerGb) : null,
    minCostPerGbDisplay: minCostPerGb !== null ? perGb(minCostPerGb) : '不计算',
    plans,
    previousPlans,
    trafficRulesText: cleanMdInline(trafficRaw),
    trafficRulesHtml: renderMarkdownToHtml(trafficRaw),
    billingCyclesText: cleanMdInline(ch[5]?.raw || ''),
    billingCyclesHtml: renderMarkdownToHtml(ch[5]?.raw || ''),
    couponCode: couponMeta.code,
    couponNote: couponMeta.note,
    couponDetailText: cleanMdInline(couponRaw),
    couponDetailHtml: renderMarkdownToHtml(couponRaw),
    valueAnalysisText: cleanMdInline(valueRaw),
    valueAnalysisHtml: renderMarkdownToHtml(valueRaw),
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
    pros: prosFromPlans ? [factPros] : rawPros,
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
const orphanChecks = Object.entries(CHECK.brands)
  .flatMap(([id, b]) => ['plans', 'previous'].flatMap((ledger) => Object.keys(b[ledger] || {}).map((k) => `${id}/${ledger}/${k}`)))
  .filter((k) => !checkKeysUsed.has(k));
if (orphanChecks.length) console.warn(`⚠️ 核对台账里有 ${orphanChecks.length} 条在档案中找不到：${orphanChecks.slice(0, 5).join('、')}`);
if (staleChecks.length) console.warn(`⚠️ ${staleChecks.length} 条报价没有有效的核对结果，已标“尚未核对”：${staleChecks.slice(0, 5).join('、')}`);

airports.sort((a, b) => a.editorOrder - b.editorOrder);
airports.forEach((a, i) => {
  airports[i] = localizeForReaders(a);
  // 先改写旧入口的说法，再套用 texts，照着页面抄来的旧句子才对得上
  const link = OWNER.links[a.brandId];
  if (link) {
    const rules = linkRules(link.date);
    const { airport, unused } = rewriteTexts(airports[i], rules);
    if (unused.length === rules.length) console.warn(`⚠️ ${a.brandId} 换了推广链接，页面数据里没有找到描述旧入口的句子，请人工看一下来源列表和不足说明`);
    airports[i] = airport;
  }
  const page = OWNER.planPages[a.brandId];
  if (page) {
    const { airport, unused } = rewriteTexts(airports[i], page.texts);
    if (unused.length)
      throw new Error(`${a.brandId}：owner-updates.json 的 texts 有 ${unused.length} 句在页面数据里找不到：${unused[0]}（第 19–34 号的介绍、优势、不足，以及“年付划算吗”，由脚本按套餐表和榜单生成，不用写进 texts）`);
    assertHtmlChanged(airports[i], airport);
    airports[i] = rewriteTexts(airport, PLAN_PAGE_RULES).airport;
    assertCorrectedTexts(airports[i]);
  }
});
const unknownOwner = [...Object.keys(OWNER.links), ...Object.keys(OWNER.planPages)].filter((id) => !airports.some((a) => a.brandId === id));
if (unknownOwner.length) throw new Error(`owner-updates.json 里的品牌不存在：${unknownOwner.join('、')}`);
const idleBrief = Object.entries(CHECK.brands).flatMap(([id, b]) => Object.keys(b.brief || {}).map((key) => `${id}.${key}`)).filter((k) => !briefsUsed.has(k));
if (idleBrief.length) console.warn(`⚠️ verification.json 的 brief 没有用到，可以删掉（原始档案、延迟图或套餐页截图已有这一项）：${idleBrief.join('、')}`);
const danglingRef = JSON.stringify(airports).match(/.{0,24}第\s*\d+(?:\s*[、–-]\s*\d+)*\s*章.{0,24}/);
if (danglingRef) throw new Error(`页面数据里仍有原始档案章号，请补充 CHAPTER_REF_RULES：${danglingRef[0]}`);
const editorNote = JSON.stringify(airports).match(/.{0,24}(?:跨博客|所有博客|发布口径|编辑规则|迁移说明|未来更新时应|编辑名次\s*\d|应保留原有条件|政策仅可采用|引用服务时间|仅采用“专项|只引用“专项|支持承诺|不得合并|必须保留|用户早期|不得保证|不得混用|不能声称|本轮|本次|不能取较高|不宣称全天|必须注明|不应作为当前|专项研究方向|来源[：:]\s*(?:"|。|<)).{0,24}/);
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
  const hasConflict = b.plans.some((p) => isQuotaDisputed(p.quotaRaw) || p.isHistoricalAlt || p.planNote) || /冲突/.test(b.specialNotes);
  const hasUnknownReset = b.plans.some((p) => isResetUnknown(p.quotaRaw));
  const cycleCount = b.cyclesAvailable.length;
  // 完整度只看原始档案和本站收录的图，核对时看到的来源说法不算
  const archivedRegions = b.nodeInfo.fromSources ? [] : b.nodeInfo.regions;
  let docCompleteness = '基础公开档案';
  if (b.brandId === 'lingdongyun') {
    docCompleteness = '较充实档案（V2.2，含多周期报价、节点与测速记录）';
  } else if (b.planCount >= 14 && (b.testInfo.hasHistoricalTest || archivedRegions.length >= 4)) {
    // 只写档案里实际有的线索：没有测速记录的品牌不写“测试”
    const clues = [archivedRegions.length > 0 && '节点地区', b.testInfo.hasHistoricalTest && '测试'].filter(Boolean).join('、');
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
    eligibleForMainRanking: b.planCount >= 7 && (b.testInfo.hasHistoricalTest || cycleCount >= 3 || archivedRegions.length >= 4),
    dimensions: {
      pricing_transparency: {
        status: b.planPage ? '按套餐页截图整理' : hasConflict ? '含历史版本差异已标注' : hasUnknownReset ? '部分档位没有写明刷新规则' : '历史价目结构清晰',
        evidence: b.planPage
          ? `收录 ${b.planCount} 条报价，取自站长 ${b.planPage.date} 提供的套餐页截图，入门参考 ${b.entryMonthlyDisplay}；更正前的 ${b.previousPlans.length} 条旧记录另列。`
          : `收录 ${b.planCount} 条历史价格记录，入门参考 ${b.entryMonthlyDisplay}${hasConflict ? '；各来源写法不同的档位都有注明' : ''}。`,
      },
      plan_flexibility: {
        status: cycleCount >= 4 ? '多周期梯度完整' : cycleCount >= 2 ? '覆盖基础周期' : '周期单一',
        evidence: `已记录付款周期：${b.cyclesAvailable.join('、')}；最高月流量参考 ${b.maxMonthlyQuotaGb ? `${b.maxMonthlyQuotaGb}GB` : '没有写明'}。`,
      },
      line_node_docs: {
        status: b.nodeInfo.regions.length > 0 ? '具备历史地区线索' : /\d ?个节点/.test(b.nodeInfo.summary) ? '有节点数记录，地区以账户面板为准' : '没有地区记录，以账户面板为准',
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
        evidence: `资料核对日期 ${b.updatedAt}，保留 ${b.sourcesList.length} 项可追溯资料来源与预付风险说明。`,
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
    reviewLabel: b.reviewLabel,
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
    updatedAt: '2026-12-29',
    basis: '列出已建档的全部34家品牌，顺序沿用资料库目录编号；原始档案注明，第02–18号的名次由资料委托方指定，不是性能测试结论。',
    method: '七个维度用来说明每份档案写了什么、缺了什么，权重不换算成总分，也不决定名次。报价较少或缺少测试线索的品牌同样列入，并在条目里注明。各品牌注册入口均为推广链接。',
    items: [
      makeRankItem(1, 'lingdongyun', '收录29条报价，四档月度套餐（100GB–1500GB）各有六种付款周期，另有年付穿云与一次性总量包；测试资料有2026-10-21五地区57节点面板截图、10-23四地区测速，以及站长提供的60节点延迟图（2026-11-29）。', '2026-11-10日本节点截图上传仅2.17Mbps、抖动121.6ms；穿云年付70GB有两种写法，知路、梯子GPT等8个来源写每月刷新，“机场实测”、云途集写全年总量；Clash及第三方订阅需先问官方客服；缺少多运营商连续晚高峰测试。', '想按预算和容量逐档比较、习惯使用官方客户端的用户'),
      makeRankItem(2, 'twilight', '常规月付四档：基础版20元/120GB、标准版40元/240GB、旗舰版100元/700GB、至尊版180元/1500GB；年付轻量版整年109元，折月约9.08元（非月付价）；另有150GB、400GB、800GB三种一次性总量包。', '外部60节点快照与其他品牌重合，不予采信；站长提供的节点图测于凌晨01:00–02:00，不能外推晚高峰；标准版额度7个来源写240GB，知路、梯子GPT、机场观察站另写300GB；年付轻量版70GB有7个来源写每月，“机场实测”写全年。', '月用量120GB–700GB、看重整数价位，或想备一份总量包的用户'),
      makeRankItem(3, 'breezenet', '月付三档：乘风27元/200GB、破风57元/500GB、御风127元/1200GB；年付清风137元（每月100GB，约¥0.114/GB），另有270GB、570GB两种总量包；第三方资料多写IPLC，魔法机场、机场选写IEPL。', '三档月付，知路另记25元、55元、125元（流量相同），其余来源多写27元、57元、127元；测速仅有2026-07-19傍晚的一份第三方快照；未取得现行退款条款。', '月用量200GB–500GB、愿意先用月付验证线路的用户'),
      makeRankItem(4, 'flycat', '月付四档从25元/150GB到150元/1000GB，另有学生版年付84元（每月50GB，折月7元）；测试资料有2026-08-11第三方62节点快照（香港RTT 16–26ms）和站长提供的19节点延迟图。', '两份节点记录都测于中午以前，不代表晚高峰；能不能用通用订阅，说法不一：jichangtuijian1.com写5月起暂停订阅链接、只能用官方客户端，机场观察站等仍写支持；历史折扣码未试券；长周期预付前宜先用月付核对节点。', '偏好规整四档容量、打算用通用订阅并会先确认支持范围的用户'),
      makeRankItem(5, 'dalaoyun', '常规月付三档：初云·进阶版25元/150GB、凌云·基础版43元/300GB、御云·高级版73元/600GB（约¥0.122/GB）；年付活动包整年96元（每月60GB，折月8元）；第三方资料转述列有IEPL/IPLC，jichangtuijian1.com 12月1日在后台看到60个节点，都是1倍率。', '没有可归属的测速记录；福利版19.99元的卡片标100GB、说明写120GB，jichangceshi.com 11月7日、jichangtuijian1.com 12月1日看到的后台都写每月100GB；没有找到公开的服务条款。', '月用量150GB–600GB、看重单位流量价格并愿意先小额验证的用户'),
      makeRankItem(6, 'flyv', '常规月付四档，25元/150GB至190元/1800GB（约¥0.106/GB）；第三方资料标注IEPL；站长提供的节点延迟图含五个地区60个节点。', '测速与节点图都是单次记录，缺少晚高峰数据；大容量套餐付款前，宜先用基础月付档测试本地速度。', '月用量500GB–1800GB的大流量用户；多设备同时使用须先确认在线数规则'),
      makeRankItem(7, 'wavenet', '常规月付四档为30元/150GB、70元/400GB、120元/800GB、200元/2000GB，商业档理论单价约¥0.100/GB；第三方资料列有IPLC与BGP。', '倍率没有公开完整表，jichangtuijian1.com 11月11日在后台看到的60个节点都是1倍率；测速仅有站长提供的2026-11-10香港单次截图，没有节点延迟图；付大额前先用低档核对倍率。', '月用量1000GB以上、以大文件下载为主的用户；大量上传或多设备共用须先确认'),
      makeRankItem(8, 'invisible', '常规月付四档为24元/144GB、48元/360GB、105元/750GB、185元/1600GB（约¥0.116/GB）；外部资料列有VLESS与IEPL，线路名称是宣传说法。', '未见独立隐私审计；站长提供的测试都在中午以前，缺少晚高峰数据；年付80GB有4个来源写每月，“机场实测”写全年，梯子GPT提醒付款前先确认。', '月用量300GB–1600GB、以文件下载和素材传输为主的用户；视频会议须先自测'),
      makeRankItem(9, 'laddercloud', '常规月付四档，25元/125GB至190元/1600GB（约¥0.119/GB；品牌价目汇总把这一档写成800GB）；年付天梯随行整年89元（60GB，知路、灵猫机场导航、梯子GPT、机场观察站写每月，“机场实测”写全年）；第三方资料列有自研客户端与通用订阅。', '外部60节点快照与其他品牌重复，不予采信；站长提供的49节点图只有下午的延迟数据；下载速度与晚高峰表现需自行小额测试。', '需要中大容量月度额度、会先确认客户端支持范围的用户'),
      makeRankItem(10, 'worryfree', '月付从舒心链接19元/100GB到忘忧链接117元/1000GB，另有年付MINI 79元（每月40GB，折月约6.58元）；第三方资料列有IPLC与VLESS。', '200GB、500GB档另有22.44元、52.36元的记录，恰好是33元、77元的6.8折，只有“机场实测”写到，更像折后价；梯子GPT列的是另一组：25元/160GB、45元/350GB、77元/600GB；外部评测未提供测速记录，也没有读到退款与设备条款的原文。', '月用量100GB–200GB、想先试19元月付的用户'),
      makeRankItem(11, 'firefly', '月付四档，Lite 25元/150GB至Nova 150元/1000GB，单价以Blaze（85元/600GB）的¥0.142/GB最低；年付版整年96元（每月60GB）；第三方资料列有IPLC与VLESS。', '云途集注明套餐归属还要再确认，梯子GPT、机场Z、机场观察站等7个来源则在Firefly名下列出相同的六条报价；所查评测未提供独立测速，退款条款未取得完整原文。', '偏好四档简单月付、愿意先核对面板信息的用户'),
      makeRankItem(12, 'globalcloud', '月付从入门方案20元/120GB到商业方案180元/1500GB（¥0.120/GB），另有100GB、400GB、800GB三种一次性总量包；第三方档案载有28条Speedtest记录，本站未复测。', '第三方记录称美国部分结果偏慢；常规档的季付、半年付、年付本站没有收录（知路、机场观察站写有价格）；退款条款未取得完整原文。', '月用量120GB–700GB、主要用亚太节点的用户'),
      makeRankItem(13, 'civet', '月付两档：Small 25元/150GB、Big 45元/300GB，另有年付小包85元（每月45GB）；第三方有2026-08-11傍晚54节点快照，香港多数RTT 13–18ms。', '月付最高300GB；季付与部分年付档的刷新规则，档案没有写明，知路、机场选、jichangtuijian1.com写每月；第三方订阅和官方客户端的说法互相冲突，jichangtuijian1.com 11月写只能用官方客户端。', '月用量300GB以内的日常办公与轻中度用户'),
      makeRankItem(14, 'flashleap', '收录16条报价，月付从Flicker 24元/150GB到Warp 134元/1000GB，季付、半年付、年付也有报价；第三方资料列有IPLC。', '外部评测没有测速记录，也没有可确认的节点清单；300GB档的年付，知路、jichangtuijian1.com写422元，机场观察站写442元，本站没有收录；退款条款未取得完整原文。', '月用量150GB–1000GB、想比较周期价格的用户'),
      makeRankItem(15, 'kuajie', '月付四档从轻云Lite 20元/120GB到无界Infinity 130元/1800GB（¥0.072/GB），另有六条年付报价和一条一次性总量包记录。', '跃云Leap、凌云Soar、无界Infinity三档，品牌价目汇总10月的存档写的是40元/300GB、100元/700GB、180元/1500GB，与本站的记录不同；六条年付报价在档案里都没有写明额度按月还是按年刷新，jichangtuijian1.com 11月10日在后台看到流量从购买日起每月重置；写IPLC的来源都是转述官方说法，节点清单要购买后才看得到；没有来源写到退款条款。', '月用量较大、愿意先用20元月付自测的用户'),
      makeRankItem(16, 'sogo', '收录14条报价，月付从15元/60GB到200元/1000GB，另有100GB至1000GB四种一次性总量包；第三方有一份傍晚快照，香港RTT约14–23ms。', '套餐表有两组：知路、梯子GPT、机场选等6个来源写45元/350GB、80元/550GB、150元/1050GB或1100GB，马哥机场、二毛翻墙机场严选写50元/250GB、100元/500GB、200元/1000GB，“机场实测”两组都有；机场观察站12月写45元/250GB、80元/500GB、150元/1000GB。付款前先看结算页；能不能用通用订阅，来源说法互相冲突。', '轻度浏览查资料、会先核对当期额度的用户'),
      makeRankItem(17, 'u1s1', '月付从基础20元/120GB到尊享大户版180元/1500GB（¥0.120/GB）；第三方有2026-08-11 22:33晚间61节点快照，香港RTT 15–20ms。', '同一快照里日本RTT为194–200ms，单次快照不能代表长期表现；jichangceshi.com 12月3日在后台看到的是另一组价格：24.5元/150GB、36.5元/300GB、73.5元/700GB、148.5元/1500GB；300GB档另有38元，只见于原始档案；年付60GB档案没有写明刷新规则，知路、梯子GPT等6个来源写每月。', '以香港节点日常浏览和办公为主的用户'),
      makeRankItem(18, 'v2yun', '月付五档从14.9元/100GB到119.9元/1000GB，年付限量款79.9元（每月45GB，折月约6.66元），另有100GB、200GB、500GB三种一次性总量包。', '限时月付14.9元、限时年付142.9元（知路、机场观察站记149.9元）两档，机场选、品牌价目汇总等4个来源写只在节假日开放，知路写购买列表里已经没有；500GB档的年付，“机场实测”写575.04元，知路、机场选、品牌价目汇总、机场观察站写547.9元；年付75GB一档，知路、梯子GPT等5个来源写每月刷新；没有可用于比较的独立测速。', '想用百元内年付或总量包低频备用的用户'),
      makeRankItem(19, 'xingdaomeng', '收录18条报价，月付从25元/150GB到130元/1000GB，年付小包96元（每月60GB）；第三方资料称约65个节点、12个地区，并标注IEPL，均为转述。', '上线时间说法不一，机场选、机场Z、机场博客写2020年，jichangtuijian1.com写2025年10月；节点数量不是实时数据；没有独立测速。', '月用量150GB–1000GB、想比较付款周期的用户'),
      makeRankItem(20, 'lightspeed', '19条报价取自站长2026-12-27提供的套餐页截图：月付从极速A版25元/168GB到无界A版138元/938GB，四档都有月付、季付、半年付、年付；轻量B版整年99元（每月69GB），另有147元/247GB不过期流量包；第三方有2026-08-11下午54节点快照，香港多数RTT 14–33ms。', '截图上没有日期和网址，付款前仍要核对结算页；知路10月写的价格与截图相同，但流光、量子、无界三档的流量较少，“机场实测”、机场调查写的数字也不同；IEPL/IPLC线路与60多个节点是套餐页的说法；快照测于14:32，不代表晚高峰，其中有一个201ms的离群节点。', '想比较月付到年付多种周期价格的用户'),
      makeRankItem(21, 'jilianyun', '收录22条报价，月付18元/100GB起，尊享1000GB档，梯子GPT、机场选、品牌价目汇总写122元，“机场实测”写120.5元；档案列有港、台、日、新、美、马等地区，梯子GPT、品牌价目汇总还列有泰国、德国、法国、英国、土耳其、韩国；另提到一份历史晚高峰快照，本站未复测。', '资料称不接受退款（梯子GPT、品牌价目汇总写法相同），宜先买单月；500GB档月付，4个来源写61元，其中“机场实测”另记65.5元；部分档位的季付、半年付折合每月比月付还贵；不限时包，梯子GPT、机场选、品牌价目汇总写600GB，“机场实测”写1000GB。', '想用18元月付起步、再按用量升级的用户'),
      makeRankItem(22, 'guangnianti', '收录18条报价，月付从18元/110GB到130元/900GB；资料提到有白天与晚高峰共16条Speedtest历史记录，本站未复测。', '年付限时套餐（89元/50GB）档案没有写明刷新规则，梯子GPT、机场选等5个来源写每月；“机场实测”、梯子GPT、品牌价目汇总、jichangceshi.com都写不支持退款，“机场实测”、jichangceshi.com另写没有免费试用；早晚测速记录的具体数值，档案没有收录；定制档的独立带宽与服务承诺需书面确认。', '月用量110GB–900GB、愿意先用月付自测晚高峰的用户'),
      makeRankItem(23, 'yuzhouyun', '收录29条报价，月付从25元/160GB到200元/1500GB，四档各有月付至三年付六种周期；节点数有约70个、50个两种说法，档案列有港、台、日、新、美、马、德，梯子GPT的写法相同。', '四个主力档的流量，梯子指南、机场博客、机场观察站写的是较小的一组（120GB、240GB、500GB、1000GB），jichangtuijian1.com称120GB是旧额度；第三方资料写订阅链接要在每天10:00–22:00联系客服领取；节点数与线路名称均为转述，没有独立测速。', '月用量160GB–1500GB、想比较多种周期的用户'),
      makeRankItem(24, 'ermaoyun', '收录20条报价，月付从白猫20元/130GB到黑猫160元/850GB，季付、半年付、年付也有报价；11月第三方资料称IEPL、30天刷新。', '40元、80元、160元三档另有200GB、400GB、800GB的记录，小鱼网络称是早期额度；年付小包有89元、96元两种价格，流量有8个来源写每月刷新；档案里没有测速记录。', '月用量130GB–230GB、想先用月付试用的用户'),
      makeRankItem(25, 'yifanyun', '收录28条报价；轻享系列为20元/150GB、35元/350GB、55元/600GB（档案标为旧记录，jichangtuijian1.com 12月1日在后台看到仍在售，机场观察站12月也列着），另有VIP旧版多周期报价；档案记为IEPL，梯子GPT、机场选、机场Z的写法相同。', '通用订阅的说法互相冲突：知路写不开放，“机场实测”写只支持通用订阅，jichangtuijian1.com 12月1日看到第三方订阅已关闭；VIP旧版只见于“机场实测”，没有写明刷新规则，不计算每GB单价；98元年付的60GB，知路、梯子GPT等5个来源写每月。', '月用量150GB–600GB、会先核对在售套餐的用户'),
      makeRankItem(26, 'edgenova', '收录19条报价，月付从限时体验15元/50GB、标准25元/120GB到极限200元/1000GB；10月第三方资料称VLESS、IPLC、1倍率，另一来源称IEPL。', '线路名称各来源说法不一；限时年付有98元、108元两种价格，流量有10个来源写每月刷新；标准套餐有22元、25元两种月付记录，小鱼网络称25元和108元是官网介绍页的旧标价；档案里没有测速记录。', '想先用小额月付试连、再决定是否升级的用户'),
      makeRankItem(27, 'kexinyun', '收录20条报价，月付从小包15元/60GB、基础版25元/150GB到旗舰版200元/1200GB，四个主力档各有月付至年付四种周期；第三方资料称IEPL。', '96元年付的60GB，知路、小鱼网络等6个来源写每月，“机场实测”写全年；9元/45GB是另一历史版本，不能当作现价；档案里没有测速记录。', '月用量60GB–300GB、想先小额月付试用的用户'),
      makeRankItem(28, 'sujie', '收录30条报价，付费试用15元/50GB，极速版25元/120GB，最高档跃迁版200元/1000GB；第三方资料在iOS端提及Nextin，称其他平台有官方客户端。', '是否有通用订阅说法不一（Siilas写没有，“机场实测”写支持），购买前先问客服；极速、超速、光速三档的额度有两组：小鱼网络10月、jichangtuijian1.com 11月在面板上看到130GB、260GB、550GB，机场观察站12月仍写120GB、250GB、500GB；季付至三年付也有两组不同价格，付款前以结算页为准；有没有免费试用，说法不一。', '想花15元先试一个月连接情况的新手'),
      makeRankItem(29, 'kuaili', '收录18条报价，月付从月狸15元/50GB、小狸22元/100GB到天狸180元/1000GB，灵狸35元/250GB约¥0.140/GB；11月第三方资料称IEPL、30天刷新。', '小鱼网络写安卓安装包的下载证书在9月22日过期，10月19日仍未更新，下载前先核对来源；能不能用通用订阅，说法互相矛盾；夜狸季付折合每月96.67元，反而高于95元月付；没有测速记录。', '月用量50GB–250GB、想先小额月付试用的用户'),
      makeRankItem(30, 'liulianyun', '收录19条报价，月付从轻享包24元/140GB到大黑刺100元/750GB，各档另有半年付、年付和两年付；10月第三方面板记录称IPLC，商家投稿另写IEPL。', '上线时间，小鱼网络写2026年9月，机场观察站写2026年3月，可参考的运营记录都很短；公开说明不保证线路质量；套餐卡片标注不限设备，面板却没有写明设备数；档案里没有测速记录。', '月用量140GB–260GB、只打算按月付试用的用户'),
      makeRankItem(31, 'shandianyun', '收录5条报价，月付四档从性价版19.9元/100GB到雷霆版70元/500GB（¥0.140/GB），另有限时年付小包96元（每月60GB）。', '后两档月付，jichangceshi.com 11月5日、jichangtuijian1.com 11月30日在后台看到的是38.88元、68.88元，机场观察站12月写40元、70元；第三方资料称结算面板名称是“闪电鼠”，购买前要核对域名与品牌是否对应；没有独立测速。', '月用量100GB–500GB、偏好简单月付的用户'),
      makeRankItem(32, 'huanqiuyun', '收录6条报价，月付三档为21元/120GB、39元/240GB、69元/600GB（¥0.115/GB），另有学生年付96元（每月60GB）和两种365天流量包。', '轻享卡片写140GB、说明写120GB，畅游写280GB与240GB，本站按较小值记录，小鱼网络10月读到的面板是140GB和280GB；轻享还有22元/120GB（机场观察站12月）、19元/110GB（jichangceshi.com 11月7日）两种记录；流量包365天到期；第三方资料称结算面板名称是“环球梯”，付款前先核对。', '月用量120GB–600GB、会先核对额度的用户'),
      makeRankItem(33, 'shenxingyun', '收录23条报价，10月月付为23元/150GB、40元/300GB、72元/666GB，年付特惠版96元（每月60GB）；核对的来源写年付特惠版标IEPL、月付三档标IPLC，协议为VLESS，jichangtuijian1.com 12月2日在后台看到58个节点。', '价格已经变动：jichangceshi.com 11月7日、jichangtuijian1.com 12月2日在后台看到的是24.88元、38.88元、68.88元，流量相同；机场观察站12月仍写23元、40元、72元，流量是较早的120GB、260GB、520GB；第三方订阅需联系客服；档案里没有测速记录。', '月用量120GB–300GB、愿意逐次核对额度的用户'),
      makeRankItem(34, 'yunjieyun', '收录6条报价，月付三档为22元/150GB、40元/300GB、66元/600GB（¥0.110/GB），另有年付小包96元（每月60GB）和两种一次性总量包。', '月付价格有三组：小鱼网络10月读到的面板价是22元、40元、66元，机场观察站12月写25元、45元、75元，jichangceshi.com 11月4日在后台看到19.88元/130GB、24.88元/180GB、45.88元/350GB；闲云总量包面板写80GB、说明写300GB，付款前以结算页为准；多个来源写的名称是“云界线”，付款前核对面板名称。', '月用量150GB–600GB、会先核对结算价的用户'),
    ],
  },
  stability: {
    id: 'stability',
    title: '2027 稳定性关注榜（重点品牌与历史测试核查）',
    url: '/stable/',
    updatedAt: '2026-12-29',
    basis: '收录综合推荐榜第1–9位，逐家列出现有的历史测速、延迟与抖动记录，以及还缺哪些证据；顺序与综合榜一致，不代表稳定性高低。',
    method: '区分站长提供的截图、公开的单次快照和没有测速记录的品牌，写明测试时段与日期。目前没有本站独立测试，也没有任何一家的连续晚高峰数据。',
    items: [
      makeRankItem(1, 'lingdongyun', '站长提供官方客户端 60 节点延迟截图（2026-11-29，最低 10ms、平均 41.8ms；20:00–21:00 时段由站长后来补充）；另有 2026-10-23 下午港、新、日、美四地的公开测速记录，含抖动与满载延迟。', '各份记录都是单次样本：2026-10-28 与 10-31 晚间四组联通宽带测速，下载为 7.07–13.31 Mbps；2026-11-10 上午日本节点截图上传仅 2.17 Mbps、抖动 121.6 ms，视频会议被工具评为“差”；缺少多运营商连续晚高峰数据。', '想参考多份节点与测速记录、习惯使用官方客户端的用户'),
      makeRankItem(2, 'twilight', '站长提供的 60 节点延迟图（2026-12-02 收录，01:00–02:00）全部有读数，平均 71.8ms、日本平均 44.5ms；可先用 20 元/120GB 月付档自测晚高峰。', '节点图为凌晨单次截图，未标注测试日期，不含下载速度，不能代表晚高峰；此前与其他品牌重合的外部快照仍不采信。', '看重整数价位梯度与不限时容量包备选、愿以月付先行自测的用户'),
      makeRankItem(3, 'breezenet', '收录一份第三方 50 节点快照（2026-07-19 18:38），涉及港、新、日、美、台；15 个香港节点中 14 个 TLS RTT 为 97–115ms，香港 09 为 211ms；第三方资料多写 IPLC。', '快照中台湾 02 没有速度记录，日本 05 平均仅 8KB/s；单次傍晚快照不能代表晚高峰或长期表现。', '月用量 200GB 起、愿意先用月付自测晚高峰的用户'),
      makeRankItem(4, 'flycat', '有两份口径不同的记录：2026-08-11 08:52 珠海联通 62 节点第三方快照（香港 RTT 16–26ms），以及站长提供的 19 节点延迟图（2026-12-02 收录，11:00–12:00，18 个有读数，平均 73.1ms）。', '两份记录都在中午以前，节点图不含下载速度；晚高峰表现需用月付档自测。', '以白天办公、查资料为主，愿意自测晚间表现的用户'),
      makeRankItem(5, 'dalaoyun', '第三方资料转述列有 IEPL/IPLC，jichangtuijian1.com 12 月 1 日在后台看到 60 个节点、都是 1 倍率；目前没有可归属的测速记录，因属综合榜第1–9位而列入，可先用 25 元/150GB 月付档自测。', '没有任何时段的延迟或下载速度记录；首单宜选月付，在常用时段自测。', '愿意先小额月付、自行验证线路与时段表现的用户'),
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
    updatedAt: '2026-12-29',
    basis: '编辑从档案中挑选8家，用“整期实付 ÷ 对应周期可用GB”列出理论单价，并参考入门月付价格和多周期报价；排列顺序不是单价高低的排名。',
    method: '刷新规则不明的档位不计算单价；价格或额度有两种记录的档位，写明各来源的数字，能算的分别写出单价；如果每月用不完额度，实际单价会高于理论值。',
    items: [
      makeRankItem(1, 'jilianyun', '基础月付18元/100GB（¥0.180/GB）；旗舰500GB月付4个来源写61元（¥0.122/GB），尊享1000GB月付3个来源写122元（¥0.122/GB），“机场实测”另记65.5元（¥0.131/GB）和120.5元（约¥0.121/GB）；轻量体验年付96元（60GB/月，折月8元）。', '资料称不接受退款（梯子GPT、品牌价目汇总写法相同）；季付至年付的主力档价格，部分折算后还高于月付，需逐档核对结算页。', '月用量在100GB–500GB之间、想逐档比较单价的用户'),
      makeRankItem(2, 'lingdongyun', '四档主力套餐有月付、季付、半年付、年付、两年付、三年付六种周期，年付为月付总价的85折、三年付为75折；凌霄1500GB年付约¥0.102/GB。', '长周期预付占用资金较多，不建议没有用月付测试就直接购买一年以上套餐。', '先用一个月、再按真实用量决定付款周期的用户'),
      makeRankItem(3, 'shenxingyun', '收录23条报价；10月尊享包72元/666GB约¥0.108/GB，jichangceshi.com 11月7日、jichangtuijian1.com 12月2日在后台看到的是68.88元（约¥0.103/GB）；另一组记录同价但额度较小（520GB，约¥0.138/GB），是较早的额度。', '两组记录同价不同容量，11月又改过价，结算时必须核对当期价格和流量额度。', '看重单位流量价格、愿意仔细核对套餐说明的用户'),
      makeRankItem(4, 'v2yun', '收录15条报价：月付五档（100GB至1000GB）、年付七档、一次性包三种；500GB专业版月付59.9元（¥0.120/GB），年付有两种价格：知路、机场选、品牌价目汇总、机场观察站写547.9元（约¥0.091/GB），“机场实测”写575.04元（¥0.096/GB）。', '没有可用于比较的独立测速，不能凭V2品牌名称推断底层传输协议。', '想在百元内年付与常规月付之间比价的用户'),
      makeRankItem(5, 'flashleap', '收录16条报价，含月付、季付、半年付与年付，每月额度60GB–1000GB；以1000GB的Warp为例，月付134元（¥0.134/GB），年付1315元（¥0.110/GB）。', '外部评测没有测速记录；300GB档的年付，知路、jichangtuijian1.com写422元，机场观察站写442元，本站没有收录；退款条款未取得完整原文。', '月用量150GB–1000GB、想比较季付至年付折扣的用户'),
      makeRankItem(6, 'kexinyun', '收录20条报价；小包15元/60GB（¥0.250/GB），基础版25元/150GB（¥0.167/GB），旗舰版1200GB年付2040元约¥0.142/GB；96元年付的60GB有每月、全年两种写法，不计算单价。', '9元/45GB与常规档属于不同时期的版本，不能当作现价；年付怎样刷新，付款前先看面板说明。', '流量需求不大、想控制每月支出的用户'),
      makeRankItem(7, 'flycat', '星耀版25元/150GB（¥0.167/GB）、星环版45元/300GB（¥0.150/GB），另有84元学生年付（50GB/月，折月7元）。', '历史折扣码未试券，长周期预付前需确认售后与退改规则。', '学生，或月用量150GB–300GB的用户'),
      makeRankItem(8, 'twilight', '基础版20元/120GB（¥0.167/GB）、标准版40元/240GB（¥0.167/GB；知路、梯子GPT、机场观察站另写300GB，约¥0.133/GB），至尊版180元/1500GB（¥0.120/GB），另有三种一次性总量包。', '年付轻量版70GB有7个来源写每月，“机场实测”写全年；2026-11整理时访问推广入口，只看到线路检测页。', '月用量120GB–240GB、偏好整数价位的用户'),
    ],
  },
  beginners: {
    id: 'beginners',
    title: '2027 新手入门机场推荐榜',
    url: '/beginners/',
    updatedAt: '2026-12-29',
    basis: '由编辑按三点挑选：有15–25元的月付档、套餐层级容易看懂、不必一次付清年费。多数品牌的客户端说明没有取得完整清单，购买前要自己确认。',
    method: '每条都写明第一个月可选的低价档，以及首次购买前要核对的事项；顺序不代表客户端好用程度。',
    items: [
      makeRankItem(1, 'lingdongyun', '拂风月付20元/100GB；11月公开评测记录用户面板提供Windows、macOS、Android官方客户端，用它登录可以省去手动导入订阅。', 'iOS端及Clash第三方订阅需先向官方客服确认，不要没测试就直接买年付。', '第一次使用、希望直接用图形化客户端的新手'),
      makeRankItem(2, 'sujie', '付费试用15元/50GB，常规极速版25元/120GB；第三方资料在iOS端提及Nextin，称其他平台有官方客户端。', '是否有通用订阅说法不一（Siilas写没有，“机场实测”写支持），购买前先问客服；极速版的额度有120GB、130GB两种写法；季付至三年付有两组不同价格，付款前以结算页为准。', '想花15元左右先试一个月连接情况的新手'),
      makeRankItem(3, 'jilianyun', '基础套餐可单月购买，18元/100GB，不必先付季付或年付，就能测试本地网络是否连得上。', '资料称不接受退款（梯子GPT、品牌价目汇总写法相同）；新手先只买18元单月档，确认满意再考虑更长周期。', '预算在20元以内、会基本客户端操作的新手'),
      makeRankItem(4, 'twilight', '基础版月付20元，每月120GB；四档按基础、标准、旗舰、至尊命名，容易看懂，适合先摸清自己一个月用多少流量。', '2026-11整理时访问推广入口，只看到线路检测页；付款前需核对结算金额与帮助文档。', '不清楚自己每月用多少流量、想先用20元档摸底的新手'),
      makeRankItem(5, 'yifanyun', '轻享版月付20元/150GB（档案标为旧记录，jichangtuijian1.com 12月1日在后台看到仍在售，机场观察站12月也列着），可以只买一个月；能不能用通用订阅说法不一，购买前先问客服。', '知路写要用官方客户端、不开放通用订阅，jichangtuijian1.com 12月1日看到第三方订阅已关闭，“机场实测”写只支持通用订阅；新旧套餐名称较多，先确认当期在售的基础月付档，VIP旧版没有写明刷新规则，不要当作现价。', '愿意先向客服问清订阅方式、再按月付试用的新手'),
      makeRankItem(6, 'flycat', '星耀版月付25元/150GB；第三方资料提及自研客户端与通用订阅两种接入方式。', '能不能用通用订阅说法不一，jichangtuijian1.com写只能用官方客户端，购买前先问客服；优惠码未试券，首次使用按原价月付小额测试，不要直接买年付学生版。', '以网页、视频和查资料为主的新手'),
    ],
  },
  highTraffic: {
    id: 'highTraffic',
    title: '2027 大流量需求推荐榜',
    url: '/high-traffic/',
    updatedAt: '2026-12-29',
    basis: '收录档案中有700GB–2000GB月付档、且价格与额度都写明的品牌，由编辑挑选8家；排列顺序不代表速度快慢。',
    method: '列出高流量档的实付价格与理论元/GB。倍率高于1的节点会多扣流量，而多数档案没有完整的倍率说明，付大额前要先核对。',
    items: [
      makeRankItem(1, 'wavenet', '商业档200元/2000GB（约¥0.100/GB），其下为120元/800GB，中间没有其他常规档；2000GB额度不等于不限设备或独享带宽。', '倍率没有公开完整表，jichangtuijian1.com 11月11日在后台看到的60个节点都是1倍率，宜先用低档核对；测速仅有站长提供的2026-11-10香港单次截图（下载218.92、上传3.47 Mbps），没有节点延迟图。', '月用量1000GB以上、以大文件下载为主的用户；大量上传或多设备共用须先确认'),
      makeRankItem(2, 'flyv', '高端方案110元/800GB，商业方案190元/1800GB（约¥0.106/GB）；第三方资料标注IEPL。', '测速仅有站长提供的单次记录，缺少晚高峰与游戏延迟数据；付大额前先用25元档确认本地速度。', '月用量800GB–1800GB的大流量用户；多设备同时使用须先确认在线数规则'),
      makeRankItem(3, 'lingdongyun', '破晓月付100元/700GB，凌霄月付180元/1500GB（年付约¥0.102/GB）；资料另记有按次流量重置包，凌霄档为180元。', '高容量套餐单期金额较高；站长提供的2026-11-10日本节点截图上传仅2.17 Mbps，10月23日的公开测速记录显示上传满载时延迟明显上升，宜从低档试起。', '月用量500GB–1500GB、偶尔需要补一次流量的用户'),
      makeRankItem(4, 'invisible', '铂金至臻105元/750GB，钻石穹顶185元/1600GB（约¥0.116/GB）；外部资料列有IEPL与VLESS。', '未见独立隐私审计；测速仅有站长提供的单次记录，缺少晚高峰数据；750GB与1600GB两档本站只收录了月付报价（知路另写有季付和年付），宜先用低档试一个月。', '月用量600GB–1600GB、以文件下载和素材传输为主的用户；视频会议须先自测'),
      makeRankItem(5, 'laddercloud', '高阶专线110元/750GB，顶阶商业190元/1600GB（约¥0.119/GB；品牌价目汇总写成800GB）；第三方资料列有自研客户端与通用订阅。', '外部60节点快照与其他品牌重复，不予采信；站长提供的49节点图只有延迟，没有下载速度，需自行小额测试。', '月用量750GB–1600GB、会先确认客户端支持的用户'),
      makeRankItem(6, 'yuzhouyun', '星系专业版100元/700GB，寰宇旗舰版200元/1500GB（¥0.133/GB，年付约¥0.110/GB，三年付约¥0.093/GB）；节点数有约70个、50个两种说法。', '梯子指南、机场博客、机场观察站写这两档是500GB、1000GB，付款前以结算页为准；第三方资料写订阅链接要联系客服领取；没有独立测速，晚高峰表现未知。', '月用量700GB–1500GB、需要在多个地区间切换的用户'),
      makeRankItem(7, 'u1s1', '高端档100元/700GB，尊享大户版180元/1500GB（¥0.120/GB）；第三方有2026-08-11晚间61节点快照，香港RTT 15–20ms。', 'jichangceshi.com 12月3日在后台看到的价格是73.5元/700GB、148.5元/1500GB，付款前以结算页为准；同一快照里日本RTT为194–200ms；档案只记录了延迟，下载速度需自测。', '月用量700GB–1500GB、以香港节点为主并愿先用月付自测的用户'),
      makeRankItem(8, 'globalcloud', '高端方案100元/700GB，商业方案180元/1500GB（¥0.120/GB）；第三方档案载有28条Speedtest记录，本站未复测。', '第三方记录称美国部分结果偏慢；主要从美国方向大流量下载的，应先用月付验证。', '月用量700GB–1500GB、主要用亚太节点的用户'),
    ],
  },
};

// 19–34 号的“不足”和“适用人群”用综合榜里写给这一家的内容，两处说法一致
for (const item of RANKINGS.overall.items) {
  const b = byId[item.brandId];
  const at = b.cons.findIndex((c) => /^主要资料局限：.+?需要结合现行条款重新核对。/.test(c));
  if (at === -1) continue;
  b.cons[at] = b.cons[at].replace(/^主要资料局限：.+?需要结合现行条款重新核对。/, () => `主要资料局限：${item.limitation}`);
  b.targetUsers[0] = `可以考虑：${item.scenarioFit}。${b.targetUsers[0]}`;
}
const researchTopic = airports.find((a) => /品牌研究重点|需要结合现行条款重新核对|选择前可重点核对/.test(`${a.intro}${a.pros}${a.cons}`));
if (researchTopic) throw new Error(`${researchTopic.brandId}：介绍、优势或不足里还留着编辑的研究题目`);

const lastChecked = airports.map((a) => a.verification?.date).filter(Boolean).sort().at(-1) || CHECK.date;
if (CHECK.dateTo > lastChecked) throw new Error(`台账的 dateTo（${CHECK.dateTo}）晚于各家最近一次核对的日期（${lastChecked}）`);

const evaluationPayload = {
  // 全站“资料核对日期”取最近一次核对；单独重新核对某一家时跟着更新
  generatedAt: lastChecked,
  verifiedAt: lastChecked,
  // 全站 34 家一起核对的日期，和那次核对补查完的日期；只重新核对某一家时都不变
  fullCheckAt: CHECK.date,
  fullCheckTo: CHECK.dateTo,
  archiveVersionDate: '2026-11-28',
  totalBrands: airports.length,
  dimensions: DIMENSIONS,
  editorialNotice:
    '本站七大评估维度权重（合计100%）用于规范资料核查与横向比较框架，不换算成总分，也不是性能跑分；本站没有自行测速。所有价格均为历史参考价，不是当期结算价。34家品牌的注册入口均为推广链接，本站可能获得佣金。',
  rankings: RANKINGS,
  brandEvaluations,
};

fs.writeFileSync(path.join(OUT_CONTENT_DATA, 'airports.json'), JSON.stringify(airports, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_SRC_DATA, 'airports.json'), JSON.stringify(airports, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_CONTENT_DATA, 'evaluation.json'), JSON.stringify(evaluationPayload, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_SRC_DATA, 'evaluation.json'), JSON.stringify(evaluationPayload, null, 2), 'utf8');

console.log(`Successfully built structured data for ${airports.length} airports.`);
const corrected = airports.filter((a) => a.planPage);
console.log(`Total plan rows parsed: ${airports.reduce((s, a) => s + a.planCount, 0)}`);
for (const a of corrected) console.log(`  ${a.brandId}: ${a.planCount} plan-page rows replace ${a.previousPlans.length} archive rows`);
console.log(`Total FAQs parsed: ${airports.reduce((s, a) => s + a.faqs.length, 0)}`);
