# P2 最终独立验收报告（明暗双主题 + preview + README）

> 负责人：verifier-p2 · 验收时间：2026-11-27 23:23–23:50（Asia/Shanghai）
> 仓库：`D:\remove\dsh-nightcord-skin`（独立 git）· 验收对象 HEAD **`3282262`**（开工时 `git status --porcelain` 空）
> 环境：DSH 0.2.2-rc.5 + skin-center 0.4.22 · GUI `http://127.0.0.1:59165` · skin=`nightcord-at-25` · playwright(python) headless Chromium 1440×900 sRGB · 主题切换走 `tools/gui_theme.py`
> 口径：`docs/design-facts.md` **§P2.8**（v2.5.3）+ task-12 判据。全部数字为本轮独立实跑/自写探针（`.team/verifier/p2-final/`），不采信 builder/reviewer 结论；builder/reviewer 证据只作交叉对照。
> 收尾状态：**已恢复 dark**，`theme.source = 'dark'`、`body[data-ds-dark-theme]` 存在、`html colorScheme=dark`；active 仍 `nightcord-at-25`（`~/.dsh/skin-center-active.json` + `/api/skin-center/v2/active` 双证）。

## 0. 结论

**PASS。** 机器判据与人工判据全过；A–J 十项无阻断项。
遗留 6 组记录级风险（非皮肤缺陷 / 内容侧 / 精度级），见 §7，均不阻断 P2 放行。

一句话：双主题 token（335/0/0 ×2）与 patches 双块 live 生效；暗色 P0/P1 零退化；浅色 `#F5F5F9` 非反色、hero α .30、代码块深「屏幕」、banner 16.64/11.5、light WCAG 4 条 token 模型伪报已用实际 DOM（真 tooltip / 真 hovercard / 真代码块）逐条校正为 16.63 / 18.05 / 11.98 / 16.64，校正后 required fail = 0；4 张 preview / manifest / catalog / README / NOTICE / 部署一致性全过；8 屏 × 明暗 + 2 张并排对照落 `shots/p2-*`。

## 1. A–J 验收表

