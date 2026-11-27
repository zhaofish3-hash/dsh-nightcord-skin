# P2 复审报告（明暗双主题 + preview + README）· task-11

> 负责人：reviewer-p2 · 复审时间：2026-11-27 22:45–23:16
> 仓库：`D:\remove\dsh-nightcord-skin`（独立 git）· 复审对象 HEAD **`f1b2a2f`**（工作区干净，核对时 `git status --porcelain` 空）
> 复审范围（P2 全量增量，按 commit）：`5bd90aa` / `e6fd48f`（architect docs）→ `fb4548a` / `23b9e57` / `05470fc`（builder 实现）→ `c8d10a4`（architect v2.5.2 登记）→ `fd1a52c`（preview + manifest 0.2.0）→ `f1b2a2f`（README + NOTICE）
> 依据：task-11 判据、`docs/p2-delivery-spec.md`、`docs/design-facts.md` v2.5.2、`docs/token-map.md`/`.json` v2.0、Lead 拍板 4 项
> 环境：DSH 0.2.2-rc.5 + skin-center 0.4.22 · GUI `http://127.0.0.1:59165` · skin=`nightcord-at-25`（live `data-dsh-skin` 实测）· playwright python · **交付时 GUI 已恢复 dark（实测 `data-ds-theme-source=dark`、body 有 `data-ds-dark-theme`）**
> 原则：全部数字为本次独立实跑（reviewer 自写探针 + 独立复算），不采信 builder/lead 结论；builder 证据只作交叉对照。

## 0. 结论

**PASS。must-fix = 0；nice-to-have = 5 组（均为文档/注释/图面内容精度级，不阻塞 verifier 放行）。**

一句话：双块 token（139×2）与 patches 的 light/dark 分块按 §P2.5 逐条落地并 live 生效；暗色 P0/P1 全量不退化（body 335 / 官方缺失 0 / 颜色语义残留 0、25:00、输入卡线、用户轮 2px、成员点、hero .08、bottom-toggle 宿主 `.3s cubic-bezier`）；浅色 `#F5F5F9` 非反色、hero α .30、成员点 A 组、代码块深「屏幕」、banner 标签/图标 16.64/11.5 全部实测达标；light WCAG 的 4 条 token 模型伪报已用**实际渲染/DOM 口径**逐条排除（实际 16.64 / 16.63 / 18.05 / 11.98），校正后 required fail = 0；preview 4 张、manifest、catalog、README/NOTICE/attribution、docs v2.5.2 / token-map v2.0 / delivery-spec 一致。

## 1. 实跑命令与独立探针（本次全部新跑）

```powershell
$env:DSH_GUI_URL='http://127.0.0.1:59165'
cd D:\remove\dsh-nightcord-skin
python tools\check_skin.py --skin skin        # PASS 0 error（4 条白名单 WARN）
python tools\test_skin.py                     # 32 通过 / 0 失败
python tools\gen_skin_css.py --check          # PASS 139×2 / 字节可复现
python tools\dump_tokens.py --theme dark  --out .team\reviewer\out\tokens-p2-dark.json  --baseline shots\tokens-baseline-default.json
python tools\dump_tokens.py --theme light --out .team\reviewer\out\tokens-p2-light.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py .team\reviewer\out\tokens-p2-dark.residual.json
python tools\classify_residual.py .team\reviewer\out\tokens-p2-light.residual.json
# reviewer 独立探针（全部只读：不改 skin/、不改 docs/、不改会话内容；主题切换走 tools/gui_theme.py，light 跑完自动恢复 dark）
python D:\remove\.team\reviewer\tools\check_static_p2.py       # 静态纪律 + 双块 + 生成器字节复现
python D:\remove\.team\reviewer\tools\p2_wcag.py               # WCAG token 模型 + light 实际口径校正
python D:\remove\.team\reviewer\tools\check_doc_wcag.py        # design-facts §P2.3 声称值 108 条复算
python D:\remove\.team\reviewer\tools\probe_p2_live.py --theme dark
python D:\remove\.team\reviewer\tools\probe_p2_live.py --theme light
python D:\remove\.team\reviewer\tools\probe_p2_final.py        # 收尾：主题已恢复 dark / CSSOM / reduced-motion
python D:\remove\.team\reviewer\tools\probe_cssom_rules.py / dbg_skin_sheets.py   # scope 后的 patches 规则
python D:\remove\.team\reviewer\tools\probe_tooltip_live.py --theme dark|light     # 真实 tooltip（role=tooltip）
python D:\remove\.team\reviewer\tools\check_preview.py         # 4 图 + manifest schema + PNG→JPG
python D:\remove\.team\reviewer\tools\check_catalog.py         # catalog / preview HTTP
python D:\remove\.team\reviewer\tools\p2_pixel_stats.py        # §P2.4 截图亮度（我的截图）
```

