# SkillKey × DSH 插件 · 需求调研

> 调研时间：2026-11-29
> 结论基于本机实际代码与线上接口实测，不是猜测。
> 关键词：DeepSeek Harness（DSH / Cordis）、SkillKey 技能索引、侧边栏全局面板、零服务端。

---

## 0. 一句话结论

**值得做，而且可以做得很轻。**

定位：**SkillKey 在 DeepSeek Harness 里的官方「技能索引」页**——只做索引与技能名预览，**详情一律回官网**。

设计原则（用户已确认）：

> **索引在插件，详情在官网。**
> 插件里不还原描述、评分、安装命令、FAQ，顶多预览「这个仓库包含哪些技能名」；
> 点仓库或任意技能名 → 新标签页打开 `https://skillkey.org/skills/{owner}/{slug}`；
> 品牌块 / 主按钮 / 底部链接 → `https://skillkey.org/`。

形态：**侧边栏全局面板**（不是设置页），一个图标 + 一个页面。
架构：**零服务端、零安装逻辑、零宿主路由**，浏览器端直接读 `api.skillkey.org`（已带 `Access-Control-Allow-Origin: *`）。
语言：**纯英文**（界面文案 + 数据 + 标题全英文，不注册 locale 字典，不生成中文索引）。
发布：独立开源仓库 `yacuo/skillkey-dsh-plugin`，npm 包名 `dsh-plugin-skillkey`（当前未被占用）。

**当前状态（2026-11-29）**：已在本地 DSH 跑通 —— 侧边栏入口、56 个仓库 / 2,013 个技能、9 个分类、搜索、按旧站断点的响应式卡片网格（2/3/4/5 列）、真实作者头像 + Star、插件内技能清单分页（`nvidia/skills` 499 个 → 25 页）、首页与官网详情跳转全部验证通过；`skillkey-api` 已新增 `/index.en.json`，尚未部署到生产。

---

## 1. 这个插件有什么用

### 1.1 对 SkillKey 用户

- 在 DSH 里直接看到 SkillKey 收录的技能仓库，以及每个仓库包含哪些技能名（索引级信息）。
- 搜索后一键跳官网详情页：描述、安装命令、FAQ、来源核验都在官网，插件不重复造。
- 目前 **官网详情页本身不展示技能清单**（实测：`/skills/anthropics/skills` 页面没有 `docx`/`pdf`/`pptx` 等技能名），插件用「技能名胶囊」补上这个索引视角；点开仍回官网。

### 1.2 对 DSH 用户

- DSH 内建的 `/skill`（`@deepseek-ai/dsh-client-ui-skill`）解决的是「调用我已安装的技能」，**不是发现**。
- 我们的插件补的是「发现」：有哪些技能仓库、各自包含哪些技能、值得装哪个。
- 两者是互补关系，不重复。

### 1.3 对 SkillKey 品牌与流量

- 成为 DSH 生态里的常驻入口（侧边栏一级入口，不是埋在设置里）。
- 每个条目都回流到 skillkey.org 详情页；品牌块 / 主按钮 / 底部链接回流首页，形成稳定导流。
- 插件本身开源、可被 dsh-plugin.org 收录，等于一次跨目录曝光。

### 1.4 明确的非目标（这次不做）

- 不安装 / 卸载 / 升级技能（不做 `npx skills add` 代执行）。
- 不管理本地技能、不读写 DSH 配置、不做账号与收藏。
- **不在插件里做详情页**：描述、Star、语言、更新时间、安装命令、FAQ 一律不展示，只保留仓库名 + 技能名预览。
- 不注册模型工具、不调用模型、不产生 token 成本。
- 不内嵌整个官网（不做 iframe / WebView）。

---

## 2. 先回答三个事实问题

### 2.1 「我们有没有提供插件列表的接口？」

有，但要用对项目：

| 项目 | 域名 | 内容 | 本插件是否使用 |
| --- | --- | --- | --- |
| `skillkey-api` | `api.skillkey.org` | **Skills 目录**（仓库 + 技能清单） | ✅ 唯一数据源 |
| `dsh-plugin-api` | `api.dsh-plugin.org` | DSH **插件市场**目录 | ❌ 与本插件无关 |

`dsh-plugin-api` 是给 DSH 插件市场（dsh-plugin-hub）用的，不是技能数据。不要混。

`skillkey-api` 现有端点（实测，2026-11-29）：

| 端点 | 用途 | 体积（实测） | 缓存 |
| --- | --- | --- | --- |
| `GET /catalog.en.json` | 全量仓库目录（183 条，按 Star 降序） | 158 KB / **gzip 21 KB** | CDN 5 分钟 |
| `GET /repo/{owner}/{slug}.json` | 单仓库元数据 + 技能清单 | ≈2.5 KB / 仓库 | CDN 5 分钟 |
| `GET /featured.en.json` | 精选 24 条（带 reason） | 14 KB | `no-store` |
| `GET /stats.json` | 分类统计（中英标签） | 3.7 KB | `no-store` |
| `GET /about.json` | 服务说明 | — | `no-store` |

关键结论：

