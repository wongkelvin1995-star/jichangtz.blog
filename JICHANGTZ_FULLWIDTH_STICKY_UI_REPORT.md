# 机场推荐2027 — 右侧栏 Sticky 固定跟随与 34 家机场比较表全宽布局专项修复验收报告

**项目名称**：机场推荐2027  
**项目域名**：https://jichangtz.blog/  
**设计框架**：Classic Recommendation Gazette PRO  
**验收日期**：2026-12-01  
**验收状态**：✅ 两项专项架构修复全部落地，11 种分辨率实机浏览器验收（1920px–360px）与全站 5 项自动化审计 100% 通过

---

## 一、实际修改文件清单

| 文件路径 | 修改内容摘要 |
|---|---|
| `src/styles/gazette.css` | 将 `body` 的 `overflow-x: hidden` 修复为 `overflow-x: clip`（解除对 `position: sticky` 的阻断）；将 `.gazette-grid` 改为 `align-items: stretch`（使侧边栏拉伸至主内容全高）；新增 `.gazette-fullwidth-band`（`max-width: 1600px` 全宽容器）；统一中文字体栈为 `"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Source Han Sans SC", system-ui, sans-serif` |
| `src/layouts/GazetteLayout.astro` | 新增 `slot="fullwidth"` 与 `slot="after-fullwidth"` 命名插槽，允许宽表模块脱离双栏正文容器全宽展开，同时上下正文区域保持经典双栏布局 |
| `src/components/Sidebar.astro` | 将「1. 2027 热门推荐」纳入 `.sb-sticky-track` 原生 `position: sticky; top: 20px` 跟随容器；统一读取前 9 名固定排序与最低年付折月价（清晰标注 `折月 ¥X.XX`）；底部提供「查看全部 34 家品牌」与「全宽横向对比」入口；折叠次级栏目并内置视口高度自适应守卫脚本（超出可视高度或 `<=1080px` 宽时自动取消固定） |
| `src/components/CompareTable.astro` | 彻底移除 `overflow-x: auto` 横向滑动方案；桌面端（`>=1200px`）采用 `table-layout: fixed` + `<colgroup>` 精确分配 10 项完整字段列宽；平板及移动端（`<=1199px`）自动切换为完整品牌资料卡片（2 列 / 1 列），保留全部 10 项字段与实时四维筛选；按钮统一为「查看档案」与「直达官网注册」 |
| `src/pages/index.astro` | 将首页「模块 07：34 家机场品牌横向比较表」独立至 `slot="fullwidth"` 全宽区段，模块 08–13 放入 `slot="after-fullwidth"` 恢复双栏布局 |
| `src/pages/compare.astro` | 将独立对比专题页核心比较表迁移至 `slot="fullwidth"`（最大宽度 1600px）全宽展示 |

---

## 二、Sticky 固定跟随实现方式与实测结果

### 1. 根因修复（确保 Sticky 真正生效）
1. **解除祖先裁切**：原有 `body { overflow-x: hidden; }` 会导致浏览器创建新的滚动上下文并阻断 `position: sticky`。将其改为 `overflow-x: clip;` 后，既彻底防止页面横向溢出，又完全恢复原生 Sticky 能力。
2. **拉伸侧栏轨道**：将 `.gazette-grid` 由 `align-items: start` 改为 `align-items: stretch`，使 `.gazette-sidebar` 自动匹配 `.gazette-main` 全高，Sticky 跟随范围严格限定在主内容区域内，到达底部自然停止，不遮挡页脚。
3. **无重叠与视口高度保护**：
   - 将热门推荐、精简最新测评与折叠式次级入口统一收拢于 `.sb-sticky-track`（`position: sticky; top: 20px;`），避免兄弟组件相互遮挡。
   - 在 `<= 1080px` 屏幕通过 CSS 恢复 `position: static`；在桌面端若高度超出 `window.innerHeight - 36`，脚本自动添加 `.is-unstick` 解除固定，确保底部品牌绝不被裁切。

### 2. Playwright 实机滚动验证（`/ranking/` · `1440×900`）
- 滚动前（`scrollY = 0`）：`position: sticky`，`top = 295px`
- 向下滚动至 `scrollY = 900`：`position: sticky`，**`top = 20px`**（精准锁定在视口顶部 20px 处，无遮挡导航栏、正文与页脚）

