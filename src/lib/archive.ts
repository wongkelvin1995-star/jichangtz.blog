import airports from '../data/airports.json';
import ledger from '../../content/data/verification.json';

type Brand = (typeof airports)[number];

/** 原始档案里的报价。按套餐页截图更正过的品牌取更正前的旧记录，“全站 491 条”和全站核对的条数都按这个口径计算 */
export function archivePlans(b: Brand) {
  return b.previousPlans.length > 0 ? b.previousPlans : b.plans;
}

/** 报价改用站长提供的套餐页截图的品牌（登记在 content/data/owner-updates.json 的 planPages） */
export const planPageBrands = airports.filter((b) => b.planPage);
export const planPageNames = planPageBrands.map((b) => b.brandName).join('、');

/** 其余品牌的家数：报价取自原始档案，“已核实”对照的是公开来源 */
export const archiveBrandCount = airports.length - planPageBrands.length;

/**
 * 套餐表“核对结果”一栏写“已核实 · 某某”，这里写每个“某某”的意思，品牌页图例和编辑原则都从这里取。
 * 哪一档用哪一个，由 scripts/build-data.mjs 的 checkNote 决定；改名称或增减时，这里、checkNote 和那边的 CHECK_NOTE_TEXT 三处一起改，构建和 scripts/audit-content 会比对。
 * 一档只写一个标签，同时符合几种时取这里靠后的一个（编辑原则页这样写），次序与 checkNote 的判断次序相反
 */
export const CHECK_NOTES: Record<string, string> = {
  来源一致: '至少两个来源写着相同的价格、周期和流量，核对时没有看到别的来源写不同的现价',
  单一来源: '只有一个来源写到相同的数字，也没有看到别的写法',
  见备注: '另有来源写了不同的数字，或在售情况有变，写在套餐名下面',
  定制套餐: '名称带“定制”，以下单时的约定为准',
  刷新见说明: '价格和流量相同，原始档案没有写明多久刷新一次，各来源的说法列在核对记录里',
  两种写法: '价格相同，流量有两种写法（每月还是全年，或额度数字不同），列在核对记录里',
  历史版本: '原始档案注明是旧套餐、旧价格或另一组记录，找到的来源写的也是这一组；标了历史版本不等于已经停售',
  套餐页截图: '报价取自站长提供的服务商套餐页截图，对照的是截图',
};

/** 没有公开来源写着相同数字的报价，不标“已核实”，用这个标签 */
export const ARCHIVE_ONLY = '仅见原始档案';
export const archiveOnlyPlans = airports.flatMap((b) => b.plans.filter((p) => p.sourceCount === 0).map((plan) => ({ brand: b, plan })));

/** 核对时有来源写到、线路摘要里没有的线路名称，例：“来源另写 IEPL、IPLC”。没有时返回空字串 */
export const lineOthersNote = (line: { others?: string[] }) => (line.others?.length ? `来源另写 ${line.others.join('、')}` : '');

/** 核对时对照过的网站或页面名称，取自核对台账。套餐页截图不是网站，不列 */
const checkedSites = Object.keys(ledger.sites).filter((name) => name !== '套餐页截图');

/**
 * 表格或榜单里写到了哪些对照过的网站，用一句话说明这些是网站名称；没有写到时返回空字串。
 * 例：文中的“机场实测”、jichangtuijian1.com 是核对时对照过的网站名称，“机场实测”不是本站的测试，jichangtuijian1.com 也不是本站的网址。
 * 只写到一个网站时不重复名称：文中的 jichangtuijian1.com 是核对时对照过的网站，不是本站的网址。
 */
export function namedSitesNote(text: string, where: string) {
  const names = checkedSites
    // “机场选”是网站名称，“机场选购”“机场选择”不是
    .filter((name) => (name === '机场选' ? /机场选(?![购择])/.test(text) : text.includes(name)))
    .map((name) => (name === '机场实测' ? '“机场实测”' : name));
  if (names.length === 0) return '';
  const spaced = (list: string[]) => list.join('、').replace(/^(?=[A-Za-z])/, ' ').replace(/([A-Za-z])$/, '$1 ');
  // 这两个来源用网址称呼，句子里写明不是本站的网址，免得读者误会
  const alike = names.filter((name) => /^jichang/.test(name));
  if (names.length === 1) return `${where}${spaced(names)}是核对时对照过的网站${names[0] === '“机场实测”' ? '名称，不是本站的测试' : alike.length ? '，不是本站的网址' : '名称'}。`;
  const notes = [
    names.includes('“机场实测”') && '“机场实测”不是本站的测试',
    alike.length > 0 && `${spaced(alike).trimStart()}${names.includes('“机场实测”') ? '也' : ''}不是本站的网址`,
  ].filter(Boolean);
  return `${where}${spaced(names)}是核对时对照过的网站名称${notes.map((s) => `，${s}`).join('')}。`;
}
