# P2 实施规格 · 明暗双主题 / preview / README

> 版本 v1.0（2026-11-27）· 作者 architect（P2 设计交付）· 给 builder 执行、verifier 验收
> 上位依据：`docs/design-facts.md §P2`（数值唯一出处）+ `docs/token-map.md` v2.0 / `docs/token-map.json` v2.0
> 本文件只写「怎么落」；所有色值/数值的出处都在 design-facts §P2，不在这里重复论证。
> **P2 四项 light 微调已由 Lead 拍板（2026-11-27，§4）：成员色 A / focus 保留 `#9B6BFF` / hero α `.30` / 代码块方案 B。builder 按现值实现，无需再改。**

---

## 1. 实施顺序（建议 6 步，每步可独立验收）

| 步 | 做什么 | 产出 | 验收 |
|---|---|---|---|
| 1 | 改造 `tools/gen_skin_css.py` 为双块生成（§2） | `skin/skin.css` 由 token-map v2.0 生成 | `--check` PASS；重跑字节一致 |
| 2 | 按 §3 改 `skin/patches.css`（light 基础块 + dark 覆盖块） | 双主题补丁层 | `check_skin.py` PASS |
| 3 | `sync.ps1` 同步 → 刷新页面 → 双主题 live 校验 | token 快照两份 | §5 机器项 1–4 |
| 4 | 出 4 张 preview（§3.4） | `skin/preview/*.jpg` | 尺寸/命名/schema |
| 5 | 改 `skin/skin.json` 元数据（§3.3） | version 0.2.0 / tags / description / attribution / preview | `check_skin.py` PASS |
| 6 | 写 README（lead 起草，§3.5 给要点；放 `skin/` + 仓库根） | 两份 README | 内容清单核对 |

> 工具注意：`tools/test_skin.py` 里还有 P0 断言「skin/ 不含 preview、skin.json 不含 preview、skin/ 不含 assets」——P2 起这些断言全部过期，builder 必须同步改（P0 时故意留的 fail 项：`test_skin.py` L178/L207 附近）。`tools/check_skin.py` 已支持 preview 校验（`PREVIEW_ALLOWED`/相对路径/文件存在），不用改。

---

## 2. `tools/gen_skin_css.py` 改造要点（双块生成）

**目标输出**（`skin/skin.css`，128 行头注释 + 2 块 × 139 条；prototype 已验证，见 `.team/architect/prototype-skin.css`，生成器参照实现 `.team/architect/gen_skin_css_v2_prototype.py`，两次渲染 SHA256 一致）：

```css
/**
 * 25时·Nightcord见。— L1 token layer（明暗双主题）。
 * …（头注释：版本 v2.0 / 278 条声明 / 双主题口径 / 加载器机制 / 例外提示）…
 */

:root {
  /* 画布：html/body 保持透明，light 底色由 patches.css 的 body::after 画布层上色 */
  color: #2A2440;
  background-color: transparent;

  <139 条 light 值，顺序 = token-map.json 顺序>
}

body[data-ds-dark-theme] {
  /* 暗色覆盖块（加载器 scope 后 = html[data-dsh-skin] body[data-ds-dark-theme]，只在暗色生效） */
  color: #EDEAF7;

  <139 条 dark 值，同一顺序>
}
```

**具体改动点**（函数级）：

1. `HEADER`：改「dark-only」→「明暗双主题」；`{declared}` 保持 139、新增说明「两块共 278 条声明」；删除「单 :root 块 = dark-only」那行，换成双块说明 + 例外指向 `token-map.md §0.4`。
2. `validate(payload, official)`：
   - `tokens = payload["tokens"]`；每条是 dict，必须同时有 `light` / `dark`；
   - `declaredCount == len(tokens)`（139）；
   - 两个主题的每个值：白名单内名字；非 `ALLOWED_NON_COLOR` 的值必须匹配 `^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$`；
   - 建议加：`len(payload["tokens"]) == 139`；`payload["schema"]` 含 `v2`。
3. `render(payload)`：按 `payload["tokens"].items()`（JSON 顺序）分别拼 light / dark 两块的声明行；保留 `color:` 行（light `#2A2440`、dark `#EDEAF7`）与 `background-color: transparent;`；用 `"\n".join(lines)`，文件末尾一个换行。
4. `check_current(out, payload)`：
   - 用块正则分别抓 `:root\s*\{…\}` 与 `body\[data-ds-dark-theme\]\s*\{…\}` 的声明；
   - light 块与 `tokens[*].light` 逐个比、dark 块与 `tokens[*].dark` 逐个比；报告缺/多/值不一致；
   - 每块 139 条、两块名字集合一致且相等；
   - **建议再加一条字节级自检**：`render(payload) == out.read_text(encoding="utf-8")` 作为最终 PASS 条件（防手改/格式漂移；`--check` 保持非破坏性）。