## 2. 静态契约 / commit 范围（独立实跑，非转述）

### 2.1 每个 commit 只动该动文件（`git show --stat`）

| commit | 角色/内容 | 实际改动文件 | 判定 |
|---|---|---|---|
| `5bd90aa` | architect：design-facts v2.5 §P2 + token-map v2.0 + delivery-spec | `docs/design-facts.md`、`docs/token-map.md`、`docs/token-map.json`、`docs/p2-delivery-spec.md` | ✅ docs-only |
| `e6fd48f` | architect：v2.5.1 Lead 拍板 4 项 | 同上 4 文件；**token-map.json diff 无任何 `--dsw-*`/light/dark 行变化**（只改 decisions/exceptions 叙述）→ 拍板未改值成立 | ✅ docs-only |
| `fb4548a` | builder：gen 双块 + 工具双主题化 | `tools/{gen_skin_css,check_skin,test_skin,dump_tokens,gui_shot}.py` + 新增 `tools/gui_theme.py` | ✅ tools-only |
| `23b9e57` | builder：skin.css 双块 + patches light/dark | `skin/skin.css`、`skin/patches.css` | ✅ 只动这两份 |
| `05470fc` | builder：banner 对比度修正 | `skin/patches.css`（+19 行）、`tools/test_skin.py`（断言同步） | ✅ |
| `c8d10a4` | architect：v2.5.2 登记 | `docs/design-facts.md`、`docs/p2-delivery-spec.md` | ✅ docs-only |
| `fd1a52c` | builder：preview 4 张 + manifest 0.2.0 | `skin/preview/*.jpg`×4、`skin/skin.json`、新增 `tools/capture_preview.py` | ✅ |
| `f1b2a2f` | lead：README（skin/ + 根）+ NOTICE | `README.md`、`README.zh.md`、`skin/README.md`、`skin/README.zh.md`、`NOTICE` | ✅ docs-only |

未动 `refs/`、`shots/`、`.team`（不在仓库内）；`git status` 干净；无意外二进制/大文件入库。

### 2.2 契约与纪律（reviewer 独立计数）

| 项 | 期望 | 实测 | 判定 |
|---|---|---|---|
| `check_skin.py` | PASS 0 error | PASS；4 条 WARN 均为白名单信息（1 个 assets + 4 张 preview + 2 个逃逸舱 token，均有 docs 依据） | ✅ |
| `test_skin.py` | 全 PASS | **32 通过 / 0 失败** | ✅ |
| `gen_skin_css.py --check` | 139×2 字节可复现 | PASS；reviewer 独立重跑生成器后 `git status skin/skin.css` 仍空（**字节完全复现**） | ✅ |
| skin.css 双块 | light 139 / dark 139 / 唯一名 139 / 名字集合一致 / 值 = token-map | 139/139、278 条声明、双向差集空、light/dark 逐值零失配 | ✅ |
| patches 规则数 | 48 | **48**（`{` 计数；transformed CSSOM 49 条 = 48 规则 + @media 容器，含内层） | ✅ |
| dark 覆盖规则 | 10 | **10**（color-scheme/画布/details/tool/滚动条/成员×4/hero） | ✅ |
| `!important` | 4（不新增） | **4**（侧栏 1 + details light/dark 2 + 画框 1；P1 声明数同为 4，color-scheme 的 1 已去、details dark 补 1，净平） | ✅ |
| `[class*=]` | 0 | **0** | ✅ |
| rgba()/color-mix()/@import/@keyframes | 0 | **0 / 0 / 0 / 0** | ✅ |
| `url()` 白名单 | 仅 `assets/empty-sekai.svg` | **仅 1 条** `url(assets/empty-sekai.svg)`（live 解析为 skin-center assets 端点） | ✅ |
| 新增 `--dsw-*` 名 | 不新增 | skin.css 仍 139 个白名单名；patches 仍仅 2 个 P1 逃逸舱（`--dsw-alias-hovercard-bg` / `--dsw-alias-toast-action`），与 P1 基线集合相同 | ✅ |
| 双块字节 SHA256 | — | `skin.css 295ab5ea9d626758…`（= architect prototype / builder 声称）、`patches.css c95cc462d9341b22…`、`skin.json ee30778a33acc19c…` | ✅ |
| 部署一致性 | repo ↔ `%USERPROFILE%\.dsh\skins\nightcord-at-25` | 10 文件、文件名集合相同、**SHA256 全同（mismatch 0）**、deployed 无多余文件 | ✅ |