- 所有响应带 `Access-Control-Allow-Origin: *` → **浏览器端可以直接 `fetch`，不需要宿主做代理路由**。这是「零服务端」成立的依据。
- 目录只有 21 KB（gzip），一次拉全量完全可行，不需要分页接口。
- 但**现有端点没有一个能一次给出「已审核仓库 + 技能名」**：`catalog` 有仓库但没有技能名、也没有审核状态；`repo` 有技能名但是单仓库、且不区分是否已上线。插件要做的恰好就是这个组合 → 需要一个很薄的索引端点（见 2.3）。

### 2.2 数据现状（实测）

| 指标 | 数值 |
| --- | --- |
| 收录仓库 | 183 |
| 技能总数 | 4019 |
| 分类 | 8 个（development 121 / infra 27 / design 16 / automation 9 / research 4 / documents 3 / security 2 / growth 1） |
| 已审核、有官网详情页（`contentStatus=reviewed`） | **56** |
| 未审核、官网无详情页 | **127** |
| 已审核 56 个仓库内的技能数 | **2,013** |

两个必须知道的事实：

1. `catalog` 里的 `verified: true` 是**仓库核验状态**，不是「官网详情页已上线」。
2. 线上实测：`https://skillkey.org/skills/anthropics/skills` → 200；`https://skillkey.org/skills/angular/skills` → **404**。
   183 条里有 127 条会 404。**如果直接全量渲染并跳官网，会有 69% 的条目点开即 404。**

已核对的对应关系：`contentStatus=reviewed` 的 56 个仓库，与 `dist/skills/**/*.html` 的 56 个页面**完全一一对应**（无误杀、无遗漏）。所以只要 API 暴露这个状态，判断就 100% 准确。

### 2.3 接口缺口与建议改动

插件要的东西非常窄：**「已审核仓库 → 技能名列表」**。现有接口拼不出来（见 2.1），建议加一个很薄的索引端点。

| # | 缺口 | 影响 |
| --- | --- | --- |
| 1 | 没有「已审核 + 技能名」的组合数据 | 不能在一个请求里做技能名预览与全局搜索 |
| 2 | `catalog` 没有 `reviewed` / `hasDetail` | 无法区分 56 与 127，全量跳官网必 404 |
| 3 | 只有 `catalog.en.json`，没有 `catalog.zh.json` | 已确认不需要：插件纯英文 |

#### 方案 A（推荐）：新增 `GET /index.en.json`

只收录已审核仓库，按仓库分组，只带插件需要的字段：

```json
{
  "generatedAt": "2026-11-29T…",
  "locale": "en",
  "total": 56,
  "items": [
    {
      "id": "anthropics/skills",
      "ownerSlug": "anthropics",
      "slug": "skills",
      "name": "Anthropic Skills",
      "category": "development",
      "categoryLabel": "Development",
      "skills": ["academy-guide", "algorithmic-art", "brand-guidelines", "…"]
    }
  ]
}
```

实测体积（用现有数据算出来的）：

| 范围 | 仓库数 | 技能名 | 原始 | gzip |
| --- | --- | --- | --- | --- |
| 只含已审核 | 56 | 2,013 | 63 KB | **19.4 KB** |
| 全部收录 | 183 | 4,019 | 117.3 KB | 31.5 KB |

一个请求、19 KB，插件拿到的就是完整索引：仓库名、作者、描述、分类、Star、技能名与技能数，足够渲染列表/详情/搜索，**不需要再请求 `/repo`**。

实现位置（`skillkey-api`）：

- 新增 `src/features/index.mjs`：复用 `loadPlugins()` 读 `plugin-meta.json`，只保留 `contentStatus === "reviewed"`；技能名从 `data/install/{owner}__{slug}.json` 读取（与 `src/features/repo.mjs` 同一数据源）。
- `src/app/build.mjs` 挂一行调用。
- 无 `reviewed` 时回退：`meta.contentStatus` 在 183 条里 100% 存在，不需要兜底。

#### 方案 B（不想加端点时的退路）

`toEntry()` 加 `reviewed: meta.contentStatus === "reviewed"` 和 `skillCount`，插件用 `catalog` 过滤后，再按需请求 56 个 `/repo/*.json`。

代价：首屏 **1 + 56 个请求**（约 140 KB），且「技能名预览」必须等这 56 个请求回来；不如方案 A 干净。只作为 API 暂时不能改时的降级路径。

#### 关于「全量 183」

如果最终选择展示全部 183 条，方案 A 的索引用全量口径即可（31.5 KB gzip），但插件里要区分「已上线 / 待上线」：未上线条目点击跳 GitHub 源码，否则官网 404。**推荐 v1 只做 56 条**，与官网完全一致。

---

## 3. 形态选择：设置页 vs 侧边栏（重点）

### 3.1 两种形态在 DSH 里的真实机制

**A. 设置页 section**（dsh-plugin-hub 当前用的方式）

- 注册一次 `settings.section`，出现在「设置」弹窗左侧导航。
- 设置弹窗实测尺寸：`800 × 800`（`dsh-client-ui-settings-general` 的 `.VOzbGW_panel`），左侧导航固定 188 px。
- 参考实现：`dsh-plugin-hub/src/client/index.tsx`。

```tsx
ctx.slots.inject('settings.section', () => ctx.slots.register({
  name: 'settings.section',
  id: 'skillkey',
  order: 60,
  label: 'SkillKey',
}, SkillKeySection))
```

**B. 侧边栏全局面板**（官方 Plugins / Schedules 页同款机制）

DSH 的侧边栏是纯组合壳：**行按钮、Tooltip、选中态、折叠成 56px 图标栏，全部由宿主负责**。插件只交两样东西：