| # | 项 | 判据 | 实测（独立复跑） | 结论 |
|---|---|---|---|---|
| A | 静态/生成 | check_skin / test_skin / gen --check | `check_skin.py --skin skin` **PASS 0 error**（4 条白名单 WARN：1 svg + 4 preview + 2 逃逸舱 token）；`test_skin.py` **32/32**；`gen_skin_css.py --check` PASS，独立重跑生成器后 `skin.css` **字节完全一致**（SHA256 `295ab5ea9d62…d8f4`，重跑前后同 hash、工作区无 diff） | ✅ |
| B | 静态纪律 | rules 48 / dark 10 / important 4 / class*=0 / url 白名单 / 139×2 | patches 去注释后：`{` **48**、dark 覆盖规则 **10**、`!important` **4**、`[class*=]` **0**、`rgba()/color-mix()/@import/@keyframes` **0**、`url()` 仅 `assets/empty-sekai.svg` **1**、`--dsw-*` 名字仅 2 个逃逸舱；skin.css 声明 **278** = light **139** + dark **139**、唯一名 **139**、两主题名字集合相同、与 token-map **v2.0 零失配**（139×2 逐值）；逃逸舱值 = token-map §E（2 条） | ✅ |
| C | 部署一致性 | repo ↔ `%USERPROFILE%\.dsh\skins\nightcord-at-25` | 文件数 **10 = 10**、文件名集合相同、**SHA256 全同（mismatch 0）**、deployed 无多余文件；active 文件/API 均 `nightcord-at-25` | ✅ |
| D | 双主题 token | body 335 / 官方缺失 0 / 颜色语义残留 0 / colorScheme & dark attr | dark：body **335**、缺失 **0**、与基线比 341 条中 变 140 / 残留 201 → **color 0** / noncolor 201 / unknown 0；`html colorScheme=dark`、`body[data-ds-dark-theme]` 有。light：body **335**、缺失 **0**、变 140 / 残留 201 → **color 0**；`html colorScheme=light`、body 无 dark attr。light 快照抓完自动恢复 dark（`theme_restored_dark: true`） | ✅ |
| E | 双主题 WCAG | dark required 38/38；light 校正后 0 fail；正文 ≥4.5 / UI ≥3 | token 模型：dark **38/38 PASS**（fail 0；observe 4 条为官方即不达标项）；light 34/38，4 条 fail 全部为**浮层深底静态浅字**模型伪报→ 实际渲染口径实测 **全部 PASS**：codeBlock `#EDEAF7`/`#0D0817` **16.64**、tooltip `#fff`/`#241838` **16.63**（真 hover `[data-dsh-bottom-toggle]` → `span[role='tooltip']`，两主题各一次）、hovercard `#fff`/`#1B1030` **18.05**、次级 `#CFD3D6` **11.98**（真 hover 会话行，两主题各一次）→ **light 校正后 required fail = 0**。banner 语言标签 **16.64** / 图标 **11.5**（live banner bg `rgb(13,8,23)`）。hero 25:00 light 实测 **5.23**（逐像素对实际底图）；成员点 light 4 色对 bg-1/wall **4.91/4.53/3.66/3.66** 与 **4.43/4.10/3.31/3.31**；focus `#9B6BFF` light 3.05–3.53、dark 5.42–5.73 | ✅ |
| F | live computed（明） | 画布/hero/时钟/成员/焦点/代码块/输入卡/用户轮/滚动条/tool 行/color-scheme | 画布 `rgb(245,245,249)`=**#F5F5F9**（顶光 gradient 同形）；hero `::before` **opacity .30**、`background-size: cover`、`pointer-events:none`、`isolation:isolate`，中心 `elementFromPoint` 命中 hero 内容（不挡交互）；底纹资源 HTTP **200 image/svg+xml 17316 B**；hero 25:00 = **#6A6284**（12px/0.08em），hero 页 header 时钟 `display:none`；成员点 = **A 组 4 色**（#B14A70/#6B6BB8/#A67A3F/#B26B9B，按 UUID 末位分组，mismatch 0）；composer 静默线 rest `rgba(42,36,64,0.3)` 1px → focus **#9B6BFF**；用户轮 `inset 2px #884499`；tool 行 `rgba(42,36,64,0.06)`；滚动条 `rgba(42,36,64,0.4)`；代码块 `#0D0817` + `#EDEAF7` + banner `#EDEAF7`/`#C9C2DC` + shiki 9 色配置值与官方 dark 盘逐值一致（见 §2）；`color-scheme` 跟随 light | ✅ |
| G | live computed（暗）/P0-P1 回归 | 335/0/0、25:00、输入卡线、用户轮、成员原 4 色、hero .08、120ms、bottom-toggle 宿主曲线、console | 画布 **#07050C**；25:00 = **#9C93B8**（实测 min 6.05）；输入卡 rest 30% 墨 → focus `#9B6BFF`；用户轮 **#884499 2px**；成员点原 4 色 **#BB6688/#8888CC/#CCAA88/#DDAACC**（mismatch 0）；hero **opacity .08**；会话行/composer 4 按钮 **120ms ease-out**；`[data-dsh-bottom-toggle]` 宿主 **`background 0.3s cubic-bezier(0.4,0,0.2,1), color 0.3s …`**（未被皮肤压掉）；`prefers-reduced-motion: reduce` → 全部 `transition: none`；**皮肤归属 console error = 0、pageerror = 0**（宿主内容侧 3 条 `/api/present.open` 500 见 §7-1） | ✅ |
| H | preview / manifest / catalog | 4 JPG 1440×900 RGB 150–450KB；PNG↔JPG 一致；schema；catalog 空 warnings/diagnostics；preview HTTP 200 | 4 张 JPG：1440×900 **RGB**，light-empty 258.2KB / light-long 349.0KB / dark-empty 215.7KB / dark-long 327.5KB（全在 150–450KB）；PNG↔JPG mean abs diff **0.315/0.402/0.553/0.517**；manifest `preview` = light/dark **空态一对相对路径**，`version 0.2.0`、tags 含 `light`/`dual-theme` 无 `dark-only`、attribution 文本 = delivery-spec §3.3 原文、schema required/additionalProperties 校验 0 error；catalog HTTP **200** `ok:true`、`diagnostics:[]`、entry `warnings:[]`；preview light/dark HTTP **200**（264372 / 220908 B） | ✅ |
| I | README / NOTICE / attribution | 非官方声明、素材归属、一致、无 secret/cookie、无夸大 | 两份 README + NOTICE：非官方声明含 SEGA/Colorful Palette/Crypton/DeepSeek 且「不含官方素材」；素材归属三方齐（自绘 SVG / observatory BSD-3 全文 / skin-center Apache-2.0）；与 `skin.json attribution` 及 delivery-spec §3.3/§3.5 一致；敏感词扫描（api key/secret/token=/password/cookie/bearer/绝对路径）**0 命中**；README「无远程资源」与 `url()` 仅本地资产一致；无夸大（P2 状态写「实现完成，待最终验收」，本轮后由 Lead 更新） | ✅ |
| J | 截图 / 人工判据 | 8 屏 × 明暗 1440×900 + 并排 2 张 + 边界抽验；§P2.4「同一间房间开灯」 | `shots/p2-1..8-light/dark.png` **16 张** 1440×900 + `shots/p2-compare-empty.png` / `p2-compare-long.png`（PIL 左 light 右 dark，1440×900）；边界 1280×800 / 1920×1080 两主题抽验（`.team/verifier/p2-final/tmp/edge-*.png`，composer `inViewport:true`、120 flow 正常）。人工判据全过（§5） | ✅ |

