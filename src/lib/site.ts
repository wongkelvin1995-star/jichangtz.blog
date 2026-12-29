import evaluation from '../data/evaluation.json';

// “2026-12-26 至 29 日”；跨月时两头都写完整日期，只有一天时只写那一天
const dateRange = (from: string, to: string) =>
  from === to ? from : `${from} 至 ${from.slice(0, 7) === to.slice(0, 7) ? `${Number(to.slice(8))} 日` : to}`;

export const SITE = {
  name: '机场推荐',
  fullTitle: '机场推荐 2027 · 经典推荐报刊旗舰',
  themeName: 'Classic Recommendation Gazette PRO',
  domain: 'https://jichangtz.blog',
  year: '2027',
  edition: `2027 年度档案版 · 第 01 卷 · 最近核对 ${evaluation.verifiedAt}`,
  // 手机页首只显示两行，推广披露要放在最前面，整句不超过 40 个字
  announcement: '品牌入口均为推广链接，可能产生佣金；套餐报价为历史整理，以服务商当期结算为准。',
  email: 'wongkelvin1995@gmail.com',
  updatedAt: '2026-11-30',
  // 原始档案的整理日期；最近一次核对或更正的日期取自 content/data/verification.json
  archiveDate: '2026-11-28',
  checkedAt: evaluation.verifiedAt,
  // 写“491 条都对照过”的句子用这个：34 家一起核对的那一天，到那次核对补查完的那一天（台账的 date 和 dateTo）。以后只重新核对某一家时不变
  checkDates: dateRange(evaluation.fullCheckAt, evaluation.fullCheckTo),
  indexNowKey: '7b4e9a2c8d1f4e6a9b3c5d7e8f0a1b2c',
};

export const TOP_NAV = [
  { label: '首页', href: '/' },
  { label: '机场排行榜', href: '/ranking/' },
  { label: '综合推荐', href: '/best-airports/' },
  { label: '稳定推荐', href: '/stable/' },
  { label: '性价比推荐', href: '/value/' },
  { label: '机场测评', href: '/reviews/' },
  { label: '品牌比较', href: '/compare/' },
  { label: '选购指南', href: '/articles/' },
  { label: '关于本站', href: '/about/' },
];

export const FOOTER_LINKS = {
  columns: [
    { label: '年度排行榜', href: '/ranking/' },
    { label: '综合推荐', href: '/best-airports/' },
    { label: '稳定机场推荐', href: '/stable/' },
    { label: '高性价比推荐', href: '/value/' },
    { label: '便宜机场推荐', href: '/budget/' },
    { label: '高速机场推荐', href: '/high-speed/' },
  ],
  guides: [
    { label: '选购指南文章目录', href: '/articles/' },
    { label: '品牌横向比较', href: '/compare/' },
    { label: '34家品牌目录', href: '/brands/' },
    { label: '机场测评专题', href: '/reviews/' },
    { label: '新手入门推荐', href: '/beginners/' },
    { label: '大流量需求推荐', href: '/high-traffic/' },
    { label: '游戏/视频/AI场景', href: '/gaming/' },
  ],
  trust: [
    { label: '关于本站', href: '/about/' },
    { label: '评选方法', href: '/methodology/' },
    { label: '编辑原则', href: '/editorial-policy/' },
    { label: '商业推广披露', href: '/disclosure/' },
    { label: '内容纠错', href: '/corrections/' },
    { label: '隐私政策', href: '/privacy/' },
    { label: '使用条款', href: '/terms/' },
    { label: '更新日志', href: '/updates/' },
  ],
};

export function canonicalUrl(pathStr: string): string {
  const clean = pathStr.startsWith('/') ? pathStr : `/${pathStr}`;
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`;
  return `${SITE.domain}${withSlash}`;
}