1. `sidebar.panellist`（list 槽）：一个 `id` + `order` + `label` + **一个图标组件**（宿主传 `size` 16/18 和 `active`）；
2. `main`（keyed 槽）：`key` 与上面 `id` 相同的页面组件。

```tsx
// 1) 侧边栏一行：只画图标，行本身由宿主渲染
ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
  name: 'sidebar.panellist',
  id: 'skillkey',
  order: 40,
  label: 'SkillKey',   // 纯英文；宿主负责可见文本 / aria-label / 折叠 tooltip
}, SkillKeyIcon))

// 2) 中栏页面：key 必须与上面的 id 一致
ctx.slots.inject('main', () => ctx.slots.register({
  name: 'main',
  key: 'skillkey',
}, SkillKeyPanel))
```

选中逻辑由宿主的 `ctx.layout.selectPanel(id)` 接管；`conversation` 是保留 key。

**你直觉是对的：侧边栏确实不复杂。** 因为宿主已经把「导航行」做完了，我们只写一个 16px 图标 + 一个页面组件，比设置页只多一次 `register` 调用和一段顶部留白。

### 3.2 对比

| 维度 | 设置页 section | 侧边栏全局面板 |
| --- | --- | --- |
| 注册点 | 1 个 | 2 个（图标 + 页面） |
| 代码增量 | 基准 | 约 +50 行 |
| 可用宽度 | 800×800 弹窗，左栏 188px 导航 | 整个中栏，随窗口自适应 |
| 入口深度 | 设置 → 找条目（模态框内） | 侧边栏 1 次点击 |
| 对会话的影响 | 模态覆盖在对话上 | 切换主面板，不改会话 |
| 需要自己处理 | 列表卡片样式 | 顶部 48px 安全区 + 滚动容器 |
| 适合的内容 | 配置 / 管理 | **浏览 / 发现 / 索引** |
| 现成参考 | dsh-plugin-hub | 官方 Plugins / Schedules 页 |

### 3.3 结论

**选侧边栏。**

理由：

1. 我们做的是「浏览索引」，不是「配置项」。把 183 条内容的浏览器塞进设置弹窗，入口太深、宽度也浪费。
2. 侧边栏增量成本很小：宿主渲染行，插件只交图标。
3. 品牌曝光更直接：SkillKey 成为 DSH 侧边栏的一级入口，而不是设置里的一个列表项。
4. 技能名预览需要横向空间（有的仓库 499 个技能），中栏比 800px 弹窗更合适。

dsh-plugin-hub 放设置页是对的——它是安装管理器；我们不是同一类东西。

---

## 4. 产品设计（MVP）

### 4.1 入口与页面结构

- 入口：侧边栏全局面板图标（与内置 Plugins / Schedules 同一组，建议 `order: 40`）。
- 页面：中栏整页，顶部让出窗口安全区，内部滚动。

两级结构：**列表页（仓库卡片，带描述）→ 仓库详情（插件内，竖排技能列表 + 分页）**。
列表卡片不展示任何技能名；技能只在详情页里以竖排文件列表出现。

```text
[列表]
┌───────────────────────────────────────────────────────────────┐
│ ◆ SkillKey   Skills Index      56 repos · 2,013 skills        │
│                                         [ Open site ↗ ]       │
│  ⌕  Search repositories / skills …                [Stars ▾]   │
│  [All 56][Development 39][Infra 6][Design 3][Automation 4]     │
│  [Research 1][Documents 1][Security 1][Growth 1]              │
├───────────────────────────────────────────────────────────────┤
│  REPOSITORIES                                              56 │
│ ┌─────────────────────────────┐ ┌───────────────────────────┐ │
│ │ (DE) DeepSeek Harness… ★285.8k│ │ (AN) Anthropic Skills ★200.6k│ │
│ │ DeepSeek · deepseek-ai/…     │ │ Anthropic · anthropics/…   │ │
│ │ DeepSeek Harness Skills cover│ │ Anthropic's official Skills│ │
│ │ everyday repository work: …  │ │ repository covers Office…  │ │
│ │ 33 skills                    │ │ 19 skills                  │ │
│ └─────────────────────────────┘ └───────────────────────────┘ │
│  （网格随视口宽度：2 / 3 / 4 / 5 列，每页 4 行）                │
│  Showing 1–12 of 56 repositories         ‹ 1 2 3 4 5 ›       │
│       View all 56 skill repositories on SkillKey.org  ↗       │
└───────────────────────────────────────────────────────────────┘

[点卡片 → 插件内详情]
┌───────────────────────────────────────────────────────────────┐
│ ← Back to all repositories                                    │
│ (DE) DeepSeek Harness Skills        [ Open on SkillKey ↗ ]    │
│      deepseek-ai/deepseek-harness                             │
│ DeepSeek Harness Skills cover everyday repository work: …     │
│ [Development]  33 skills  ★285.8k                             │
│  SKILL FILES                                              33  │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ 01  agent-experience                                   ↗  │ │
│ │ 02  cordis-styling-nitpicking                          ↗  │ │
│ │ …                                                         │ │
│ │ 20  dsh-responsive-ui                                  ↗  │ │
│ └───────────────────────────────────────────────────────────┘ │
│ Showing 1–20 of 33                 ‹  1  2  ›                 │
└───────────────────────────────────────────────────────────────┘
```