## 2. 双主题数字对照（关键值）

### 2.1 token（`dump_tokens.py` + `classify_residual.py`，本轮新跑）

| 项 | dark | light |
|---|---|---|
| skin / body dark attr | `nightcord-at-25` / 有 | `nightcord-at-25` / **无** |
| `html[data-ds-theme-source]` / computed colorScheme | `dark` / `dark` | `light` / `light` |
| body token 条数 | **335** | **335** |
| 官方 token 缺失 | **0** | **0** |
| 与默认基线（341 条） | 变 140 / 残留 201 | 变 140 / 残留 201 |
| 残留分类 | **color 0** / noncolor 201 / unknown 0 | **color 0** / noncolor 201 / unknown 0 |
| 残留构成 | 字体/字阶 184 + 圆角 12 + corner-shape 2 + focus-ring-width 2 + backdrop 1 | 同 |
| 主题恢复 | — | 抓完自动回 dark（`theme_restored_dark:true`） |

light 抽样：bg-base `#F5F5F9`、bg-layer1 `#FAF9FD`、label-primary `#2A2440`、tertiary `#6A6284`、focus `#9B6BFF`、code-block `#0D0817`、hovercard `#1B1030`、tooltip/toast `#241838`、sidebar `#EFEDF5`、link `#6B4FB8`。dark 对应 P1 原值（`#07050C` / `#EDEAF7` / `#9C93B8` / `#A98BE0` …）。

### 2.2 WCAG（token 模型 + light 实际口径校正）

| 主题 | required 通过 | required fail | 说明 |
|---|---|---|---|
| dark | **38/38** | **0** | observe 4 条 = 官方默认即不达标项（dimmed 3.61 / interactiveHover 14.03 / border-l3 1.12 / border-l4 1.22） |
| light | 34/38 | **4（模型伪报）** | `text.codeBlock 1.34`、`text.tooltip 1.13`、`text.hovercard 1.22`、`text.hovercardSecondary 1.95` |

**light 4 条实际渲染校正（真 DOM 实测，不采信 token 配对）**

