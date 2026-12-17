# T11 · 构建脚本改造（多文件拼接 / 资产内联 / 体积与契约校验）

> 状态：✅ 完成（2026-12-17） ｜ 阶段：M1 ｜ 依赖：无（可按约定文件清单先行改造；文件由 T06–T09 陆续落地） ｜ 预估：0.4 d
> 产出：`tools/build_plugin.py`（改造）、`plugin/client.js`（重新生成）

## 背景

`tools/build_plugin.py` 目前只拼 `plugin/src/runtime.js` + 内联 CSS/token 字符串。1.1.0 的客户端新增 3 个源文件、1 份页面 CSS、若干图片资产；构建脚本要按固定顺序把它们拼进同一个 IIFE，做体积预算与"禁止写法"校验，同时保证皮肤相关的既有校验（139 token、PATCHES_CSS、runtime 标记）与 `--check` 语义不变。

## 必读输入

1. `tools/build_plugin.py`（全文，现有 `render()` / `load_tokens()` / `load_css()` / `compat_css()` / `--check`）。
2. `docs/tasks/README.md` §3.2 文件布局、§3.7 客户端模块约定、§3.3 常量；§2 全局约定（不手改 client.js、零依赖）。
3. `docs/nightcord-chat-feasibility.md` §5（体积目标 ≤ 300 KB）、§8 R11。
4. `tools/test_plugin_runtime.mjs`（现有 6 项测试如何加载/求值 `client.js`，改动不能破坏它）。

## 实现要求

### 1. 输入与拼接顺序（冻结）

```
const PLUGIN_VERSION = "<package.json version>";
const TOKENS = { …139 条… };            // 既有
const PATCHES_CSS = "…";                // 既有（patches.css + compat）
const NIGHTCORD_CSS = "…";              // 新增：plugin/src/client/page.css 原文
const NIGHTCORD_ASSETS = { … };         // 新增：{ "avatar:kanade": "data:image/png;base64,…", …, "channel": "data:image/svg+xml;base64,…" }
// 然后依次（以注释分隔）：
plugin/src/runtime.js
plugin/src/client/trigger.js
plugin/src/client/store-client.js
plugin/src/client/page.js
```

- 文件不存在时：**降级为占位**（`NIGHTCORD_CSS = ""`、`NIGHTCORD_ASSETS = {}`、缺失的 client 文件跳过并在 stderr 打印 `[WARN] 缺少 <文件>，按未实现处理`），保证 T06–T09 未全部落地时 `build_plugin.py --check` 与既有测试仍能跑；但 `--strict` 参数下缺文件直接 `die`（T13/T14 用 `--strict`）。
- 头部注释同步更新：列出来源文件清单与版本号；保持"由 tools/build_plugin.py 生成，勿手改"。
- 资产内联：扫描 `plugin/src/client/assets/`，按固定顺序收集 `avatar-kanade.*`、`avatar-mafuyu.*`、`avatar-ena.*`、`avatar-mizuki.*`、`channel.*`；mime 按扩展名（png/jpg/jpeg/webp/svg）；输出 `NIGHTCORD_ASSETS` 的键固定（`avatar:<id>`、`channel`），JSON `ensure_ascii=False`、缩进 2，保证字节可复现。`assets/README.md` 不内联。
- CSS：读取 `page.css` 原文，仅做校验不做改写（字体 base64 若在 css 里则原样内联）；`json.dumps(..., ensure_ascii=False)` 作为字符串常量。

### 2. 校验（失败即 `die`，信息带文件名）

- 既有校验全部保留：139 token、token 名 sha256 钉死、patches 禁远程/禁 `data-dsh-skin`/花括号配平、runtime 4 个标记、`inline_assets`。
- 新增：
  1. **体积预算**：`len(NIGHTCORD_CSS) + len(json.dumps(NIGHTCORD_ASSETS)) + sum(len(新增 client 源))` ≤ `300 * 1024` 字节；超限打印四项明细与合计后 `die`；`--check` 成功时打印同样明细（便于 T09/T14 汇报）。
  2. `page.css`：禁 `@import`、禁 `http(s)://`、禁 `--dsw-`、禁根绝对选择器（行首 `body`/`html`/`:root`/`*`）、花括号配平。
  3. 新增 client 源（trigger/store-client/page）：禁顶层 `import ` / `export `（行首匹配）；禁 `fetch('/` 与 `fetch("/`（根绝对路径）；禁 `http://`/`https://` 字面量；`page.js` 禁 `innerHTML` 后接非空字符串（正则 `innerHTML\s*=\s*(?!''|""|``)`）；文件必须非空且 UTF-8 无 BOM。
  4. 宿主源检查（两模式都跑）：`plugin/index.js` 存在；`plugin/src/host/*.js` 的 import 说明符只允许 `node:` 前缀或 `./` 相对路径；不得出现 `require(`。
  5. `plugin/package.json` 的 `files` 覆盖检查：`plugin/` 下除 `package.json`、`client.js` 外的运行时文件（`index.js`、`src/**`、`locale/*.json`、`cordis.patch.yml`、`icon.svg`、`README.md`、`LICENSE`、`NOTICE`、`docs/**`）至少被某个 `files` 模式匹配；缺则 `die` 列出清单。
- `--check`：仍只校验不写盘；输出格式保持 `[OK] client.js 最新（N 字符，sha256=xxxx）` 前缀，其后可追加体积明细；不一致时仍 `die("client.js 与源不一致…")`。

### 3. 不改的部分

- 不改 `plugin/package.json` 版本号（T14 升 1.1.0）；不改 `skin/`、`docs/token-map.json`、`patches.css`；不改 `tools/check_skin.py` / `tools/test_skin.py` / `tools/test_plugin_runtime.mjs`。

## 验收标准

- [ ] 在当前工作区（新文件可能尚未全部存在）跑 `python tools/build_plugin.py` 成功生成 `plugin/client.js`，再跑 `--check` 通过；`--strict` 在缺文件时报错。
- [ ] `node --test tools/test_plugin_runtime.mjs` 6 项全过（若因新客户端代码在 mock 环境抛错，修 T06/T11 的兜底，不得改测试断言绕过）。
- [ ] `python tools/test_skin.py` 38 项全过。
- [ ] 体积明细输出可见；人为把某个资产放大到超 300 KB 时构建 `die` 且信息可读（测试后还原）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不引入打包器/npm 依赖；不把资产放远程；不改变 `--check` 退出码语义。
- 不在构建期改写源码语义（只校验 + 拼接 + 内联）；不对 `client.js` 做压缩/混淆。