## 3. 双主题 token 回归（`dump_tokens.py` 独立快照 + `classify_residual.py`）

| 项 | dark | light | 判据 |
|---|---|---|---|
| skin / body `data-ds-dark-theme` | `nightcord-at-25` / 有 | `nightcord-at-25` / **无** | ✅ |
| `html[data-ds-theme-source]` / computed colorScheme | `dark` / `dark` | `light` / `light` | ✅ |
| body 上 token 条数 | **335** | **335** | 应为 335 ✅ |
| 官方 token 缺失（missingBodyTokens） | **0** | **0** | 0 ✅ |
| 与默认主题基线对比（341 条） | 变 140 / 残留 201 | 变 140 / 残留 201 | 同 P1 口径 |
| 残留分类 | **color 0** / noncolor 201 / unknown 0 | **color 0** / noncolor 201 / unknown 0 | **颜色语义残留 0** ✅ |
| noncolor 201 构成 | 字体/字阶 184 + 圆角 12 + corner-shape 2 + focus-ring-width 2 + backdrop-filter 1 | 同 | 与 P1 同口径 ✅ |
| html 上 alias/specific token | 空（loader reset，预期） | 空（预期） | ✅ |
| 主题恢复 | — | light 抓完自动恢复 dark（`theme_restored_dark: true`；收尾实测 dark） | ✅ |

light 抽样值与 Lead 拍板一致：bg-base `#F5F5F9`、label-primary `#2A2440`、tertiary `#6A6284`、caption `#6F6787`、focus `#9B6BFF`、bg-layer1 `#FAF9FD`、layer2 `#FFFFFF`、sidebar `#EFEDF5`、code-block `#0D0817`、link `#6B4FB8`、hovercard `#1B1030`、tooltip/toast `#241838`、toast-label `#EDEAF7`；dark 对应 `#07050C` / `#EDEAF7` / `#9C93B8` / `#120B22` / `#1B1030` / `#A98BE0` 等，与 P1 一致。

## 4. WCAG（**重点：light 实际渲染口径** + dark 对照）

### 4.1 复算方式（不采信 builder 数字）

- 语义配对沿用验收口径（`PAIRS`，40 对含 38 required + 4 observe；与 docs/design-facts §P2.3 同一语义）；
- 前景/背景取 reviewer 自己 dump 的 live computed 值，alpha 按页面底色合成后算 WCAG 2.x；
- light 的 4 条「token 模型伪报」**不机械判 fail**，逐条用实际 DOM / 官方静态标签 / patches 钉死值复核。

### 4.2 token 模型结果（reviewer 跑）

| 主题 | required 通过 | required fail | 说明 |
|---|---|---|---|
| dark | **38/38** | **0** | observe 4 条（dimmed 3.61 / interactiveHover 14.03 / border-l3 1.12 / border-l4 1.22，均为 observe 豁免项） |
| light | 34/38 | **4**（全部为口径伪报，见 4.3） | `text.codeBlock 1.34`、`text.tooltip 1.13`、`text.hovercard 1.22`、`text.hovercardSecondary 1.95` |

### 4.3 light 4 条伪报的实际渲染口径（本次 live/DOM 实测）

| 覆盖对 | 实际前景 | 实际背景 | 实际对比度 | 证据（不采信 builder） |
|---|---|---|---|---|
| `text.codeBlock` | `#EDEAF7`（patches §24 钉死，live code-wrap/pre computed `rgb(237,234,247)`） | `#0D0817`（live wrap bg `rgb(13,8,23)`） | **16.64:1** ✅ | live：a13b2a4a 代码块 computed；patches.css:449-453 |
| `text.tooltip` | `#FFFFFF`（官方静态 `--dsw-alias-tooltip-label`，live computed `#fff`） | `#241838`（skin token，live computed） | **16.63:1** ✅ | **live tooltip 真渲染**：hover `[data-dsh-bottom-toggle]` → `span[role='tooltip']` color `rgb(255,255,255)` / bg `rgb(36,24,56)`（dark+light 两主题各一次）；组件 CSS 见 app.asar `._bubble_*{background:var(--dsw-alias-tooltip-bg);color:var(--dsw-alias-tooltip-label)}` |
| `text.hovercard` | `#FFFFFF`（官方静态 `--dsw-alias-hovercard-label-primary`） | `#1B1030`（patches 逃逸舱 `--dsw-alias-hovercard-bg`，live） | **18.05:1** ✅ | live：会话行 hover → hovercard 实节点，标题 `rgb(255,255,255)`、bg `rgb(27,16,48)`（两主题） |
| `text.hovercardSecondary` | `#CFD3D6`（官方静态 bluish-300） | `#1B1030` | **11.98:1** ✅ | 同上（元信息/时间行） |

