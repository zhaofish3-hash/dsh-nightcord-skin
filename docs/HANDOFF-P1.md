# 交接文档 · DSH「25时、Nightcord见。」皮肤（P0 完成 / P1 进行中）

> 写于 2026-11-27 19:3x · lead · 供新会话接手
> 仓库：`D:\remove\dsh-nightcord-skin`（独立 git）· 暂停点 HEAD `0d589d8`
> 规格文档（唯一事实源）：`docs/token-map.md`（v1.2 冻结）· `docs/design-facts.md`（v2.4.1）· `PROGRESS.md`（含「暂停点」一节）

---

## 1. 一句话现状

P0 暗色皮肤已完成并验收（tag `p0-v0.1.0`），正在跑的环境就是这套皮肤；P1 细节皮**第一批完成并 PASS**，**第二批实现+评审 PASS**，但停在 4 条 nice-to-have 收尾中的 **N9（按钮过渡）**，未做最终验收；P2（light/preview/README）未开始。

---

## 2. 环境事实（接手先读，别重查）

| 项 | 值 |
|---|---|
| 皮肤目录 | `%USERPROFILE%\.dsh\skins\nightcord-at-25`（与仓库 `skin/` 逐字节一致） |
| 皮肤中心 | `@linxin666/dsh-client-ui-skin-center@0.4.22` 已装并 live（`GET /api/skin-center/v2/active`） |
| active | `nightcord-at-25`（用户刷新即生效；`tools/activate_skin.py null` 回默认） |
| bloom 主题 | 已从 bundle 列表临时禁用（plugin_manager 可恢复） |
| GUI 访问 | **URL 每次启动会变**（上次是 `http://127.0.0.1:59165`，本会话从系统提示抄）。所有工具已支持 `--url`，并已改为读 env `DSH_GUI_URL`：先 `$env:DSH_GUI_URL='http://127.0.0.1:<port>'` 再跑即可 |
| 认证 | GUI 要浏览器会话 cookie。`tools/gui_auth.py` 从 `~/.dsh/.credentials.yaml` 的 `client-connection/browser-session` secret 现算 HMAC cookie；**secret 与 cookie 不落盘、不进报告** |
| 工具链 | node v24.22.1；**playwright 只有 python 版**（脚本一律 .py）；截图脚本已带 `--disable-lcd-text --force-color-profile=srgb`（像素扫描需要） |
| 截图 | `tools/capture_screens.py`（8 屏，`--iter` 命名 `p0-<n>-dark-<iter>.png`）、`tools/gui_shot.py`（单屏） |

---

## 3. 已交付（不要重做）

### P0（tag `p0-v0.1.0`，HEAD 收档 `4e3e20e`）
- 纯资产皮肤：`skin/skin.json` + `skin/skin.css`（139 token，单 `:root`，逐条等于 token-map v1.2）+ `skin/patches.css`
- 验收：reviewer PASS（must-fix 0）、verifier PASS（required-fail 0）；`tools/verify_p0.py --iter 6` 7 项全 PASS
- 关键数字：body 335 token / 官方缺失 0 / 颜色语义残留 0；WCAG 42 组 required-fail 0；8 屏截图 `shots/p0-*-dark-6.png`
- 文档：`docs/p0-acceptance.md`、`docs/reviews/`、`docs/p1-p2-plan.md`

### P1 第一批（验收 PASS 22/22，docs 收档 `e3891c9`）
- 实现：25:00 时钟（会话头部）、输入卡底缘 1px + focus 用 `--dsw-focus-ring-color`（#9B6BFF 5.42:1）、用户轮气泡 `inset 2px #884499`、侧栏成员色 4px 点（UUID 末位稳定哈希）
- 行距：**24px 保持**（22px 无 refs 依据，未落地，对比图 `shots/p1-lineheight-22.png` 留档）
- 文档：`docs/p1-acceptance-batch1.md`、`docs/reviews/review-p1.md`、`docs/reviews/verifier-p1.md`

