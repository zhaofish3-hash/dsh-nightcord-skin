# HANDOFF · DSH「25时、Nightcord见。」皮肤项目（全量交接）

> 写于 **2026-12-01** · 交接对象：**任何能读写本机文件、执行 Python / PowerShell 的 agent 或 harness**
> 仓库：`D:\remove\dsh-nightcord-skin`（独立 git）· 写作时 HEAD **`75eae03`**（最新以 `git log -1` 为准） · tag **`p0-v0.1.0`** / **`p2-v0.2.0`**
> 状态：**P0 / P1 / P2 全部完成并验收 PASS**；**P3（官方色板 + Nightcord 母题层）与 P4（侧栏字标替换为 nightcord）已实现**，静态 32/32 + 双主题 live 核对 + 两轮验收通过，尚未做独立 reviewer/verifier 复审；皮肤 **v0.5.0**，现役 active，暗色显示中。
> 本文是唯一「怎么改这个项目」的入口文档；`PROGRESS.md` 是决策/历史，`docs/design-facts.md` 是数值唯一事实源。

---

## 0. English TL;DR（给非中文 harness 的 30 秒版）

This is a **pure-asset skin** for the DeepSeek Harness (DSH) Web GUI / desktop client — CSS plus one trusted
`hooks.mjs` (P9: the title-bar three-dot theme toggle; see §6.5), no build.
Repo `D:\remove\dsh-nightcord-skin` (independent git; HEAD at writing: `75eae03`; tags `p0-v0.1.0`/`p2-v0.2.0`).
Deploy = copy `skin/` to `%USERPROFILE%\.dsh\skins\nightcord-at-25` via `sync.ps1`; the skin-center plugin
(`@linxin666/dsh-client-ui-skin-center@0.4.22`, DSH `0.2.2-rc.5`) loads it and force-scopes all CSS.

- `skin/skin.css` is **generated** from `docs/token-map.json` (139 tokens × `{light, dark}` → `:root` + `body[data-ds-dark-theme]`); never hand-edit it. Regenerate: `python tools/gen_skin_css.py`.
- `skin/patches.css` is hand-written L3 CSS: light base rules + `body[data-ds-dark-theme]` overrides; only official `data-*` anchors, no `[class*=]`. **P3 added sections 26–30** (three-dot motif / hover-press hairline grammar / `>` group prefix / official Noto font stack / static gap ring).
- Numbers live in `docs/design-facts.md` (v2.5.3); machine-readable source is `docs/token-map.{md,json}` (v2.0).
- Verify: `python tools/check_skin.py --skin skin` (PASS + 4 known WARN), `python tools/test_skin.py` (32/32), `python tools/gen_skin_css.py --check` (byte-identical), token dumps in both themes (body 335 / missing 0 / colour-semantic residue 0).
- GUI is a moving target: the DSH Web GUI URL/port **changes on every launch** (this run: `http://127.0.0.1:60323`). Set `$env:DSH_GUI_URL='http://127.0.0.1:<port>'` in the *same* shell command; playwright is Python-only.
- Do not touch: DSH app files, `node_modules`, profile `cordis.patch.yml`, `refs/`, credentials; do not add new `--dsw-*` names.
  **P9 变更**：允许（且仅允许）`skin/hooks.mjs` 这一个受信文件 —— 宿主架构下纯 CSS 无法实现主题切换（证据见 `docs/design-facts.md` §P9.1）；
  hooks 只做「切明暗主题」一件事，不夹带别的行为；仍不写 TS 插件、不改宿主任何文件。
- Current acceptance record: `docs/p0-acceptance.md`, `docs/p1-acceptance-batch{1,2}.md`, `docs/p2-acceptance.md`; reviews in `docs/reviews/`.

---

## 1. 项目是什么 / 现在到哪了

### 1.1 一句话

给 **DeepSeek Harness（DSH）Web GUI / 桌面端**用的「25時、ナイトコードで。」同人皮肤：**纯资产目录**（`skin.json` + CSS + 自绘 SVG + preview + 一份受信 `hooks.mjs`），id `nightcord-at-25`，**零构建、无远程资源**。

两个主题（同一皮肤、同一 stylesheet）：

- **暗色**「凌晨一点，只有四个人的空房间」：深紫夜色、细线、大留白、接近白的正文。
- **浅色**「同一间房间开了灯」：`#F5F5F9` 苍白淡紫底、深墨紫字（`#2A2440` 系），**故意不反色**；代码块/toast/tooltip/hovercard 保持深底（读作「房间里仍亮着的屏幕」）。

### 1.2 阶段状态（全部已验收）

| 阶段 | 内容 | 结果 | 证据 |
|---|---|---|---|
| P0 | 暗色配色皮：139 token 单 `:root`；body 335 / 官方缺失 0 / 颜色语义残留 0；WCAG 42 组 required-fail 0 | **PASS**，tag `p0-v0.1.0` | `docs/p0-acceptance.md`、`shots/p0-1..8-dark-6.png` |
| P1 批次1 | 25:00 时钟 / 输入卡底缘线+focus / 用户轮 2px 信号条 / 成员 4px 点；行距 24 保持 | **PASS 22/22** | `docs/p1-acceptance-batch1.md` |
| P1 批次2 | 空态 hero 底纹（自绘 SVG）+ hero 25:00 + hero 页隐藏 header 时钟 + 120ms 微动效 + shiki 前景补值；N9 过渡收窄 | **PASS（A–J 全过）** | `docs/p1-acceptance-batch2.md`、`docs/reviews/verifier-p1b-final.md` |
| P2 | 明暗双主题（token-map v2.0 双值 / skin.css 双块 / patches light-dark 分块）+ 4 张 preview + manifest 0.2.0 + README/NOTICE/attribution | **PASS（A–J 全过，must-fix 0）** | `docs/p2-acceptance.md`、`docs/reviews/{review,verifier}-p2-final` |

### 1.3 当前交付物

`skin/` 目录（**13 个文件**，其中 11 个为纯 CSS 分发物、2 个为 P9 受信通道）：

```
skin/skin.json                 manifest v2，version 0.5.0，preview 空态一对，attribution，facets.client
skin/hooks.mjs                 P9 受信脚本：三色点一键切换宿主明暗（唯一 JS 通道）
skin/dsh-market.provenance.json 本项目自签的可执行身份锁（宿主 hooks 信任门禁需要）
skin/skin.css                  生成物：278 条声明 = :root(light 139) + body[data-ds-dark-theme](dark 139)，13,919 B
skin/patches.css               L3 结构补丁：73 条规则 / 34 个编号节 / !important 4 / [class*=] 0
skin/assets/empty-sekai.svg    自绘空态线稿，17,316 B（SHA256 67682FE8…E745D）
skin/assets/nightcord-moon.svg 自绘月牙笑脸，462 B
skin/preview/light-empty.jpg   1440×900 RGB，256.2 KB
skin/preview/dark-empty.jpg    210.2 KB
skin/preview/light-long.jpg    389.4 KB
skin/preview/dark-long.jpg     395.3 KB
skin/README.md + README.zh.md  分发说明（中英）
```

部署副本：`%USERPROFILE%\.dsh\skins\nightcord-at-25`（与仓库 `skin/` **逐字节一致**，13 文件 SHA256 全同）。

**两个分发包**（`dist/`，不入库）：