出口仍然全部指向**我们自己的站点**：

1. **首页**：左上品牌块 + 右上「Open site」+ 底部「View all …」→ `https://skillkey.org/`；
2. **仓库详情（官网）**：详情页右上「Open on SkillKey」→ `https://skillkey.org/skills/{ownerSlug}/{slug}`；
3. **技能点击**：竖排列表里任意一行 → 同一个官网仓库详情页（站点目前没有单技能路由）；
4. **卡片点击**：进入**插件内详情**，不离开面板。

### 4.2 交互细节

- **列表卡片（网格）**：第一行是**作者头像 + 仓库名 + Star 数（右侧）**；第二行 `作者 · owner/slug`；下面是两行描述与技能数。**不展示分类，也不展示技能名**。
- **卡片栅格（对齐旧站目录）**：默认 2 列；`≥1440px` 3 列；`≥1920px` 4 列；`≥2560px` 5 列（上限 5）；`<768px` 单列。断点与站点 `PluginsDirectory` 完全一致，27 寸 2560 宽为 5 列。
- **卡片点击**：切到插件内详情，列表滚动位置回到顶部；详情有「Back to all repositories」返回。
- **详情页**：完整描述 + 分类 + 技能数 + Star + 右上「Open on SkillKey」；下面是竖排技能文件列表。
- **技能列表分页**：每页 **20** 条（`nvidia/skills` 499 个 → 25 页），显示 `Showing 21–40 of 499` + 页码窗口（首尾 + 当前页附近，其余 `…`）；上一页/下一页在首尾禁用。切仓库时分页重置到第 1 页。
- **技能点击**：打开官网仓库详情页（`target="_blank"`）；行内数字是当前页内的全局序号。
- **搜索**：本地过滤仓库名、owner、技能名（索引里已有全部技能名，所以是真正的全库技能搜索）；不做服务端搜索。placeholder：`Search repositories / skills…`。
- **分类**：固定展示 **9 个 chip = `All` + 站点全部 8 个分类**，顺序固定（All → Development → Infra → Design → Automation → Research → Documents → Security → Growth）；数量从索引实时聚合，0 条的也保留（灰显、不可点），不做「更多」折叠。标签直接用英文 `categoryLabel`，不额外请求 `stats.json`。
- **排序**：默认 `Stars`（接口按 Star 降序生成，卡片右侧显示 Star 数）；另提供「Name A–Z」。
- **仓库列表分页**：每页条数 = **当前列数 × 4 行**（2 列 8 条、3 列 12 条、4 列 16 条、5 列 20 条），底部显示 `Showing 1–12 of 56 repositories` 与页码；搜索/分类/排序/列数变化自动回到第 1 页。这样即使索引里有 5,000 个仓库，也永远只渲染一页 DOM。
- **语言（已确认）**：**纯英文**——标题、按钮、空态、错误提示、分类、数据字段全部英文；不注册 `ctx.locale` 字典，也不生成 `index.zh.json`。
- **状态**：加载骨架、空结果、请求失败 + 重试；失败时保留本次会话已加载的快照。
- **不做**：语言、更新时间、安装命令、FAQ、收藏、登录；列表页不分页（56 条一次渲染足够），分页只用于详情里的技能列表。

### 4.3 v1 数据范围（需要你拍板，推荐 A）

| 方案 | 行为 | 优点 | 缺点 |
| --- | --- | --- | --- |
| **A（推荐）** | 只显示 `reviewed` 的 56 条 | 点开必是有效详情页，体验完整 | 数量少，但都是已审核的高质量条目 |
| B | 全量 183 条；未审核的跳 GitHub 源码并打「详情待上线」标记 | 数量多 | 用户点官网会 404，或出现两种跳转目标；体验分裂 |
| C | 默认 A，提供「显示全部」开关 | 兼顾 | v1 增加复杂度 |

推荐 A：先把「点开就是有效页面」做扎实；等审核覆盖上来，列表自然变长。要不要 B/C 由你定。

### 4.4 视觉规范（美观 + 高端感）

目标不是「花哨」，而是**克制的高级感**：大留白、细描边、弱阴影、清晰的三级字阶，品牌色只做点缀。全部用宿主主题变量 + 纯 CSS，**不引入组件库、外部字体、图片或动画库**。

#### 品牌资产

- Logo：`skillkey-assets/public/icon.svg`，渐变 `#5C74FF → #3550EA → #1B2FBE`，面板左上角 28px 圆角方块直接内联。
- 品牌色：`#3B5BFF`（站点主色），只用于：主按钮、选中分类、focus ring、hover 箭头；暗色下提亮到 `#5C74FF`。
- 侧边栏图标：**单色 currentColor 的简化钥匙/SK 符号**，不用彩色 logo——彩色方块放进 56px 图标栏会和其他导航图标打架。彩色 logo 只留给面板内。

#### 布局与层级