补充（口径说明）：light 下 hovercard **容器** computed `color` 仍是墨色 `#2A2440`（宿主继承值），但卡内**所有可见文字节点**是官方静态浅色（标题 #FFFFFF / 元信息 #CFD3D6 / 状态 #ADB2B8），可读；dark 同样为静态浅色。这不是实现缺陷，是官方 hovercard/tooltip 的「静态浅字 + 深底」机制（token-map §0.4 dark-overlays）。

**校正后 light required fail = 0**（4 条全部实际通过）；正文/UI 门槛 4.5 / 3 全过。

### 4.4 其他实测配对（两主题）

| 配对 | 实测 | 门槛 | 判定 |
|---|---|---|---|
| 代码块 banner 语言标签 `#EDEAF7` on `#0D0817` | **16.64**（live banner div，dark+light 同值） | 4.5 | ✅ |
| 代码块 banner 图标按钮 `#C9C2DC` on `#0D0817` | **11.5**（同上） | 3.0 | ✅ |
| toast 文字 `#EDEAF7` on `#241838` | **14.03**（token 双值；未触发 live toast，机制同 tooltip） | 4.5 | ✅ |
| shiki 9 色 on `#0D0817` | **7.97–13.38**（live body computed 9 变量逐值核对，与 design-facts §P2.3.4 一致） | 4.5 | ✅ |
| 正文 `#2A2440` on bg-1 `#FAF9FD` / canvas / wall | 14.06 / 13.55 / 12.70（light）；dark `#EDEAF7` on bg-1 **16.15** | 4.5 | ✅ |
| focus `#9B6BFF` on light bg-1 / canvas / wall | 3.37 / 3.25 / 3.05（Lead 拍板保留，过 1.4.11 的 3:1） | 3.0 | ✅ |

**design-facts §P2.3 声称值复算**：108 条（12 组正文×4 面、特殊配对、UI 非文本、代码块 9 色+banner、hero 混色表、dark 对照表）逐条复算，**偏差 >0.05 的 0 条**；文档 WCAG 数字可信。

**dark WCAG 不退化**：required fail 0（与 P1 收尾同结论；observe 均为官方默认即不达标/装饰项）。

## 5. 两主题 live computed 抽查（reviewer 探针，非 builder JSON）