| 包 | 内容 | 用途 |
|---|---|---|
| `nightcord-at-25-v0.4.0.zip` | 11 文件，**纯 CSS**（无 hooks/provenance） | **对外分发**（tag `p4-v0.4.0`） |
| `nightcord-at-25-v0.5.0.zip` | 13 文件，含受信 hooks + 自签 provenance | **本机自用**（tag `p9-v0.5.0`） |

打 v0.4.0 分发版：`python tools/release.py pack --ref p4-v0.4.0`（从 git 标签复现，字节可复现，不动工作区与已安装版本）。
推送指南：`docs/git-push.md`；任务报告：`docs/task-report.md`。

---

## 2. 环境事实（本机，2026-12-01 实测）

### 2.1 路径

| 项 | 值 |
|---|---|
| 仓库 | `D:\remove\dsh-nightcord-skin`（独立 git，main 分支） |
| 皮肤部署目录 | `%USERPROFILE%\.dsh\skins\nightcord-at-25`（`C:\Users\86136\.dsh\skins\...`） |
| DSH home / profile | `%USERPROFILE%\.dsh` / `%USERPROFILE%\.dsh\profiles\desktop` |
| DSH 桌面程序 | `D:\dsh\resources\app.asar`（Electron，版本 **0.2.2-rc.5**） |
| skin-center 源码副本（335 token 白名单与 schema 出处） | `D:\remove\_upstream\dsh-skins`（上游 commit `17a52d1`） |
| 本机安装的 skin-center | `~/.dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center`（**0.4.22**） |
| 团队过程证据（**不属于仓库**） | `D:\remove\.team\{architect,builder,reviewer,verifier}\`（见 §11） |
| 旧 P1 交接与提示词 | `docs/HANDOFF-P1.md`、`docs/NEW-SESSION-PROMPT-P1.md`（历史快照，勿当现状） |

### 2.2 版本

- Windows + **PowerShell 7（`pwsh`）**；文件一律 UTF-8 无 BOM。
- Python **3.14.4**；`playwright`（Python 版，唯一可用）与 `PIL/Pillow` 已装；无 C/C++ 编译环境，装包只用预编译 wheel。
- Node **v24.22.1**（本皮肤用不到，保留给 DSH/插件侧）。
- 切勿重装 DSH / 皮肤中心；本机已装好并 live。

### 2.3 GUI 访问与认证（最容易踩的坑）

1. **DSH Web GUI 的 URL/端口每次启动都会变**（本次接手示例：`http://127.0.0.1:60323`）。不要硬编码。
   - 在 DSH 里：URL 由运行时系统提示给出；或看桌面窗口地址栏。
   - 若换到别的 harness 且拿不到 URL，可在本机枚举监听端口并探测皮肤中心 API（见 §14.3）。
2. 每个 shell 命令都是**新进程**，环境变量不跨调用。所有需要 GUI 的工具都在命令里先内联：
   ```powershell
   $env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\gui_shot.py shots\_check.png
   ```
3. 认证：GUI 需要浏览器会话 cookie。`tools/gui_auth.py` 从 `~/.dsh/.credentials.yaml` 的
   `client-connection/browser-session` secret **按需现算 HMAC cookie**；secret 与 cookie **不落盘、不进报告、不进 git**。
   （若换机器/换 harness 没有该凭据文件，GUI 类验证会失败；纯 CSS 修改与静态检查不受影响。）
4. 皮肤中心 API（用于状态核对，不需要 cookie 的 GET 可直接用）：
   - `GET /api/skin-center/v2/active` → `{"ok":true,"active":"nightcord-at-25"}`
   - `GET /api/skin-center/v2/catalog` → 皮肤列表 + `warnings` / `diagnostics`
   - `POST /api/skin-center/v2/active`（经 `tools/activate_skin.py`）
   - 样式/资产端点：`/api/skin-center/v2/skins/nightcord-at-25/{skin.css|patches|assets/empty-sekai.svg}`

### 2.4 皮肤中心状态（现状）

- 皮肤中心插件 `@linxin666/dsh-client-ui-skin-center@0.4.22` **已装且 live**（`plugin_manager` 显示 `ui-skin-center` active）。
- `active = nightcord-at-25`；`~/.dsh/skin-center-active.json` = `{"active":"nightcord-at-25","initialized":true}`。
- `dsh-bloom-theme`（0.30.0）**installed but disabled**：请保持禁用——它与本皮肤抢 token。恢复它是用户级操作，未经用户明确要求不要动。
- 加载皮肤不需要重启 DSH、不需要改 `cordis.patch.yml`：改磁盘文件后重新加载 GUI 页面即可。

---

## 3. 仓库结构与文件职责（改哪里先看这张表）

```
D:\remove\dsh-nightcord-skin\
├─ skin/                        ← 分发物（纯资产）
│  ├─ skin.json                 manifest v2（唯一清单）
│  ├─ skin.css                  ★ 生成物（tools/gen_skin_css.py 产出；禁止手改）
│  ├─ patches.css               ★ 手写 L3（light 基础 + dark 覆盖；25 节编号）
│  ├─ assets/empty-sekai.svg    自绘资产（唯一允许的 asset）
│  ├─ preview/*.jpg             4 张商店图（manifest 只引用空态一对）
│  └─ README.md / README.zh.md  分发说明
├─ docs/
│  ├─ design-facts.md           ★ 数值唯一事实源（v2.5.3，含 §1 色板 / §P1 细节 / §P2 双主题 / §P1.12 宿主依赖）
│  ├─ token-map.md              ★ 人读 token 表（v2.0，139 token × light/dark）
│  ├─ token-map.json            ★ 机器源（gen_skin_css.py 唯一输入）
│  ├─ p2-delivery-spec.md       P2 实施规格（builder 对照）
│  ├─ skin-center-notes.md      加载器机制笔记（scope / clone / 白名单 / 兜底）
│  ├─ p0-acceptance.md / p1-acceptance-batch1.md / p1-acceptance-batch2.md / p2-acceptance.md
│  ├─ reviews/                  评审/验收报告（review/verifier，P0/P1/P2）
│  ├─ HANDOFF-P1.md / NEW-SESSION-PROMPT-P1.md / p1-p2-plan.md / implementation-plan.md   历史文档
│  └─ research-prompts.md       ⚠ 当前未跟踪（外部资料搜集提示词，非交付物；见 §13）
├─ tools/                       ★ 校验 / 生成 / 截图 / token 快照脚本（见 §8）
├─ shots/                       验收截图 + token 快照 + 验收 JSON（不随皮肤分发）
├─ refs/                        ⚠ 内部参考图（.gitignore；不进分发、不上架；当前只在磁盘上）
├─ README.md / README.zh.md     仓库开发者说明（中英）
├─ NOTICE                       非官方声明 + observatory BSD-3 全文 + 素材归属
├─ PROGRESS.md                  ★ 决策表 / 阶段状态 / 流水 / commit 索引
├─ sync.ps1                     ★ 部署：check_skin → robocopy /MIR → ~/.dsh/skins/nightcord-at-25
└─ .gitignore                   排除 refs/、shots/_*、shots/*-probe.png、tools/_*.py、__pycache__
```

**编辑边界（非常重要）**

