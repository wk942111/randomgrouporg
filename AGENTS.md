# Random Group (`randomgroup.org`) 项目开发规则

本项目为 Next.js 14（App Router + `output: 'standalone'`）与 `next-intl` 驱动的 17 语多语言工具站（`en zh zh-Hant ko ja pt es de fr vi ar hu nl pl it sv th`）。

## 1. 新增工具 / 预设子页必读与范例
- 开工前**必须先阅读** `docs/新增工具开发规范.md`（完整定义了 12 区块模板、`reference` 槽位、17 语 `seoKeywords`、7 大核心位置、词频密度区间与 5 条 GEO 硬标准）。
- 标准代码与 17 语文案范例优先参照第 9 批 0-Error / 0-Warning 标杆实现：
  - 主工具页面与组件：`src/app/[locale]/weighted-random-picker/page.tsx`、`src/components/tools/weighted-random-picker/`、`src/components/tools/chess960-generator/`
  - 主工具 17 语文案：`src/messages/tools/weightedPicker/en.json`、`src/messages/tools/chess960Generator/en.json`
  - 预设子页：`src/app/[locale]/dice-roller/5-dice/page.tsx`、`src/app/[locale]/flip-a-coin/10-times/page.tsx`、`src/app/[locale]/random-number-generator/5-digit/page.tsx`

## 2. 不可违背的项目红线
1. **首页与前 8 顺序锁死**：严禁修改首页正文与首页 SEO 标签（`src/app/[locale]/page.tsx`）；严禁改变 `src/config/tools.ts` 中 `ALL_TOOLS` 前 8 个工具的顺序（首页“更多工具”依赖前 8 项）。
2. **站内链接**：一律使用 `@/components/common/LocalizedLink`，**严禁使用 `next/link` 或 `@/i18n/navigation` 的 `Link`**（避免 Cloudflare 误缓存 RSC payload）。
3. **安全随机**：一律使用 `@/utils/random`（`randomInt` / `shuffle`），**严禁使用 `Math.random`**。
4. **隐私 Hash**：凡是将用户输入放入 URL `#` 的功能，必须使用 `@/utils/privateHash`。
5. **客户端边界与 ICU 安全**：
   - 客户端交互组件（`'use client'`）**只能读取 `tools.<toolId>.ui`**（或预设子页显式通过 `<NextIntlClientProvider>` 注入的专属 `.ui`）；
   - 文案中若含字面大括号（如 `{...}` 等非 ICU 占位符），读取时必须使用 `t.raw(...)`，严防 `next-intl` 运行时 `MALFORMED_ARGUMENT` 键泄漏。
6. **儿童合规**：面向儿童的工具必须在 `src/config/tools.ts` 中标注 `childDirected: true`。
7. **响应式与真 RTL**：站点对 `ar` 启用根级 `<html dir="rtl">`。所有页面在桌面端、375px 与 **320px 超窄屏**下必须保持 **0px 横向溢出**；文本加 `dir="auto"`，纯数字/公式/代码/棋盘加 `dir="ltr"`，数据表必包 `overflow-x-auto` 且表头用 `text-start`（禁止物理 `left/right` 造成 RTL 溢出）。

## 3. 新标准 SEO/GEO 模板与内容要求
- 页面必须通过 `<ToolPage toolId={...} locale={locale} reference={<MyGuide locale={locale} />}>` 将服务端深度参考模块挂载到 `reference` 槽位（严禁再塞在交互组件 `children` 里）。
- 服务端 `reference` 组件必须包含：**≥ 1 张语义化 HTML `<table>`**、**≥ 1 组相近概念/模式选型对比**、明确的底层算法与浏览器本地零上传隐私边界（绝不编造未经核实的统计数字）、以及 **≥ 2 条 `<LocalizedLink>` 集群互链**。
- 全部 17 语 JSON 必须包含地道本土 `seoKeywords: { primary, secondary }`（3–5 个当地真实高搜词，严禁照抄英文）与可选 `sectionTitles`，严格满足 7 大核心位置、词频密度（主词 ≥ 4 次且密度 ≤ 2.2%，推荐 5–8 次 / 0.8%–1.5%）与首句自包含（禁止无主语指代开头）。
- 批量开发新工具时，推荐采用「1 名专职子代理精磨 1 个主工具 × 17 语本土词簇 + GEO 模块」以保证多语种质量。

## 4. 上线前强制验证门禁
所有新开发需先在独立功能分支上完成以下全部检查，并**经用户明确确认后再合并推送到 `main`**：
1. `python3 scripts/sync-tool-names.py`（同步工具名至 17 语 `common.toolNames`）
2. `python3 scripts/validate-seo-geo.py --structural` 与 `python3 scripts/validate-seo-geo.py --all-new`（必须 **0 Errors**）
3. `npx tsc --noEmit` 与 `npm run build`（退出码 `0`）
4. 本地起 `output: 'standalone'` 服务（`HOSTNAME=0.0.0.0`），对全部新增页面 × 17 语、回归页及 `/sitemap.xml` 执行全量 SSR / 4 套 JSON-LD / 区块顺序 / 零键泄漏巡检
5. 使用 `ego-browser` 实测桌面核心交互、320px 超窄屏零横向溢出与 `/ar/*` 真 RTL 视图
