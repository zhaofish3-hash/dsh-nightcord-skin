# PROGRESS · DSH「25时、Nightcord见。」皮肤

> 本文件记决策、阶段状态、commit hash。细节见 `docs/`，历史见 git log。
> 皮肤 id 固定 `nightcord-at-25`；P0 = 暗色配色皮，纯资产目录，零构建。

## 一、决策（已拍板）

| 日期 | 决策 | 理由 |
|---|---|---|
| 2026-11-27 | 主强调色 `#884499`（官方组合色），只给选中态/徽标/当前项；`#9B6BFF` 降级为 hover/发光辅助，不同时大用 | 官方辨识度；底稿 §2.2 与 refs/themes 结论一致 |
| 2026-11-27 | P0 只做暗色（dark-only），light 放 P2 | 工期与气质优先；「凌晨一点」是暗的 |
| 2026-11-27 | 底座 = observatory（BSD-3, css-only, 236 token, patches 1 个 `[class*=]`） | 底稿 §5 首选：语义锚点齐全、母题（刻度）与 25:00 同构 |
| 2026-11-27 | 不读浏览器 cookie、不追官方 8 小时视频；按 ぷちセカ 两帧定形态 | 用户授权边界 + YouTube bot 校验挡死；design-facts 标「自定，无像素依据」 |
| 2026-11-27 | 皮肤 id 固定 `nightcord-at-25`，不复用任何工坊皮肤 id | 底稿 R5 |
| 2026-11-27 | 只加载皮肤中心，`dsh-bloom-theme` 让位（临时禁用，可恢复） | 底稿 R4，两个主题抢 token |
| 2026-11-27 | **token 口径（Lead 拍板）**：skin.css 只写 `contracts/official-tokens-v1.json` 的 335 白名单内名字，一个都不多；observatory 的 19 个旧名全删，单列「底座遗留、弃用」；patches.css 也不许重新定义 `--dsw-*` 绕过白名单；只靠死 token 才能实现的视觉就不做 | 白名单是硬边界，越界=评审 must-fix |
| 2026-11-27 | **git 拓扑（Lead 拍板）**：`D:\remove\dsh-nightcord-skin\` 独立 git 仓库；父仓库由 Lead 处理；本仓 `.gitignore` 排除 `refs/`（只内部分析、不进分发） | 父仓库忽略 `*.png/assets//preview/`，会吞皮肤资产 |
| 2026-11-27 | patch 里不走 `[class*=]` 哈希类名，优先 `[data-*]` 语义锚点 | 底稿 R2 |

## 二、阶段状态

- [x] 前置调研（底稿 FEASIBILITY / refs / 皮肤中心 contracts / css-safety 源码）
- [x] 上游底盘克隆：`D:\remove\_upstream\dsh-skins`（BSD-3，skin-center 源码 + 65 套内置皮肤）
- [x] 仓库骨架 + 底盘原样 + NOTICE + sync.ps1（commit `6a2b697`）
- [x] `tools/check_skin.py` 静态契约校验（manifest / token 白名单 / URL 白名单 / 计数）
- [ ] design-facts / token-map / implementation-plan（architect）
- [ ] skin.json / skin.css / patches.css 改写（builder，等 token-map）
- [ ] 集成、试穿、截图自查、WCAG（lead / verifier）
- [ ] 评审 + 回归

## 三、事实问题：css-safety.js 遇到白名单外的 `--dsw-*` 声明会怎样？

**结论：照常注入。不整份拒绝、不静默丢弃、不告警。**（源码为准，`_upstream/dsh-skins@17a52d1`）

证据链：
1. `lib/css-safety.js` 的 `transformSkinCss()` 只做三件事：
   - 强制 scope 到 `html[data-dsh-skin="<id>"]`；
   - 白名单检查 `@import` / 远程·协议相对·绝对 URL / `..` 逃逸 / 缺失本地资产（有 violation 就抛 `SkinCssSafetyError`）；
   - `[class*=]` 与通用 `@keyframes` 名 → 只 `warnings`。
   `Declaration.custom` 访问器只把属性名塞进 `defined` 集合（给 color-mix 兜底与主按钮补齐用），**没有和 `OFFICIAL_TOKENS` 比对**。
2. `lib/index.js` 的 `serveStylesheet()`：只有 `SkinCssSafetyError` → HTTP 422（`css-whitelist-violation`）；其它异常 500。没有任何 token 名分支。
3. `src/core/css-safety/token-audit.ts`：只审主按钮家族（fill/hover/dimmed/foreground/brand）的完整性与 3:1 对比度，**warning-only**，同样不校验 token 名。
4. 副作用：白名单外名字被注入后也会进 `defined`，让加载器的 `color-mix()` 兜底不再派生这个 token —— 即「写了个不存在的名字」不会报错，只会静默保留（官方可能根本不读它）。