| 项 | dark 实测 | light 实测 | 规格/判据 | 判定 |
|---|---|---|---|---|
| 画布 `body::after` | `#07050C` + 原渐变 `rgb(27,16,48)→rgb(18,11,34)→rgb(7,5,12)` | **`#F5F5F9`** + `rgb(252,251,255)→rgb(247,246,250)→rgb(245,245,249)` | §P2.5 #2 | ✅ |
| 侧栏面 | `#0B0814` + inset 1px 30% 墨 | **`#EFEDF5`** + 同线 | token 双值 | ✅ |
| 输入卡 | bg `#120B22` / radius 28 / 底缘线 idle `rgba(42,36,64,.3)` → focus **`#9B6BFF`** | bg `#FAF9FD` / radius 28 / 同 idle → focus `#9B6BFF` | P1-2/§P2.5 #15 | ✅ |
| hero 底纹 α / cover | **0.08**（`opacity` computed）/ cover | **0.30** / cover | §P2.5 #18 / Lead 拍板 | ✅ |
| hero 25:00（`::after`） | `#9C93B8`（`rgb(156,147,184)`）/ 12px / 16px / 0.08em / top 40px | **`#6A6284`**（`rgb(106,98,132)`）/ 同字阶 | §P2.5 #19 | ✅ |
| hero 页 header 时钟 | 内容 `25:00`、`display:none` | 同（`display:none`，header caption `#6F6787`） | §P2.5 #20 | ✅ |
| 成员点 4 色 | `#BB6688`/`#8888CC`/`#CCAA88`/`#DDAACC`（live 命中 3 组 + CSSOM 4 组规则齐全） | **`#B14A70`**/`#6B6BB8`/`#A67A3F`/`#B26B9B`（live 3 组 + CSSOM 4 组） | §P2.5 #17 方案 A | ✅ |
| focus 环 | `#9B6BFF` | `#9B6BFF` | Lead 拍板保留 | ✅ |
| 代码块 | wrap/pre bg `#0D0817`、文字 `#EDEAF7`；banner label `#EDEAF7`、icon `#C9C2DC`；shiki 9 色 = 官方 dark 值 | 同（**浅色主题下仍是深底「屏幕」**，文字/语法色不回退墨紫） | §P2.5 #22–25 | ✅ |
| 代码块语言块（js） | span computed `#4dabf7` / `#faa2c1` / `#EDEAF7` | 同 3 色（`rgb(77,171,247)`/`rgb(250,162,193)`/`rgb(237,234,247)`） | 方案 B | ✅ |
| `color-scheme` | html `dark`（body `dark`） | html `light`（body 继承 light） | §P2.1.4 | ✅ |
| 输入卡/用户轮/滚动条 | 用户轮 inset `#884499` 2px；滚动条 `rgba(156,147,184,.4)` | 用户轮 inset `#884499` 2px；滚动条 `rgba(42,36,64,.4)` | P1-3 / §P2.5 #9/#16 | ✅ |
| tool 行 | `#1B103080`（`rgba(27,16,48,.5)`） | `#2A24400F`（`rgba(42,36,64,.06)`） | §P2.5 #7 | ✅ |
| hovercard / tooltip | 深底 `#1B1030` / `#241838` + 静态浅字 | 同（不会变浅底浅字） | §P2.6-4/5 | ✅ |

## 6. dark P0/P1 不退化（回归哨兵）

| 项 | P1 已验收值 | 本次 dark 实测 | 判定 |
|---|---|---|---|
| body token / 官方缺失 / 颜色语义残留 | 335 / 0 / 0 | **335 / 0 / 0** | ✅ |
| 头部 25:00 | caption `#857BA0`，内容 `25:00` | `rgb(133,123,160)`，content `25:00` | ✅ |
| hero 底纹 / hero 25:00 | `.08` / `#9C93B8` | 0.08 / `rgb(156,147,184)` | ✅ |
| 输入卡底缘线（idle→focus） | border-l1 30% → `#9B6BFF` | `rgba(42,36,64,.3)` → `#9B6BFF` | ✅ |
| 用户轮 2px 信号条 | inset 2px `#884499` | `rgb(136,68,153) 2px inset` | ✅ |
| 成员点 4 色 | `#BB6688`/`#8888CC`/`#CCAA88`/`#DDAACC` | 同（3 组 live + 4 组 CSSOM） | ✅ |
| 微动效 | 会话行 120ms ease-out；composer 4 按钮 120ms | 行 `background-color,color 0.12s ease-out`；4 按钮 `0.12s ease-out` | ✅ |
| **bottom-toggle 宿主曲线** | `background, color` / `.3s` / `cubic-bezier(.4,0,.2,1)` | **`background, color` / `0.3s, 0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`**（hero 与会话页一致；light 同） | ✅ |
| reduced-motion（新 context `reduce`） | 会话行/composer/toggle 0s | `none` / `0s` 全部 | ✅ |
| console error | 0（干净会话） | **0**（hero/long/hovercard/code/code-lang/tooltip 六阶段均 0；纯加载控制组 0） | ✅ |

## 7. 主题切换 / console / 清理

- `tools/gui_theme.py`：设置 UI 路径（账号菜单→设置→通用设置→外观）实跑可用；`light` 抓完自动 `set_theme("dark")` 并校验成功；**收尾实测 GUI = dark**（`data-ds-theme-source=dark`、body 有 `data-ds-dark-theme`、html/body colorScheme `dark`），skin 仍 `nightcord-at-25`。
- console：两主题各阶段均 **0 error / 0 pageerror**；未打开旧 PPTX 会话（该会话的宿主 `/api/present.open` 500 属既有数据问题，与皮肤无关，本次未触碰）；控制组（纯加载）0。
- 演示会话清理：`session-00b3fa63…`（25分钟倒计时Python程序）已归档、侧栏不可见；当前可见 6 行与 `.team/builder/p2/session-cleanup.json` 的 after 列表一致，用户原有会话（DSH Nightcord…/【任务】DSH…/复用PPTX…/凌晨一点空房间对话/个人空房间）全在，**无异常新增**（仅 app 自带空会话占位，清理前就存在）；工作区根无 `empty_room_countdown.py` 残留。
- preview 长对话里「git/index.lock」一句为真实对话内容（Lead 已知，记为 nice-to-have，不阻塞）。