| 模型配对 | 实际前景 | 实际背景 | 实测对比 | 证据 |
|---|---|---|---|---|
| text.codeBlock | `#EDEAF7`（patches §24 钉死；live wrap/pre color `rgb(237,234,247)`） | `#0D0817`（live wrap bg `rgb(13,8,23)`） | **16.64** | live `[data-code-wrap]` |
| text.tooltip | `#FFFFFF`（官方静态 tooltip-label，live `#fff`） | `#241838`（live `rgb(36,24,56)`） | **16.63** | 真 hover `[data-dsh-bottom-toggle]` → `span[role='tooltip']`（两主题各一次） |
| text.hovercard | `#FFFFFF`（官方静态 hovercard-label-primary） | `#1B1030`（live `rgb(27,16,48)`） | **18.05** | 真 hover 会话行 → 244×168 hovercard（两主题各一次） |
| text.hovercardSecondary | `#CFD3D6`（官方 bluish-300） | 同上 | **11.98** | 同上（元信息/时间行；状态行 `#ADB2B8` 8.46 也过） |

校正后 **light required fail = 0**。补充：代码块 foreground **16.64**、banner 标签 **16.64** / 图标 **11.5**、toast label **14.03** / action **6.02**、shiki 9 色对 `#0D0817` **7.97–13.38**；hero 25:00 light 实测 **5.23**（146 个字形像素逐点对实际底图；按 §P2.3.5 `.30` 漫射底纹 `#F0EFF6` 复算 4.98）；成员点 light 对 bg-1/wall **4.91/4.43、4.53/4.10、3.66/3.31、3.66/3.31**；focus light **3.37/3.53/3.25/3.05**（bg-1/white/canvas/wall）、dark **5.42/5.73/5.61**。

### 2.3 live computed 对照（自写 playwright 探针，两主题各一遍）

| 项 | light | dark |
|---|---|---|
| 画布 `body::after` bg | `rgb(245,245,249)` | `rgb(7,5,12)` |
| hero `::before` opacity / size / pointer-events | **.30** / cover / none | **.08** / cover / none |
| hero 底纹资源 | `…/assets/empty-sekai.svg` HTTP 200 image/svg+xml 17316 B | 同 |
| hero 25:00 color | **#6A6284**（`rgb(106,98,132)`） | **#9C93B8**（`rgb(156,147,184)`） |
| hero 页 header 时钟 | `display:none`（内容仍 `"25:00"`） | 同 |
| 成员点 4 色（live `::before`） | `#B14A70 #6B6BB8 #A67A3F #B26B9B` | `#BB6688 #8888CC #CCAA88 #DDAACC` |
| 成员点分组校验 | 5 行 / 4 组 / mismatch **0** | 同 |
| composer 静默线 rest → focus | `rgba(42,36,64,0.3)` → **#9B6BFF** | 同（focus #9B6BFF） |
| 用户轮信号条 | `inset 2px #884499` | 同 |
| tool 行底 | `rgba(42,36,64,0.06)` | `rgba(27,16,48,0.5)` |
| 滚动条 | `rgba(42,36,64,0.4)` | `rgba(156,147,184,0.4)` |
| 代码块 | wrap `rgb(13,8,23)` + 前景 `rgb(237,234,247)` + banner label `#EDEAF7` / icon `#C9C2DC` | 同 |
| shiki 9 色（live computed `--shiki-token-*`） | `#4dabf7 #69db7c #8ce99a #adb5bd #faa2c1 #ffa94d #b197fc #ced4da #74c0fc` 全对 | 同 |
| 会话行 / composer 4 按钮 transition | **0.12s ease-out** | 同 |
| `[data-dsh-bottom-toggle]` transition | `background 0.3s cubic-bezier(0.4,0,0.2,1), color 0.3s cubic-bezier(0.4,0,0.2,1)` | 同 |
| reduced-motion | row/span/btn 全 `none` | 同 |
| tooltip 真渲染 | `#fff` on `rgb(36,24,56)` = 16.63 | 同 |
| hovercard 真渲染 | `#fff` 18.05 / `#CFD3D6` 11.98 / `#ADB2B8` 8.46 | 同 |
| 逃逸舱 token（live body） | `--dsw-alias-hovercard-bg:#1b1030`、`--dsw-alias-toast-action:#b98bc9` | 同 |
| `color-scheme` | light（inline 亦 light） | dark（inline 亦 dark） |