→ 注释里的旧名更安全：lightningcss 解析时注释不是声明，不进 `defined`、不影响注入。但团队口径仍要求删干净，不留注释掉的旧名。

## 四、patches.css 待清理节（observatory 原文件，727 行）

### A. 主题自定义变量 / 材质（整块删）
- L27–51 `body { --sk-ground/--sk-pane/--sk-wall/--sk-wall-edge/--sk-card-top/--sk-composer-ring/--sk-bubble/--sk-bubble-edge/--sk-approval-edge }`
- L232–249 `body { --ob-b1..b4/--ob-rivet/--ob-rivet-hi/--ob-warn }`（黄铜三档 + 铆钉）

### B. 直接依赖 `--sk-pane` / dome-plate / 装饰资产（整条删）
- L55–65 `body::after` 画布：`background-color: var(--sk-ground)` + `background-image: var(--sk-pane)`（= `assets/dome-plate-dark.svg` + 径向渐变）
- L76–80 wallpaper 守卫（与上面画布配套，画布没了就没意义）
- L657–663 wallpaper 激活时 `background-image: var(--sk-pane)` + mask 让位给立绘
- L463–476 文件夹封套：`url(assets/ws-sleeve-dark.svg)` + 等宽字/字距
- L421–458 工作区「归档柜格」：`--ob-*` 十层渐变
- L649–663 备注：整段是「背景图激活」逻辑，随画布一起删

### C. 黄铜机壳装饰（全删）
- L253–265 overlay 双线外框（`--ob-b3/b4`）
- L269–288 侧栏右缘铆钉接缝（`--ob-*`）
- L293–316 详情栏左缘铆钉接缝
- L335–348 会话顶栏双线 + 肋缝带
- L351–367 顶栏左右铆钉
- L370–385 顶栏下缘游标刻度
- L388–409 新会话黄铜铭牌 + 两颗铆钉
- L489–527 输入卡四角准星框 + 上缘刻度（`--ob-*`）
- L536–541 resize handle 黄铜中线
- L545–551 品牌行黄铜/等宽字
- **L571–600 品牌文案替换（`content: 'dsh 天文学家'`）—— 必须删**，这是改宿主品牌，越界
- L605–623 审批卡警示斜纹（`--ob-warn`）
- L629–647 详情栏顶缘刻度条
- L689–710 ≤768px 接缝收窄（随接缝一起删）

### D. 可保留的纯结构规则（值必须回指 design-facts，不能照抄黄铜值）
- L217–219 `:root { color-scheme: dark !important }` —— dark-only 钉原生控件，保留
- L136–142 `[data-composer-card]` 圆角 + 底缘线/ring（值重定）
- L145–147 `[data-input-scroll]` 透明 —— 保留
- L159–165 `[data-chat-flow-kind='user']` 左缘信号条 / `assistant-step` 透明（保留锚点，颜色改 25ji 紫）
- L168–176 `tool-call` / `context` 圆角 + 淡底（值重定）
- L182–184 `::selection`（色重定）
- L188–193 `[data-approval-key]/[data-question-key]/[data-plan-review-key]` 圆角/描边/阴影（值重定）
- L199–201 `body a` 链接色 —— 更优：改走 `--dsw-alias-link` token，patch 里可删
- L207–209 `scrollbar-color`（色重定）
- L724–727 `body [data-phase], body [data-dsh-frame] { background-color: transparent !important }` —— Windows 桌面端画框兜底，保留

### E. 资产清理
- 删：`assets/dome-plate-dark.svg`、`assets/dome-plate-light.svg`、`assets/observatory-bg.webp`、`assets/ws-sleeve-dark.svg`、`assets/ws-sleeve-light.svg`
- `preview/dark.jpg`、`preview/light.jpg` 是黄铜截图，不能当本皮 preview；P0 先移除 `preview` 字段或换自绘占位（P2 再出四张）
- `skin/README.md`、`skin/README.zh.md` 是 observatory 的说明，删；本皮 README 放仓库根，不进 `skin/`

## 五、流水

- 2026-11-27 04:12 建仓库骨架：`.gitignore`、`NOTICE`（BSD-3 全文 + 非官方声明）、
  `PROGRESS.md`、`sync.ps1`（校验后 robocopy `/MIR` 到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`）、
  `skin/` 拷入 observatory 原样（`skin.css` SHA256 两边一致 `5503E523…BEF2`）。
- 2026-11-27 04:13 commit `6a2b697` chore(skin): scaffold repo with pristine observatory base, NOTICE and sync script
- 2026-11-27 04:2x 加 `tools/check_skin.py`（4 项校验），对底座原样跑出 20 error：
  id 仍是 observatory + 19 个白名单外 token —— 符合预期（改写前必然红）。
  同时按 Lead 要求把 `refs/` 加入 `.gitignore` 并 `git rm --cached`（历史里仍有，没问题）。
- 待填：第二次 commit hash。
