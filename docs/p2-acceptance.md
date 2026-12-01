# P2 验收报告（明暗双主题 + 4 张 preview + README / 非官方声明 / attribution）

> 2026-11-27 · lead 起草（verifier 独立结论回填后定稿）
> 范围：light 版（同一皮肤双主题）、token-map v2.0 双值、patches light/dark 分块、4 张 preview + manifest `preview` 空态成对、skin/ 与仓库根 README、NOTICE / attribution
> 规格依据：`docs/design-facts.md` **v2.5.3 §P2**（机制 / light 色板 / WCAG / patches 清单 / 偏差 / 验收口径）、`docs/token-map.md` **v2.0**、`docs/p2-delivery-spec.md`

## 0. 一句话结论

**PASS。** 同一皮肤实现明暗双主题（`:root` light 139 条 + `body[data-ds-dark-theme]` dark 139 条，单 stylesheet、可字节复现）；light 是同一间房间开灯——`#F5F5F9` 苍白淡紫底 + 深墨紫字，不反色；暗色 P0/P1 全部不退化（body 335 / 官方缺失 0 / 颜色语义残留 0 / WCAG required 38/38 / bottom-toggle 宿主曲线 / console 0）；light 侧同样 335/0/0、实际口径 WCAG required fail 0；4 张 preview + manifest `preview` 空态一对 + README/NOTICE/attribution 齐备。reviewer 复审 **PASS**（must-fix 0），verifier 最终独立验收 **PASS**（A–J 全过、无阻断项）。

## 1. 本阶段改了什么（commit）

| commit | 内容 |
|---|---|
| `5bd90aa` | design-facts **v2.5**：新增 §P2（机制实测 / light 色板 / WCAG / 「同一间房间开灯」判据 / patches 25 条清单 / 偏差 / 待拍板）；token-map **v2.0**（139 token × light/dark）；新增 `p2-delivery-spec.md` |
| `e6fd48f` | design-facts **v2.5.1**：Lead 拍板 4 项冻结（成员色 A / focus 保留 #9B6BFF / hero α .30 / 代码块方案 B）；token-map §I 改拍板结果 |
| `fb4548a` | 工具：`gen_skin_css.py` 双块生成 + `check_skin`/`test_skin`/`dump_tokens`/`gui_shot`/新增 `gui_theme.py` 双主题化 |
| `23b9e57` | 皮肤：`skin.css` 双块（139×2）+ `patches.css` light/dark 分块（color-scheme 去 `!important`、画布、成员点、hero α、shiki 9 色、代码块文字等） |
| `05470fc` | 修正：light 代码块 banner 语言标签/图标对比度（3.47/2.13 → **16.64/11.5**，锚点 `[data-code-block-banner='true']`） |
| `c8d10a4` | design-facts **v2.5.2**：登记 banner 修正（§P2.5 #25）+ §P1.12 第 8 个宿主锚点 + 回归清单 7 项 |
| `fd1a52c` | preview 4 张 + `skin.json` **0.2.0**（preview 空态成对 / tags / description / attribution）+ `tools/capture_preview.py` |
| `f1b2a2f` | README（`skin/` + 仓库根，中英）+ NOTICE 素材归属 |
| `b3d7b03` | reviewer P2 复审 PASS 报告入库（must-fix 0） |
| `03d44b4` | patches §25 注释精度（图标 11.2→11.5，无逻辑改动） |
| `a4d1229` | design-facts **v2.5.3** 精度收尾（§P2 段头 / 正文 17 token×4 面口径 / delivery-spec preview 终参数） |
| `3282262` | README 引用精度（v2.5.3 / 回归七项 / 断言 32） |

## 2. 双主题机制与 token 层