## 3. 部署 / 生成 / 静态（独立复算）

- `skin.css` 13929 B，SHA256 **`295ab5ea9d6267586693b59a0618fc1a63c1fb6f5581ee11bf8c73a25ce7d8f4`**；`patches.css` 24992 B，SHA256 `3be350863571dc956c074a7a9c1b061b928f2a655b1479100ded1d2f6a91d1b4`；`skin.json` `ee30778a33acc19c…`。
- 生成器重跑：`[PASS] … 字节可复现`，重跑前后 hash 相同、`git status skin/skin.css` 无变化。
- repo ↔ 部署目录：10 文件、名前集合同、**SHA256 mismatch 0**、无多余文件。
- catalog：HTTP 200 / `ok:true` / `diagnostics:[]` / entry `warnings:[]`；manifest preview light/dark HTTP 200。
- active：`nightcord-at-25`（文件 `initialized:true` + live API `ok:true`）。

## 4. 截图与人工判据（§P2.4「同一间房间开灯」）

**8 屏矩阵 × 明暗（`shots/`，1440×900）**

| n | 屏 | light | dark |
|---|---|---|---|
| 1 | 空态 hero | `shots/p2-1-light.png` | `shots/p2-1-dark.png` |
| 2 | 长对话 | `shots/p2-2-light.png` | `shots/p2-2-dark.png` |
| 3 | 代码块 | `shots/p2-3-light.png` | `shots/p2-3-dark.png` |
| 4 | 输入卡 focus/多行 | `shots/p2-4-light.png` | `shots/p2-4-dark.png` |
| 5 | 侧栏选中 | `shots/p2-5-light.png` | `shots/p2-5-dark.png` |
| 6 | 右栏详情 | `shots/p2-6-light.png` | `shots/p2-6-dark.png` |
| 7 | 设置→皮肤面板 | `shots/p2-7-light.png` | `shots/p2-7-dark.png` |
| 8 | 弹出菜单（模型） | `shots/p2-8-light.png` | `shots/p2-8-dark.png` |

并排对照（PIL 左 light 右 dark，各 720×900）：`shots/p2-compare-empty.png`、`shots/p2-compare-long.png`。边界抽验 1280×800 / 1920×1080 两主题：`.team/verifier/p2-final/tmp/edge-*.png`（composer 均在视口内）。

**判据逐条（人工看图 + 亮度统计）**

1. **同构图**：并排两张侧栏/主区/输入卡/时钟位置逐屏一致，无「换了个 App」。
2. **角色不变**：选中仍是紫点+浅紫底、徽标 `#884499`、成员 4px 点、25:00 同位置（两主题都在，不抢；light 时钟 `#6A6284`、dark `#9C93B8`）。
3. **亮在被照物**：light 背景/主区更亮、mock 深色只出现在代码块（「屏幕」）与 toast/tooltip/hovercard 深底；主页面无大面积暗面。亮度统计：light 空态 meanL **0.862**、近黑 **0.0%**、近白 **17.0%**（§P2.4 参考 16.9%，在 10–25% 带内）；dark 空态 meanL 0.012 / 近黑 96.8%；light 长对话 meanL 0.880 / 近黑 **0.0%**。
4. **不反色**：文字仍墨紫（light `#2A2440`），底仍淡紫白；未见把 `#EDEAF7` 当底色用。
5. **不刺眼 / 不脏**：无全页纯白（空态近白 17%），面阶差小 + 1px 线 + 低 alpha 影；代码块例外（读作屏幕）。
6. **代码块**：light/dark 都是深底「屏幕」，banner 标签/图标可读（16.64 / 11.5），语法色 9 色达标。
7. **浮层**：tooltip / hovercard 两主题都深底浅字（16.63 / 18.05 / 11.98），可读。
8. **边界**：1280×800 / 1920×1080 两主题布局不破，composer 完整在视口内。
9. 设置面板（p2-7）：light 下弹窗本体为浅色；窗外的深色是**官方 modal 遮罩**（`bg-mask-1` = 墨 80%，token-map §A1 设计值），属模态机制，不判「房间还是黑的」。