5. 其它不变：`find_token_file`、`--tokens`、`--out`、`ALLOWED_NON_COLOR`、`newline="\n"`、UTF-8 无 BOM、不排序（顺序必须与 token-map 一致，否则字节复现失败）。

**生成命令**：`python tools/gen_skin_css.py`（写 `skin/skin.css`）→ 自动 `check_current`；`python tools/gen_skin_css.py --check` 只校验。

---

## 3. `skin/patches.css` 改造（逐条见 design-facts §P2.5）

### 3.1 结构

- **基础块 = light**（裸选择器，无 body 前缀）；**覆盖块 = dark**（选择器前加 `body[data-ds-dark-theme]`，放基础块之后）。加载器负责 scope，两块都写裸选择器，**不要写 `data-dsh-skin`**。
- `var(--dsw-…)` 的规则一行不改（token 已双值）。只改 design-facts §P2.5 表里点名的直给值 + 新增 4 条（第 22/23/24/25 条；**第 25 条是 P2 实现期修正**，builder `05470fc` 已落地：代码块 banner 语言标签/图标在 light 下对比度不足）。
- 顺序建议：`color-scheme` → 画布 → 壁纸让路 → 侧栏/details → 已交付文件卡 → tool 行 → 选区/滚动条 → 透明面 → 逃逸舱 → P1 细节 → 新增代码块/shiki。**每处 light 基础规则后紧跟 dark 覆盖规则**，便于 review 逐条对照。

### 3.2 需要改/新增的行（值以此为准；完整表见 design-facts §P2.5）

| 位置（现有 §号） | 改成 |
|---|---|
| §1 `:root{color-scheme:dark!important}` | 拆两条：`:root{color-scheme:light}` + `body[data-ds-dark-theme]{color-scheme:dark}`（**去掉 !important**） |
| §2 画布 `body::after` | 基础块 light：`background-color:#F5F5F9; background-image:radial-gradient(120% 80% at 50% -8%, #FCFBFF 0%, #F7F6FA 38%, #F5F5F9 72%);`；dark 覆盖块：原值（`#07050C` + 原渐变） |
| §5 details 兜底 | 基础 `#F5F5F9D9`；dark 覆盖 `#07050CD9` |
| §7 tool/context 行 | 基础 `#2A24400F`；dark 覆盖 `#1B103080` |
| §9 滚动条 | 基础 `#2A244066`；dark 覆盖 `#9C93B866` |
| §13 逃逸舱 token | 不改（两主题同值） |
| §17 成员点 4 色 | 基础 = light 变体 `#B14A70` / `#6B6BB8` / `#A67A3F` / `#B26B9B`（幂等选择器结构不变，只换 4 个颜色）；dark 覆盖块 = 原 4 色（`#BB6688`/`#8888CC`/`#CCAA88`/`#DDAACC`） |
| §18 hero 底纹 | 基础 `opacity:.30`；dark 覆盖 `.08` |
| §22 shiki 前景 | 改成 `body{--shiki-foreground:#EDEAF7;}`（两主题同值） |
| **新增 §23 shiki 语法 9 色** | `body{ --shiki-token-constant:#4dabf7; --shiki-token-string:#69db7c; --shiki-token-string-expression:#8ce99a; --shiki-token-comment:#adb5bd; --shiki-token-keyword:#faa2c1; --shiki-token-parameter:#ffa94d; --shiki-token-function:#b197fc; --shiki-token-punctuation:#ced4da; --shiki-token-link:#74c0fc; }`（两主题同值） |
| **新增 §24 代码块文字** | `body [data-code-wrap='true'], body [data-code-wrap='true'] pre, body [data-code-wrap='true'] code { color:#EDEAF7; }`（两主题同值；锚点 live 实测存在） |
| **新增 §25 代码块 banner（P2 实现期修正，`05470fc`）** | `body [data-code-wrap='true'] [data-code-block-banner='true'], … span { color:#EDEAF7; }` + `… button { color:#C9C2DC; }`（两主题同值；锚点 `[data-code-block-banner='true']` live 实测语义属性；只改 banner、不进入 `[data-code-block-content]`，shiki 9 色不变） |