| 类型 | 文件 | 规则 |
|---|---|---|
| 可安全手改 | `skin/patches.css`、`docs/design-facts.md`、`docs/token-map.md`、`docs/token-map.json`、`PROGRESS.md`、`README/NOTICE`、`tools/*.py`、`docs/*` | 按 §6 口径与 §7 recipes；改完按 §8 验证 |
| **生成物，禁止手改** | `skin/skin.css` | 由 `docs/token-map.json` + `tools/gen_skin_css.py` 生成；改了会被 `--check` 发现/覆盖 |
| 生成物（截图/快照） | `shots/tokens-*.json`、`shots/p0-*`/`p1-*`/`p2-*` | 用工具重拍，不手画 |
| 不随分发 | `refs/`、`shots/`、`docs/`、`tools/`、`sync.ps1`、`PROGRESS.md`、`HANDOFF` | 只 `skin/` 是分发物 |
| 禁止改 | DSH 安装目录、`node_modules`、profile `cordis.patch.yml`、任何 `hooks.mjs`/TS 插件 | 见 §9 |

---

## 4. 皮肤是怎么被加载的（机制，改之前必须理解）

来源：`docs/skin-center-notes.md`（基于 skin-center 0.4.22 源码 + live 实测）。

### 4.1 纯资产 + 强制 scope

- 皮肤 = 目录：`skin.json`（必填）、`skin.css`（必填）、`patches.css`（可选）、`assets/`、`preview/`。
- 加载器是唯一加载/渲染方；**皮肤里没有可执行代码**。
- 每份 CSS 都过 `transformSkinCss()`：
  - 每个选择器被强制挂到 `html[data-dsh-skin="nightcord-at-25"]` 下；
  - `:root` / `html` 合并进 scope 本身；裸 `body`、`body[data-ds-dark-theme]`、`[data-ds-*]` 变成 scope 的后代；
  - 皮肤 CSS 里**不要自己写 `data-dsh-skin`**。
- 加载器还会追加：`[id="root"] { background: transparent }`、`body { --shiki-background: var(--dsw-alias-markdown-code-block) }`。
- 安全白名单（fail-closed → HTTP 422）：禁 `@import`、远程/协议相对 URL、绝对路径、`..` 逃逸；`data:` 只警告；`[class*=]` 与通用 `@keyframes` 只警告。

### 4.2 manifest v2 / skin.json

- 必填：`skinManifestVersion`（=2）、`id`、`name`、`nameEn`、`version`（semver）、`author`、`contributes.stylesheet`。
- `additionalProperties: false`：未知字段会导致**整份被排除**（不是忽略）；v1 旧字段 `package`/`wiring`/`bodyAttr` 只警告。
- 文件引用必须是皮肤目录内相对路径：不以 `/` 开头、不含 `..`、不含 `://`。
- `preview` 可选，但一旦出现**必须同时给 `light` + `dark`** 两条相对路径（文件必须存在）。
- 本项目：`version 0.5.0`、`preview = {light: preview/light-empty.jpg, dark: preview/dark-empty.jpg}`、`attribution` 已填。
- P9 起 manifest 另有 `facets.client = { entry: "hooks.mjs", apiVersion: "x-org.linxin666.skin-center/v1alpha1" }`。
- 校验：`tools/check_skin.py --skin skin`（schema/白名单/preview/双主题块）。

### 4.3 L1 / L2 / L3 分层

| 层 | 文件 | 本项目用法 |
|---|---|---|
| L1 token | `skin.css` | 139 个官方 token 名，明暗各一套值；由 token-map.json 生成 |
| L2 semantic |（未单独使用） | 加载器会把官方 shell 的语义属性刷到 DOM，L1 已覆盖主要面 |
| L3 patches | `patches.css` | 结构/细节：画布、时钟、输入卡线、用户轮条、成员点、空态底纹、微动效、shiki、banner 等；**高敏感、需逐条回指 design-facts** |

### 4.4 双主题机制（P2 的核心）

- 宿主主题状态：暗色时 `body[data-ds-dark-theme]` 存在；浅色时不存在；`html` 的 inline style 也写 `color-scheme: light|dark`（`data-ds-theme-source` 可读）。
- 皮肤写法（**唯一正确形态**）：
  - `:root { … light 值 … }`（加载器把它 reset+clone 到 body）
  - `body[data-ds-dark-theme] { … dark 值 … }`（scope 后继承者只在暗色生效，特异度高于 clone）
- `color-scheme` **不能用 `!important`**：宿主每个主题都会把 `color-scheme` 写进 `<html>` inline style，作者样式非 important 的声明会让位给 inline；旧 dark-only 版的 `color-scheme: dark !important` 会压过宿主浅色（P0 基线实测），P2 已去掉。
- 本机实测确认：暗色下 body 的 alias token = dark 值；浅色下 = light 值；非 alias 的 `--dsw-focus-ring-color` 也双值正确。
- **注意**：`transition` 是整体替换而非叠加（详见 §9-N9）。

---

## 5. 数据流（改东西时按这条链走）

```
① 设计值（人读，唯一事实源）
   docs/design-facts.md  v2.5.3
        │   （颜色/间距/透明度/时长等设计决定；每条新数值必须能回指这里）
        ▼
② token 表（双源，必须保持一致）
   docs/token-map.md  ← 人读表（评审用）
   docs/token-map.json ← 机器源（gen 唯一输入；139 条 × {light,dark,role,source,section}）
        │   tools/gen_skin_css.py
        ▼
③ 生成物
   skin/skin.css   （:root light 139 + body[data-ds-dark-theme] dark 139；字节可复现）
        │
④ 手写补丁（与 token 层同目录，独立维护）
   skin/patches.css   （值必须回指 design-facts §P1/§P2；light 基础 + dark 覆盖）
        │
⑤ 部署
   sync.ps1：check_skin → robocopy /MIR → %USERPROFILE%\.dsh\skins\nightcord-at-25
        │
⑥ 生效
   刷新/重开 GUI 页面（skin-center 读磁盘；无需重启 DSH）
```

补充：

- token-map.json 的生成脚本 `token_map_gen_v2.py` 在 **`D:\remove\.team\architect\`（仓库外，可能不随迁移）**。
  如果它不在了：**直接编辑 `docs/token-map.json` 是允许且推荐的**，只要维持 schema 与 `docs/token-map.md` 一致；
  `tools/gen_skin_css.py` 会做严格校验（139 条、名字集合、值格式、白名单）。
- `docs/token-map.json` 的顶层键：`schema, generatedBy, policy, version, themeOrder, whitelistCount(335), declaredCount(139), base…, omitted, legacyDeleted, schemaShape, exceptions, decisions, pendingDecisions, tokens, patchesExtraTokens, contrast, shikiLightOfficialContrast, changelog`。
  `tokens[name] = {light, dark, role, source, section}`。

---

## 6. 冻结口径（改之前必须遵守；用户已拍板，不要推翻）

### 6.1 颜色角色

> **P3 更新（2026-12-01）**：dark 的**表面与文字色阶**已整体重铸为官方实测紫阶
> （侧栏/标题栏/输入条 `#3E365A`、消息区 `#4F4869`、浮起层 `#6B6680`、正文 `#FFFFFF`…），
> 依据 `docs/design-facts.md §P3.1`（官方窗口像素采样）。下面几条**只有颜色角色**没变，
> 具体值以 `docs/token-map.json` v3.0 为准，别再用本节里的旧色值。