| 元素 | 规格 |
| --- | --- |
| 顶栏 | sticky，高 56px，`backdrop-filter: blur(12px)`，底部 1px hairline；左侧 logo + 品牌名 + `Skills Index` 次级文字，右侧统计 + 主按钮 |
| 主按钮 | 高 32px，圆角 8px，品牌色底 + 白字，「打开官网 ↗」，hover 亮度 +4%，active 下沉 1px |
| 搜索框 | 高 38px，圆角 10px，左侧放大镜图标，placeholder 次级色；聚焦时 2px 品牌色 ring（`outline-offset: 2px`） |
| 分类 chips | 高 28px，圆角 999px，未选中透明 + hairline，选中品牌色 12% 底 + 品牌色文字；固定 9 个（All + 8 类），窄屏换行、不折叠 |
| 卡片网格 | 与旧站目录同断点：默认 2 列 → ≥1440 3 列 → ≥1920 4 列 → ≥2560 5 列；<768 单列；间距 16px |
| 仓库卡片 | 圆角 12px，内边距 14px；第一行头像 + 名称 + Star，第二行作者/仓库，描述两行截断，底部技能数；hover 描边转品牌色、背景升一层 |
| 作者头像 | 36px 圆角 10px；`https://github.com/{owner}.png?size=72`，`loading="lazy"`；加载失败回退到 6 色字母牌 |
| Star | 12px 星形 + 紧凑数字（`285.8k` / `2k`），右侧固定；暗色下提亮 |
| 列表分组标题 | `REPOSITORIES`，11px、大写、`letter-spacing: .08em`、次级色 |
| 底部链接 | 居中，次级色，hover 转品牌色：`View all 56 skill repositories on SkillKey.org ↗` |

#### 动效与状态

- 过渡统一 `140ms cubic-bezier(.2,.8,.2,1)`；只动 `background / border-color / transform / opacity`，不动尺寸。
- 骨架屏：3 行灰块 + 轻微 shimmer；`prefers-reduced-motion: reduce` 时全部关闭。
- 空态：单色 logo 水印 + 一句「没有匹配的仓库或技能」+「清除搜索」按钮。
- 错误态：行内提示条（不用整页弹窗）+ 重试按钮；已有数据时降级展示旧列表并标注「内容可能不是最新」。
- 键盘：整行 `:focus-visible` 显示品牌色 ring；`Tab` 顺序 = 品牌块 → 官网按钮 → 搜索 → 分类 → 行。

#### 明确不做（避免廉价感）

- 不做大面积渐变背景、玻璃拟态堆叠、彩色阴影、霓虹发光。
- 不做卡片翻转、弹跳、循环动画。
- 除作者头像外不加载其他远程图片；头像 `loading="lazy"`、`referrerPolicy="no-referrer"`，失败自动回退字母牌，不让缺图破坏布局。
- 不在列表里显示 Star / 描述 / 语言——保持索引的干净；这些属于官网详情。

实现成本：约 150–200 行 CSS，0 个新依赖；所有颜色都能随宿主深浅色自动切换。

---

## 5. 技术方案

### 5.1 架构：零服务端

```text
DSH 浏览器端 bundle（我们的插件）
   │  fetch（CORS *，无需代理）
   ▼
api.skillkey.org
   └─ /index.en.json                   56 仓库 + 2,013 技能名 + 作者/描述/Star，63 KB / gzip 19 KB，5 分钟缓存
   │  点击任意一行
   ▼
skillkey.org/skills/{owner}/{slug}     新标签页打开官网详情（描述 / 安装 / FAQ）
```

整个插件只有**一次请求**：索引到手即可渲染列表、做全库技能搜索，不需要 `/repo`。

- 宿主端（Node 半）只需要一个**空的 `apply()`**，作用是让包在 Loader 里有条目，client-modules 才能把浏览器 bundle 送进页面。
- 不注入 `webServer`、不挂任何 HTTP 路由、不读写磁盘、不做设置持久化。
- 因此：**没有安装副作用、没有同源校验**；安装/升级与其他插件一样需要重启宿主（Loader 树在启动时组装，本插件不做热挂载），装好之后日常使用不再需要重启。

### 5.2 最小包契约

```json
{
  "name": "dsh-plugin-skillkey",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "build": "tsdown",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "test": "node --test",
    "dev": "bash ops/start-dev.sh",
    "stop": "bash ops/stop-dev.sh"
  },
  "main": "index.js",
  "exports": {
    ".": "./index.js",
    "./client": "./client/client.js",
    "./cordis.patch.yml": "./cordis.patch.yml",
    "./package.json": "./package.json"
  },
  "files": ["index.js", "client", "src", "cordis.patch.yml", "README.md", "LICENSE"],
  "dsh": {
    "bundle": { "patch": "./cordis.patch.yml" },
    "client": {
      "inject": [
        "@deepseek-ai/dsh-client-ui-slots"
      ],
      "platform": "web"
    }
  },
  "engines": { "node": ">=22.6" },
  "keywords": ["dsh", "dsh-plugin", "deepseek-harness", "skills", "skillkey"]
}
```

`cordis.patch.yml`：

```yaml
- insert:
    - id: dsh-plugin-skillkey
      name: 'dsh-plugin-skillkey'
```

宿主入口 `index.js`（直接手写、不需要编译）：

```js
export const name = 'dsh-plugin-skillkey'
export function apply() {}
```

> 已验证机制：浏览器端 bundle 通过 `package.json` 的 `dsh.client` 声明，
> 由 `dsh-client-modules` 扫描 Loader 条目后以 `/plugins/<包名>/client.js` 提供；
> `exports["./client"]` 必须指向构建产物。bundle 里的 `window.__ModuleLoader__.load({ id })`
> 必须使用**包名**作为 id。

### 5.3 目录结构（Feature-Sliced Design）