## 8. preview / manifest / catalog

| 项 | 实测 | 判定 |
|---|---|---|
| 4 张 JPG | 1440×900、RGB、可解码：`light-empty 258.2KB` / `light-long 349.0KB` / `dark-empty 215.7KB` / `dark-long 327.5KB`（全部 150–450KB） | ✅ |
| 文件名白名单 | `skin/preview/` 恰好 4 张，命名符合 `(light|dark)-(empty|long).jpg` | ✅ |
| PNG→JPG 一致性 | PNG 原图（`.team/builder/p2-previews/`）同尺寸；逐像素平均差 0.315 / 0.553 / 0.402 / 0.517（≤8） | ✅ |
| 场景核对（人眼） | 空态=hero 标题+25:00+输入卡 idle+成员点；长对话=用户轮 2px+python 代码块（深底、banner 亮字）+助手回复+底部状态条；明暗同构图 | ✅ |
| `skin.json` schema | 按 `skin-manifest-v2.schema.json` 手工校验：`additionalProperties:false` 无未知字段、required 齐全、version `0.2.0` semver、accent 六位 hex、tags 唯一、preview 仅 light/dark 且为目录内相对路径、contributes 文件存在 | ✅ |
| manifest preview | 指向**空态一对** `preview/light-empty.jpg` / `preview/dark-empty.jpg`；长对话两张只在 README 引用 | ✅ |
| catalog | `ok:true`、`diagnostics:[]`、本皮肤 entry `warnings:[]`；`preview.light/dark` HTTP **200**（264372 / 220908 B，与仓库文件同大小） | ✅ |
| 部署 | repo↔deployed 10 文件 SHA256 全同 | ✅ |

## 9. README / NOTICE / attribution