## 5. 复现命令（本轮实跑）

```powershell
$env:DSH_GUI_URL='http://127.0.0.1:59165'; cd D:\remove\dsh-nightcord-skin
python tools\check_skin.py --skin skin
python tools\test_skin.py
python tools\gen_skin_css.py --check        # 再跑 python tools\gen_skin_css.py 验字节一致
python tools\dump_tokens.py --theme dark  --out .team\verifier\p2-final\tokens-p2-dark.json  --baseline shots\tokens-baseline-default.json
python tools\dump_tokens.py --theme light --out .team\verifier\p2-final\tokens-p2-light.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py .team\verifier\p2-final\tokens-p2-dark.residual.json
python tools\classify_residual.py .team\verifier\p2-final\tokens-p2-light.residual.json
python D:\remove\.team\verifier\p2-final\static_numbers.py          # A/B/C 独立复算
python D:\remove\.team\verifier\p2-final\p2_final_live.py --theme light   # 8 屏 light + live 数字
python D:\remove\.team\verifier\p2-final\p2_final_live.py --theme dark    # 8 屏 dark + live 数字
python D:\remove\.team\verifier\p2-final\probe_gaps.py              # composer rest / 双主题 hovercard / 资源 200
python D:\remove\.team\verifier\p2-final\analyze.py                 # WCAG 校正 + 截图统计 + 并排图
python D:\remove\.team\verifier\p2-final\final_theme_check.py       # 收尾 dark / active
```

证据目录（不入库）：`.team/verifier/p2-final/{static-numbers.json, tokens-p2-*.json, wcag/, live-light.json, live-dark.json, gaps.json, analysis.json, tmp/edge-*.png, final-state.txt}`；完整报告 `.team/verifier/verify-p2-final.md`。

## 6. 剩余风险 / 不阻断项（记录，不判 FAIL）

1. **宿主内容侧 console 噪声**：打开 PPTX 工作流长会话时，宿主 `GET /api/present.open?sessionId=session-ca78cac6…` 返回 **HTTP 500 `Presented file unavailable.`** ×3（seq 711/965），两主题完全一致、`pageerror 0`。皮肤是纯 CSS、不发起网络请求，无法造成该 500；判为会话里「已交付文件」对应的源 PPTX 已不在磁盘（宿主/内容侧）。若验收严格要求字面「console 0」，此 3 条需按环境噪声单列。
2. **preview / 长对话内容含内部路径**：截图与 hovercard 文本出现真实内容 `D:\remove` 与模型自述 `git/index.lock`（reviewer 已记 nice-to-have）。对外裁剪另议，不阻塞。
3. **hero 25:00 最坏理论值**：实测字下无底纹线稿（min 5.23 ≥4.5）；若未来 hero 线稿恰好从时钟文字下穿过，对单根 `#6B6280` 线（α .30 合成 `#CCC9D5`）为 **3.48** —— 属「装饰线非文字背景」口径外风险，换版式时需复测。
4. **light 设置页大暗面**：p2-7-light 有约一半深色像素，来源是官方 modal 遮罩 `bg-mask-1`（token-map 设计值墨 80%），非主页面；主页面（1/2/3/4/5/6/8 屏）light 近黑 0–7.6%（仅代码块）。
5. **README 引用的 `docs/p2-acceptance.md`**：验收时该文件尚未入库（HEAD `3282262` 无此文件；会话期间出现为未跟踪文件，非 verifier 产出）。README 的「P2 待最终验收」表述与本轮 PASS 需 Lead 更新；链接目标需随最终文档一并入库。
6. **light 长对话 near-white 73.7%**：为白面层级（bg-layer-1 `#FAF9FD` 亮度 >0.90 被计入）与滚动位置差异，非纯白泛滥；空态 17.0% 在 §P2.4 带内。