- 主强调 **`#884499`**：只给「选中 / 当前项 / 徽标」；light 下值不变（on bg-1 6.01:1）。
  （P3：dark 的「选中」改为**整条填充** `#4F4869`——官方语法是「选中=面、无左侧色条」，
  该填充由 `--dsw-alias-interactive-bg-hover` 承担，主强调色本身不变。）
- 辅助紫 **`#9B6BFF`**：只给**焦点**；light 下保留原值（对浅面 3.05–3.53，过 UI 3:1），不调深。
- dark hero 的 `25:00` 用 `label-tertiary`（**P3：dark 现为 `#D7D4E2`**；旧值 `#9C93B8` 已随色阶重铸）；
  light 同角色取 `#6A6284`（不是把 dark 值直接画到浅色上）。
- 成员色只做「点」：4px 圆点。**P3：dark 4 色改为官方动画侧描边色** `#DE95B4`（奏/K，官方 `#AB6B8E` 提亮）
  / `#B9A8D6`（真冬）/ `#C0A16B`（绘名）/ `#E58BAE`（瑞希）；**light 变体 A 不变**
  `#B14A70 #6B6BB8 #A67A3F #B26B9B`。
- 行距 **24px** 保持（22px 需用户额外拍板才动）。
- 代码块 **两主题同深底** `#0D0817` + 官方 dark shiki 9 色 + 前景 `#EDEAF7`；banner 语言标签 `#EDEAF7`（16.64）、图标 `#C9C2DC`（11.5）。
- toast / tooltip / hovercard：**P3 局部放开** —— toast 在 dark 下改官方 P400 `#6B6680`（文字提为 `#FFFFFF`，5.47:1）；
  tooltip / hovercard 仍是深底（官方 P950 `#191528`）。light 侧三者维持原深底。

### 6.2 token 与代码纪律

- `skin.css` **只声明官方 335 白名单内的 139 个名字**；不新增、不删除、不改序；不新增任何 `--dsw-*` 名。
- 白名单外但官方现行在用的名字 → 放 `patches.css` 的 `body { … }`（当前 2 个逃逸舱：`--dsw-alias-hovercard-bg`、`--dsw-alias-toast-action`）。
- 颜色只用 `#rrggbb` / `#rrggbbaa`；不用 `rgba()` / `color-mix()`（渐变按 `--dsw-gradient-*-stops` 字面值处理）。
- 不写 `[class*=]` 哈希类名；只用官方 `data-*` 语义锚点或元素名。
- 不写 `hooks.mjs`、不写 TS 插件；不引入远程资源；`skin/` 只允许自绘资产与 4 张 preview。
- 几何不自造 px：能走 `--dsw-radius-*` / `--dsw-elevation-*` 就走 token；非 token 数值必须回指 design-facts。

### 6.3 亮色气质（用户原话）

「**同一间房间开了灯**，不是底片反色」：苍白淡紫底（`#F5F5F9` 系）+ 深墨紫字；不许出现「灯开了但房间还是黑的」（浅色页面大面积暗面，代码块/浮层例外）；也不许整页纯白刺眼。

### 6.4 验收硬标准

- 颜色语义残留 **0**；官方 token 缺失 **0**；WCAG 正文 **≥4.5**、UI **≥3**；每屏 1440×900 截图 + computed 数字；**不许「看着差不多」**。
- 明暗两套都要跑；部署副本与仓库逐字节一致；皮肤归属的 console error **0**。

---

### 6.5 P9 受信通道（hooks.mjs）

- **为什么需要**：宿主明暗是**服务端持久化状态**（`ui-theme` 设置命名空间 → `html[data-ds-theme-source]` + `body[data-ds-dark-theme]`）；
  宿主自带的外观开关在设置模态里且**模态关闭即被卸载**；壳层无可复用的持久状态载体（实测 details/dialog/popover/radio/锚点 全为 0）。
  → 纯 CSS 既改不了属性、也没有开关可挂，做不到一键切换。证据：`docs/design-facts.md` §P9.1。
- **通道**：皮肤契约 v2 唯一受信 JS 通道 `hooks.mjs`（`facets.client`），契约见
  `contracts/hooks-api.d.ts`（默认导出 `defineSkinHooks()`、无模块级副作用、`ctx.onCleanup` 幂等回收）。
- **信任门禁（实测）**：用户目录皮肤的 hooks 需 `dsh-market.provenance.json` 的 sha256 钉住可执行身份，
  否则 `GET /skins/<id>/hooks.mjs` → **403 `hooks-require-review`**（静态部分照常加载 → 降级安全）。
  本项目用 `tools/sign_provenance.py` 按宿主 `repairSkinFromMarket` 的**同款格式**自签该文件；
  改动 `skin.json` / `hooks.mjs` / `patches.css` 后**必须重新生成**（否则宿主判 tampered → 拒绝）。
- **改 hooks 时的检查清单**：① 默认导出 `defineSkinHooks()`；② 加载模块不执行任何东西；③ 无模块级可变状态；
  ④ 所有 DOM 写都经 `ctx.onCleanup()` 回收且幂等；⑤ 只用官方 `data-*` 锚点，不写哈希类名；
  ⑥ 跑 `python tools/sign_provenance.py` 重签；⑦ 跑 `python tools/test_skin.py`（含 hooks 契约与 provenance 哈希校验）。

## 7. 常见修改任务（recipes）

> 所有命令在 `D:\remove\dsh-nightcord-skin` 下用 `pwsh` 执行；需要 GUI 的命令先设 `$env:DSH_GUI_URL`。
> 每次改动后做 git commit（见 §10），并更新 `PROGRESS.md` 流水。

### R1. 改一个颜色（token 层，例如把某文字色调一档）

1. 改 `docs/token-map.json` 对应 token 的 `light` 和/或 `dark` 值（保持 139 条与 schema）。
2. 同步改 `docs/token-map.md` 的人类可读表格（评审依据；不改会文档漂移）。
3. 若这是设计决定（不是等价修正），同步补/改 `docs/design-facts.md` 对应节与分级（【有据】/【自定】）。
4. 重新生成并自查：
   ```powershell
   python tools\gen_skin_css.py
   python tools\gen_skin_css.py --check
   python tools\check_skin.py --skin skin
   python tools\test_skin.py
   ```
5. 部署 + 双主题验证：
   ```powershell
   pwsh -NoProfile -File sync.ps1
   $env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\dump_tokens.py --theme dark  --out shots\tokens-check-dark.json  --baseline shots\tokens-baseline-default.json
   $env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\dump_tokens.py --theme light --out shots\tokens-check-light.json --baseline shots\tokens-baseline-default.json
   python tools\classify_residual.py shots\tokens-check-dark.residual.json
   python tools\classify_residual.py shots\tokens-check-light.residual.json
   ```
6. 截图（`shots/_*.png` 被 gitignore，可随意；正式证据用 `shots/p2-*` 命名或 `--iter`）。

### R2. 加/改一条 patches 规则（L3）

