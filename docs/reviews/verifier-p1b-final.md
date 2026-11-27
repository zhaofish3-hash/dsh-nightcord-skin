# P1 第二批最终独立验收（task-17 等价，A–J）

- 结论：**PASS（A–J 全过；fail=0）**
- 验收时间：2026-11-27 20:14–20:35（Asia/Shanghai）  GUI：`http://127.0.0.1:59165`  skin=`nightcord-at-25`  dark
- 对象：HEAD `3611ffe`（实现 `50eee43` + N9 `87acdbd`/`8c35fcb`/`040d2dd` + docs v2.4.2/v2.4.3 `b67bb8c`/`3611ffe` + reviewer 回写 `dc73301`）
- 方法：只读验收（playwright python live computed + 像素采样 + CSSOM 枚举 + 静态工具），**不采信 builder/reviewer 结论**
- 写范围：本报告 + `shots/p1b-final-{hero,session}.png`；不改 `skin/`、不动 active

## 0. 判定

**PASS。** 判定口径 10 条 FAIL 条件逐条无触发（hero 底纹铺法/透明度/层级/不挡交互/只 hero 页；hero 25:00 字阶色值间距；hero 页时钟隐藏；session 行 120ms ease-out 只颜色属性；reduced-motion 0s；shiki 前景；token 官方缺失/颜色语义残留；console error；边界 cover 变形/溢出；部署与仓库一致性）。
允许 observe 2 条（装饰边框对比度策略 observe）；N9 后 button 作用面以最终 CSS 为准记录，bottom-toggle 确认宿主曲线。

## 1. 实跑命令与结果

```powershell
$env:DSH_GUI_URL='http://127.0.0.1:59165'
cd D:\remove\dsh-nightcord-skin
python D:\remove\.team\verifier\tools\check_p1b.py --iter final        # pass=31 fail=0 warn=0 info=3，exit 0
python D:\remove\.team\verifier\tools\probe_p1b_final.py               # 独立 live 探针（本轮新建）
python tools\dump_tokens.py --out D:\remove\.team\verifier\reports\final\tokens-p1b-final.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py D:\remove\.team\verifier\reports\final\tokens-p1b-final.residual.json   # [color] 0，exit 0
python D:\remove\.team\verifier\tools\check_contrast.py --dump ... --baseline ... --out ...               # required fail=0
python tools\check_skin.py --skin skin                                 # PASS 0 error（2 条既有 WARN=逃逸舱）
python tools\test_skin.py                                              # 28 通过 / 0 失败
python tools\gen_skin_css.py --check                                   # 139 条 = 期望 139 PASS
```

## 2. A–J 实测表

