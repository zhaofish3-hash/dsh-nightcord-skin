# PLUGIN-HANDOFF · 把 Nightcord 皮肤做成独立 DSH 插件（v1.0.0）

> **读者**：WorkBuddy（另一个 harness），不是 DSH。本文不假设你了解 DSH 任何内部概念。
> **目标**：在 `D:\remove\dsh-nightcord-skin` 下新建 `plugin/`，产出一个能被 DSH「添加插件」安装的 bundle，独立版本线 **1.0.0**。
> **依据**：可行性报告 v1.0（本地知识库，2026-12-03）+ 本文作者在本机的实测复核。报告里有一处施工量判断被实测推翻，见 §2.3；报告没写的一条坑见 §2.4。
> **边界**：不改 `skin/`（那是皮肤中心那条产品线，v0.5.1 现役）、不改 DSH 程序目录、不动 `dist/` 现有 zip。
> **一句话**：你要交付的是**一个新插件包**，不是把 `nightcord-at-25-v0.4.1.zip` 改后缀。

---

## 0. 一页速览

| 项 | 结论 |
|---|---|
| 产物 | `plugin/` 目录（package.json + cordis.patch.yml + index.js + client.js + locale + icon + docs） |
| 换肤手段 | 139 个 token 走宿主 API `ctx.theme.overrideTokens`；结构补丁 CSS 由插件自己插 `<style>` |
| token 来源 | `docs/token-map.json` 的 139 条（`{light, dark}`），**构建期**生成进 `client.js` |
| 缺口处理 | **不需要烘焙**。实测皮肤中心对这套皮肤实际派生 0 条，插件只覆盖 139 条即与现状一致（§2.3） |
| 额外必做 | `patches.css` 里 5 处 `url(assets/…)` 构建期转 `data:`（§2.4），不做则空态底纹丢失 |
| 加载器 compat | **必须自带 4 条**（`#root` 透明、`--shiki-background` 在 body 重算、body 底色透明、body 文字色明暗两值）。插件不经过皮肤中心加载器，没有这些就是「token 都对、画布和代码块不对」（§2.5） |
| 结构锚点 | `data-dsh-surface` 是**皮肤中心盖章的**，宿主没有。插件要自己给 `[data-slot='sidebar']` 补一个 `data-dsh-surface="sidebar"`，否则三色点母题和按钮让位规则全失效（§2.6） |
| 已验证到哪 | v1.4 的 CSS/token 预演与真装已过（§2.8/§2.9）；v1.5 的静态门禁与 6/6 运行时 mock 已过。未验：v1.5 真装重启持久化、5 屏人工审计 |
| v1.5 运行时加固 | 按钮增加私有所有权标记，清理不误删皮肤中心同名按钮；挂载失败逆序回滚；侧栏观察覆盖晚挂载、整块替换与语义属性变化；冲突闸门挂载失败可重试 |
| 自动化运行时测试 | `node --test tools/test_plugin_runtime.mjs`：6 个场景覆盖晚挂载、替换、冲突让位/接管、外来按钮、失败回滚；零第三方依赖 |
| 装法 | 用户手点：设置 → 插件 → 添加插件 → 选 `plugin/` 目录 → 启用 → 完全重启 DSH。**仍然不能双击 zip** |
| 和皮肤中心 | 二选一。检测到 `html[data-dsh-skin]` 有值就整体让位，只留一行 console 提示 |
| 会失去 | 皮肤库、预览图试穿、一键热切换；换肤变成「启用/禁用插件」 |
| 工作量 | 0.5 人日量级（比报告少，因为砍掉了烘焙） |

### 0.1 v1.5 收口优化：改进点、步骤与风险控制

**主要改进点**

1. **按钮所有权明确化**：插件按钮增加私有标记，避免冲突切换时误删皮肤中心 hooks 的同名按钮。
2. **失败回滚**：token、style、toggle 逐步注册，任一步失败都逆序清理；清理函数幂等。
3. **观察器韧性**：覆盖侧栏晚挂载、整块替换和语义属性后补；body 缺失时退到 documentElement。
4. **构建防线**：远程 URL 检测忽略大小写与引号/空白；花括号配平排除注释和字符串；运行时必要标记缺失直接构建失败。
5. **自动化契约测试**：Node 内置 `test` / `vm` 模拟宿主，不依赖 DSH GUI 或第三方包。

**执行步骤**

1. 修改 `plugin/src/runtime.js`，保持 `skin/` 与宿主目录不变。
2. 强化 `tools/build_plugin.py`，重新生成 `plugin/client.js`。
3. 更新中英文插件描述，明确“只开一个主题插件”。
4. 新增 `tools/test_plugin_runtime.mjs`，覆盖 6 个关键运行时场景。
5. 依次执行 A1–A8 静态检查，再补 D2 重启与 C1 五屏人工验收。

**风险控制**

- 不修改 `skin/`、DSH 程序目录、profile 配置和现有 `dist/` zip。
- 运行时测试只验证插件自身契约，不替代真机 GUI 验收。
- Bloom 等无通用活动标记的主题插件无法自动检测，继续采用“同时只开一个”的产品约束。
- 若真机重启或五屏审计失败，以具体页面/控制台证据回退到 v1.4 运行时，不修改视觉资产。

---

## 1. 你的环境与权限假设

- 同一台 Windows 机器，能读写 `D:\remove\dsh-nightcord-skin`、能跑 `python` 与 `pwsh`。
- **不需要** DSH 的知识库、skill、MCP 工具或 `plugin_manager`；本文把要用的宿主 API 全部抄成签名。
- **不能**点 GUI 的话也没关系：安装这一步必须人来做，你只管把目录交出来 + 给验收步骤。
- 写作约定：UTF-8 无 BOM、LF 换行；注释用中文；文件头标注「生成物 / 手写」。

用的工具链（本机实测可用）：

| 工具 | 路径 / 版本 | 用途 |
|---|---|---|
| python | PATH 上的 `python`（3.14.4） | 构建脚本、token 复核 |
| node | 24.x（PATH） | `node --check` 语法门 |
| git | 仓库 `D:\remove\dsh-nightcord-skin`，当前分支 `dev` | 提交 |

---

## 2. 事实基线（本机实测，2026-12-03）

### 2.1 版本与路径