| 判据 | 实测 | 判定 |
|---|---|---|
| 非官方声明显眼 | 根 README 第 6–8 行（加粗 **Unofficial fan work.**，SEGA/Colorful Palette/Crypton/DeepSeek）；skin/README 第 6–8 行；中文两份同 | ✅ |
| 无官方素材表述 | 明写「不含官方立绘、logo、游戏截图、品牌元素」，并声明 PJSK 权利归属 | ✅ |
| 素材归属 | 自绘 SVG（源自 ppt-25ji，可分发）/ observatory BSD-3（全文在 NOTICE）/ skin-center Apache-2.0（未修改）；NOTICE 增补 `skin/preview/*.jpg` 自拍截图与 `shots/` 不分发 | ✅ |
| 无 secret/cookie/内部绝对路径 | grep `D:\`、`127.0.0.1`、cookie、secret、api_key、Bearer 等：README/NOTICE **0 命中**（仅 `%USERPROFILE%\.dsh\skins\…` 这类安装路径，属正常用户路径；内部路径未写入） | ✅ |
| 无夸大 | 未出现「官方/授权/正版」等表述；兼容性写明「实测 0.2.2-rc.5」「:has() Chromium 105+」降级 | ✅ |
| attribution 与 README 一致 | `skin.json.attribution` 文本（自绘 ppt-25ji + 非官方 + 与 SEGA/Colorful Palette/DeepSeek 无关联）与 README/NOTICE 口径一致，未夸大 | ✅ |

## 10. docs 一致性（v2.5.2 / token-map v2.0 / delivery-spec ↔ 实现）

| 文档 | 核对点 | 实测 | 判定 |
|---|---|---|---|
| design-facts v2.5.2 | 文首版本 | `v2.5.2`（2026-11-27，banner 修正 + 宿主依赖登记） | ✅ |
| §P2.5 | **25 条**处理清单 | 25 行齐全；逐条与 patches.css 对照：color-scheme 无 `!important`、画布/details/tool/滚动条/成员 4 组/hero α/shiki 前景+9 色/代码块文字/banner 修正**全部一致** | ✅ |
| §P2.6 | light 偏差记录 | 15 条（成员 A、focus 保留、hero .30、代码块 B、浮层深底、滚动条、banner 等），与实现/拍板一致 | ✅ |
| §P1.12 | **8 锚点 + 7 项回归** | 8 行锚点（第 8 行 `[data-code-block-banner='true']` 在列）、回归清单「7 项」且逐项内容与实现对应；`:has()` 降级说明在 | ✅ |
| §P2.3 | WCAG 表 vs 实现 | 108 条声称值复算偏差 0；代码块 16.64/11.5、成员 4.91/4.53/3.66/3.66、focus 3.05–3.37、hero 25:00 4.98 等均与 live/token 一致 | ✅（数值） |
| §P2.7 / token-map §I | Lead 拍板 4 项 | 成员色 A / focus #9B6BFF / hero .30 / 代码块 B；token 值与 patches 直给值一致，`pendingDecisions` 空 | ✅ |
| token-map v2.0 | schema / §0.4 例外清单 | 139×{light,dark} schema 与 gen 兼容；code-block 4 token + dark-overlays 4 token + `tooltip-key-bg` light 例外与 skin.css/live 值一致；`light=dark` 43 条、有 light 专属 96 条（139−43）自洽 | ✅ |
| p2-delivery-spec | 实现对照 | §2 gen 规则（schema 校验/渲染/块解析/字节自检）、§3.1–3.2 patches 逐条、§3.2 第 25 条、§3.3 manifest 精确值、§5 验收命令均与实现一致；仅 §3.4 preview 参数有 2 处偏差（见 nice-to-have N4） | ✅（余 N4） |
| 事实来源 | 无「均不覆盖」类旧错误说法 | grep 无 | ✅ |

## 11. must-fix

**无。** 未发现功能/验收级缺陷：双主题 token 与 patches 生效、light WCAG 实际口径达标、dark 不退化、preview/manifest/catalog/README 均满足 P2 判据。

## 12. nice-to-have（5 组，均不阻塞；建议收尾/fix 轮顺手）

1. **README 版本与计数引用过期**（README 是 P2 分发物，指向的文档已升版）
   - `README.md:70` / `README.zh.md:65`：`design-facts.md`（v2.5）→ 实际 **v2.5.2**；
   - `README.md:86` / `README.zh.md:83`：「six-item / 六项清单」→ §P1.12 现为 **7 项**（v2.5.2 加 banner 项）；
   - `README.md:61` / `README.zh.md:55`：`test_skin.py ... (28+ / 本地断言 28+ 项)` → 当前 **32 项**；
   - `README.zh.md:72`：链接 `docs/p2-acceptance.md` 目前不存在（task-13 才会产出；若该文件在收尾前不落地，属悬空链接）。
   建议：提交 README 时统一改成 v2.5.2 / 7 项 / 32 项；p2-acceptance 链接等 task-13 落地后自然成立（或先标注「待 P2 收尾」）。
2. **`skin/patches.css:458` / `:461` 注释里 banner 图标对比度写 11.2**：实际 `#C9C2DC` on `#0D0817` = **11.5**（design-facts §P2.3.4/§P2.5 #25、live 实测、builder 报告均为 11.5）。纯注释错数，建议改 11.2 → 11.5（两处）。
3. **design-facts 内部版本/计数小瑕**：
   - `docs/design-facts.md:632` §P2 段头仍写「版本 v2.5.1」，与文首 v2.5.2 不一致（v2.5.2 只改了 §P2 内条目，未刷段头）；
   - `docs/design-facts.md:899`「light **17 组**正文 token × 4 面全 PASS」，而 §P2.3.1 表实际列 **12 行**（ink-1/2/3/caption/4/mid/bluish/accent-ink/link/error/warn/document-preview）。建议改「12 组（表列）」或补足 17 组数据。
4. **delivery-spec 与实现的两处参数偏差未回写 docs**（builder 在 `.team/builder/p2-preview.md §2` 有记录，spec 仍是旧值）：
   - `docs/p2-delivery-spec.md:149` 写「JPG **quality 90**」，实际 `capture_preview.py` 用 **q100 + 4:4:4**（体积仍落 150–450KB，无质量问题）；
   - `docs/p2-delivery-spec.md:150` 建议长对话场景用「【任务】DSH…」会话，实际用演示会话「25分钟倒计时Python程序」（构图/可读性更好，已归档清理）。
   建议：spec 改为 q100/4:4:4 并注明「实现用演示会话（已归档）」；或至少在 spec 标「实现偏差见 builder 报告」。