浏览器端按 FSD 六层组织：**app → pages → widgets → features → entities → shared**，只允许向下依赖；每个 slice 用 `index.ts` 作为唯一出口。请求只出现在 `entities/*/api`，pages 不直接 `fetch`。

```text
skillkey-dsh-plugin/
├─ package.json
├─ cordis.patch.yml
├─ tsdown.config.ts            # 只打包客户端（配置可从 hub 精简）
├─ index.js                    # 宿主半：空 apply（手写，不编译）
├─ src/
│  ├─ app/                     # 应用层：入口、样式、slot 接线
│  │  ├─ index.tsx             # bundle 入口：注入样式 + 注册两个 slot
│  │  └─ styles.ts             # 全局样式字符串（零 CSS 构建链）
│  ├─ pages/
│  │  └─ skills-index/         # 页面：组合 features + widgets
│  │     ├─ index.ts
│  │     ├─ model/useSkillIndex.ts
│  │     ├─ model/sort.ts
│  │     └─ ui/SkillsIndexPage.tsx
│  ├─ widgets/
│  │  ├─ repo-card/            # 网格卡片：头像 + 名称 + Star + 描述
│  │  │  ├─ index.ts
│  │  │  └─ ui/RepoCard.tsx
│  │  └─ repo-skills-view/     # 插件内详情：竖排技能列表 + 分页
│  │     ├─ index.ts
│  │     └─ ui/RepoSkillsView.tsx
│  ├─ features/
│  │  ├─ repo-search/          # 搜索：状态 + 匹配
│  │  │  ├─ index.ts
│  │  │  ├─ model/useRepoSearch.ts
│  │  │  └─ ui/SearchField.tsx
│  │  ├─ category-filter/      # 9 个分类 chip（All + 8 类）
│  │  │  ├─ index.ts
│  │  │  ├─ model/useCategoryFilter.ts
│  │  │  └─ ui/CategoryBar.tsx
│  │  └─ pagination/           # 通用分页：仓库（列数×3）/ 技能（20 条）
│  │     ├─ index.ts
│  │     ├─ model/usePagination.ts
│  │     ├─ model/useGridColumns.ts
│  │     └─ ui/Pagination.tsx
│  ├─ entities/
│  │  └─ skill-repo/           # 领域实体：类型、请求、归一化
│  │     ├─ index.ts
│  │     ├─ model/types.ts
│  │     ├─ api/loadIndex.ts
│  │     └─ lib/normalize.ts
│  └─ shared/                  # 无业务依赖的基础设施
│     ├─ config/index.ts       # API base / 分类顺序 / 每页行数 / 技能每页条数
│     ├─ lib/format.ts         # 计数、monogram 取色、搜索匹配
│     └─ ui/                   # BrandLogo / RepoAvatar / RepoMonogram / icons
├─ ops/
│  ├─ start-dev.sh             # API → build → 停旧实例 → rsync → 启动 7923
│  ├─ stop-dev.sh              # 停止 DSH + 本地 API
│  └─ serve-api.mjs            # 本地带 CORS 的 api.skillkey.org 替身
├─ tests/format.test.ts        # Node 内置 runner，纯函数测试
├─ README.md
└─ LICENSE (MIT)
```

分层约束：

- `shared` 不依赖任何上层；`entities` 只依赖 `shared`；`features` 只依赖 `entities/shared`；`widgets` 可依赖 `features`；`pages` 组合全部下层。
- **features 之间不互相 import**，组合放在 page。
- 每个 slice 的 `index.ts` 是唯一出口，外部不深引 `ui/`、`model/` 内部文件。
- 不建已废弃的 `processes` 层，也不为分层造空目录。

构建约定：

- 只保留 `tsdown + typescript` 一条构建链；样式以字符串形式在 `app/styles.ts` 注入 `<style data-plugin-css>`，不引入 CSS Modules / lightningcss。
- 不引入 React 作为依赖：`react` / `react/jsx-runtime` 从宿主 loader 解析（与 hub 一致）。

### 5.4 面板实现要点

- 根容器 `height: 100%`，`display: flex; flex-direction: column`；
- 顶部 `padding-top: var(--dsh-frame-top-clearance, 0px)`，避开 macOS 交通灯 / Windows 标题栏（官方 layout README 明确要求主面板入口页让出这条安全区）；
- 列表区域 `overflow: auto`，滚动条交给宿主主题；
- 颜色全部用宿主 `--dsw-*` 变量（如 `--dsw-alias-bg-base`、`--dsw-alias-border-l3`），不写死深浅色；
- 可选：标题栏放一个「返回对话」按钮，调 `ctx.layout.selectPanel(null)`（需要把 `layout` 加进 inject）。

### 5.5 数据层

```ts
const API = 'https://api.skillkey.org'

let indexCache: { at: number; data: SkillIndex } | null = null

export async function loadIndex(): Promise<SkillIndex> {
  if (indexCache && Date.now() - indexCache.at < 5 * 60_000) return indexCache.data
  const res = await fetch(`${API}/index.en.json`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`index ${res.status}`)
  const data = await res.json()
  indexCache = { at: Date.now(), data }
  return data
}
```

- 只拉一次索引（约 19 KB gzip），前端完成搜索、分类、卡片与技能分页；没有任何按需请求。
- 不做本地持久化（localStorage 会引入版本/过期问题，收益低）。
- 失败时展示错误态 + 重试；已加载过的数据留在内存里，面板切换回来不重新拉。