1. 先在 `docs/design-facts.md` 找到/补上这条值（或说明它是 §P1.7 P1-12 的机制常数），否则不许写进 CSS。
2. 在 `skin/patches.css` 对应编号节里写规则：**基础 = light**，紧随其后加 `body[data-ds-dark-theme] …` 覆盖（见文件头注释）。
3. 约束：不写 `[class*=]`；颜色 `#rrggbb(aa)`；`!important` 总数 ≤4（当前已 4，不要新增）；不要覆盖宿主 box-shadow 等宿主组件样式，除非有实测依据。
4. 若规则数变化，改 `tools/test_skin.py` 的 `check_patches_scale` 阈值（**P5 后 `≤70`，规则数 67；dark 覆盖 15；`!important ≤4`**）。
5. 跑 `check_skin`/`test_skin`/`gen --check` → `sync.ps1` → live computed 抽查（`tools/gui_shot.py` + 自写 playwright，或读 `docs/skin-center-notes.md`）。

### R3. 改整个主题色调（大改）

1. 在 `docs/token-map.json` 里逐 token 改 `light`/`dark`；
2. 在 `docs/design-facts.md` 更新色板与 **WCAG 实算表**（light 对 4 个面、dark 对底；门槛正文 4.5 / UI 3）；
3. 重生成 + 全套验证（双主题 token、截图、对比度）；
4. 成员点 / hero 底纹 / 代码块 / 浮层这些**例外区**要单独检查（见 §9）。

WCAG 工具：仓库内只有 `dump_tokens.py` 的 `contrast` 数据（token-map.json 里已有 light+dark 的表）。
更完整的对比度脚本在仓库外 `D:\remove\.team\verifier\tools\check_contrast.py`（可能不随迁移）；如果不在，按 `(L1+0.05)/(L2+0.05)` 自写 20 行脚本即可。

### R4. 重新生成 4 张 preview

1. 确认皮肤 active、GUI 可访问（`GET /api/skin-center/v2/active`）。
2. 运行：
   ```powershell
   $env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\capture_preview.py
   ```
   - 行为：每主题**新开 browser context** 拍空态（hero，输入卡 idle）与长对话（用户轮 + 代码块 + 回复 + 底部状态条）；自动切 light/dark；**结束恢复 dark**。
   - 输出：`skin/preview/{light,dark}-{empty,long}.jpg`（1440×900 RGB，q100 4:4:4）；PNG 原图到 `D:\remove\.team\builder\p2-previews\`。
   - 长对话默认用会话「【任务】DSH「25时、Nightcord见」」/演示会话；如侧栏内容不适合公开，先清理/裁剪（注意隐私）。
3. 校验：`python tools\check_skin.py --skin skin`（preview 必须成对且文件存在）、`sync.ps1`、catalog `warnings:[]`。
4. 发布前请处理 preview 隐私：当前 4 张图侧栏含真实会话标题，长对话含内部路径与模型自述（见 §9-8）。

### R5. 新增一个「细节」（例如再加一个母题）

1. 在 `docs/design-facts.md` 新增/扩展 §P1 或 §P2 的子节：落点（live 实测锚点）、每个值、分级、退化行为。
2. 在 `docs/design-facts §P1.7 / §P2.5` 数值总表补行（值必须能回指）。
3. 在 `skin/patches.css` 实现（light 基础 + dark 覆盖，仅 `data-*`）。
4. 更新 `tools/test_skin.py` 计数阈值（规则数/声明数等）。
5. 全套验证 + 截图并入 `shots/`；若影响宿主依赖，补 §P1.12 锚点表与 7→N 项回归清单。
6. reviewer/verifier 各跑一轮（至少：静态 + 双主题 live + token 回归 + 截图）。

### R6. 切换皮肤 / 恢复 bloom / 回默认

```powershell
$env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\activate_skin.py nightcord-at-25   # 切到本皮肤
$env:DSH_GUI_URL='http://127.0.0.1:<port>'; python tools\activate_skin.py null              # 回官方默认
```
- bloom 主题：`dsh-bloom-theme` 是 DSH profile bundle，本机已 disabled；**不要擅自启用**（会和本皮肤抢 token）。用户要求恢复时再动，且要重新验证。
- 截图前确认 GUI 主题是预期值：`tools/gui_theme.py` 或看 `body[data-ds-dark-theme]` / `data-ds-theme-source`。

### R7. DSH 升级后回归（必做）

DSH 升级会换宿主 DOM/CSS，皮肤**静默失效**（不报错、只是样式不再命中）。按 `docs/design-facts.md §P1.12` 的 **7 项**清单跑：

1. hero 底纹 + hero 25:00（空会话；`[data-content-phase='hero']`、`div:has(> span > [data-slot='conversation.hero.brand.mark'])`）
2. 头部 25:00（`[data-conversation-header-corner]`）
3. 输入卡底缘线 + focus（`[data-composer-card='true']`）
4. 用户轮 2px 信号条（`[data-message-bubble]`）
5. 成员点 + 行 hover（`[data-row-key^='session:']`）
6. shiki 前景 + 2 个逃逸舱 token（`--shiki-foreground`、`--dsw-alias-hovercard-bg`、`--dsw-alias-toast-action`）
7. 代码块 banner 文字/图标 + shiki 9 色（`[data-code-block-banner='true']`）

另检：`:has()` 支持（Chromium ≥105）、宿主主题切换路径、`data-*` 锚点是否改名（先查改名，不要靠猜类名；不写 `[class*=]`）。
升级后先重跑 `check_skin`/`test_skin`/`gen --check`，再 live 逐项。

---

## 8. 验证与验收（工具 / 命令 / 判据）

> **发布前先跑完整性巡检**（一次覆盖静态契约 / 分发物清单 / manifest / 资产 / 预览规格 /
> 凭据泄漏 / 部署一致 / 文档数字 / 交付文档 / 两个分发包 / git 干净，共 31 项，失败即终止）：
> `python tools/release.py check`

> **要推送到远端**看 `docs/git-push.md`；**要看项目全貌与各阶段结论**看 `docs/task-report.md`。


### 8.1 工具一览（`tools/`）

| 脚本 | 用途 | 关键参数 |
|---|---|---|
| `check_skin.py` | 静态契约校验：manifest / 335 白名单 / URL / preview 成对 / 双主题块 / 计数 | `--skin skin`、`--tokens <json>`、`--expected-id` |
| `test_skin.py` | 本地聚合测试（32 断言）：调 check_skin + gen --check + 目录/资产/preview/规则数/!important 等 | 无参数 |
| `gen_skin_css.py` | 由 `docs/token-map.json` 生成 `skin/skin.css`（双块） | `--check`（字节自检）、`--out`、`--map` |
| `dump_tokens.py` | 导出 GUI 里 `--dsw-*` 的 computed 快照；可对比基线出残留清单 | `--theme dark\|light`、`--out`、`--baseline`、`--diff A B`、`--fail-missing` |
| `classify_residual.py` | 把 residual.json 分类（颜色语义残留必须 0） | `<residual.json>` |
| `gui_auth.py` | 现算 GUI 会话 cookie（被所有 GUI 工具 import） | `[base_url]` |
| `gui_shot.py` | 单屏 1440×900 截图（可 `--theme`） | `<out.png>`、`--url`、`--theme` |
| `gui_theme.py` | 宿主明暗切换 helper（设置 UI：账号菜单→设置→通用设置→外观） | 被其他脚本 import |
| `capture_screens.py` | 8 屏验收截图（1440×900） | `--iter`、`--only` |
| `capture_preview.py` | 4 张商店预览（明暗 × 空态/长对话） | `--only empty\|long\|both` |
| `release.py` | 发布流水线：巡检 / 打包 / 安装 / 校验 | `check`、`pack [--ref <git-ref>]`、`install [--zip <path>]`、`verify`、`all` |
| `sign_provenance.py` | 生成 `skin/dsh-market.provenance.json`（改 hooks/manifest 后**必跑**） | 无参数 |
| `accept_p9.py` | P9 两轮验收（显示与位置 / 回归），22 项 | 需 `DSH_GUI_URL` |
| `accept_v040.py` | v0.4.0 分发版实机验收（装 → 核 → 装回自用版），21 项 | 需 `DSH_GUI_URL` |
| `activate_skin.py` | 切换 active 皮肤（POST API） | `nightcord-at-25` / `null` |
| `asar_extract.py` | 只读解析 Electron `app.asar`（查宿主 token/源码） | `<asar> list/read …` |
| `scan_default_colors.py` / `scan_offpalette.py` | 截图默认蓝/离色扫描（P0 遗留） | `<png>` |

> `tools/probe_*.py`、`tools/_p1_recon*.py` 是 P0/P1 期的一次性调研脚本（查 Discord/25ji 截图、DOM 锚点），不是日常工具，可忽略。

### 8.2 一键检查（确定性）

```powershell
cd D:\remove\dsh-nightcord-skin
python tools\check_skin.py --skin skin      # exit 0 = PASS；预期 4 条 WARN（见下）
python tools\test_skin.py                   # 32 通过 / 0 失败
python tools\gen_skin_css.py --check        # PASS：双块 139×2，字节可复现
```

**预期 WARN（不是错误）**：`check_skin` 会报 4 条：
1. `skin/assets/1 个白名单资产：['empty-sekai.svg']`
2. `skin/preview/4 张白名单图：['dark-empty.jpg','dark-long.jpg','light-empty.jpg','light-long.jpg']`
3. `patches.css: 声明白名单外 token --dsw-alias-hovercard-bg（L3 逃逸舱，允许）`
4. `patches.css: 声明白名单外 token --dsw-alias-toast-action（同上）`

### 8.3 GUI / 双主题验证（需 DSH 在跑）

```powershell
$env:DSH_GUI_URL='http://127.0.0.1:<port>'
python tools\dump_tokens.py --theme dark  --out shots\tokens-check-dark.json  --baseline shots\tokens-baseline-default.json
python tools\dump_tokens.py --theme light --out shots\tokens-check-light.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py shots\tokens-check-dark.residual.json
python tools\classify_residual.py shots\tokens-check-light.residual.json
python tools\gui_shot.py shots\_dark.png --theme dark
python tools\gui_shot.py shots\_light.png --theme light
```

期望（P2 验收基线）：
- 两份快照均 **body 335 / 官方缺失 0 / 颜色语义残留 0**（dark 与 light 的 alias 值不同是正常的：dark `bg-base #07050C`，light `#F5F5F9`）。
- dark：`html colorScheme=dark`、`body[data-ds-dark-theme]` 存在；light：`colorScheme=light`、无该 attr。
- 皮肤归属 console error 0（旧 PPTX 会话的宿主 `/api/present.open` 500 不算，见 §9-7）。