5. **preview 商店图内容暴露本地会话标题/路径（隐私向，非阻断）**：4 张图侧栏可见用户真实会话标题（`DSH Nightcord 皮肤 P1 收…`、`复用PPTX…`、`凌晨一点空房间对话` 等）与演示会话名「25分钟倒计时Python程序」；长对话正文可见内部路径 `D:\remove\empty_room_countdown.py` 和「git/index.lock」自述（Lead 已知该句为真实内容、已记 nice-to-have）。若这批图用于对外商店/分发，建议：裁掉或模糊侧栏会话区、或换干净 profile 拍空态；不裁也不影响验收（当前是真实自拍界面、不含 secret）。

## 13. 未覆盖 / 交 verifier 的复测重点

- **light WCAG 必须用实际口径**：`check_contrast.py` 的 token 模型会报 4 条（codeBlock/tooltip/hovercard/hovercardSecondary）；请按 §4.3 复核（live 值：代码块 `#EDEAF7@#0D0817=16.64`、tooltip `#fff@#241838=16.63` 可用 hover `[data-dsh-bottom-toggle]` 触发 `span[role='tooltip']`、hovercard `#fff@#1B1030=18.05` / `#CFD3D6@#1B1030=11.98`），不要直接判 fail。
- **代码块两主题**：普通代码块会话 `【任务】DSH「25时、Nightcord见」（session-a13b2a4a）可看 banner 标签/图标；含语言（js）代码块用「人格创建影响与harness文档总结」（session-53d19377）看 shiki 9 色 span。
- 回归哨兵：dark `body 335 / 官方缺失 0 / 颜色语义残留 0`；`[data-dsh-bottom-toggle]` 必须仍为 `background, color` / `0.3s` / `cubic-bezier(0.4,0,0.2,1)`（light 亦同）；composer 4 按钮 120ms；session 行 120ms；reduced-motion 0s。
- preview：4 图 1440×900 / PNG↔JPG 一致 / manifest 空态成对 / catalog `warnings:[]`、`diagnostics:[]`、preview HTTP 200；部署 10 文件 SHA256 全同。
- 收尾：确认 GUI 留在 **dark**、active=`nightcord-at-25`；演示会话仍归档、无异常新增会话。
- 文档 nit：若 fix 轮处理 §12 的 N1–N4，复跑 docs 引用对照即可（不影响实现）。

## 14. 证据文件

- 完整报告（本文件）：`.team/reviewer/review-p2.md`（仓库回写：`docs/reviews/review-p2.md`）
- reviewer 独立探针：`.team/reviewer/tools/{check_static_p2,p2_wcag,check_doc_wcag,check_preview,check_catalog,p2_pixel_stats,probe_p2_live,probe_p2_final,probe_skin_cssom,probe_cssom_rules,dbg_skin_sheets,probe_tooltip_live}.py`
- 原始数据（JSON）：
  - 静态：`.team/reviewer/out/p2-static.json`
  - token dump：`tokens-p2-dark.json` / `tokens-p2-light.json` + `.residual.json`（reviewer out）
  - WCAG：`p2-wcag.json`（模型 + 4 条实际口径校正）、`p2-doc-wcag.json`（design-facts 108 条复算）
  - live：`p2-live-dark.json` / `p2-live-light.json`、`p2-final.json`、`p2-skin-cssom.json`、`p2-dbg-sheets.json`、`p2-tooltip.json`
  - preview/manifest/catalog：`p2-preview.json`、`p2-catalog.json`
  - 截图亮度：`p2-pixel-stats.json`
  - 会话探查：`p2-discover.json`、`p2-sessions.json`、`p2-more-sessions.json`、`p2-code-dom.json`
- reviewer 自拍截图：`.team/reviewer/out/p2-{dark,light}-{hero,long,focus,code,codeblock,code-lang,hovercard,tooltip}.png`
- builder 对照证据（只交叉核对）：`.team/builder/p2.md`、`p2-preview.md`、`p2/session-cleanup.json`、`p2-previews/`

## 15. 最终判定

**PASS**（must-fix 0；nice-to-have 5 组均为文档/注释/图面内容精度级，不阻塞 verifier 最终验收）。
关键两行：**light WCAG 实际口径：4 条 token 模型伪报经 live/DOM 复核全部达标（16.64 / 16.63 / 18.05 / 11.98），校正后 required fail = 0**；**dark P0/P1 不退化：body 335 / 官方缺失 0 / 颜色语义残留 0、bottom-toggle 宿主 `.3s cubic-bezier(.4,0,.2,1)`、25:00/输入卡线/用户轮 2px/成员点/hero .08/微动效全部与 P1 一致**。