### 5.6 本地开发与安装

```bash
# 一次性：生成索引产物 public/index.en.json（56 仓库 / 2,013 技能）
(cd ../skillkey-api && npm run build)

# 一次性：把本地仓库以 file: 依赖装进 profile
dsh plugin --profile web add file:/absolute/path/to/skillkey-dsh-plugin

# 开发循环：本地 API + 构建 + 同步 + 启动 7923
./ops/start-dev.sh
./ops/start-dev.sh --skip-build          # 复用当前构建
./ops/start-dev.sh --remote-api          # 不启本地 API，指向 api.skillkey.org
./ops/start-dev.sh --port=8080 --profile=dev

# 停止（同时停本地 API；--keep-api 则保留）
./ops/stop-dev.sh
```

本地 API 说明：`ops/serve-api.mjs` 静态托管 `../skillkey-api/public` 并补 `Access-Control-Allow-Origin: *`，
`start-dev.sh` 构建时通过 `SKILLKEY_API_BASE` 把插件指向 `http://127.0.0.1:7842`；生产构建不设置该变量，默认走 `https://api.skillkey.org`。

- profile 拷贝不会随 rebuild 自动刷新，必须 rsync 覆盖 `client/`、`index.js`、`package.json`（hub 的 `restart-dev.sh` 已踩过这个坑，直接裁剪复用）。
- 装完需要**重启宿主并刷新页面**：CLI 只改 profile 的依赖，运行中的 Loader 树不会自动多出条目（热挂载是 dsh-plugin-hub 自己实现的能力，我们刻意不做）。

### 5.7 规模预估

| 项 | 预估 |
| --- | --- |
| 客户端代码（列表 + 搜索 + 技能预览 + 状态） | 400–600 行（含样式） |
| 宿主端 | 5 行 |
| 构建配置 | 约 60 行 tsdown 配置 |
| 运行时依赖 | 0（React 由宿主提供，数据直连公开 API） |
| 需要长期跟随的上游契约 | 1 个公开 JSON 接口 + 2 个 slot 名称 |

---

## 6. 开源与发布位置

### 6.1 写在哪个目录

**就写在当前目录**：`plugin-hub-workspace/skillkey/skillkey-dsh-plugin/`，作为独立 git 仓库。
依据：现有 `skillkey-api`、`skillkey-pipeline`、`skillkey-desktop`、`skillkey-skills-md0` 都是各自独立的仓库（相同工作区并列），而不是一个大仓的子目录。

**不要**放进 `dsh-plugin-hub`：

- 品牌不同（dsh-plugin.org vs skillkey.org）；
- 发布节奏不同，绑在一起会让 hub 的 release 被我们的改动拖累；
- npm 包名、GitHub 仓库、Issue 归属都应独立。

### 6.2 发布目标

| 项 | 建议值 | 说明 |
| --- | --- | --- |
| GitHub | `github.com/yacuo/skillkey-dsh-plugin` | 与 `skillkey-api` 同 owner |
| npm | `dsh-plugin-skillkey` | 已实测未被占用；DSH 生态前缀更易被发现 |
| 许可证 | MIT | 与 dsh-plugin-hub 一致 |
| 可选上架 | dsh-plugin.org | 让 DSH 用户在插件市场里也能搜到 |
| 可选互链 | 官网增加「DSH 插件」入口 | 与插件回流形成闭环 |

发布命令：`npm publish`（`prepack` 自动构建客户端 bundle），GitHub 建 Release 归档说明。

---

## 7. 风险与注意点

| 风险 | 说明 | 应对 |
| --- | --- | --- |
| 127 条官网 404 | 全量渲染必踩 | v1 只显示 `reviewed`；API 加字段 |
| `verified` 语义误用 | 它是仓库核验，不是「页面已上线」 | 不要拿它做过滤 |
| Slot 契约是 rc 版本 | 本机 `dsh-client-ui-slots@0.2.0-rc.2`，`sidebar.panellist` / `main` 属官方内部包 | 只用公开 README 描述的槽与 `ctx.layout.selectPanel`；升级宿主后回归一次 |
| 站点无单技能路由 | 技能名点击只能落到仓库详情页，无法直达某个技能 | v1 统一跳仓库详情；未来有 `/skills/{owner}/{slug}/{skill}` 时只改一处 `href` |
| 面板安全区 | 顶部不 pad 会被 macOS 交通灯 / Windows 标题栏压住 | `padding-top: var(--dsh-frame-top-clearance)` |
| 索引端点尚未存在 | 插件依赖新增 `/index.en.json` | M1 先合入；退路是 catalog + 56 次 `/repo` 请求（方案 B） |
| 品牌色与宿主主题冲突 | 亮/暗色下品牌色对比度不同 | 只用宿主 `--dsw-*` 做底色/文字，品牌色仅做点缀；暗色提亮到 `#5C74FF` |
| 视觉过度 | 渐变/玻璃/动效堆多了会显廉价 | 按 4.4 的「克制」清单执行，代码评审时对照检查 |
| 数据量增长 | 渲染层已分页（每页列数×4），但 5,000 仓库时单索引会到 MB 级，首包变大 | 数据层后续改服务端分页/搜索（`?page=&q=`），插件只换 fetch；当前 56 条单请求最优 |
| 安装后看不到 UI | CLI 不改运行中的 Loader，客户端 bundle 还要页面刷新 | README 写清「装完重启宿主 + 刷新页面」 |