**dark 覆盖块写法示例**：

```css
body[data-ds-dark-theme]::after { background-color: #07050C; background-image: radial-gradient(120% 80% at 50% -8%, #1B1030 0%, #120B22 38%, #07050C 72%); }
body[data-ds-dark-theme] [data-chat-flow-kind='tool-call'],
body[data-ds-dark-theme] [data-chat-flow-kind='context'] { background-color: #1B103080; }
body[data-ds-dark-theme] [data-row-key^='session:']::before { background-color: #BB6688; }
/* …4 组哈希选择器各自在 dark 块里也写一遍（同样 4 组后缀）… */
body[data-ds-dark-theme] [data-content-phase='hero']::before { opacity: .08; }
```

> 注意：成员点 4 组哈希选择器（`$='4'` … `$='f'`）在 light 基础和 dark 覆盖里各 4 组，别漏（后缀分组不变）。

### 3.3 `skin/skin.json` 元数据（建议值）

```json
{
  "$schema": "https://schemas.linxin666.org/dsh-skin/v2.json",
  "skinManifestVersion": 2,
  "id": "nightcord-at-25",
  "name": "25时·Nightcord见",
  "nameEn": "Nightcord at 25:00",
  "version": "0.2.0",
  "author": "25ji skin project",
  "tagline": "凌晨一点，只有四个人的空房间（明暗双主题）",
  "description": "PJSK「25時、ナイトコードで。」同人配色皮肤（明暗双主题）：暗色是夜里只有屏幕亮的空房间，浅色是同一间房间开了灯——苍白淡紫、深墨紫字，不反色。主强调 #884499 只给选中态、徽标与当前项。非官方作品，不含官方立绘、logo、游戏截图。",
  "tags": ["nightcord", "25ji", "project-sekai", "dual-theme", "light", "dark", "css-only", "purple"],
  "accent": "#884499",
  "attribution": "空 SEKAI 底纹：自绘（源自本项目 ppt-25ji）。非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联。",
  "preview": {
    "light": "preview/light-empty.jpg",
    "dark": "preview/dark-empty.jpg"
  },
  "contributes": {
    "stylesheet": "skin.css",
    "patches": "patches.css"
  }
}
```

- schema 约束（已核 `contracts/skin-manifest-v2.schema.json`）：`preview` 必须同时给 `light`+`dark` 两条**皮肤目录内**相对路径；`attribution` 是允许的可选 string；`additionalProperties:false`，别加未知字段。
- tags 去掉 `dark-only`，加 `dual-theme` / `light`。

### 3.4 preview 规格（4 张）

| 文件 | 场景 | 用途 |
|---|---|---|
| `skin/preview/light-empty.jpg` | **空态**（新会话 hero）：标题 + 25:00 + 输入卡 + 侧栏成员点；输入卡 **idle**（不聚焦）；无菜单/无 hover 卡/无 toast | manifest `preview.light`（商店图） |
| `skin/preview/dark-empty.jpg` | 同上，暗色 | manifest `preview.dark` |
| `skin/preview/light-long.jpg` | **长对话**（实现用演示会话「25分钟倒计时Python程序」，已归档）：1 条用户轮（2px `#884499` 信号条可见）+ python 代码块（深底「屏幕」、banner 亮标签）+ 助手回复正文 + 底部状态条；不出现弹层/hover 卡 | README 引用 |
| `skin/preview/dark-long.jpg` | 同上，暗色 | README 引用 |

**实现终值（builder `fd1a52c`，报告 `.team/builder/p2-preview.md`）**：

