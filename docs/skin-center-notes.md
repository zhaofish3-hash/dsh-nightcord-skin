# 皮肤中心（skin-center）机制笔记

> 版本：`@linxin666/dsh-client-ui-skin-center@0.4.22`（desktop profile 已装、live）
> 只读其 `contracts/` 与加载器源码得出，未改其任何文件。上游副本：
> `D:\remove\_upstream\dsh-skins`（commit `17a52d1`，即本机安装版本同源）。
> 用途：给皮肤实现定边界，避免凭猜测写 CSS。

## 1. 皮肤是什么

- 皮肤 = **纯资产目录**，放 `$DSH_HOME/skins/<id>/`（本机 `C:\Users\86136\.dsh\skins\`）。
- 目录：`skin.json`（必填）、`skin.css`（必填）、`patches.css`（可选）、`assets/`、`preview/`、`hooks.mjs`（可选，本地拷贝不执行）。
- 加载器是唯一的加载/渲染方；皮肤里没有可执行代码。
- 皮肤 id 会被加载器拿去 scope：`html[data-dsh-skin="<id>"]`。

## 2. skin.json v2（fail-closed）

来源：`contracts/skin-manifest-v2.schema.json` + `src/core/manifest-v2/validate.ts`。

- 必填：`skinManifestVersion`（=2）、`id`、`name`、`nameEn`、`version`（semver）、`author`、`contributes.stylesheet`。
- `additionalProperties: false`：**未知字段整份被排除**（不是忽略）。v1 的 `package` / `wiring` / `bodyAttr` 是显式允许的废字段，只警告。
- `id` 正则 `^[a-z][a-z0-9-]{0,31}$`；`accent` 为 `#rrggbb`。
- 所有文件引用必须是**皮肤目录内相对路径**：不以 `/` 开头、不含 `..`、不含 `://`。
- `preview` 若写，必须同时给 `light` + `dark` 两条相对路径；P0 不写（P2 出图再补）。
- `hooks.mjs` 受信任模型：只有内置皮肤或官方市场字节级一致目录才执行；本地拷贝/魔改一律拒，但声明式部分照常加载 → 我们只做 css-only。

## 3. CSS 处理管线（`lib/css-safety.js`）

每条 `skin.css` / `patches.css` 都过 `transformSkinCss()`：

1. **强制 scope**：每个选择器都挂到 `html[data-dsh-skin="<id>"]` 下。
   - `:root` / `html` → 合并进 scope 本身（`html[data-dsh-skin="<id>"]`）；
   - `body`、`body[data-ds-dark-theme]`、裸 `[data-ds-*]` → 变成 scope 的后代；
   - 其余 → scope 的后代。
   - 所以：**皮肤 CSS 里不要自己写 `data-dsh-skin`**；`:root` 块是安全的（会被特判）。
2. **根 token 克隆**：写在裸 `:root`/`html` 里的 `--dsw-alias-*` / `--dsw-specific-*` 会先在 scope 上 reset 成 `initial`，再复制到 scope 的 `body` 上；`background-color/image` 也会被克隆。底座用 `:root, body` 头是兼容写法。
3. **白名单（fail-closed → HTTP 422）**：禁 `@import`、远程/协议相对 URL、绝对路径、`..` 逃逸；`data:` 只警告；`[class*=]` 与通用 `@keyframes` 名只警告。
4. **自动补丁**：加载器会追加
   - `[id="root"] { background: transparent }`
   - `body { --shiki-background: var(--dsw-alias-markdown-code-block) }`（修 shiki 亮底，issue #826）
5. **token 兜底派生（只对 skin.css，`deriveFallbacks: filename === "skin.css"`）**：
   未定义的官方 token 用 `color-mix(in srgb, var(锚点) N%, transparent)` 派生，分组只有
   `bg`(65%) / `label`(70%) / `border`(55%) / `interactive`(50%) / `specific`(60%) 五组；
   `mask/button/state/error/warn/success/danger/brand/scrollbar/foreground/inverted/dimmed/font/linear/ease`
   等一律不派生。→ 这批派生不到的 token 必须由 skin.css 显式给值。
6. **主按钮补齐**（warning-only 审计，`token-audit.ts`）：skin 声明了 brand 或 button-primary-fill 时，
   加载器补 hover/dimmed/foreground；审计只报完整性与 3:1 对比度，不拦。
7. **serving**：`GET /skins/<id>/skin.css` → 过 worker 转换；`cache-control: no-store`。
   只有白名单 violation 是 422，其它异常 500。
8. **token 快照偏旧**：`contracts/official-tokens-v1.json` 是官方 `0.2.2-rc.1` 的 335 条；
   本机现行 shell 是 `0.2.2-rc.5`。architect 在 `app.asar` 实测：
   - observatory 那 19 个 legacy 名在现行 shell **0 命中**（死 token，删）；
   - 另有约 40 个现行 `--dsw-*` 不在 335 快照里（如 `--dsw-alias-hovercard-bg`、`--dsw-alias-toast-action`）；
     这些按团队口径走 `patches.css`，并在 `docs/token-map.md` 记依据。

## 4. 事实问题：skin.css 里出现白名单外的 `--dsw-*` 会怎样？

**照常注入。不整份拒绝、不静默丢弃、不告警。**

- `transformSkinCss()` 只收集所有自定义属性名进 `defined` 集合（给 color-mix 兜底/主按钮补齐用），
  **没有**与 `OFFICIAL_TOKENS` 做任何比对；代码里只有 URL/@import 白名单会 `violations`。
- `lib/index.js` 的 `serveStylesheet()`：`SkinCssSafetyError` → 422；其它 → 500。没有 token 名分支。
- `token-audit.ts` 只审主按钮家族完整性与对比度，warning-only。
- 副作用：白名单外名字被注入后也算「已定义」，会挡住该 token 的 color-mix 派生。
  注释里的旧名是注释（lightningcss 解析时不是声明），不影响任何东西，但团队口径仍删干净。

## 5. 对本次皮肤的落地约束

- `skin.css` 只写 335 白名单内名字（最终 **139 条**：token-map v1.2 = 底座白名单内 96 + 补齐 43；
  `--dsw-font-family` 有意不声明 —— 在 `:root` 上写 `inherit` 会 guaranteed-invalid，连带 55 个
  `--dsw-font-*` 全空；单 `:root` 块）。
- `patches.css` 只放：`:root` 的 `color-scheme`、2 个白名单外但现行的 token、以及必要的结构锚点规则；
  不写死色值，不写 px 几何（几何走 token）。
- 不写 `hooks.mjs`，不引用远程资源，assets 只用自绘 SVG。
- 试穿/自测：`sync.ps1` → 刷新页面 → 设置→皮肤→试穿；`tools/dump_tokens.py` 出 token 快照。