| 事实 | 值 / 位置 |
|---|---|
| 宿主 | DeepSeek Harness desktop profile，主题插件 `@deepseek-ai/dsh-client-ui-theme@0.2.2-rc.5` |
| 皮肤中心 | `@linxin666/dsh-client-ui-skin-center@0.4.22`，装于 `C:\Users\86136\.dsh\profiles\desktop\node_modules\…` |
| 皮肤源 | 仓库 `skin/`（`skin.json` 0.5.1、`skin.css` 13,919 B、`patches.css` 32,923 B、`hooks.mjs`） |
| token 机读源 | `docs/token-map.json`（`tokens` = 139 条，每条 `{light, dark, role, source, section}`） |
| 主题运行时源码 | `D:\dsh\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-client-ui-theme\src\client\index.ts` |
| token 落点 | `…\@deepseek-ai\dsh-client-ui-layout\src\client\theme-presenter.ts`：token 以 **inline CSS 变量写到 `body`** |
| 现成参考插件 | `C:\Users\86136\.dsh\profiles\desktop\node_modules\dsh-bloom-theme\lib\client.js`（真在用 `overrideTokens` + `theme/change`） |
| bundle 模板 | `D:\dsh\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-agent-preset\skills\dsh-doc\templates\decoration\` |

### 2.2 换肤到底靠什么

宿主只有内置 `light / dark / system`，**没有「皮肤」这个类型**。第三方能用的只有两条通道：

1. **token 覆盖**：`ctx.theme.overrideTokens(source, tokens)` 叠一层 token，宿主把它连同当前主题的 token 一起 inline 写到 `body`。样式表里的常规声明压不过 inline（除 `!important`）。
2. **DOM/CSS 注入**：插件是普通客户端插件，可以 `ctx.effect` 里建 `<style>`，禁用时撤掉。

这两条加起来就能替代皮肤中心，代价是丢掉它的皮肤库/试穿/热切换。

### 2.3 ★ 修正：196 个缺口「派生」实际是 0 条

报告 §5.3 说皮肤中心会用 `color-mix` 从锚点派生未定义的 token，插件版要离线烘焙——**实测对这套皮肤不成立**：

- 官方 token 335 条，`skin.css` 声明 139 条，缺 196 条。
- `css-safety.js` 的 `deriveFallbackTokens()` 先过 `EXCLUDED` 角色词（`mask|shadow|button|state|error|warning|success|danger|info|caution|brand|scrollbar|foreground|inverted|dimmed|-font-|linear-|ease|duration|transition`），再按 5 个分组找锚点。
- 这 196 条里：**182 条命中排除词**，**14 条不属任何分组**，剩 0 条可派生。
- 服务端产物佐证：`GET /api/skin-center/v2/skins/nightcord-at-25/stylesheet` 返回 6 个规则块（scope reset / body 克隆 / dark 块 / 两条自动补丁），`body` 块正好 139 条声明，全文没有 `color-mix(in srgb…` 的派生声明。

**结论：不要做烘焙。** 插件覆盖同样的 139 条 + 同样的 patches + §2.5 的四条 compat，观感与现在一致（这是相对说法，不是逐字节等价；差异项见 §2.5 末）。将来若发现某个新面板露官方蓝紫，先往 `patches.css` 补一条，再谈派生。

自己复核一遍（期望输出 `139 196 0`）：

```python
import re, json
from pathlib import Path
lib = Path(r"C:\Users\86136\.dsh\profiles\desktop\node_modules\@linxin666\dsh-client-ui-skin-center\lib\css-safety.js").read_text(encoding="utf-8")
official = re.findall(r'"(--dsw-[a-z0-9-]+)"', re.search(r"const OFFICIAL_TOKENS = \[(.*?)\];", lib, re.S).group(1))
tokens = json.loads(Path(r"D:\remove\dsh-nightcord-skin\docs\token-map.json").read_text(encoding="utf-8"))["tokens"]
defined = set(tokens)
EXCL = re.compile(r"(^|-)(mask|shadow|button|state|error|warning|success|danger|info|caution|brand|scrollbar|foreground|inverted|dimmed)(-|$)|-font-|linear-|ease|duration|transition")
GROUPS = [(r"-bg-", ["--dsw-alias-bg-layer-1", "--dsw-alias-bg-base"]), (r"-label-", ["--dsw-alias-label-primary"]),
          (r"-border-", ["--dsw-alias-border-l2", "--dsw-alias-border-l1"]), (r"-interactive-", ["--dsw-alias-bg-layer-1"]),
          (r"-specific-", ["--dsw-alias-bg-layer-1", "--dsw-alias-bg-base"])]
missing = [t for t in official if t not in defined]
derived = 0
for tok in missing:
    if EXCL.search(tok):
        continue
    group = next((a for p, a in GROUPS if re.search(p, tok)), None)
    if group and any(a in defined for a in group):
        derived += 1
print(len(defined), len(missing), derived)
```

### 2.4 ★ 报告没写：patches.css 的 assets 引用必须内联

`patches.css` 里有 5 处相对 URL：

```css
url(assets/empty-sekai.svg)   /* ×2 */
url(assets/nightcord-moon.svg) /* ×3 */
```

皮肤中心时代，样式表由 `…/skins/nightcord-at-25/stylesheet` 提供，相对路径自然解析到它的静态服务。插件版是页面内的 `<style>`，**没有基准 URL**，`assets/...` 会相对页面地址请求 → 404 → 空态底纹、月牙图标直接消失。

构建脚本必须把这两张 SVG 读成 base64 换成 `url("data:image/svg+xml;base64,…")`（SVG 合计约 17.8 KB，base64 后 ~24 KB，可接受）。做完断言：替换后不再出现 `url(assets/`。

> 未验证项：DSH 页面若带严格 CSP（`img-src` 不放 `data:`），data URL 会被拦。装完第一屏就看空态底纹在不在；不在就按 §11 处理，不要闷头改。

### 2.5 ★ 必补：皮肤中心加载器代劳的四条 compat

`transformSkinCss()` 除了 scoping，还做两件与皮肤内容无关的事：① 末尾**无条件追加两条**规则；② 把皮肤 `:root` 的**非 token 声明克隆到 body**。

实测证据：

- raw `skin/patches.css` 里 `[id="root"]` 0 处、`--shiki-background` 0 处；服务端 `/patches` 尾部正好有这两条。
- `skin/skin.css` 的 `:root` 里还有 `color: #2A2440; background-color: transparent;`，暗块里有 `color: #EDEAF7`。
- 活页面实测：宿主暗色下 `body` 底色是 `rgb(21,21,23)`；nightcord 模式下是 `rgba(0,0,0,0)`（就是被克隆的那条 `background-color`）。

所以插件 compat 是四条：

```css
/* 1. 加载器自动追加：让 #root 让出画布 */
[id="root"] { background: transparent; }
/* 2. 加载器自动追加：别名在 body 重算（:root 那层算的是 html，我们的 token 在 body） */
body { --shiki-background: var(--dsw-alias-markdown-code-block); }
/* 3. skin.css :root 的非 token 声明，加载器会克隆到 body */
body { color: #2A2440; background-color: transparent; }
/* 4. skin.css 暗色块的正文色 */
body[data-ds-dark-theme] { color: #EDEAF7; }
```

第 3、4 条**不要手抄这两个色值**：构建脚本从 `skin/skin.css` 的两个块里抽非 token 声明生成，改色自动跟随（§6）。

少一条的后果：

- 少 `#root` 透明 → 宿主铺的根背景盖住 `body::after` 画布，看着像「只换了字」。
- 少 `--shiki-background` → 宿主 `shiki.css` 在 `:root` 上写的别名在 html 层求值，我们的 token 只在 body，代码块停在宿主色。
- 少 body 底色透明 → 画布垫在宿主 `rgb(21,21,23)` 上，整体发暗。
- 少 body 文字色 → 没显式设色的继承文本落在宿主色上。

compat 放在 patches 之后（同属性后者赢）。验收 A5/C2 查。

**已知差异（目前无可观测症状）**：皮肤中心会把 139 个 token 在 `html` 上 reset 成 `initial`。实测宿主本来就把 token 定义在 body，两种模式下 `getComputedStyle(html)` 取这 139 个都是空串，所以这条差异暂时看不出；若将来出现滚动条槽或窗口四边露色，再补 `html { background: transparent }`。

### 2.6 ★ 结构锚点：`data-dsh-surface` 是皮肤中心盖的章

实测（**皮肤中心没在画皮肤时**）：`[data-dsh-surface]` 数量 **0**，`[data-pane]` **0**；但 `[data-slot]` 一应俱全（`root` / `sidebar` / `conversation.session.header` / `conversation.composer`…），`[data-window-drag='true']` 有 3 个，其中侧栏里那个在 `[data-slot='sidebar']` 内。

来源：皮肤中心 `lib/client.js` 的 `SEMANTIC_RULES_V1`（约 95–160 行），激活时按选择器给 shell 容器补 `data-dsh-surface`（root/sidebar/conversation/session-header/composer/details/overlay/settings）和 `data-dsh-part`、`data-pane`，停用皮肤时移除。

对插件的影响：

- `patches.css` 71 条规则里 **7 条**用到 `data-dsh-surface`；其中 3 条同时写了 `[data-slot]` / `[data-pane]` 兜底，**其余 4 条只认 surface**，全在三色点母题上：
  `body [data-dsh-surface='sidebar'] [data-window-drag='true']` 及其 `::after`、暗色 `::after`、`:has([data-nightcord-theme-toggle])` 让位。
- §5.3 的按钮锚点也用的是这个选择器——**不处理就永远挂不上按钮，`patches` 画的三色点母题也不会让位**（按钮和 CSS 点叠成双排）。

最小修法（推荐）：插件自己补一个章，命名与皮肤中心一致，`patches.css` 一行不改。

```js
/** 与皮肤中心 SEMANTIC_RULES_V1 对齐的最小集：patches.css 只吃 sidebar 这一个。 */
function stampSidebar() {
  const sidebar = document.querySelector("[data-slot='sidebar']");
  if (!sidebar) return null;
  if (!sidebar.hasAttribute('data-dsh-surface')) {
    sidebar.setAttribute('data-dsh-surface', 'sidebar');
    sidebar.setAttribute('data-nightcord-stamped', 'true');   // 只摘自己盖的章
  }
  return sidebar;
}
```

要点：侧栏会被 React 整块换掉，章跟着丢 → 每次补按钮前先盖章（挂在同一个观察器里）；停用时把带 `data-nightcord-stamped` 的章摘掉。

替代方案是把 `patches.css` 那 4 条选择器改成 `[data-slot='sidebar']`。不推荐：CSS 是皮肤线与插件线共用的资产，改它要动已经验收过的皮肤。

### 2.7 实测：与另一个主题插件同开（bloom 0.30.0，2026-12-03）

- 开关是热的：`set_bundle` 开/关都返回 `application: applied`，不用重启 DSH。
- bloom 默认变体 `mist`：`body.dataset.bloomVariant='mist'`，注入 5 张样式表（`dsh-bloom-theme/{bloom,components,glass,adaptive,switcher}.css`），`body` 底色从透明变成 `oklch(0.302 0.025 240)`（它自带背景图/渐变）。
- 它只用 `overrideTokens` 覆盖 **4 个** token（`--dsw-specific-sidebar-fill`、`--dsw-alias-bg-base`、`--dsw-alias-bg-layer-1`、`--dsw-alias-bg-layer-2`），其余颜色靠自己的 CSS。
- 与 nightcord 皮肤同开时：这 4 个内联 token 压过皮肤中心的 CSS → 侧栏/主区底变 bloom；`--dsw-alias-border-l1`、`--dsw-alias-label-primary` 仍是 nightcord；两套背景叠着画。抽查 5 个 token，**3 个归 bloom、2 个归 nightcord**（截图 `shots/bloom-after.png`）。
- **bloom 不设 `data-dsh-skin`，也不设 `data-dsh-custom-theme`** → §5.3 的属性闸门识别不到，冲突是静默的。
- 它有 15 套配色变体，全部复用同一份 5 张样式表、同一组 4 个 token，只换 accent 与混合比例；`localStorage['dsh-bloom-variant']` 是唯一开关，切换即时生效。也就是说混出来的颜色会随用户换变体而变，不是装完就固定。

结论：没有任何通用办法判断「另一个主题插件正在盖 token」。口径只能是**同时只开一个**，写进 DETAIL；可选兜底是认 bloom 自己的标记（只覆盖这一家，别当通用机制）：

```js
/** 兜底：bloom 不设 active 属性，只在 body 上留 variant。只认这一家。 */
function foreignThemeMarker() {
  return document.body?.dataset.bloomVariant ? 'dsh-bloom-theme' : null;
}
```

要接进运行时，把 `settle()` 的判断扩成 `foreignSkinActive() || foreignThemeMarker()`，让位逻辑直接复用。

### 2.8 预演：不装插件也验证过一次（2026-12-03）

在**没有皮肤中心、没有 bloom** 的干净宿主页面上，用 playwright 把 `plugin/client.js` 里的 `PATCHES_CSS` 和 139 个 token 直接注入页面（模拟 `overrideTokens` 与 `<style>`），再补上 §2.6 的章，测到：

| 检查 | 暗色 | 浅色 |
|---|---|---|
| `body` 的 139 个 inline token | 139 | 139 |
| `--dsw-alias-bg-base` | `#4F4869` | `#F5F5F9` |
| `--dsw-specific-sidebar-fill` | `#3E365A` | — |
| `body` 底色 | `rgba(0,0,0,0)` | `rgba(0,0,0,0)` |
| `body` 正文色 | `rgb(237,234,247)` = `#EDEAF7` | `rgb(42,36,64)` = `#2A2440` |
| `#root` 底色 | `rgba(0,0,0,0)` | — |
| `--shiki-background` | `#0D0817`（= markdown-code-block） | — |
| 注入的规则条数 | 76（patches 72 + compat 4） | — |
| 未盖章时 `::after` | `content: none` | — |
| 盖章后 `::after` | 出现（`content: ""`） | — |

与「皮肤中心 active」时的截图逐像素对比（同分辨率、同会话）：

- **主区 0 个像素差异**（阈值 8/255）；
- 整屏 0.02%（231 px），差异全在侧栏会话时间戳；
- 侧栏 0.09%。

也就是说：**token + patches + compat 四条 + surface 章，能在不加载皮肤中心的情况下复刻皮肤的主区渲染**。这份预演没有覆盖的部分：插件加载器契约、`overrideTokens` 的撤层、按钮点击、安装流程——那些必须等真装。

复现：仓库里已带 `tools/preview_plugin.py`，改完 `patches.css` / token 后先跑它，不用重装插件：

```powershell
python tools/preview_plugin.py --client plugin/client.js --url http://127.0.0.1:<端口>            # 暗色
python tools/preview_plugin.py --client plugin/client.js --url http://127.0.0.1:<端口> --scheme light
```

输出会打出 stamp 前/后的 `motifContent`（`none` → `""`）、`inlineTokens`、`rules`、`bodyBg`、`bodyColor`，截图落在 `shots/preview-<scheme>[-stamped].png`；末行 `[OK]` 表示三项自检都过。

### 2.9 真装验证（2026-12-03，desktop profile）

`install_bundle target=D:\remove\dsh-nightcord-skin\plugin` → `applied`、`1.0.0`、`warnings: []`，没有重启。

| 检查 | 实测 |
|---|---|
| 插件行 | 标题「25 时 · Nightcord 见」、中文描述、图标（宿主内联成 `data:` URL）、详情页带 preview 图；无「加载失败」 |
| 启用后 | inline token **139**、`<style>` **76** 条规则、`data-dsh-surface='sidebar'` 章在、按钮在 drag 行内、母题 `::after` = `none` |
| 值 | `--dsw-alias-bg-base` `#4F4869`；body 底色透明；正文 `#EDEAF7` |
| 点按钮 | `data-ds-theme-source` dark→light，`bgBase` `#F5F5F9`、正文 `#2A2440`；再点回 dark |
| 停用 | inline **0**、`<style>` 不存在、章撤、按钮撤、body 回宿主 `#151517`；同样热生效 |
| 控制台 | 无 pageerror |
| E1 让位 | 皮肤中心激活 `nightcord-at-25` 时：我们的 `<style>` 与章都不存在，inline 只剩皮肤中心的 1 个 `--dsw-skin-scrim`，Console 一行「插件让位」 |
| E1 接管 | 皮肤停用后自动接管：`<style>` 在、章在、inline **140**（139 + 皮肤中心遗留的 scrim） |

两条必须带进验收：

- **B2 的「≥139」是对的**：实测 140——皮肤中心停用时会留一个 `--dsw-skin-scrim` inline。断言 `== 139` 会误判。
- 皮肤激活时页面上仍有一个 `[data-nightcord-theme-toggle]` 按钮，那是**皮肤自己的 `hooks.mjs`**，不是插件。验收要认 `style[data-plugin-css]` 和 `[data-nightcord-stamped]`，别只看按钮在不在。

未验：D2（重启后仍生效，得真重启 DSH）、C1 的人工 5 屏审计（只截了首页明暗、详情页、让位/接管）。

---

## 3. 产物结构

```text
plugin/
  package.json            # bundle 清单：dsh.bundle.patch + dsh.client
  cordis.patch.yml        # insert 一行宿主 row
  index.js                # 宿主半：export function apply() {}（空实现）
  client.js               # 【生成物】token 表 + patches 字符串 + 运行时，勿手改
  src/runtime.js          # 【手写】客户端运行时片段（构建脚本拼接进 client.js）
  locale/zh.json          # meta.title / meta.description / meta.detail
  locale/en.json
  icon.svg                # 插件行图标（≤256 KiB，包内相对路径）
  LICENSE                 # 从 skin/LICENSE 原样复制（BSD-3-Clause）
  NOTICE                  # 从 skin/NOTICE 原样复制（含底座 observatory 的 BSD-3 原文）
  docs/DETAIL.md          # 详情页：正文必须只有一行图片
  docs/preview.svg        # 详情页图（640×300，自包含，无 text/script）

tools/build_plugin.py     # 构建脚本（新增）
tools/test_plugin_runtime.mjs  # 零依赖运行时契约测试（Node 内置 test/vm）
```

**不要**把 `skin/` 整个复制成 `plugin/skins/`（报告 §5.1 提过）。复制会多一份会漂移的真相；`client.js` 是生成物，源头就是仓库里的 `docs/token-map.json` 和 `skin/patches.css`。

---

## 4. 清单文件全文

### 4.1 `plugin/package.json`

```json
{
  "name": "dsh-skin-nightcord-at-25",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "license": "BSD-3-Clause",
  "description": "Nightcord at 25:00 color skin for the DSH Web UI (dual light/dark, one-click scheme toggle)",
  "exports": {
    ".": "./index.js",
    "./client": "./client.js",
    "./locale/*.json": "./locale/*.json",
    "./icon": "./icon.svg"
  },
  "files": [
    "index.js",
    "client.js",
    "cordis.patch.yml",
    "locale/*.json",
    "docs",
    "icon.svg",
    "LICENSE",
    "NOTICE"
  ],
  "dsh": {
    "bundle": { "patch": "./cordis.patch.yml" },
    "client": {
      "platform": "web",
      "immediately": true,
      "inject": ["@deepseek-ai/dsh-client-ui-theme"]
    }
  },
  "engines": { "dsh": ">=0.2.2-rc.5 <0.3.0-0" }
}
```

要点：

- `dsh.bundle.patch` 是「这是 bundle」的唯一标志，缺了插件行不会出现。
- `dsh.client.inject` 写**宿主客户端包名**（模块加载顺序），不是服务名；服务名在 `client.js` 的 `inject: ['theme']` 里。
- `immediately: true` 让客户端模块尽早装载，缩短首屏默认色的窗口，但消不掉（主题服务晚于首屏）。
- `files` 对「本地目录安装」不生效（安装是链接），但列全，方便以后打包。

### 4.2 `plugin/cordis.patch.yml`

```yaml
- insert:
    - id: nightcord-at-25
      name: dsh-skin-nightcord-at-25
```

`id` 是插件行 id，`name` 是包名；两者都别和已装的撞。

### 4.3 `plugin/index.js`

```js
/** 宿主半。本插件全部工作在浏览器侧，宿主侧不需要任何能力。 */
export function apply() {}
```

### 4.4 `plugin/locale/zh.json` / `en.json`

```json
{
  "meta": {
    "title": "25时·Nightcord见",
    "description": "把 DSH 界面换成「25時、ナイトコードで。」同人配色：暗色是凌晨的房间，浅色是同一间屋开了灯。标题栏三色点可一键切换明暗。与皮肤中心二选一；请勿同时启用其它主题插件（如 Bloom），否则颜色与背景会混叠。检测到其它皮肤激活时本插件整体让位。",
    "detail": "docs/DETAIL.md"
  }
}
```

```json
{
  "meta": {
    "title": "Nightcord at 25:00 skin",
    "description": "Recolors the DSH interface with the Nightcord at 25:00 fan palette: a dark 1 a.m. room and the same room with the lights on. The three title-bar dots toggle the scheme in one click. Use it instead of the skin center, and do not enable another theme plugin such as Bloom at the same time, or colors and backgrounds may mix. The plugin stands down while another skin is active.",
    "detail": "docs/DETAIL.md"
  }
}
```

- `meta.title` / `meta.description` 会显示在插件行和详情页；**写实际行为，别写模板话**。
- 英文按句首大写（`Nightcord at 25:00 skin`），不要每个词都大写。
- `meta.detail` 指向的路径必须存在；缺文件会显示「加载失败」而不是退回 README。

### 4.5 `plugin/docs/DETAIL.md`

正文**只能有一行图片**：

```markdown
![暗色与浅色两套界面并排，标题栏三颗夜标记圆点](preview.svg)
```

功能与用法写在 `meta.description` 里，不要在这里堆标题和安装说明。

### 4.6 `plugin/docs/preview.svg`

自包含 SVG，`width="640" height="300" viewBox="0 0 640 300"`；一个主要示例，边缘留 ~32 单位；不含 `<text>`、`<script>`、`<style>`、`foreignObject`、远程资源。画实际效果（比如左暗右亮两块面板 + 三色点），不要做假页面截图。

### 4.7 `plugin/icon.svg`

原创，正方形 viewBox（如 `0 0 64 64`），只用图形，≤256 KiB。别用官方 logo/立绘。

---

## 5. `client.js`：契约与运行时

### 5.1 加载器契约

客户端产物是一个脚本，向页面上的模块加载器注册一个「懒工厂」：

```js
window.__ModuleLoader__.load({
  id: '<包名>',            // 必须等于 package.json 的 name
  factory(require) {
    return { inject: ['theme'], apply(ctx) { /* 只在这里注册资源 */ } };
  },
});
```

规则：

- `factory` 里**不许有副作用**，只返回模块对象。
- `require` 只给宿主的模块表（`react` 等）；本插件零依赖，用不上。
- 别 `import`、别走 CDN、别自己找 UMD。
- `apply` 里注册的一切都用 `ctx.effect` / `ctx.on` 绑定，插件禁用或卸载时宿主自动执行清理。
- 不要替换根节点、不要往 `document.body` 再挂一个应用。

### 5.2 宿主 API（从本机源码抄的签名，别猜）

| API | 签名 | 要点 |
|---|---|---|
| `ctx.theme.overrideTokens` | `(source: string, tokens: Record<string, {light: string, dark: string}>) => () => void` | 每个 token **必须**给 `{light, dark}` 一对；给裸字符串会抛 `TypeError`（原文：`theme override "…" is a bare string — pass { light: …, dark: … }`）。返回 disposer，调用即撤层 |
| `ctx.theme.getTheme` | `() => ThemeSnapshot` | `snapshot.active.colorScheme` 是 `'light' \| 'dark'`；`snapshot.active.tokens` 是已折叠的 token；`preference` 可能是 `'system'` |
| `ctx.theme.setTheme` | `(id: 'light' \| 'dark' \| 'system') => void` | 只接受**已注册**的 theme id；会写服务端设置并立即 emit；未知 id 抛错 |
| `ctx.on` | `('theme/change', (snapshot) => void) => disposer` | 主题/注册表/系统配色变化都会发 |
| `ctx.effect` | `(fn: () => disposer, label?: string) => void` | 清理函数在插件卸载时执行 |

**坑**：别照搬 `skin/hooks.mjs`。那个文件跑在皮肤中心自己的 `x-org.linxin666.skin-center/v1alpha1` facade 里，用的是 `ctx.theme.get()` / `ctx.theme.subscribe()` / settings RPC——和宿主的客户端 API 不是一个东西，直接抄会全挂。

### 5.3 `plugin/src/runtime.js` 全文

这是一个**片段**（构建脚本负责包 `(function(){ 'use strict'; … })()` 并在前面注入 `PLUGIN_VERSION` / `TOKENS` / `PATCHES_CSS`），所以文件里不要自己加 IIFE。

```js
/* 手写运行时。构建脚本 tools/build_plugin.py 会把它拼进 plugin/client.js，
 * 并在作用域里提供 PLUGIN_VERSION / TOKENS / PATCHES_CSS。 */

const PLUGIN_ID = 'dsh-skin-nightcord-at-25';
const TOKEN_SOURCE = PLUGIN_ID;
const STYLE_MARK = 'nightcord-at-25/patches.css';
/* 皮肤中心激活时给 <html> 打 data-dsh-skin，未激活时 removeAttribute；
 * data-dsh-custom-theme 是同一套「自定义视觉」选择器里的另一个标记，一起盯。 */
const ACTIVE_VISUAL_ATTRS = ['data-dsh-skin', 'data-dsh-custom-theme'];
const SURFACE_ATTR = 'data-dsh-surface';
const STAMP_ATTR = 'data-nightcord-stamped';
const SIDEBAR_ROW = "[data-dsh-surface='sidebar'] [data-window-drag='true']";
const COLLAPSE_BUTTON = "[data-sidebar-toggle='true']";
const TOGGLE_ATTR = 'data-nightcord-theme-toggle';
/* 皮肤中心 hooks 也会创建同名按钮；这个私有标记只认插件自己创建的节点。 */
const OWN_TOGGLE_ATTR = 'data-nightcord-plugin-toggle';
const OWN_TOGGLE_SELECTOR = `[${OWN_TOGGLE_ATTR}]`;

/** 任何皮肤/自定义视觉正在画，就整体让位，避免双画布。 */
function foreignSkinActive() {
  const root = document.documentElement;
  return ACTIVE_VISUAL_ATTRS.some((name) => root.hasAttribute(name));
}

/** 皮肤中心给 shell 盖的章，插件自己补一个最小集（patches.css 的母题规则只认它）。 */
function stampSidebar() {
  const sidebar = document.querySelector("[data-slot='sidebar']");
  if (!sidebar) return null;
  if (!sidebar.hasAttribute(SURFACE_ATTR)) {
    sidebar.setAttribute(SURFACE_ATTR, 'sidebar');
    sidebar.setAttribute(STAMP_ATTR, 'true');   // 只摘自己盖的章
  }
  return sidebar;
}

/* ---------- 1. 139 个 token ---------- */
function mountTokens(ctx) {
  if (typeof ctx.theme?.overrideTokens !== 'function') {
    console.warn(`[${PLUGIN_ID}] 宿主没有 theme.overrideTokens，跳过 token 覆盖`);
    return () => {};
  }
  return ctx.theme.overrideTokens(TOKEN_SOURCE, TOKENS);
}

/* ---------- 2. patches.css + compat 四条（资产已内联） ---------- */
function mountStyle() {
  const style = document.createElement('style');
  style.setAttribute('data-plugin-css', STYLE_MARK);
  style.textContent = PATCHES_CSS;
  document.head.appendChild(style);
  return () => style.remove();
}

/* ---------- 3. 三色点：一键切明暗 ---------- */
function mountToggle(ctx) {
  const doc = document;
  const scheme = () => ctx.theme.getTheme().active.colorScheme;

  const sync = (button) => {
    const dark = scheme() === 'dark';
    button.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    button.title = dark ? '切换到浅色主题 (Switch to light)' : '切换到深色主题 (Switch to dark)';
    button.dataset.theme = scheme();
  };

  const onClick = (event) => {
    event.preventDefault();
    const next = scheme() === 'dark' ? 'light' : 'dark';
    try {
      ctx.theme.setTheme(next);
    } catch (error) {
      console.warn(`[${PLUGIN_ID}] 切换主题失败`, error);
    }
  };

  let observer = null;
  let offTheme = null;
  let cleaned = false;

  /* 只清理插件自己的按钮：皮肤中心 hooks 的同名按钮必须原样留下。 */
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (observer) observer.disconnect();
    if (typeof offTheme === 'function') offTheme();
    for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) {
      button.removeEventListener('click', onClick);
      button.remove();
    }
    for (const element of doc.querySelectorAll(`[${STAMP_ATTR}]`)) {
      element.removeAttribute(STAMP_ATTR);
      element.removeAttribute(SURFACE_ATTR);
    }
  };

  const place = () => {
    stampSidebar();                                          // 先盖章，锚点与母题规则都靠它
    const row = doc.querySelector(SIDEBAR_ROW);
    if (!row) return;                                       // 侧栏还没挂载，等下一次 DOM 变化
    /* 皮肤中心按钮可能先于我们出现；不重复创建，也不删除它。
     * 它撤掉后 body 观察器会再次调用 place()。 */
    if (doc.querySelector(`[${TOGGLE_ATTR}]`)) return;
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute(TOGGLE_ATTR, 'true');
    button.setAttribute(OWN_TOGGLE_ATTR, 'true');
    button.className = 'nightcord-theme-toggle';
    sync(button);
    button.addEventListener('click', onClick);
    const collapse = row.querySelector(COLLAPSE_BUTTON);
    if (collapse) row.insertBefore(button, collapse);
    else row.appendChild(button);
  };

  try {
    /* 观察整个 body（body 尚未出现时退到 documentElement）：侧栏可能晚挂载，
     * 也可能整块被替换；同时监听语义属性，避免锚点后补但无子节点变化。 */
    observer = new MutationObserver(() => {
      if (!doc.querySelector(OWN_TOGGLE_SELECTOR)) place();
    });
    observer.observe(doc.body || doc.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-slot', SURFACE_ATTR, 'data-window-drag'],
    });

    /* 不维护按钮集合：节点被 React 换掉后不会留下悬空引用；
     * 主题事件也只同步插件自己的按钮，不碰皮肤中心同名节点。 */
    offTheme = ctx.on('theme/change', () => {
      for (const button of doc.querySelectorAll(OWN_TOGGLE_SELECTOR)) sync(button);
    });

    place();
  } catch (error) {
    cleanup();
    throw error;
  }

  return cleanup;
}

/* ---------- 装配：任何一步失败都回滚已成功的资源 ---------- */
function mount(ctx) {
  const disposers = [];
  try {
    disposers.push(mountTokens(ctx));
    disposers.push(mountStyle());
    disposers.push(mountToggle(ctx));
  } catch (error) {
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (cleanupError) { console.warn(`[${PLUGIN_ID}] 回滚失败`, cleanupError); }
    }
    throw error;
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    for (let i = disposers.length - 1; i >= 0; i -= 1) {
      try { disposers[i](); } catch (error) { console.warn(`[${PLUGIN_ID}] 清理失败`, error); }
    }
  };
}

/* ---------- 入口 ---------- */
window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory() {
    return {
      inject: ['theme'],
      apply(ctx) {
        let unmount = null;

        /* 冲突闸门：皮肤中心激活时让位；它撤掉后自动接管。
         * 用属性观察而不是启动时判一次，是因为谁先加载不确定。 */
        let warned = false;
        const settle = () => {
          if (foreignSkinActive()) {
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
            if (!warned) {
              warned = true;
              console.warn(`[${PLUGIN_ID}] 其它皮肤/自定义视觉已激活，插件让位；请只启用一个主题插件`);
            }
            return;
          }
          warned = false;
          if (!unmount) {
            try {
              unmount = mount(ctx);
            } catch (error) {
              /* mount 已自行回滚；保留 unmount=null，下一次相关 DOM 变化可重试。 */
              console.warn(`[${PLUGIN_ID}] 挂载失败，已回滚`, error);
            }
          }
        };

        ctx.effect(() => {
          const observer = new MutationObserver(settle);
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ACTIVE_VISUAL_ATTRS,
          });
          settle();
          return () => {
            observer.disconnect();
            if (unmount) {
              const dispose = unmount;
              unmount = null;
              dispose();
            }
          };
        }, `${PLUGIN_ID}: 装配与冲突闸门`);
      },
    };
  },
});
```

三色点的样式（45 行）已经在 `patches.css` 的 §26b 里，按钮只要带上 `data-nightcord-theme-toggle` 就会被画成三颗点，并让宿主的 `::after` 装饰让位——**不要重复写一份 CSS**。

### 5.4 为什么这么写

- **token 走 API、不写 `:root`**：宿主把 token inline 写在 `body`，样式表压不过；走 API 还能在禁用时自动撤层。
- **patches 走 `<style>`，并带上 compat 四条 + 结构章**：插件没有静态资源服务；内联可保证「启用即生效、禁用即干净」。compat 见 §2.5、章见 §2.6，都不能省。
- **冲突闸门盯 `<html>` 的属性**：插件和皮肤中心的加载顺序不确定，判一次会漏；`data-dsh-skin` / `data-dsh-custom-theme` 任一存在就让位。皮肤中心未激活时会 `removeAttribute`，所以用 `hasAttribute` 而不是读值。**注意这套闸门抓不住 bloom**（实测它不设任何属性，只 inline 盖 4 个 token 并叠自己的背景），所以「只开一个主题插件」必须写进 DETAIL。
- **自己补 `data-dsh-surface` 章**：`patches.css` 的三色点母题规则和按钮锚点都只认皮肤中心盖的这个章（§2.6）；宿主不提供，插件不盖就是「没按钮 + 双排点」。
- **按钮观察 `body` 而不是侧栏节点**：侧栏可能晚于插件挂载，也可能整块替换；挂在旧节点上的 `MutationObserver` 会永久失效。代价是回调更频繁，所以回调只做一次 `querySelector`。
- **不维护按钮集合**：节点被 React 换掉后，`Set` 会一直持有脱离文档的引用；按属性现查最简单。
- **按钮私有所有权标记**：皮肤中心 hooks 也创建 `[data-nightcord-theme-toggle]`，插件只清理带 `data-nightcord-plugin-toggle` 的自己节点，避免冲突切换时误删外来按钮。
- **异常安全装配**：token / style / toggle 逐步注册，任何一步失败都逆序回滚；清理幂等，冲突闸门捕获挂载失败并允许后续重试。
- **不移植 `hooks.mjs` 的 RPC 写法**：宿主有 `setTheme`，不需要碰 settings RPC，也不会有 `settings/conflict`。

---

## 6. `tools/build_plugin.py` 全文

```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""生成 plugin/client.js。

输入（仓库内，唯一事实源）：
  docs/token-map.json     139 个 token × {light, dark}
  skin/skin.css           :root 与暗块里的普通声明 → 兼容层
  skin/patches.css        L3 结构补丁（url(assets/…) 在构建期转 data: URL）
  plugin/src/runtime.js   手写运行时片段（不含 IIFE）
  plugin/package.json     版本号与包名
输出：
  plugin/client.js        构建产物，勿手改

用法：
  python tools/build_plugin.py           写文件
  python tools/build_plugin.py --check   只校验是否最新（验收/CI 用）
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "skin" / "assets"
PATCHES = ROOT / "skin" / "patches.css"
TOKEN_MAP = ROOT / "docs" / "token-map.json"
RUNTIME = ROOT / "plugin" / "src" / "runtime.js"
MANIFEST = ROOT / "plugin" / "package.json"
OUT = ROOT / "plugin" / "client.js"

EXPECTED_TOKENS = 139
HEX = re.compile(r"^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$")
ASSET_URL = re.compile(r'url\(\s*["\']?assets/([A-Za-z0-9._-]+)["\']?\s*\)')
REMOTE_URL = re.compile(r'url\(\s*["\']?\s*(?:https?:)?//', re.IGNORECASE)
REQUIRED_RUNTIME_MARKERS = (
    "__ModuleLoader__",
    "data-dsh-surface",
    "data-nightcord-stamped",
    "data-nightcord-plugin-toggle",
)
# 139 条里 9 条不是单一颜色（blur 的 10px、三档阴影、think 渐变、onboarding 色标列表），
# 所以只做「值形态」校验：非空、单行、不含会破坏 CSS 的值；首个色值以 # 开头时必须是合法 hex。
FORBIDDEN_IN_VALUE = ("\n", "\r", ";", "}", "!important")
# token 名集合的指纹：只校验条数挡不住「换名」，这里钉死这 139 个名字。
PINNED_TOKEN_NAMES_SHA256 = "3b188333ce8bafc83382db888245e7b33d6b04d2692ef2042d70e3eda831e8f2"

# 加载器会把 skin.css :root 的非 token 声明克隆到 body；插件要自己复刻（见 §2.5）。
SKIN_CSS = ROOT / "skin" / "skin.css"


def die(message: str) -> "NoReturn":
    print(f"[FAIL] {message}", file=sys.stderr)
    raise SystemExit(1)


def load_tokens() -> dict[str, dict[str, str]]:
    data = json.loads(TOKEN_MAP.read_text(encoding="utf-8"))
    source = data.get("tokens")
    if not isinstance(source, dict):
        die("token-map.json 缺少 tokens")
    if len(source) != EXPECTED_TOKENS:
        die(f"token 数应为 {EXPECTED_TOKENS}，实际 {len(source)}")
    out: dict[str, dict[str, str]] = {}
    for name, entry in source.items():
        if not name.startswith("--dsw-"):
            die(f"非法 token 名：{name}")
        pair: dict[str, str] = {}
        for kind in ("light", "dark"):
            value = entry.get(kind)
            if not isinstance(value, str) or not value.strip():
                die(f"{name} 缺少 {kind} 值")
            if any(fragment in value for fragment in FORBIDDEN_IN_VALUE):
                die(f"{name} 的 {kind} 值含非法片段：{value!r}")
            head = re.split(r"[\s,]", value.strip())[0]
            if head.startswith("#") and not HEX.match(head):
                die(f"{name} 的 {kind} 值首个色值不合法：{value!r}")
            pair[kind] = value
        out[name] = pair
    digest = hashlib.sha256("\n".join(sorted(out)).encode("utf-8")).hexdigest()
    if digest != PINNED_TOKEN_NAMES_SHA256:
        die(f"token 名集合变了（sha256={digest}），确认是有意改动再更新 PINNED_TOKEN_NAMES_SHA256")
    return out


def inline_assets(css: str) -> str:
    def replace(match: re.Match[str]) -> str:
        name = match.group(1)
        path = ASSETS / name
        if not path.is_file():
            die(f"缺失资产：{path}")
        raw = path.read_bytes()
        mime = "image/svg+xml" if name.endswith(".svg") else "application/octet-stream"
        return f'url("data:{mime};base64,{base64.b64encode(raw).decode("ascii")}")'

    return ASSET_URL.sub(replace, css)


def assert_balanced_css(css: str, label: str) -> None:
    """去掉注释和字符串后再数花括号，避免注释里的示例干扰判断。"""
    bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    bare = re.sub(r"\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'", "", bare)
    if bare.count("{") != bare.count("}"):
        die(f"{label} 花括号不配平，浏览器会静默丢规则")


def load_runtime() -> str:
    runtime = RUNTIME.read_text(encoding="utf-8")
    for marker in REQUIRED_RUNTIME_MARKERS:
        if marker not in runtime:
            die(f"runtime.js 缺少必要标记：{marker}")
    return runtime


def load_css() -> str:
    css = PATCHES.read_text(encoding="utf-8")
    bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    if "data-dsh-skin" in bare:
        die("patches.css 含皮肤中心 scope 选择器，插件版不能用")
    if re.search(r"@import\b", bare, re.IGNORECASE) or REMOTE_URL.search(bare):
        die("patches.css 含远程引用")
    css = inline_assets(css)
    if re.search(r'url\(\s*["\']?assets/', css):
        die("仍有未内联的 assets 引用")
    assert_balanced_css(css, "patches.css")
    return css


def block_declarations(css: str, selector: str) -> list[str]:
    """取一个规则块里的普通声明（自定义属性走 token 通道，跳过）。"""
    match = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", css)
    if not match:
        die(f"skin.css 里找不到 {selector} 块")
    body = re.sub(r"/\*.*?\*/", "", match.group(1), flags=re.S)
    out = []
    for line in body.splitlines():
        line = line.strip()
        if not line or line.startswith("--") or ":" not in line:
            continue
        out.append(line if line.endswith(";") else line + ";")
    return out


def compat_css() -> str:
    """复刻加载器的两类代劳：追加两条规则 + 把 skin.css :root 的非 token 声明克隆到 body。"""
    skin = SKIN_CSS.read_text(encoding="utf-8")
    light = block_declarations(skin, ":root")
    dark = block_declarations(skin, "body[data-ds-dark-theme]")
    if not light:
        die("skin.css :root 里没有普通声明，兼容层会空")
    blocks = [
        "/* 1-2. 皮肤中心加载器无条件追加的两条 */",
        '[id="root"] { background: transparent; }',
        "body { --shiki-background: var(--dsw-alias-markdown-code-block); }",
        "/* 3. skin.css :root 的非 token 声明（加载器会克隆到 body） */",
        "body {\n  " + "\n  ".join(light) + "\n}",
    ]
    if dark:
        blocks += [
            "/* 4. skin.css 暗色块的正文色 */",
            "body[data-ds-dark-theme] {\n  " + "\n  ".join(dark) + "\n}",
        ]
    css = "\n".join(blocks) + "\n"
    assert_balanced_css(css, "compat.css")
    return css


def render() -> str:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    version, package = manifest["version"], manifest["name"]
    runtime = load_runtime()
    tokens = json.dumps(load_tokens(), ensure_ascii=False, indent=2)
    css = json.dumps(load_css() + "\n" + compat_css(), ensure_ascii=False)
    return (
        "/* 由 tools/build_plugin.py 生成，勿手改。\n"
        " * 源：docs/token-map.json（139 token）、skin/patches.css、plugin/src/runtime.js\n"
        f" * {package}@{version}\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const PLUGIN_VERSION = {json.dumps(version)};\n"
        f"  const TOKENS = {tokens};\n"
        f"  const PATCHES_CSS = {css};\n\n"
        f"{runtime.rstrip()}\n"
        "})();\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="只校验，不写文件")
    args = parser.parse_args()

    text = render()
    if args.check:
        if not OUT.is_file():
            die(f"{OUT} 不存在，先跑一次 build")
        if OUT.read_text(encoding="utf-8") != text:
            die("client.js 与源不一致，跑 python tools/build_plugin.py 重建")
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]
        print(f"[OK] client.js 最新（{len(text)} 字符，sha256={digest}）")
        return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"[OK] 写入 {OUT}（{len(text)} 字符）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

跑完后 `plugin/client.js` 约 **100 KB**：33 KB CSS 注释版补丁 + 约 24 KB 的 `empty-sekai.svg` base64 **出现两次**（两处规则共用同一张图）+ token 表 ~13 KB + 运行时。想省一半可把重复资产提成一个 CSS 变量（`body{--nc-asset-empty:url("data:…")}` 后复用 `var()`），属可选优化，不做也不影响验收。

> 校验口径提醒：139 条 token 里有 **9 条不是颜色**（`--dsw-mask-blur` 的 `10px`、三档 `--dsw-shadow-*`、`--dsw-linear-gradient-think` 的渐变）。别把它们当脏数据「修」掉，也别用「必须是 hex」的断言，否则构建直接失败。

---

## 7. 安装与替换

0. **先在皮肤中心停用当前皮肤**。插件检测到 `html[data-dsh-skin]` 会整体让位；皮肤还开着就装插件，看起来会像「装了没生效」。
1. DSH 窗口 → **设置 → 插件 → 添加插件** → 选目录 `D:\remove\dsh-nightcord-skin\plugin` → 确认。
2. 插件行出现（中文标题、描述、图标）→ **启用**。
3. **替换已装文件后必须完全退出 DSH 再打开**（换 JS 代次）；首次安装可能即时生效，但验收前也重启一次——别拿热更新当结论。
4. 想回到原样：停用或移除插件即可，`body` 上的 inline 变量、`<style>`、按钮和 `data-dsh-surface` 章都会撤掉。

细节：

- 安装是**本地目录链接**，所以你改 `plugin/` 里的文件、重启后生效，不需要重新添加。
- 如果添加时提示「已存在同版本」，先移除再添加，或把 `version` 提到 `1.0.1`。
- 双击 zip 安装仍然不支持——插件入口只吃本地目录。

---

## 8. 验收清单

| # | 检查 | 怎么查 | 通过信号 |
|---|---|---|---|
| A1 | 构建物最新 | `python tools/build_plugin.py --check` | 退出码 0，`[OK] client.js 最新` |
| A2 | JS 语法 | `node --check plugin/client.js` | 退出码 0（只管 JS，不校验 CSS） |
| A3 | 清单/词典合法 | `python -c "import json;[json.load(open(p,encoding='utf-8')) for p in ['plugin/package.json','plugin/locale/zh.json','plugin/locale/en.json']]"` | 无异常 |
| A4 | 资产已内联 | `node -e "const s=require('fs').readFileSync('plugin/client.js','utf8'); if(s.includes('url(assets/')) process.exit(1)"` | 退出码 0 |
| A5 | compat 四条在产物里 | `node -e "const s=require('fs').readFileSync('plugin/client.js','utf8');for(const t of ['background: transparent','--shiki-background','background-color: transparent','body[data-ds-dark-theme]']){if(!s.includes(t)){console.error('missing',t);process.exit(1)}}"` | 退出码 0（§2.5；缺一条就丢画布底/代码块底/正文色） |
| A6 | token 名没被换 | 构建脚本里的 `PINNED_TOKEN_NAMES_SHA256` | 改名字/换 token 会直接 FAIL；这是唯一能挡「条数对、名字错」的检查 |
| A7 | surface 章在运行时里 | `node -e "const s=require('fs').readFileSync('plugin/client.js','utf8');for(const t of ['data-dsh-surface','data-nightcord-stamped']){if(!s.includes(t))process.exit(1)}"` | 退出码 0（§2.6；缺了按钮和三色点母题都不出来） |
| A8 | 运行时契约 | `node --test tools/test_plugin_runtime.mjs` | 6/6 通过：晚挂载、侧栏替换、冲突让位/接管、外来按钮保护、失败回滚 |
| B1 | token 生效 | Console 抽查 5 个代表值（下方对照表） | 明暗两套都与 `docs/token-map.json` 一致 |
| B2 | 覆盖是叠加、不是独占 | `[...document.body.style].filter(n=>n.startsWith('--dsw-')).length` | **≥ 139**。实测 140（皮肤中心停用后会遗留一个 `--dsw-skin-scrim`），所以不能断言 `== 139` |
| B3 | patches 已注入 | `document.querySelectorAll('style[data-plugin-css]').length` | `1` |
| B4 | CSS 真被解析 | `document.querySelector('style[data-plugin-css]').sheet.cssRules.length` | `76` 左右（patches 72 个顶层规则 + compat 4；低于 70 说明有规则被浏览器丢弃） |
| B5 | 三色点可点 | `document.querySelector('[data-nightcord-theme-toggle]')` 存在；点一下 | `body` 的 `data-ds-dark-theme` 翻转，`aria-label` 跟着变 |
| B6 | 刷新后保持 | 切到浅色 → 刷新 | 仍是浅色（偏好已落服务端） |
| C1 | 明暗各 5 屏 | 侧栏/标题栏、会话区（含空态）、输入条、代码块、设置弹窗 | 无官方蓝紫残留 |
| C2 | 画布底与正文色 | `getComputedStyle(document.getElementById('root')).backgroundColor` → `rgba(0, 0, 0, 0)`；`getComputedStyle(document.body)`：暗色 `color` = `rgb(237, 234, 247)`、`backgroundColor` = `rgba(0, 0, 0, 0)`，浅色 `color` = `rgb(42, 36, 64)` | 两主题都对（验证 §2.5 的四条 compat） |
| C3 | 空态图不 404 | 第一屏 | 底纹与月牙**在**；空白见 §11 |
| C4 | 边缘无宿主底色 | 滚动条槽、窗口四边、过滚动区域 | 无宿主深蓝条带；有则按 §2.5「已知差异」处理，别先改宿主 |
| D1 | 禁用后干净 | 停用插件 | inline token、`<style>`、按钮全消失，界面回默认，Console 无报错 |
| D2 | 重启后仍生效 | 完全退出再开 | 皮肤还在 |
| D3 | 插件行元数据 | 设置→插件 | 中文/英文标题、描述、图标、详情页都对 |
| E1 | 与皮肤中心同开 | 皮肤中心激活任意皮肤，再对比 `style[data-plugin-css]`、`[data-nightcord-stamped]`、inline 数 | 让位后 `<style>` 与章都无、inline 只剩皮肤中心的；停用皮肤后自动接管（§2.9 双向实测）。注意皮肤自己的 `hooks.mjs` 也会装一个同名按钮，别拿按钮当判据 |
| E2 | 与其它主题插件同开 | 按 §2.7 开关 `dsh-bloom-theme`，对比截图与 token | 要求用户只开一个；同开会各占一部分 token、两套背景叠加，**记录现象并写进 DETAIL，不算通过** |
| E3 | 无远程引用 | 构建脚本已断言 | 无 `@import`、无 `http(s)` URL |

B1 的对照值（直接取自 `docs/token-map.json`）：

| token | light | dark |
|---|---|---|
| `--dsw-alias-bg-base` | `#F5F5F9` | `#4F4869` |
| `--dsw-alias-bg-layer-1` | `#FAF9FD` | `#3E365A` |
| `--dsw-specific-sidebar-fill` | `#EFEDF5` | `#3E365A` |
| `--dsw-alias-border-l1` | `#2A24404D` | `#BCB8CC4D` |
| `--dsw-alias-label-primary` | `#2A2440` | `#FFFFFF` |

截图审计可复用仓库现成工具（需要当前 GUI 地址）：

```powershell
$env:DSH_GUI_URL = 'http://127.0.0.1:<当前端口>'
python tools/capture_screens.py --iter 10 --only 1,2,3,4,5,8
```

第 7 屏（设置→皮肤）在插件形态下没有意义，跳过；改为手动截「设置→插件」和「禁用后」两屏。GUI 端口每次启动都变，问用户要当前地址。

---

## 9. 红线与禁止项

- 不改 DSH 程序目录、`node_modules`、profile 的 `package.json` / `cordis.patch.yml`。
- 不改 `skin/`：皮肤包仍要能装进皮肤中心，两条产品线并存。
- 不动 `dist/` 里的 v0.4.1 / v0.5.1 产物。
- 不新增 `--dsw-*` 名字；token 只用 `docs/token-map.json` 里那 139 个。
- 不把 `skin/hooks.mjs` 复制进插件：它的 ctx 是皮肤中心的 facade，API 不同。
- 不引第三方依赖、不联网、不加远程字体/图片。
- 不用 pnpm / Docker / MySQL（本机都没有）。
- 不给 `overrideTokens` 传裸字符串（会抛错）。
- 不要用「热更新看着生效了」当验收。

---

## 10. 交付与提交

1. 在 `dev` 分支提交，别碰 `main` / `public`：

```powershell
cd D:\remove\dsh-nightcord-skin
Copy-Item skin\LICENSE, skin\NOTICE plugin\        # 同人视觉与作品名，分发时归属不能丢
git add plugin tools/build_plugin.py tools/test_plugin_runtime.mjs
git commit -m "feat(plugin): standalone DSH plugin bundle v1.0.0"
```

2. 打包（`dist/` 已被 `.gitignore` 排除，只作产物）：

```powershell
Compress-Archive -Path plugin -DestinationPath dist\nightcord-at-25-plugin-v1.0.0.zip -Force
(Get-FileHash dist\nightcord-at-25-plugin-v1.0.0.zip -Algorithm SHA256).Hash
```

3. 交付报告（单独一段回复或 `reports/` 下的短文件），必须包含：

- 改了哪些文件、`client.js` 字符数与 SHA256；
- A1–A8、B1–B5、D1–D3 的**命令 + 退出码 + 关键输出摘录**，禁止「已测试通过」式结论；
- C1/C2/E1 需要人眼的部分：截图路径，或明确写「未验证」；
- 遗留问题与下一步。

---

## 11. 卡住时先看

| 现象 | 先查 |
|---|---|
| 插件行不出现 | `package.json` 有没有 `dsh.bundle.patch`；`cordis.patch.yml` 有没有 `insert`；目录里别有多余的 `node_modules` |
| 启用了没变化 | Console 有没有 `皮肤中心已有皮肤激活，插件让位`；有就先在皮肤中心停用当前皮肤 |
| 画布底还是宿主色、代码块底色不对 | §2.5 的 compat 没进产物：跑 A5，或直接在 `client.js` 里搜 `--shiki-background` |
| 侧栏一直没有三色点 | 锚点变了：确认 `[data-dsh-surface='sidebar'] [data-window-drag='true']` 还在；不在就改 `SIDEBAR_ROW` 并记进已知噪声 |
| 有变化但空态底纹没了 | §2.4 的 data URL 被 CSP 拦了。先确认 `client.js` 里确实是 `url("data:image/svg+xml;base64,…")`；被拦就把空态底纹改成纯 CSS 渐变/几何（记录视觉损失），别改宿主 |
| 明暗切换点了没反应 | `ctx.theme.setTheme` 抛错了？看 Console；`preference` 是 `system` 时也会切到显式 light/dark，属正常 |
| 重启后失效 | 插件被停了；或安装时是复制而非链接（那就重新添加或升版本号） |
| 改了 `client.js` 没生效 | 没重启，或者改的是 `src/runtime.js` 却没跑构建 |

---

## 附录 A：事实出处（都可在本机复查）

| 用途 | 路径 |
|---|---|
| 主题服务 API | `D:\dsh\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-client-ui-theme\src\client\index.ts` |
| token 落点（inline 到 body） | `…\@deepseek-ai\dsh-client-ui-layout\src\client\theme-presenter.ts` |
| 派生规则与排除词 | `…\.dsh\profiles\desktop\node_modules\@linxin666\dsh-client-ui-skin-center\lib\css-safety.js`（`EXCLUDED`、`GROUPS`、`deriveFallbackTokens`） |
| 皮肤中心服务端路由 | 同上目录 `lib\index.js`（`/api/skin-center/v2/skins/<id>/stylesheet`） |
| 现成主题插件范例 | `…\.dsh\profiles\desktop\node_modules\dsh-bloom-theme\lib\client.js` |
| bundle / 客户端插件规范 | `D:\dsh\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-agent-preset\skills\dsh-doc\references\{host-plugin,ui-plugin,plugin-details}.md` |
| 模板 | 同目录 `templates\decoration\` |
| 皮肤机制笔记 | `docs\skin-center-notes.md` |
| 数值事实源 | `docs\design-facts.md`、`docs\token-map.{md,json}` |

---

## 变更记录

- v1.0 2026-12-03：首版。基于可行性报告 v1.0，修正「196 派生」为实测 0 条，补 `assets` 内联要求与冲突闸门设计。
- v1.1 2026-12-03：按评审补齐——新增 §2.5 加载器 compat 两条（`#root` 透明、`--shiki-background` 在 body 重算）；侧栏观察改挂 `body` 并去掉按钮集合（侧栏晚挂载/整块替换不再失效）；冲突闸门同时盯 `data-dsh-skin` 与 `data-dsh-custom-theme`；构建脚本加 token 名指纹与花括号配平；验收拆出 A5/A6/B4/C2/C4/E2 并改掉 `==139`；`engines` 收窄到 `>=0.2.2-rc.5 <0.3.0-0`；插件包补 `LICENSE` / `NOTICE`。
- v1.2 2026-12-03：真机实测后修正——compat 扩到四条（新增 body 底色透明与明暗正文色，由 `skin.css :root`/暗块自动派生，§2.5）；新增 §2.6 `data-dsh-surface` 是皮肤中心盖的章（插件要自己补，否则按钮挂空、三色点母题失效）；新增 §2.7 bloom 同开实测（4 个 token 交错、无属性可检测，只能要求「只开一个」）；验收加 A7 与 C2 的正文色断言。
- v1.3 2026-12-03：一致性收尾——把残留的「compat 两条」改成四条（§2.3、§5.4）；「宿主原装饰」更正为 `patches` 画的三色点母题；安装步骤补第 0 步（先停皮肤中心的皮肤，否则插件让位像没生效）与首次安装/替换重启口径；§2.7 补 15 套变体与 `localStorage` 开关的事实；新增 §2.8 预演验证（主区 0 像素差异、规则 76 条、未盖章时母题不出现）。
- v1.4 2026-12-03：真装验证——新增 §2.9（安装 applied、139 token / 76 规则 / 按钮切换 / 停用清理 / 让位与接管双向通过）；B2 补实测 140 的依据；E1 换成可执行的判据（认 `<style>` 与章，不认按钮，因为皮肤 hooks 会装同名按钮）。
- v1.5 2026-12-03：运行时收口——按钮增加 `data-nightcord-plugin-toggle` 私有所有权标记，清理/主题同步只认自己的节点；`mount()` 逐步注册并逆序回滚，清理幂等；侧栏观察增加语义属性监听并在 body 缺失时退到 documentElement；冲突闸门捕获挂载失败并允许重试；构建脚本强化远程 URL 检测、注释/字符串感知的花括号配平和运行时必要标记校验；新增零依赖 `tools/test_plugin_runtime.mjs`（6 个运行时契约场景）；中英文描述明确“勿与其它主题插件同开”。