### P1 第二批（实现+评审 PASS，收尾未完）
- 实现 `50eee43`：hero 空态底纹 `skin/assets/empty-sekai.svg`（17,316 B 自绘，cover、opacity .08、isolation/z-index:-1）+ hero 25:00（`label-tertiary #9C93B8`、`:has()` 锚点、标题下 8px）+ hero 页隐藏 header 时钟 + 120ms ease-out 微动效 + reduced-motion 关过渡 + `--shiki-foreground` 补值（修皮肤态空值）
- 文档：design-facts v2.4.1（§P1.8 空态、§P1.9 动效、§P1.10 shiki 审计、§P1.11 第三方审计、§P1.12 宿主依赖/升级风险、§P1.13 P2 留档）
- 评审 task-16 **PASS**（must-fix 0，10 条 nice-to-have）；reviewer 记录 `.team/reviewer/review-p1-b2.md`
- 证据：`shots/p1b-hero-svg.png`、`p1b-hero-nosvg.png`、`p1b-hero-contain-compare.png`、`p1b-hero-detail.png`、`p1b-session.png`、`p1b-session-clock.png`

### 已闭环、无需再动
- P1-6 代码块：只做 shiki 前景补值；**语法 9 色不映射**（第三方 shiki 语义，官方深色 7.97–13.38:1 可读）
- P1-7 第三方面板：审计结论**不需要补丁**（三包 chrome 已 token 化；硬编码色都在内容层；补丁只能碰哈希类名，违 R2；按底稿 R3 中性灰可接受）

---

## 4. 恢复清单（按顺序）

**A. 收 P1 第二批尾巴（先做）**
1. **N9**：builder 的 WIP `7ee432e` 给全局 `body button` 加了 120ms 过渡，实测会**整体替换**宿主 `[data-dsh-bottom-toggle]` 自己的 `.3s cubic-bezier(.4,0,.2,1)` → 补测（对比「有/无该规则」的 hover/active 前后差异），然后二选一：**收窄到明确选择器**（composer/发送按钮）或**整体去掉**（session 行过渡保留）。
2. **menuitem 口径**：WIP 里还按旧文档补了 `[role='menuitem']` 过渡，但 design-facts v2.4 已按 Lead 拍板写「菜单项动效未做」→ **默认回退 menuitem 过渡**（维持 v2.4 口径）；除非 N9 矩阵证明它恰好属于必须收窄的按钮组，否则不翻此结论。
3. builder 出一张「session 行 / button / menuitem」三勾矩阵 + commit；**若 button 选择器变了**，architect 改 docs v2.4.2（§P1.9 作用范围 + §P1.7 P1-15 + §P1.12 补「transition 属性会整体替换宿主同名属性」风险一行）。
4. reviewer 做 task-20 轻量复审（N1/N4/N5/N6/N9 + docs 口径一致）→ PASS 后 verifier 做 task-17 最终验收（`check_p1b.py` A–J：素材 SHA/端点 200、hero 底纹 cover/.08/不挡交互、hero 25:00 字阶色值、hero 页隐藏时钟、会话页无底纹、动效 120ms/reduced-motion 0s、shiki 前景、token 残留 0、1280×800 与 1920×1080 与 2x DPR 边界、console 0 error）。
5. 收尾文档：`docs/p1-acceptance-batch2.md` + PROGRESS 定稿 + 知识库《任务总结 2026-11-27 DSH Nightcord 皮肤 P1》。

**B. P2（未开始，计划见 `docs/p1-p2-plan.md`）**
1. light 版：`#F5F5F9` 底 + 深墨紫文字，「空 SEKAI」苍白基调，**不许反色**；对比度 ≥4.5:1；验收口径「明暗并排像同一间房间开了灯」。
2. 四张 preview：明/暗 × 空态/长对话，1440×900，`preview/light.jpg`、`preview/dark.jpg`（schema 要求成对；P0 刻意没写 preview，P2 必须补）。
3. README（`skin/README.md` + `README.zh.md`）+ 非官方声明 + attribution（observatory BSD-3 署名已有 NOTICE；`04_empty_sekai.svg` 自绘来源 = ppt-25ji）。
4. 可选上架工坊（provenance 流程另议；refs/ 与 shots/ 不进分发）。