| 项 | 实现 | 依据 |
|---|---|---|
| 机制 | `:root` = light 基础 + `body[data-ds-dark-theme]` = dark 覆盖，单 `skin.css` 两块 | §P2.1 live 实测（加载器 `:root`→scope、alias/specific reset 后 clone 到 body；dark 块 scope 后只在暗色生效） |
| 生成 | `tools/gen_skin_css.py` 由 `docs/token-map.json` v2.0 生成；**可字节复现**（SHA256 `295ab5ea9d62…`，重跑一致） | §P2.8-1 |
| token 规模 | **139 个名字 × 2 主题 = 278 条声明**；名字/顺序与 v1.2 完全一致；不新增 `--dsw-*`；逃逸舱仍 2 个 | token-map v2.0 §0 |
| 非颜色 | 10 条（6 条 light 专属值：3 阴影 + 3 组引导渐变；其余同值） | token-map §0.2 |
| 例外（两主题同值） | 代码块 4 token、dark-overlays（toast/tooltip/hovercard 等）、强调透明族/品牌填充/非颜色 43 条 | token-map §0.4 |
| 回退 | light 深色浮层 = 官方静态浅色标签的机制约束；代码块 = 「房间里仍亮着的屏幕」 | §P2.6 / §P2.8 风险 |

## 3. light 设计（Lead 已拍板；值见 token-map v2.0）

| 项 | 采用值 | 说明 |
|---|---|---|
| 底色 | canvas `#F5F5F9` / wall `#EFEDF5` / bg-1 `#FAF9FD` / bg-2·bg-3 `#FFFFFF`（inset `#F1EEF7`） | 用户拍板 `#F5F5F9` 苍白基调；苍白淡紫、不反色 |
| 文字 | ink-1 `#2A2440` / ink-2 `#4A4362` / ink-3 `#6A6284` / caption `#6F6787` / dimmed `#857E9B` | 与 dark 同角色，16 组正文 × 4 面全 PASS（最差 caption on wall 4.56） |
| 强调 | `#884499` **不变**（on bg-1 6.01）；hover `#9A55B0` 不变；accent-ink `#7E3F91`；link `#6B4FB8`；focus **`#9B6BFF` 保留**（3.05–3.37 过 1.4.11 3:1） | 角色/值口径不推翻；focus 余量薄已记偏差 |
| 状态 | error `#B04A3E` / success `#4E7D52` / warn `#8A6E2F` | 对 light 面 ≥4.57 |
| 成员色 light 变体 | `#B14A70` / `#6B6BB8` / `#A67A3F` / `#B26B9B`（方案 **A**） | 原色在浅底仅 1.87–3.73（绘名/瑞希 <3:1）；A 全过 3:1、偏差最小 |
| hero 底纹 | light `opacity: .30`（dark 覆盖回 `.08`） | 浅色 SVG 在浅底 `.08` 不可见；`.30` =「铅笔稿、空而不空」；`.45` 开始像贴图 |
| 代码块 | **两主题同深底** `#0D0817` + patches 钉官方 dark shiki 9 色 + 前景 `#EDEAF7`（方案 **B**） | 官方 light 语法色 7/9 <4.5；沿用 P1「语法色不映射」；9/9 ≥7.97 |
| banner | 语言标签 `#EDEAF7` 16.64、图标 `#C9C2DC` 11.5；锚点 `[data-code-block-banner='true']` | light 下宿主 label-secondary 2.13 → 必修；dark 标签由 #9C93B8 变亮为 16.64（已记偏差） |
| 浮层 | toast / tooltip / hovercard 两主题深底（官方静态浅色标签约束） | 实际渲染 16.63 / 18.05 / 11.98 |

**「同一间房间开灯」判据（§P2.4）**：明暗并排不出现反色/换皮感；浅色无大面积暗面（light 空态 mean L **0.864**、p5 0.823、近黑 **0%**；dark 空态 mean L **0.014**、近黑 97.7%）；成员点/25:00 两主题都在且不抢。

## 4. patches 与实现约束

- §P2.5 清单 **25 条**：改/新增 10 条（color-scheme 去 `!important` 拆两条、画布、details、tool 行、滚动条、成员点 light+dark、hero α、shiki 前景、shiki 9 色、代码块文字、banner 修正），其余 token 双值或纯结构不动。
- 统计：规则 **48**、`!important` **4**、dark 覆盖 **10**、`[class*=]` **0**、无 rgba/color-mix、url 仅 `assets/empty-sekai.svg`。
- 宿主依赖新增：`[data-code-block-banner='true']`（第 8 个非契约锚点）；升级回归清单 **7 项**（§P1.12）。

## 5. preview / README / 署名

