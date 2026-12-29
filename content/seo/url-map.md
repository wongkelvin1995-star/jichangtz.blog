# 机场推荐 2027（https://jichangtz.blog/）全站 URL 页面规划表

所有公开页面均采用带尾部斜杠（Trailing Slash）的规范化永久 URL，配备独立 `<title>`、`<meta name="description">`、`<h1>` 及自引用 `<link rel="canonical">`。

## 一、核心门户与推荐栏目（17 个）

| 页面名称 | 规范 URL | 页面定位 |
|---|---|---|
| 首页 | `/` | 2027机场推荐排行榜与品牌比较门户总览 |
| 年度排行榜 | `/ranking/` | 五大细分推荐榜单（综合/稳定/性价比/新手/大流量） |
| 综合推荐 | `/best-airports/` | 按编辑推荐顺序列出全部 34 家，逐家写明推荐理由与不足 |
| 稳定机场 | `/stable/` | 综合榜前 9 家的历史测速、延迟线索与证据缺口，附选购指标 |
| 性价比推荐 | `/value/` | 每 GB 理论成本、多周期折扣与历史优惠标识对比 |
| 便宜机场 | `/budget/` | 15–20 元低门槛月付与百元内轻量年付方案分析 |
| 高速机场 | `/high-speed/` | 专线表述、吞吐速率历史记录与大带宽场景参考 |
| 机场测评 | `/reviews/` | 测评标准、历史测试证据分级与深度测评索引 |
| 品牌比较 | `/compare/` | 34 家机场全量横向筛选、套餐/折月/线路/状态对照系统 |
| 新手推荐 | `/beginners/` | 低试错成本首月方案、官方客户端引导与新手避坑 |
| 大流量推荐 | `/high-traffic/` | 700GB–2000GB/月高容量套餐与倍率核算专题 |
| 游戏场景 | `/gaming/` | 游戏下载容量预算与实时对战 RTT/UDP 边界说明 |
| 视频场景 | `/streaming/` | YouTube / Netflix / Disney+ 访问、播放与码率流量规划 |
| AI 场景 | `/ai-tools/` | ChatGPT / Claude / Gemini 连通边界与账号地区规则 |
| 评选方法 | `/methodology/` | 七大评估维度（100%权重）、综合榜顺序的由来与不虚构原则 |
| 品牌目录 | `/brands/` | 34 家机场完整独立档案索引（按编辑管理编号 01–34） |
| 更新日志 | `/updates/` | 档案版本记录、价格状态核查日志与站点变更说明 |

## 二、信任与合规基础页面（6 个）

| 页面名称 | 规范 URL | 页面定位 |
|---|---|---|
| 关于本站 | `/about/` | 机场推荐 2027 编辑部定位、资料来源、推广关系与资料边界 |
| 编辑原则 | `/editorial-policy/` | 事实核查标准、历史报价标注规范与来源等级 |
| 商业推广披露 | `/disclosure/` | Affiliate 推广链接机制、`rel="sponsored nofollow"` 声明、可能影响推荐顺序的利益关系 |
| 内容纠错 | `/corrections/` | 价格变动、冲突口径反馈与档案修订流程 |
| 隐私政策 | `/privacy/` | 站点访问日志、Cookie 最小化及第三方跳转风险说明 |
| 使用条款 | `/terms/` | 资料参考性质声明、合法合规使用边界与免责声明 |

## 三、34 家品牌独立详情页（34 个）

统一采用 `/brands/{brand_id}/` 固定永久结构：

01. `/brands/lingdongyun/` — 灵动云（Lingdong Cloud）
02. `/brands/twilight/` — 暮光加速（Twilight）
03. `/brands/breezenet/` — 微风网络
04. `/brands/flycat/` — 飞猫云
05. `/brands/dalaoyun/` — 大佬云
06. `/brands/flyv/` — 飞V
07. `/brands/wavenet/` — 浪网
08. `/brands/invisible/` — 隐形人
09. `/brands/laddercloud/` — 梯子云
10. `/brands/worryfree/` — 无忧
11. `/brands/firefly/` — 飞为（Firefly）
12. `/brands/globalcloud/` — 全球云
13. `/brands/civet/` — 灵猫
14. `/brands/flashleap/` — 闪跃
15. `/brands/kuajie/` — 跨界
16. `/brands/sogo/` — Sogo云
17. `/brands/u1s1/` — U1S1（有一说一）
18. `/brands/v2yun/` — 唯兔云（V2云）
19. `/brands/xingdaomeng/` — 星岛梦
20. `/brands/lightspeed/` — 光速云
21. `/brands/jilianyun/` — 极连云
22. `/brands/guangnianti/` — 光年梯
23. `/brands/yuzhouyun/` — 宇宙云
24. `/brands/ermaoyun/` — 二猫云
25. `/brands/yifanyun/` — 一翻云
26. `/brands/edgenova/` — 边缘节点
27. `/brands/kexinyun/` — 可信云
28. `/brands/sujie/` — 速界
29. `/brands/kuaili/` — 快狸
30. `/brands/liulianyun/` — 榴莲云
31. `/brands/shandianyun/` — 闪电云
32. `/brands/huanqiuyun/` — 环球云
33. `/brands/shenxingyun/` — 神行云
34. `/brands/yunjieyun/` — 云界云

## 四、原创选购指南（17 篇 + 文章总目录 1 个 = 18 个）

- `/articles/` — 深度指南与原创测评文章总目录
01. `/articles/2027-airport-recommendation/` — 如何选择适合自己的机场：预算、流量与设备选购方法
02. `/articles/2027-airport-ranking/` — 机场推荐榜单评选标准：七大维度、证据等级与推广披露
03. `/articles/stable-airport-selection/` — 稳定机场推荐：应该关注哪些实际指标
04. `/articles/value-airport-guide/` — 高性价比机场推荐：如何比较套餐价值
05. `/articles/budget-airport-guide/` — 便宜机场推荐：低价套餐是否值得选择
06. `/articles/high-speed-airport-guide/` — 高速机场推荐：线路、延迟和带宽如何判断
07. `/articles/34-airport-comparison/` — 34家机场品牌横向比较：如何阅读品牌差异
08. `/articles/airport-review-method/` — 机场测评标准：七个维度如何评估
09. `/articles/beginner-airport-guide/` — 新手机场推荐：第一次选择应该注意什么
10. `/articles/high-traffic-airport-guide/` — 大流量机场推荐：不同流量需求如何选择
11. `/articles/long-term-airport-guide/` — 长期使用机场推荐：应该关注哪些服务条件
12. `/articles/peak-hour-performance/` — 机场晚高峰表现：如何判断线路稳定性
13. `/articles/airport-speed-test-authenticity/` — 机场测速真实性：如何分辨宣传图与实测数据
14. `/articles/airport-use-cases/` — 游戏、视频与 AI 场景的机场选择标准
15. `/articles/airport-buying-checklist/` — 机场购买避坑指南：付款前 12 项检查清单
16. `/articles/airport-data-usage-budget/` — 机场流量为什么不够用？2027 年网络流量消耗与月度预算管理指南（2026-12-29 发布）
17. `/articles/airport-connection-troubleshooting/` — 机场突然无法连接怎么办？从故障排查到客服沟通的完整处理指南（2026-12-29 发布）

## 五、不收录页面

- `404.html` — 未知网址的提示页，返回 HTTP 404，带 noindex，不进 sitemap。

**全站可收录规范 URL 合计：75 个页面。**