- 尺寸/参数：1440×900、`device_scale_factor=1`、`--disable-lcd-text --force-color-profile=srgb`、headless Chromium（与 `tools/gui_shot.py` / `capture_screens.py` 同口径）。
- 格式（最终实现）：PNG 截 → PIL 转 **JPG `quality=100`、`subsampling=4:4:4`**、RGB（无 alpha）；实测体积 **215.7 / 258.2 / 327.5 / 349.0 KB**（4 张，落在 150–450 KB 区间）。
- 场景（最终实现）：空态两张 = **全新 browser context 首屏 hero**（避开 last-session 路由，无需点「新会话」）——标题 + 25:00 + 输入卡 **idle** + 侧栏成员点；长对话两张 = builder **自建演示会话**「25分钟倒计时Python程序」（内容 = 用户请模型写 25:00 空房间倒计时 10 行 Python），同一会话同一滚动位置，画面含用户轮 + python 代码块 + 回复正文 + 底部状态条。截图完成后演示会话**已归档**（`.team/builder/p2/session-cleanup.json`），用户原有会话未动。
- 采集方式（最终实现）：`tools/capture_preview.py`（builder 实现，`fd1a52c`；主题切换走 `tools/gui_theme.py`，判定 `html[data-ds-theme-source]` + body `data-ds-dark-theme`）；截图前鼠标移开 (760,140) + Esc 关弹层 + `activeElement.blur()`。
- 跑完必须**恢复暗色**（P2.1.1 步骤 6）；`capture-preview.json` 记录 `restore_final=dark`。

### 3.5 README 要点（lead 起草；`skin/README.md` + 仓库根 `README.md` 各一份）

必须包含（顺序可调）：

1. **标题 + 一句话**：25时·Nightcord见 / Nightcord at 25:00；「凌晨一点，只有四个人的空房间」；明暗双主题。
2. **非官方声明（放显眼位置）**：非官方同人作品，与 SEGA / Colorful Palette / Crypton Future Media / DeepSeek 无关联；不含官方立绘、logo、游戏截图、品牌元素。
3. **明暗双主题**：暗色=夜里只有屏幕亮；浅色=同一间房间开灯（苍白淡紫底 + 深墨紫字，不反色）；主强调 #884499 只给选中/当前/徽标，焦点 #9B6BFF 只给焦点。
4. **图片**：长对话两张 `preview/light-long.jpg` / `preview/dark-long.jpg`（相对路径；根 README 用 `skin/preview/…`）；空态两张即 manifest preview，可按需引用。
5. **安装/使用**：把 `skin/` 目录放 `%USERPROFILE%\.dsh\skins\nightcord-at-25`（或仓库根 `sync.ps1`）→ 设置 → 皮肤 → 激活；切换明暗：设置 → 通用设置 → 外观 → 浅色/深色/跟随系统。
6. **兼容性**：DSH Web GUI（0.2.2-rc.5 实测）+ skin-center 0.4.22+；纯 CSS（`hooks.mjs` 无）；`preview`/`:has()` 需要 Chromium 105+（旧内核降级：hero 25:00 不出现、hero 页头部可能双 25:00）。
7. **设计纪律（可选但建议）**：token 白名单 335、skin.css 139 个名字、不新增 `--dsw-*`、颜色 `#rrggbb(aa)`；成员 4px 点是**装饰映射**（按会话 UUID 稳定哈希），非角色归属；行距 24；代码块在 light 下是「屏幕」保持深底。
8. **素材/归属**：空 SEKAI 底纹自绘（源自本项目 ppt-25ji，可随皮肤分发）；底座 observatory（BSD-3，见仓库 `NOTICE`）；皮肤中心插件（Apache-2.0，只依赖 contracts）。
9. **已知限制**：代码块/toast/tooltip/hovercard 两主题深底（机制约束）；第三方插件内容层色（文件类型图标/头像身份色）不统一；旧内核降级。
10. **目录结构 + 校验命令**（可选）：`skin/{skin.json,skin.css,patches.css,assets/,preview/}`；`python tools/check_skin.py`、`python tools/gen_skin_css.py --check`。

两份 README 建议同一正文；根 README 可多一段「开发/校验」小节（仓库结构、docs/、tools/、P0/P1 验收记录指针），`skin/README.md` 面向使用者。

---

## 4. Lead 拍板结果（2026-11-27；4 项已冻结）

| # | 项 | 拍板结果 | 现值 / 对比度 | 影响面（已冻结） |
|---|---|---|---|---|
| 1 | 成员色 light 变体 | **A** | `#B14A70` / `#6B6BB8` / `#A67A3F` / `#B26B9B`（对 bg-1 4.91/4.53/3.66/3.66，均过 3:1） | token-map 4 个 light 值 + patches §17（现值即 A） |
| 2 | focus 是否调深 | **保留 `#9B6BFF`**（值不变） | 3.37 / 3.25 / 3.05（bg-1 / canvas / wall，过 1.4.11 的 3:1） | 无改动（token 值 = dark 值，patches 走 token） |
| 3 | hero 底纹 light opacity | **`.30`** | 线稿对底 1.50、25:00(tertiary) 4.98 | patches §18（现值即 .30） |
| 4 | 代码块 light 方案 | **B**（两主题同深底 + patches 钉官方 dark shiki 9 色） | 9/9 ≥7.97，前景 16.64 | code 4 token（light = dark 值）+ patches §22/23/24 |