---

## 5. 口径与决策（别推翻，除非用户改）

- 主强调 `#884499` 只给选中/当前项/徽标；辅助紫 `#9B6BFF` 只给焦点（P0 焦点环 + P1 输入卡 focus 线）。
- 底色比社区主题暗 3–4 档（`#07050C/#120B22/#1B1030/#241838`），正文接近白 `#EDEAF7`。
- 成员色只做「点」：4px 圆点 / 名字 / 2px 左边条；不做大面积色块。
- hero 25:00 用 `label-tertiary #9C93B8`（caption 在 .08 底纹上只有 4.16:1，不达标；与 header 实例的偏差已记 §P1.8）。
- 行距 24px（有据）保持；22px 需用户拍板才动，动了要记「用户偏好，自定」。
- token 白名单 335 冻结，P1/P2 **不新增 `--dsw-*` 名字**；白名单外但官方现行名走 patches `body{}`（现有 2 个逃逸舱：hovercard-bg、toast-action）。
- 定位/形状常数走 §P1.7 P1-12 豁免；其余非 token 数值必须回指 design-facts 具体行。

---

## 6. 工具地图（都在仓库 `tools/`）

| 工具 | 用途 |
|---|---|
| `gui_auth.py` | 由本机凭据现算 GUI 会话 cookie（被下面所有 GUI 工具 import） |
| `gui_shot.py` | 单屏截图 `python tools/gui_shot.py out.png` |
| `capture_screens.py` | 8 屏截图（`--iter` 命名 p0-<n>-dark-<iter>.png） |
| `dump_tokens.py` | token 快照 + `--baseline` 残留对比（颜色语义残留必须 0） |
| `scan_default_colors.py` | 截图默认蓝像素扫描 |
| `verify_p0.py` | P0 一条命令 7 项机器判据 |
| `activate_skin.py` | `nightcord-at-25` / `null` 切换 |
| `check_skin.py` / `gen_skin_css.py` / `test_skin.py` | 契约校验 / token-map→skin.css 生成（字节级可复现）/ 单测 |
| `asar_extract.py` | 只读解 Electron `app.asar`（查宿主 token/源码用） |

**每次开工前设置 URL：** `$env:DSH_GUI_URL='http://127.0.0.1:<本会话端口>'`（端口看系统提示的 Web GUI URL，会变，别硬编码）。

---

## 7. 风险与验收标准

- 宿主内部锚点（`[data-content-phase]`、`[data-conversation-header-corner]`、`[data-composer-card]`、`[data-message-bubble]`、`[data-row-key]`、`[[data-slot=conversation.hero.brand.mark]]` + `:has()`）**都不是 semantic 契约**，DSH 升级可能静默失效 → 升级后按 design-facts §P1.12 的 6 项回归清单查。
- `:has()` 旧内核（<105）降级：hero 25:00 不出现、hero 页头部时钟可能重叠。
- patches 的 `transition` 会整体替换宿主同名属性（N9 风险点）。
- 第三方/内容层硬编码色（知识库文件图标、mermaid、context 插画、shiki 语法色）**不在皮肤管辖范围**，属已知可接受。
- 验收标准：颜色语义残留 0、官方 token 缺失 0、WCAG 正文 ≥4.5/UI ≥3、每屏截图 + computed 证据、不许「看着差不多」。

---

## 8. 禁止事项

不改官方包、不动 `node_modules`（皮肤中心只读参考）、不改 profile 的 `cordis.patch.yml`、不写 TS 插件、不硬编码 GUI 端口、不把 refs/截图/secret 写进分发物或报告、不重装皮肤中心与不重做 P0。

---

## 9. 一句话开工

```powershell
cd D:\remove\dsh-nightcord-skin
$env:DSH_GUI_URL='http://127.0.0.1:<本会话端口>'
python tools\gui_shot.py shots\_hello.png       # 能出图 = 环境活着
git log --oneline -5 ; Get-Content PROGRESS.md -Tail 30
```