### 8.4 部署一致性

```powershell
$dep="$env:USERPROFILE\.dsh\skins\nightcord-at-25"; $repo="$PWD\skin"
$filesA = Get-ChildItem $repo -Recurse -File
$bad = 0
foreach ($f in $filesA) {
  $rel = $f.FullName.Substring($repo.Length+1)
  $d = Join-Path $dep $rel
  if (-not (Test-Path $d) -or (Get-FileHash $f.FullName -Algorithm SHA256).Hash -ne (Get-FileHash $d -Algorithm SHA256).Hash) { $bad++; "MISMATCH $rel" }
}
"deployed=$((Get-ChildItem $dep -Recurse -File).Count) repo=$($filesA.Count) mismatches=$bad"
```
基线：**10 = 10，mismatches=0**。

### 8.5 验收证据标准（P0/P1/P2 一直沿用）

- 每个非 token 设计值都能回指 `docs/design-facts.md`（P1 起按 §P1.7 / §P2.5 总表）。
- 双主题 token 回归（335/0/0，颜色语义残留 0）；WCAG 正文 ≥4.5、UI ≥3（light 浮层 4 条 token 模型伪报要用真 DOM 校正，见 `docs/reviews/verifier-p2-final.md`）。
- 每屏 1440×900 截图 + computed 数字；部署 10 文件 SHA 全同；皮肤归属 console 0。
- 评审/验收结论回写 `docs/reviews/`，并在 `PROGRESS.md` 记 commit 与数字；不接受「看着差不多」。

---

## 9. 已知风险与坑（按重要性）

1. **宿主内部锚点不是契约**：`[data-content-phase='hero']`、`:has()` 组合、`[data-conversation-header-corner]`、`[data-composer-card='true']`、`[data-message-bubble]`、`[data-row-key^='session:']`、`[data-code-block-banner='true']` 都是 live 实测的官方 DOM 细节，**不在 skin-center semantic 契约枚举**里。DSH 升级可能静默失效 → 每次升级按 §7-R7 的 7 项回归。
2. **`:has()` 需 Chromium 105+**：旧内核下降级为「hero 25:00 不出现、hero 页 header 时钟可能重叠」；不破坏布局。
3. **`transition` 是整体替换（N9）**：patches 里任何 `transition` 规则命中宿主元素会覆盖宿主同名属性（含 `var(--ds-transition-*)`）。最终作用面 = 会话行 + `[data-composer-card='true'] button`（4 个），`[role='menuitem']` 不要加；`[data-dsh-bottom-toggle]` 必须保持宿主 `background/color .3s cubic-bezier(.4,0,.2,1)`。不要恢复全局 `body button`。
4. **live 里皮肤样式表被注入两份**（一份带 `data-dsh-skin-link`、一份不带）：用 CSSOM 做探针/删规则时必须两份都处理，否则 computed 不变会得出错误结论。
5. **`color-scheme` 不要 `!important`**（会压过宿主 html inline；浅色主题会坏）。
6. **代码块 banner 依赖 `data-code-block-banner`**：light 下宿主原本用 label-secondary（2.13:1）不可读，靠 patches 第 25 节钉亮；若该属性被宿主改名，banner 会回退到低对比度（不破坏布局）→ 升级回归第 7 项。
7. **宿主内容侧 console 噪声**：打开旧 PPTX 工作流会话时，宿主 `/api/present.open` 会 500×3（源 PPTX 已不在磁盘），两主题相同、`pageerror 0`；皮肤是纯 CSS，不发起网络请求。验收时把「皮肤归属 console」与「环境噪声」分开记。
8. **preview 隐私**：现有 4 张商店图侧栏含真实会话标题，长对话含内部路径（`D:\remove\...`）与模型自述（`git/index.lock` 一句）。对外发布/上架前应裁剪或模糊侧栏；这是**用户级决定**，不要擅自改图。
9. **GUI 端口每次变 / 每个 shell 命令是新进程**：`$env:DSH_GUI_URL` 必须和命令写在同一行；Playwright 只有 Python 版；无 cookie 凭据则 GUI 验证不可用。
10. **部署 ≠ 重启**：`sync.ps1` 只复制文件；皮肤中心读磁盘，刷新页面/重开页面即可；不要改 `cordis.patch.yml`、不要重装插件。
11. **不要手改 `skin/skin.css`**：`gen --check` 会抓字节差异；改 token 请走 `docs/token-map.json`。
12. **token 白名单源文件在仓库外**：`D:\remove\_upstream\dsh-skins\contracts\official-tokens-v1.json`（335 条）；`check_skin`/`gen` 会按候选路径找，找不到时可用 `--tokens` 或环境变量 `DSH_OFFICIAL_TOKENS` 指向已安装 skin-center 的 `contracts/`。
13. **两处 token 文档要同步**：`token-map.md`（人读）与 `token-map.json`（机器）；gen 只读 json，评审看 md。改一处必须同步另一处。
14. **`dsh-bloom-theme` 保持禁用**：它和本皮肤抢 token；用户要求恢复时再动。
15. **旧文档别当现状**：`docs/HANDOFF-P1.md`、`docs/NEW-SESSION-PROMPT-P1.md` 是 P1 暂停点快照；现状以本文件 + `PROGRESS.md` + git log 为准。

