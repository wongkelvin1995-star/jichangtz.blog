# Bing 中文搜索引擎关键词研究与页面分层策略（jichangtz.blog）

## 一、Bing 中文搜索特征分析

与纯移动端信息流不同，Bing 中文搜索（桌面端 Edge 默认入口及专业用户群体占比较高）对以下内容信号更为敏感：

1. **清晰的静态 HTML 语义层级**：`<html lang="zh-CN">`、准确的 `<h1>`–`<h3>` 标题树、原生 `<table>` 对比数据，无需依赖复杂客户端渲染即可直接提取正文摘要与表格精选片段。
2. **标题与正文的真实匹配度**：Bing 对“标题承诺实测排名、正文却只有空泛推广词”的薄页识别严格。本站将“历史报价记录”“第三方公开快照线索”“未试券标识”如实写入表格与段落，反而提升专业信息密度与停留可读性。
3. **严格的意图去重（防关键词内耗）**：
   - 门户大词（`机场推荐`、`2027机场推荐`、`机场推荐排行榜`）集中于首页 `/`；
   - 榜单比较词（`2027机场排行榜`、`机场排名`）集中于 `/ranking/`；
   - 参数筛选词（`机场横向评测`、`机场品牌对比`、`机场套餐对比`）集中于 `/compare/`；
   - 细分属性词分别由 `/stable/`、`/value/`、`/budget/`、`/high-speed/`、`/beginners/`、`/high-traffic/`、`/gaming/`、`/streaming/`、`/ai-tools/` 独立承接；
   - 方法论与防坑长尾词由 17 篇原创文章解答，并通过内链向栏目页和 34 家品牌档案输送上下文权重。
4. **品牌词长尾自然覆盖**：34 家独立页面 `/brands/{brand_id}/` 完整承载各品牌的套餐、年付折月、每 GB 成本、线路说明、客户端边界与 20 条 FAQ，无需拆分几百个薄页即可覆盖“品牌名 + 怎么样/价格/优惠码/节点/Clash”等复合检索意图。

## 二、独立站边界与反垃圾规范

- 本站域名唯一锁定为 `https://jichangtz.blog/`。
- 全站零站群互链，不链接 `feijichang2027.blog` 或任何其他同业博客，不设置自动友链模块。
- 所有 34 条商业推广入口均显式添加 `rel="sponsored nofollow noopener noreferrer"`，不伪装成服务商认证官网，不在 `/sitemap.xml` 中收录任何推广 URL。

## 三、Bing Webmaster Tools 与 IndexNow 协同机制

1. **Sitemap 自动同步**：每次执行 `npm run build` 自动生成包含全部规范页面（2026-12-26 为 75 个）的 `/sitemap.xml`，`lastmod` 取自品牌档案日期、文章的 `updated_at` 与 `content/data/page-updates.json` 里登记的页面修订日期，不使用构建当天的日期。
2. **IndexNow 按需推送**：仓库内置 `public/{key}.txt` 验证文件占位与 `scripts/submit-indexnow.mjs` 增量提交脚本，基于本地 SHA-256 内容指纹缓存（`.indexnow-cache.json`）仅推送新增或内容发生实质变更的 URL。首次提交没有缓存，须加 `--since=YYYY-MM-DD` 限定范围；脚本会先核对线上 sitemap 与 HTTP 状态，未部署的 URL 不会提交。