| 项 | 判据 | 实测（独立取证） | 判定 |
|---|---|---|---|
| A 素材/资源 | 17,316 B；与 ppt-25ji 源一致；端点 200 | `skin/assets/empty-sekai.svg` **17,316 B**，SHA256 `67682FE8…E745D`，无 BOM；与源逐字节一致；无 script/远程引用（唯一 http 为 SVG xmlns）/内嵌位图/字体；端点 **200 `image/svg+xml` 17,316 B** | PASS |
| B hero 底纹 | url(empty-sekai.svg)/cover/no-repeat/opacity .08/pointer-events none/z-index -1；不挡交互；只 hero 页 | `::before`：`url(.../assets/empty-sekai.svg)`、`cover`、`no-repeat`、`50% 50%`、`opacity 0.08`、`pointer-events none`、`z-index -1`、`inset 0px`、**1160×860 满幅**；底纹贡献实测（临时 `background-image:none`）：hero 区平均亮度 **26.46→10.15（Δ16.3，91.0% 像素变化）**；`elementFromPoint` 命中 composer 输入（`DIV.GRgSLq_input`），点击后 `activeElement=DIV[contenteditable=true]` 在 composer 内；hero 空白三点命中 hero 内元素；会话页 hero 元素 **0** | PASS |
| C hero 25:00 | content=25:00；12px/16px/.08em/tabular；#9C93B8；标题下 8px；无装饰 | 标题 rect **[472.30,350.50,758.39,32]**；`::after content="25:00"`、absolute、`top:40px`（=32+8）、`left:50%`、`translateX(-17.17px)`；**12px/16px/letter-spacing 0.96px(0.08em)/tabular-nums**；**`rgb(156,147,184)`=#9C93B8**；文字盒 **y 390.5–406.5**（标题底 382.5+8，居中 851.49）；`background rgba(0,0,0,0)`/`border 0px none`/`box-shadow none`/`text-shadow none`；文字区域 41 像素命中 #9C93B8；对比度 **6.09:1**（实测混色底 rgb(26,24,31)）≥4.5，公式 5.67/6.16；标题 #EDEAF7 **14.83:1** ≥4.5 | PASS |
| D hero 页时钟 | `::before display=none` | `[data-conversation-header-corner]::before` = `display:none`（content 仍 "25:00"） | PASS |
| E 会话页 | 无底纹、时钟恢复、console 0 | 打开「凌晨一点空房间对话」；hero 元素/标题/25:00 命中均 **0**；header 时钟 `content="25:00" display:block`；console error **0**、requestfailed **0** | PASS |
| F 微动效 | 行/span 两属性 120ms ease-out；composer 4 按钮三属性；bottom-toggle 宿主 .3s cubic-bezier；menuitem 宿主 all 0s；CSSOM 无 body button/menuitem；reduce 0s | 行+span：`background-color, color` / `0.12s, 0.12s` / `ease-out`；composer 4 按钮：`background-color, border-color, color` / `0.12s ×3` / `ease-out ×3`；**bottom-toggle：`background, color` / `0.3s` / `cubic-bezier(0.4, 0, 0.2, 1)`**（hero+会话一致）；menuitem 3 项：`all`/`0s`；皮肤 CSSOM 去重后**恰 3 条** transition（行、composer 按钮、`@media reduce`），**无 `body button`/`[role='menuitem']`/越界规则**；composer 外命中 120ms 的按钮 **0**（hero 57=52 all0s+4 composer+1 toggle；会话 74=66 all0s+4 composer+1 toggle+3 turn-process 宿主 color .1s）；reduce 新 context `matches=true`：session/composer **duration 0s / property none** | PASS |
| G shiki | 前景 #EDEAF7 | body `--shiki-foreground: #EDEAF7`；`--shiki-background: #0D0817` | PASS |
| H 回归 | token 335/缺失 0/颜色残留 0/console 0 | token：skin=nightcord-at-25，html 23 / **body 335**，**官方缺失 0**（341 条：变 140/等基线 201）；classify：**color 0** / noncolor 201 / unknown 0；WCAG required 38 行 **fail=0**（text min **4.87**，UI/large min **3.09**；observe 2 装饰边框；基线自身 required fail 3）；console **0**；check_skin/test_skin/gen_skin_css 全 PASS | PASS |
| I 边界 | 多视口 cover 不重复不溢出；2x | 1280×800 hero [280,40,1000,760]、1920×1080 [280,40,1640,1040]、1440×900@2x [280,40,1160,860]，均 `cover`/`no-repeat`/`.08`/**overflowX=false**；cover 换算 0.7037/0.9630/0.7963（横裁 351/209/369px，无变形）；2x 截图 2880×1800 目检清晰 | PASS |
| J 静态交叉 | N1 calc 8px；N9 作用面；其它标记 | patches.css：`top: calc(100% + 8px)` 在、无 `margin-top:8px`；transition 规则=行/span+composer 按钮+reduce，无 body button/menuitem；empty-sekai url/cover/reduced-motion/--shiki-foreground 均在；规则数 34（test_skin 34≤34） | PASS |

## 3. 部署一致性

仓库 ↔ `%USERPROFILE%\.dsh\skins\nightcord-at-25\` **4 文件 SHA256 全同**：

| 文件 | 字节 | SHA256 |
|---|---|---|
| skin.css | 7,484 | `6D36B582A8920FF1D7A77834B9DCDD17C80782FEBB12165450D7190D664C2E48` |
| patches.css | 17,147 | `2E3A5F7DFE914A0BC46086F49DCCE4A0434D8449F67760BC4236CABAD4BE05F6` |
| skin.json | 786 | `62CB0C3AF10FE6A3F55BBD019C5129746112357CCE33C05CE8234026D6437FF9` |
| assets/empty-sekai.svg | 17,316 | `67682FE85C9074220FB20E33FB74C0876D6000A090171F220AA8CC3A4D8E745D` |

`~/.dsh/skin-center-active.json` = `{"active":"nightcord-at-25","initialized":true}`；live `data-dsh-skin=nightcord-at-25`、dark。

## 4. 证据文件

- A–J 矩阵：`.team/verifier/reports/p1b-final/p1b-latest.md`、`p1b-20261127-202238.json`（pass=31 fail=0 warn=0 info=3）
- live 独立探针：`.team/verifier/reports/final/probe-p1b-final.json`（+ `probe-extract.txt`）
- token/WCAG/残留：`.team/verifier/reports/final/tokens-p1b-final.json`(+`.residual.json`)、`classify-residual.txt`、`contrast-p1b-final.json/contrast-20261127-202748.json`
- 部署/哈希/端点：`.team/verifier/reports/final/evidence-static.txt`
- 截图（仓库）：`shots/p1b-final-hero.png`（126,899 B）、`shots/p1b-final-session.png`（82,759 B）
- 边界截图（.team）：`.team/verifier/shots/p1b-final/p1b-hero-1280x800-dpr1x.png`、`p1b-hero-1920x1080-dpr1x.png`、`p1b-hero-1440x900-dpr2x.png`、`dpr2x-hero-center-crop.png`、`probe-hero-nobg.png`、`hero-autocontrast.png`
- 完整报告：`.team/verifier/verify-p1b-final.md`

## 5. 剩余风险（不阻塞）

1. hero 底纹/25:00/时钟隐藏依赖宿主内部锚点（`[data-content-phase='hero']`、`:has()`、`[data-conversation-header-corner]`、`[data-dsh-bottom-toggle]`），升级可能静默失效 → 按 design-facts §P1.12 6 项清单回归。
2. `:has()` 旧内核（Chromium <105）降级：hero 25:00 不出现、hero 页 header 时钟可能重叠（已知降级）。
3. 发送按钮宿主 `background-color .1s ease` 被统一为 `120ms ease-out`（§P1.9 已记录的唯一保留替换）；composer 外 turn-process 保留宿主 `color .1s`。
4. WCAG 17 行相对基线「degraded」但 required 全达标；`observe.borderL3/L4` 为装饰边框不计 FAIL。
5. 2x DPR 与「雾感 vs 壁纸感」属目检；本轮通过（提亮/对照图留档）。
6. 观察项：live `document.styleSheets` 中皮肤两表各出现 2 次（loader 重复挂载，规则一致，仅影响枚举去重）。

## 6. 最终判定

**PASS（A–J 全过）。**