| 项 | 结果 |
|---|---|
| preview 4 张 | `skin/preview/light-empty.jpg`（258.2 KB）、`light-long.jpg`（349.0 KB）、`dark-empty.jpg`（215.7 KB）、`dark-long.jpg`（327.5 KB）；1440×900 RGB、JPG q100 + 4:4:4、console 0 |
| manifest | `preview: {light: preview/light-empty.jpg, dark: preview/dark-empty.jpg}`（空态成对）；`version 0.2.0`；`tags` 含 dual-theme/light；`attribution` 与 README 一致 |
| 皮肤中心 | catalog `warnings: []` / `diagnostics: []`；active=`nightcord-at-25`；preview HTTP 200 |
| README | `skin/README.md` + `skin/README.zh.md`（随皮肤分发）+ 仓库根 `README.md` + `README.zh.md`（开发/验收视角）；含非官方声明、安装/切换、明暗说明、兼容性/已知限制、素材归属 |
| NOTICE | 增补空态 SVG 自绘可分发、preview 自拍、shots 不随分发；BSD-3 底座原文保留 |
| 演示会话 | preview 用 builder 自建会话，拍完**已归档**（用户原有会话未动）；长对话正文含真实模型自述（「git/index.lock」句），对外发布前可按需裁剪/模糊侧栏 |

## 6. 验证

### 6.1 builder / architect 自测（实现期）

- `gen --check` PASS 且字节可复现（`295ab5ea…`）；`check_skin` PASS；`test_skin` 32/32；`sync.ps1` 后 repo↔deployed 10 文件 SHA256 全同。
- dark：body 335 / 缺失 0 / 颜色残留 0 / WCAG required 38/38 / console 0；8 屏抽拍 mean L 0.014。
- light：body 335 / 缺失 0 / 颜色残留 0 / 实际口径 WCAG fail 0 / console 0；8 屏抽拍 mean L 0.864、近黑 0%。

### 6.2 reviewer 复审（`docs/reviews/review-p2.md`，PASS / must-fix 0）

- 独立实跑全部静态/回归；light WCAG 4 条 token 模型伪报已按实际渲染校正（16.64 / 16.63 / 18.05 / 11.98）；dark 不退化逐项与 P1 一致；preview/manifest/catalog/README/NOTICE/docs 一致性全过。
- nice-to-have 5 组已收（README 引用、patches 注释、design-facts 段头/组数、delivery-spec 参数、preview 隐私提示）。

### 6.3 verifier 最终独立验收（`docs/reviews/verifier-p2-final.md`，PASS）

**对象 HEAD `3282262`**；独立实跑（自写探针 + 双主题 live + 真 DOM WCAG 校正），不采信 builder/reviewer；收尾已恢复 dark、active 不变。commit `14a19fc`。

| 项 | 实测（摘） | 判定 |
|---|---|---|
| A 静态/生成 | check_skin PASS 0 error；test_skin **32/32**；gen --check PASS 且独立重跑生成器**字节一致**（skin.css `295ab5ea…d8f4`） | ✅ |
| B 纪律/部署 | patches rules **48** / dark 覆盖 **10** / `!important` 4 / `[class*=]` 0 / rgba·color-mix·@import 0 / url 仅 1；skin.css **278 = 139×2**、与 token-map v2.0 零失配；repo↔deployed **10 文件 SHA256 全同**；active 双证 | ✅ |
| C 双主题 token | dark / light 均 **body 335 / 官方缺失 0 / 颜色语义残留 0**；colorScheme 与 dark attr 正确 | ✅ |
| D 双主题 WCAG | **dark required 38/38**；light 4 条 token 模型伪报用真 DOM 校正 **16.64 / 16.63 / 18.05 / 11.98** → **required fail 0**；banner 16.64/11.5；hero 25:00 light 实测 **5.23**；成员点 light 4 色对 bg-1/wall 3.31–4.91；focus light 3.05–3.53 | ✅ |
| E light live | 画布 **#F5F5F9**、hero **.30/cover/pointer-events:none**、时钟 **#6A6284**、成员 A 组 4 色（mismatch 0）、foucs/输入卡线/用户轮/滚动条、代码块 `#0D0817`+`#EDEAF7`+shiki 9 色、color-scheme light | ✅ |
| F dark 回归 | 画布 `#07050C`、hero `.08`、25:00 `#9C93B8`、成员原 4 色、120ms、**bottom-toggle 宿主 `.3s cubic-bezier`**、reduced-motion none、皮肤归属 console error 0 | ✅ |
| G preview/manifest | 4 JPG 1440×900 RGB 215.7–349.0KB、PNG↔JPG mean diff 0.315–0.553；manifest `0.2.0` + 空态成对 + tags/attribution；catalog `warnings:[]` `diagnostics:[]`；preview HTTP 200 | ✅ |
| H README/NOTICE | 非官方声明、素材归属三方、attribution 一致、敏感词/绝对路径扫描 0、无夸大（P2 状态由 Lead 更新为 PASS） | ✅ |
| I 截图/边界 | **16 张** `shots/p2-{1..8}-{light,dark}.png` + 2 张并排 `shots/p2-compare-{empty,long}.png`；1280×800 / 1920×1080 两主题抽验通过 | ✅ |
| J 人工判据 | 「同一间房间开灯」全过：同构图/不反色；light 空态近黑 **0.0%**、近白 17.0%（§P2.4 带内 10–25%）；代码块「屏幕」可读；浮层深底可读 | ✅ |
| **总判定** | **PASS**（A–J 全过，无阻断项；6 组记录级风险见 §7） | ✅ |