---

## 10. Git 与里程碑

- 仓库独立 git（`D:\remove\dsh-nightcord-skin`，main），提交信息用 conventional 风格：`feat(skin):` / `fix(skin):` / `docs(facts):` / `docs(skin):` / `docs(review):` / `docs(verify):` / `docs(p1|p2):` 等。
- 写作时 HEAD `75eae03`（P2 收口；之后新增文档提交会前进，以 `git log -1` 为准）；tag：`p0-v0.1.0`、`p2-v0.2.0`。（P1 没有单独 tag。）
- 关键 commit 链（P2）：`5bd90aa` v2.5+token-map v2.0 → `e6fd48f` v2.5.1 拍板 → `fb4548a` tooling 双块 → `23b9e57` skin 双主题 → `05470fc` banner 修正 → `c8d10a4` v2.5.2 → `fd1a52c` preview+manifest 0.2.0 → `f1b2a2f` README/NOTICE → `b3d7b03` review → `14a19fc` verify → `75eae03` 验收报告/PROGRESS 定稿。
- 改完代码/文档请提交，并在 `PROGRESS.md` 流水里记：改了什么、commit hash、验证数字。不要 amend 已存在历史（评审结论绑定具体 hash）。

---

## 11. 仓库外依赖与分发边界（换 harness 先看这段）

| 位置 | 内容 | 是否随仓库/分发 | 说明 |
|---|---|---|---|
| `D:\remove\.team\` | 团队过程证据：architect 设计/公式、builder 截图/矩阵、reviewer/verifier 探针与报告 | **否**（不入 git） | 迁移到另一台机器时可能丢失；关键结论已回写 `docs/reviews/` 与验收报告。WCAG 脚本在 `.team\verifier\tools\check_contrast.py`，如缺失需自写。 |
| `D:\remove\_upstream\dsh-skins` | skin-center 源码克隆（BSD-3；`contracts/official-tokens-v1.json` 335 白名单、schema、65 套内置皮肤参考） | **否** | 335 白名单与 manifest schema 的出处；`check_skin`/`gen_skin_css` 优先从这里读。 |
| `%USERPROFILE%\.dsh\` | DSH home：凭据、profile、已装插件、`skins/nightcord-at-25`、`skin-center-active.json` | **否** | GUI 认证与部署目标；secret 绝不写进仓库/报告。 |
| `D:\dsh\resources\app.asar` | DSH 桌面程序（0.2.2-rc.5） | **否** | 只读；可 `tools/asar_extract.py` 查宿主源码，不改。 |
| `refs/`（仓库内，gitignore） | 内部参考图（Discord 截图、PJSK 截帧）与说明 | **不进 git、不进分发** | 只作内部分析；`skin/` 不含任何官方素材。 |
| `shots/` | 验收截图 + token 快照 + JSON（66 文件） | **进 git，但不随皮肤分发** | 评审证据；发布工坊前确认不带 `shots/`。 |
| `docs/research-prompts.md` | 外部资料搜集提示词（PJSK「Nightcord」UI 画面考古） | **当前未跟踪**（`git status` 可见） | 不是交付物；若接手要做 P3/资料补充可用，是否入库由用户定。 |

分发物只有 `skin/` 目录（10 文件）。上架工坊/公开发布流程（provenance、外部账号）由用户决定；`refs/`、`shots/`、`.team/`、`docs/` 一律不进分发。

---

## 12. 换一个 harness 接手时的自检清单（第一天）

1. 读：本文件 → `README.zh.md` → `PROGRESS.md` → `docs/design-facts.md`（至少 §P1.12 / §P2）→ `docs/token-map.md §0`。
2. 确认环境：
   ```powershell
   cd D:\remove\dsh-nightcord-skin
   git log -1 --oneline; git status --short; git tag
   python --version; node --version
   Test-Path "$env:USERPROFILE\.dsh\.credentials.yaml"
   Test-Path "D:\remove\_upstream\dsh-skins\contracts\official-tokens-v1.json"
   Test-Path "$env:USERPROFILE\.dsh\skins\nightcord-at-25\skin.json"
   ```
3. 跑静态基线：`check_skin` / `test_skin` / `gen --check`（期望 PASS；4 条已知 WARN）。
4. 确认 active + 部署一致性（§8.4；期望 10/10、mismatch 0；API active=`nightcord-at-25`）。
5. 拿到 DSH GUI URL（运行时提示 / 地址栏；本次 `http://127.0.0.1:60323`），验证：
   ```powershell
   $env:DSH_GUI_URL='http://127.0.0.1:60323'; python tools\gui_shot.py shots\_hello.png
   ```
   输出应含 `skin='nightcord-at-25'`、dark；若失败，先查端口/凭据，不要改皮肤代码。
6. 只有在以上都绿之后才动手改 CSS/token；按 §7 recipes 与 §8 验收，改完 `sync.ps1` + 截图 + commit。
7. 若 GUI 不可用：仍可做纯静态修改（token-map → gen → check_skin/test_skin），但**不要声称视觉验收通过**；在 commit/汇报里明确「未做 live 验证」。

---

## 13. 未完成 / 可选后续

- **P3 独立复审（未做）**：P3（官方色板重铸 + 母题层）已实现并通过静态 32/32 + 双主题 live computed 核对，
  但**没有 reviewer / verifier 双轮独立验收**（P0–P2 都有）。若要按既有纪律收口，应补：
  `docs/reviews/review-p3.md` 与 `docs/reviews/verifier-p3-final.md`（A–J 口径同 P2）。
  P3 依据与全部数值在 `docs/design-facts.md §P3`，机器源 `docs/token-map.json` v3.0，
  可复现脚本 `tools/gen_token_map_p3.py`（`--report` 出 WCAG 表）。
- **P4 侧栏字标（已实现，v0.3.1）**：宿主「DeepSeek HARNESS」是 `<svg>` 矢量图（无文本节点），
  皮肤用 `body [data-slot='sidebar.brand.name'] > svg{display:none}` + `::after{content:'nightcord'}` 在原位生成纯文本；
  依赖槽位 `data-slot='sidebar.brand.name'`（官方语义槽，非哈希类名），宿主若改槽位名则字标会退回宿主原字标（无报错）。