> **builder 按当前 token-map / patches 现值实现即可，无需再改**；4 项全部按 architect 推荐拍板，token 值一个未改。
> 拍板依据与候选对比度留档：`docs/design-facts.md §P2.7`、`docs/token-map.md §I`。

## 5. 验收命令与证据（builder 自测 + verifier 复跑）

```powershell
cd D:\remove\dsh-nightcord-skin
$env:DSH_GUI_URL='http://127.0.0.1:<port>'   # 从系统提示抄 port；每次新进程都要先设

# 1) token-map v2.0 与生成器
python D:\remove\.team\architect\token_map_gen_v2.py     # 设计师改色时；正常不改
python tools\gen_skin_css.py                              # 生成 + 自检
python tools\gen_skin_css.py --check                      # 必须 PASS
# 2) 契约
python tools\check_skin.py                                # PASS 0 error
python tools\test_skin.py                                 # 改完 P2 断言后 PASS
# 3) 部署 + 双主题 token 快照
pwsh -NoProfile -File sync.ps1
python tools\activate_skin.py nightcord-at-25
python tools\dump_tokens.py --out shots\tokens-p2-dark.json
# 切主题（设置 UI，见 design-facts §P2.1.1）→ 再 dump
python tools\dump_tokens.py --out shots\tokens-p2-light.json
# 4) 截图/预览（若写 capture_preview.py）
python tools\capture_preview.py
```

**期望（验收数字）**

- `skin.css`：两块各 139 条、唯一名 139、总声明 278；`--check` PASS；重跑字节一致。
- 暗色 dump：`body` 上 `--dsw-alias-bg-base=#07050C`、`--dsw-alias-label-primary=#EDEAF7`、`html` colorScheme `dark`、body 有 `data-ds-dark-theme`。
- 浅色 dump：`body` 上 `--dsw-alias-bg-base=#F5F5F9`、`--dsw-alias-label-primary=#2A2440`、`html` colorScheme `light`、body 无 `data-ds-dark-theme`。
- 两种主题：缺失官方 token 0、默认蓝残留 0、`:root` 上 alias token 为 `""`（加载器 reset，预期）。
- 截图：4 张 preview 1440×900 JPG；明暗并排（空态/长对话）通过 design-facts §P2.4 气质判据。
- `skin.json`：`check_skin.py` PASS（preview 文件存在、schema 合法）。

**回滚**：`git revert` 对应 commit；重新 `sync.ps1` + `activate_skin.py`；主题切回「深色」。P2 之前版本 `0.1.0` 的 dark-only 皮肤可直接用 tag/历史 commit 的 `skin/` 覆盖（token-map v1.2 保留在 `.team/architect/token-map-v1.2.{json,md}`）。

---

## 6. 常见坑（builder 必看）

1. **别把 `:root` 写成 `body` 做 light 基础块**：alias/specific token 依赖加载器「root reset + clone 到 body」链路；写 `body{…}` 会绕开 reset，根级 CSS（如 shiki）行为会变。
2. **dark 块必须补 `color: #EDEAF7;`**：`:root` 的 `color` 不参与 clone（clone 只搬自定义属性 + `background-color/image`），light 基础块把 html color 设成 `#2A2440` 后，暗色子元素会继承墨紫字。
3. **`color-scheme` 不要 `!important`**：会压过宿主 html inline 值（deep-only 版在浅色主题下 computed 仍是 dark 的根因）。
4. **代码块文字必须钉**：light 下 plain `pre` 继承 body 的墨紫字，放在深代码块上不可读（`[data-code-wrap='true']` 规则不能漏）。
5. **成员点 4 组哈希选择器**：light/dark 各 4 组，后缀分组（4-7/8-b/c-f）不能改，否则同会话颜色会变。
6. **patches 里所有直给色都要么进 light 基础块、要么进 dark 覆盖块**：漏一处就会在另一主题下读成「另一个颜色」；用 design-facts §P2.5 表逐条勾。
7. **preview 不要截到 hover/弹层**：截图前把鼠标移出（`page.mouse.move(0,0)`），设置弹窗关掉再截。
8. **跑完留暗色**：主题是服务端保存的全局状态，light 主题会让别人看到浅色皮肤。