---

## 8. 里程碑（先不做时间承诺）

| 阶段 | 内容 | 产出 |
| --- | --- | --- |
| M0 | 本调研确认形态与范围 | 本文档 |
| M1 ✅ | `skillkey-api` 新增 `/index.en.json`（已审核过滤 + 技能名）；本地构建完成，**生产待部署** | 索引端点就绪 |
| M2 ✅ | 插件骨架：空宿主 + client bundle + 侧边栏图标 + 面板 | 侧边栏能点开 |
| M3 ✅ | 列表、搜索、分类、排序、技能名预览、首页/详情跳转 | 功能可用 |
| M4 ✅ | 空态/错误态/骨架屏 + 4.4 视觉与动效 | 本地可预览 |
| M5（可选） | 精选区块、首页精选位、单技能 URL 支持 | 0.2.0 |

---

## 9. 验收标准

1. 侧边栏出现 SkillKey 单色图标；折叠成 56px 图标栏时仍可见、有 tooltip。
2. 点击进入中栏整页，顶部不被窗口 chrome 遮挡。
3. 列表数量与筛选口径一致（A 方案 = 56 条）；分类固定 **9 个 chip（All + 8 类）** 全部可见，计数正确。
4. 搜索能按仓库名 / owner / 技能名命中；无结果有空态。界面与数据全英文，无中文残留。
5. **网格断点**：≥2560 五列、≥1920 四列、≥1440 三列、默认两列、<768 单列；任何宽度下卡片不被压缩到拥挤（1920 下卡宽 ≥380px）。
6. 卡片第一行是**头像 + 名称 + Star**（同一行），第二行显示作者与 `owner/slug`；头像失败自动回退字母牌。
7. 仓库列表每页 = 当前列数 × 4 行，只在 DOM 里渲染当前页；翻页、搜索、切分类、切排序后均回到第 1 页，`Showing x–y of n` 与页码正确。
8. 点卡片进入插件内详情；竖排技能列表每页 20 条，分页/序号正确；技能行打开 `https://skillkey.org/skills/{owner}/{slug}`，无 404。
9. **首页出口**：品牌块、「Open site」按钮、底部「View all …」三处都打开 `https://skillkey.org/`（200）。
10. 断网 / 接口失败时有错误提示与重试，不白屏。
11. 亮色/暗色主题下均无低对比文字；键盘 Tab 顺序正确，focus ring 可见。
12. 卸载插件并刷新后，侧边栏入口与页面消失，无残留报错。

---

## 10. 待拍板（3 个问题）

1. **数据范围**：只显示已审核的 56 条（推荐），还是全量 183 条并给未审核条目跳 GitHub？
2. **生产部署**：`/index.en.json` 已在本地构建并跑通，什么时候部署到 `api.skillkey.org`（部署前本地用 7842 替身）？
3. **发布名**：npm 包名用 `dsh-plugin-skillkey`（推荐），还是 `skillkey-dsh-plugin`？

---

## 附录 A：关键事实出处（本机可复核）

| 结论 | 出处 |
| --- | --- |
| 侧边栏全局面板机制（`sidebar.panellist` + `main` keyed） | `~/.dsh/profiles/node_modules/@deepseek-ai/dsh-client-ui-sidebar/README.md`「Global panel entries」 |
| `main` 为 keyed 槽、`conversation` 为保留 key | 同上 + `dsh-client-ui-layout/README.md` |
| 主面板需让出 `--dsh-frame-top-clearance` | `dsh-client-ui-layout/README.md`「Window-chrome seat」 |
| 设置弹窗 800×800、左栏 188px | `dsh-client-ui-settings-general/lib/client.js` 的 `.VOzbGW_panel` / `.VOzbGW_nav` |
| `settings.section` 注册写法 | `dsh-plugin-hub/src/client/index.tsx` |
| 客户端 bundle 契约（`dsh.client`、`exports["./client"]`、包名即 id） | `dsh-client-modules/README.md` + `lib/index.js` |
| API 端点与 CORS | `skillkey-api/README.md`、`src/worker/index.js`；线上 `curl -I https://api.skillkey.org/catalog.en.json` |
| 56 reviewed = 56 页面 | 本地比对 `skillkey-content/data/plugins/**/plugin-meta.json` 与 `skillkey-pipeline/dist/skills/**/*.html` |
| 127 条详情页 404 | `curl https://skillkey.org/skills/angular/skills` → 404 |

## 附录 B：不建议的方案（及原因）

| 方案 | 不采用的原因 |
| --- | --- |
| iframe / WebView 内嵌 skillkey.org | 需要处理 CSP、滚动、主题、移动端/桌面端差异；与宿主 UI 割裂；等于把「轻插件」做成浏览器壳 |
| 只注册一个斜杠命令 / 模型工具 | 浏览是视觉任务，纯文本命令体验差，还会引入 token 成本 |
| 插件自带服务端代理 | `api.skillkey.org` 已允许跨域，代理只会增加路由、安全校验与维护面 |
| 直接全量 183 条跳官网 | 127 条 404，用户会认为插件坏了 |
| 放进 dsh-plugin-hub 仓库 | 品牌、发布、Issue 归属都不同，耦合没有收益 |