- **P5 三日月图标与官方标题（已实现，v0.4.0）**：自绘资产 `skin/assets/nightcord-moon.svg`；patches §32 把两处鲸鱼标（`data-slot='sidebar.brand.mark'` / `data-slot='conversation.hero.brand.mark'`）用 mask 换成三日月（颜色 currentColor 随主题）；§33 隐藏原标题组；§19 的 hero 文案改为官方标题原文「25時、ナイトコードで」（P1 的 hero 25:00 作废）。依赖槽位同上，宿主改名则退回原图标/原标题（无报错）。
- **P9 三色点一键换肤（已实现，v0.5.0）**：标题栏三色点升级为真按钮，点击在宿主暗/亮之间切换（`hooks.mjs` → describe 取 `ui-theme` revision → mutate 写 `preference`；宿主自动重绘）。像素仍由 CSS 画、几何与原装饰同位（零位移），命中区外扩到 39×21，可访问名随当前外观更新。宿主架构下纯 CSS 做不到（证据 `docs/design-facts.md §P9.1`）。改动 `skin.json`/`hooks.mjs`/`patches.css` 后必须跑 `python tools/sign_provenance.py` 重签，否则宿主判 tampered → hooks 被拒（静态部分照常加载）。
- **P3 做不了的官方特征**（已登记 `design-facts §P3.8`）：标题栏斜切标志、「昨日 15:51」相对时间戳、
  40px 圆头像 + 青色在线点、行尾线框麦克风、六边形通话浮层、官方日文文案——均为宿主结构/文案决定，纯 CSS 不可达。
- **P4（可选，未启动）**：让 light 主题连代码块/浮层也变浅——需要重开 P1「语法色不映射」的决定，自造 9 色 light 语法盘，且会改 token-map 例外清单；属设计级变更，需用户拍板。（原写作时记作「P3（可选）」，因 P3 已被本次「官方色板 + 母题层」占用而改名为 P4。）
- **上架工坊 / 公开发布**（可选）：需要 provenance 流程与外部账号（用户侧）；发布前必须排除 `refs/`、`shots/`、`.team/`，并处理 preview 隐私（§9-8）。
- **preview 隐私裁剪**：把 4 张商店图侧栏真实会话标题、长对话内部路径裁掉/模糊；需要用户确认风格后重拍或后处理。
- **代码块「全浅」方案 A'**：见 `docs/design-facts.md §P2.7-4` 备选，不建议在无用户拍板时做。
- **`docs/research-prompts.md`**：一份给外部联网研究模型用的「Nightcord 官方画面考古」提示词（找官方 UI 截图做未来设计依据），当前未入库，是否采用由用户定。

---

## 14. 速查

### 14.1 文件速查

| 想知道 | 看 |
|---|---|
| 某个颜色/尺寸/透明度/时长的依据 | `docs/design-facts.md`（§1 色板、§P1.7/§P2.5 总表） |
| 某个 token 的 light/dark 值和角色 | `docs/token-map.md` §0 / 各 A–F 表；机器版 `docs/token-map.json` |
| 某个 patch 为什么存在 | `skin/patches.css` 对应编号节注释（1–25）+ `design-facts §P1/§P2.5` |
| 宿主怎么加载/scope/token 克隆 | `docs/skin-center-notes.md` |
| 为什么某阶段这样决定 | `PROGRESS.md` §一 决策表 + §五 流水 |
| 验收数字/证据 | `docs/*-acceptance*.md`、`docs/reviews/`、`shots/` |
| 当前 active/皮肤目录 | `~/.dsh/skin-center-active.json`、`~/.dsh/skins/nightcord-at-25/` |

### 14.2 常用命令

```powershell
cd D:\remove\dsh-nightcord-skin

# 静态
python tools\check_skin.py --skin skin
python tools\test_skin.py
python tools\gen_skin_css.py --check
python tools\gen_skin_css.py                     # 重生成 skin.css（先改 token-map.json）

# 部署（开发期快速同步）
pwsh -NoProfile -File sync.ps1                   # = check_skin + robocopy /MIR
# 发布（打包 + 安装 + 校验；推荐用这个）
python tools/release.py all                          # check(21 项) → pack(dist/*.zip) → install → verify
python tools/release.py check | pack | install | verify  # 也可分步
#   install 语义 = DSH 社区皮肤的官方安装形态：把普通目录放进 $DSH_HOME/skins/<id>/
#   （无安装命令、无需重启；刷新页面即收录）；旧版本自动备份到 ~/.dsh/backups/
pwsh -NoProfile -File sync.ps1 -DryRun           # 只列将复制/删除项

# GUI（先设 URL，且与命令同一进程）
$env:DSH_GUI_URL='http://127.0.0.1:<port>'
python tools\gui_shot.py shots\_shot.png [--theme dark|light]
python tools\capture_screens.py --iter p2check
python tools\capture_preview.py
python tools\dump_tokens.py --theme dark --out shots\tokens-x-dark.json --baseline shots\tokens-baseline-default.json
python tools\dump_tokens.py --theme light --out shots\tokens-x-light.json
python tools\classify_residual.py shots\tokens-x-dark.residual.json
python tools\activate_skin.py nightcord-at-25
```

### 14.3 找不到 GUI 端口时（换 harness 用）

```powershell
# 枚举本机监听端口，探测皮肤中心 API（GET 不需要 cookie）
$ports = Get-NetTCPConnection -LocalAddress 127.0.0.1 -State Listen -ErrorAction SilentlyContinue |
         Select-Object -ExpandProperty LocalPort -Unique
foreach ($p in $ports) {
  try {
    $r = Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$p/api/skin-center/v2/active" -TimeoutSec 2
    if ($r.StatusCode -eq 200) { "FOUND http://127.0.0.1:$p  $($r.Content)" }
  } catch { }
}
```
多开 DSH 时会命中多个端口；用「皮肤中心 API + `~/.dsh/.credentials.yaml` 能生成 cookie」两个条件确认是同一个 DSH 实例。

### 14.4 关键数字基线（P2 验收，改完应对齐）

| 项 | 基线 |
|---|---|
| skin.css | 278 声明 = 139 light + 139 dark；13,919 B（`gen --check` 字节可复现） |
| patches.css | 67 规则 / 33 节 / dark 覆盖 15 / `!important` 4 / `[class*=]` 0 / 3 逃逸舱 token（新增 `--dsw-font-family`） |
| token 回归 | dark & light 均 body 335 / 官方缺失 0 / 颜色语义残留 0 |
| WCAG | dark required 38/38；light 校正后 required fail 0；hero 25:00 light 5.23 |
| preview | 4 张 1440×900 RGB，210.2–395.3 KB（P8 重拍，四张互不相同）；manifest 只引用空态一对 |
| 部署 | repo ↔ `~/.dsh/skins/nightcord-at-25` 10 文件 SHA256 全同 |
| console | 皮肤归属 error 0（宿主 present.open 500 是环境噪声） |
| test | check_skin PASS（4 WARN）；test_skin 32/32；gen --check PASS |

---

**交接原则一句话**：**先读文档与 git 历史，再跑静态基线，最后才动 CSS；任何数值先回指 `design-facts`，改 token 只走 `token-map.json → gen_skin_css.py`，验收必须双主题 + 数字 + 截图，不许「看着差不多」。**