## 7. 剩余风险（不阻塞）

1. 宿主内部锚点（`[data-content-phase]`、`:has()`、`[data-conversation-header-corner]`、`data-message-bubble`、`data-row-key`、**`[data-code-block-banner='true']`**）非 semantic 契约，DSH 升级可能静默失效 → 按 §P1.12 **7 项**回归。
2. `:has()` 需 Chromium 105+（旧内核降级：hero 25:00 不出现、hero 页头部时钟可能重叠）。
3. 代码块/toast/tooltip/hovercard 两主题深底是机制约束（官方 shiki 语法盘 + 静态浅色标签）；若要求 light 全浅需重开 P1 语法色决定（P3 级别）。
4. light focus `#9B6BFF` 对 light 面 3.05–3.53，过 3:1 但余量薄（保留口径，未调值）。
5. preview 商店图侧栏含真实会话标题、长对话含内部路径与工具自述；对外发布前建议裁剪/模糊（Lead 已记录，未在本阶段处理）。
6. 主题切换依赖宿主设置 UI 路径（§P2.1.1）；路径变更时用 `data-ds-theme-source`/html attrs 判定。
7. **宿主内容侧 console 噪声**：打开含已交付 PPTX 的旧会话时，宿主 `/api/present.open` 返回 500 ×3（`Presented file unavailable.`，源 PPTX 已不在磁盘）；两主题完全相同、`pageerror 0`，皮肤纯 CSS 不发起网络请求 → 不计入皮肤 console（皮肤归属 console error 0）。
8. **hero 25:00 最坏理论值**：当前实测字下无线稿（min 5.23 ≥4.5）；若未来 hero 线稿恰好从时钟文字下穿过，对单根 `#6B6280` 线（α .30 合成 `#CCC9D5`）为 **3.48** —— 属「装饰线非文字背景」口径外，换版式时需复测。
9. **light 设置页大暗面**：p2-7-light 约一半深色像素来自官方 modal 遮罩 `bg-mask-1`（墨 80%，token-map 设计值），属模态机制；主页面 light 近黑 0–7.6%（仅代码块）。
10. **light 长对话 near-white 73.7%**：白面层级（bg-layer-1 `#FAF9FD` 亮度 >0.90）与滚动位置口径，非纯白泛滥；空态近白 17.0% 在 §P2.4 带内。

## 8. P2 收口与后续

- P2 三件套（双主题 / preview / README+声明+attribution）完成并验收；`skin.json` = **0.2.0**。
- P0（暗色，tag `p0-v0.1.0`）、P1（两批 PASS）、P2（本报告）全部收口；token 白名单 335 / 139 名字纪律全程未破。
- 后续可选：上架工坊（provenance 流程另议；`refs/`、`shots/` 不进分发）、preview 隐私裁剪、light 浮层/语法色若要全浅另立 P3。