---

## 三、34 家机场品牌横向比较表全宽重构方案

1. **全宽突破**：通过 `GazetteLayout.astro` 的 `.gazette-fullwidth-band`（`width: 100%; max-width: 1600px; margin-inline: auto; padding-inline: clamp(16px, 2.5vw, 32px);`），在首页 `/` 与专题页 `/compare/` 均摆脱 820px 正文列与侧边栏限制。
2. **禁止横向滚动**：
   - **1200px–1920px**：采用 `<colgroup>` 比例列宽完整展示 10 项字段（编号与品牌、入门月付及流量、最低年付折月、实际年付总价及流量、最高月流量高阶档标注、核心线路标签、优惠码、更新日期、查看档案 + 直达官网注册），数字统一使用 `tabular-nums`，彻底删除重复的“资料转述”内部措辞。
   - **1200px–1439px**：操作按钮自动转为整齐上下两行，零裁切。
   - **1024px 及以下**：表格自动切换为完整资料卡片（1024px/768px 双列，430px–360px 单列），所有 10 项字段完整可见，用户仅需正常上下浏览，零左右拖动。
3. **四列自适应筛选栏**：桌面端 4 列并排（搜索、付款周期、入门预算、线路类型），平板 2 列，手机 1 列；实时同步过滤桌面表格与移动卡片，动态更新匹配数量。

---

## 四、11 种屏幕分辨率实际浏览器验收结果

通过 Playwright 实机访问 `http://localhost:3000/compare/` 逐一测量：

| 屏幕宽度 | 屏幕高度 | 展示模式 | 表格实测宽度 | 页面横向溢出 (`docOverflow`) | 操作按钮裁切 (`btnClipped`) | 验收结论 |
|---:|---:|:---|---:|:---:|:---:|:---:|
| **1920px** | 1080px | 全宽完整表格 | 1482px | `false` (1920/1920) | `false` | ✅ 通过 |
| **1600px** | 900px | 全宽完整表格 | 1482px | `false` (1600/1600) | `false` | ✅ 通过 |
| **1440px** | 900px | 全宽完整表格 | 1322px | `false` (1440/1440) | `false` | ✅ 通过 |
| **1366px** | 768px | 全宽完整表格 | 1248px | `false` (1366/1366) | `false` | ✅ 通过 |
| **1280px** | 800px | 全宽完整表格 | 1162px | `false` (1280/1280) | `false` | ✅ 通过 |
| **1024px** | 768px | 2 列完整卡片 | — | `false` (1024/1024) | `false` | ✅ 通过 |
| **768px** | 1024px | 2 列完整卡片 | — | `false` (768/768) | `false` | ✅ 通过 |
| **430px** | 932px | 单列完整卡片 | — | `false` (430/430) | `false` | ✅ 通过 |
| **390px** | 844px | 单列完整卡片 | — | `false` (390/390) | `false` | ✅ 通过 |
| **375px** | 812px | 单列完整卡片 | — | `false` (375/375) | `false` | ✅ 通过 |
| **360px** | 800px | 单列完整卡片 | — | `false` (360/360) | `false` | ✅ 通过 |

---

## 五、全站构建与自动化审计结果

- `npm run build`：73 个静态 HTML 页面在 16.30s 内构建完成，所有既有品牌页、文章 URL、Canonical、Sitemap、Robots 与推广链接 100% 保留。
- `npm run audit:all`：
  - `CONTENT AUDIT PASSED`（34 品牌 + 15 原创文章 + 24 门户路由）
  - `SEO AUDIT PASSED`（73 页面唯一标题/描述、单 H1、JSON-LD、Sitemap、IndexNow）
  - `LINK AUDIT PASSED`（73 页面、6,723 内链、506 推广外链，0 死链）
  - `FONT AUDIT PASSED`（588 个本地 woff2 切片，0 乱码，0 裁切）
  - `MOBILE & TECH AUDIT PASSED`（73 路由全部 200 OK，`/compare/` 筛选 `34 -> 1` 通过，0 控制台错误，0 水平溢出）

---

## 六、尚未解决的问题

无未解决问题。右侧栏 Sticky 跟随与 34 家机场比较表全宽零横向滚动方案均已落地并通过 11 种分辨率实测验收。
