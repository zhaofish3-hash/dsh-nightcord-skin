# builder · 交接（build.md）

> 状态：**准备阶段**。task-2 被 task-1 阻塞（architect 的 design-facts / token-map / implementation-plan 未出）。
> 本文件先记不受阻塞的准备与从契约层读到的事实；拿到上游方案后补实现记录。

## 1. 已做的准备（不依赖设计值）

| 项 | 内容 | 证据 |
|---|---|---|
| 仓库骨架 | `D:\remove\dsh-nightcord-skin\`：`.gitignore`、`NOTICE`、`PROGRESS.md`、`sync.ps1`、`skin/` | 文件在盘 |
| 底盘原样 | `skin/` = `D:\remove\_upstream\dsh-skins\skins\observatory` 完整拷贝 | `skin.css` SHA256 两边一致 `5503E523…BEF2` |
| 同步脚本 | `sync.ps1`：先跑 `tools/check_skin.py` 校验，通过后 `robocopy /MIR` 到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`；支持 `-DryRun`、`DSH_SKINS_HOME` | — |
| 版权声明 | `NOTICE`：非官方同人声明 + observatory BSD-3 全文 + 皮肤中心只读声明 | — |

## 2. 从契约层读到的事实（实现约束，来源 `_upstream/dsh-skins/`）

- 加载器会把**所有选择器**强制 scope 到 `html[data-dsh-skin="nightcord-at-25"]`（`lib/css-safety.js` `transformSkinCss`）：
  `:root` 合并进 scope；`body` / `body[data-ds-dark-theme]` 变成 scope 的后代；其余变成后代。
- 写在裸 `:root`/`html` 里的 `--dsw-alias-*` / `--dsw-specific-*` 会被 reset 到 `initial` 再复制到 `body`；`skin.css` 用 `:root, body` 头是安全的（底座就这么写）。
- CSS 白名单（fail-closed）：禁 `@import`、禁 `http(s)://` / `//` 外链、禁绝对路径与 `..` 逃逸；`data:` 只警告。`[class*=]` 与通用 `@keyframes` 名只警告。
- 加载器自动补 `--shiki-background: var(--dsw-alias-markdown-code-block)` 和 `[id="root"] { background: transparent }`。
- 未重映射的官方 token 由加载器用 `color-mix()` 从皮肤自己的 palette 派生（bg/label/border/interactive/specific 五组，button/state/mask/shadow/font 等不派生）；主按钮组另有 fill/hover/dimmed/foreground 补齐规则。
- token 白名单：`contracts/official-tokens-v1.json` 共 **335** 条（当前快照来自官方 0.2.2-rc.1 两个包）；`lib/css-safety.js` 内嵌同一份。
- **底座实测**：`observatory/skin.css` 里 `--dsw-*` 声明 **236 条**（正是团队目标里那个数字）= 明暗两块各 118 条、去重后 **116 个唯一 token 名**，另有 4 个 `--observatory-*` 自定义变量（patches 用）。
- **需要定调的点**：这 116 个唯一名里有 **19 个不在 335 白名单内**（底座是旧版遗留）：
  `--dsw-alias-shadow-lv1/lv2/lv3`、`--dsw-alias-specific-bubble/bubble-highlight/input-major/login-input/menu/selector/sidebar-fill/sidebar-nav-item-active/sidebar-nav-item-active-accent/sidebar-nav-item-hover/tip`、`--dsw-alias-state-danger-primary/tertiary`、`--dsw-alias-toast-fg`、`--dsw-alias-tooltip-fg`、`--dsw-specific-sidebar-nav-item-hover`。
  已把这条发给 architect 定调（决定 token-map 是照底座 116 名全保留，还是只保留白名单内子集）。
- `skin.json` v2 必填：`skinManifestVersion:2, id, name, nameEn, version, author, contributes.stylesheet`；`additionalProperties:false`（未知字段整份被排除）。`preview` 若给，必须 light+dark 两条相对路径。id 正则 `^[a-z][a-z0-9-]{0,31}$`。

## 3. 环境现状（2026-11-27 04:1x）

- 皮肤中心**尚未出现在** `%USERPROFILE%\.dsh\profiles\desktop\node_modules\@linxin666`（Lead 负责安装）。
- `%USERPROFILE%\.dsh\skins` **不存在**（`sync.ps1` 会创建）。
- `D:\remove\_upstream\dsh-skins` 是 skin-center 源码仓库（含 65 套内置皮肤 + contracts），`skins/observatory` 可用。

## 4. 上游口径（architect，B+ 定稿）

- skin.css 用**单个 `:root` 块**（dark-only），只声明 `official-tokens-v1.json` 335 白名单内名字：
  底座 97 个白名单内名全保留 + 补齐 39 个底座漏掉的官方色 token = **136 个唯一名**。
  39 个的完整清单与目标值见 `docs/token-map.md`「B 节：补齐 token」。
- 底座 19 个 legacy 名全删（architect 在 `app.asar` 实测 0 命中，现行 shell 不消费）。
- 官方现行但 335 快照没有的 2 个名：`--dsw-alias-hovercard-bg` → `#1B1030`、
  `--dsw-alias-toast-action` → `#B98BC9`，**放 patches.css 的 `body { }` 里**；
  `--dsw-alias-tooltip-label` 不补（默认白字配深色 tooltip 可读）。
- 颜色一律 `#rrggbb` / `#rrggbbaa`，不用 `rgba()` / `color-mix()`；
  非颜色 token 只保留：`font-family: inherit`、`mask-blur`、`shadow-lv1-blur`、`shadow-lv1/2/3`、
  `linear-gradient-think`、`linear-think-select`。
- 几何全部走 token（如 `--dsw-radius-panel` + `--dsw-elevation-soft`），`skin/` 里不自造 px 几何。
- 加载器 `deriveFallbacks` 只对 skin.css 生效，且只覆盖 bg/label/border/interactive/specific 五组，
  所以 link/illustration/state-done 等 39 个必须显式补，不能指望 color-mix。

## 5. 待办（等 task-1 ready 后）

1. 读 `docs/design-facts.md` + `docs/token-map.md` + `docs/implementation-plan.md`，claim task-2。
2. `tools/check_skin.py`（静态校验）与 `tools/dump_tokens.py`（按 START-PROMPT §8，URL 由参数/env 传入，不硬编码）。
3. `skin.json` 改身份（id/name/nameEn/tagline/accent/version/preview/attribution）。
4. `skin.css` 全量改写：底座 236 条声明 → token-map 目标值；8 位 hex 表半透明，不用色彩函数。
5. `patches.css` 清理：删 `--sk-pane` / `dome-plate-*` / `--ob-*` / 装饰背景与光晕，留结构锚点规则（`data-dsh-surface` / `data-pane` / `data-slot` / `data-chat-flow-kind` / `data-composer-card`）。
6. 跑 `py tools/check_skin.py`、`pwsh sync.ps1 -DryRun`、`pwsh sync.ps1`，`git commit`。
7. 写交接文档（实现记录、验证命令、剩余风险），complete task-2，通知 lead/reviewer。

## 6. 阶段记录（准备期→实现）

- commit `6a2b697` 仓库骨架 + observatory 原样 + NOTICE + sync.ps1
- commit `bd23942` `tools/check_skin.py` + refs 移出版本库
- commit `1dce807` 校验分级：patches.css 白名单外 token = warning
- commit `807470b` `tools/dump_tokens.py`（伪造同源 session cookie + 官方 335 名单全量读值 + 残留比较）
- commit `2cf7088` `skin.json` 改身份、`patches.css` 按清单重写（A/B/C 装饰删光；留
  `:root color-scheme`、2 个 patches 逃逸舱 token、输入卡/助手轮/Windows 画框 3 条结构规则）、
  删 observatory 的 `skin/README*.md` + `assets/` + `preview/`、新增 `docs/skin-center-notes.md`
- 当前 `check_skin.py` 状态：manifest 全绿；patches.css 2 条预期 warning；
  skin.css 仍是 observatory 原样 → 22 个白名单外 token error（等 token-map 重写后清零）。
- 工具实测：`dump_tokens.py` 在 active=lead-test 时读到 `html 10 / body 332` 条 token，
  容器命中 6/7；`sync.ps1` 因 skin.css 校验红暂不可用（预期）。

### 6.1 task-2 实现（2026-11-27，commit `cee9884`）

**产出文件**
- `skin/skin.css`：由 `tools/gen_skin_css.py` 从 `docs/token-map.json` 生成，单 `:root` 块，
  136 条 token 全部照 token-map v1.0（底座白名单内 97 + 补齐 39）；文件头含 Lead 要求的
  「生成式：按 docs/token-map.md v1.0 转录，136 条；任何数值改动必须先改 token-map.md」。
  另有 `color: #EDEAF7` / `background-color: transparent` 两条非 token 声明（架构师要求，画布透出）。
- `skin/patches.css`：12 条规则 / 4 个 `!important` / 0 个 `[class*=]`。内容 = 画布 `body::after`
  （`#07050C` + `radial-gradient(120% 80% at 50% -8%, #1B1030 0%, #120B22 38%, #07050C 72%)`，
  按 design-facts §4.2 精确对齐）、壁纸让路、侧栏墙（token）、details 兜底 `#07050CD9`（§5 #7）、
  tool/context 行底 `#1B103080`（§5 #4）、`::selection` `#8844994D`（§5 #5）、滚动条 `#9C93B866`（§5 #6）、
  输入卡透明（§3.3）、助手轮透明（§3.4）、Windows 画框透明（§4.2）、`:root color-scheme dark`（§1.8）、
  2 个白名单外现行 token（token-map §E）。
- `tools/gen_skin_css.py`：token-map.json → skin.css 生成器（含 --check 逐条比对）。
- `tools/test_skin.py`：本地「构建+测试」聚合入口，26 项检查。
- `tools/activate_skin.py`：POST `/api/skin-center/v2/active` 切皮肤（cookie 由 gui_auth 现算）。

**验证命令与结果**

```powershell
pwsh -NoProfile -File sync.ps1          # 校验通过 → robocopy 到 ~/.dsh/skins/nightcord-at-25
python tools/activate_skin.py nightcord-at-25   # HTTP 200 {"ok":true,"active":"nightcord-at-25"}
python tools/dump_tokens.py --out shots/tokens-nightcord-1.json --shot shots/p0-1-1-dark-1.png --baseline shots/tokens-baseline-default.json
python tools/test_skin.py               # 26 通过 / 0 失败
```

- `check_skin.py`：**PASS**。skin.css 136 条声明 / 136 唯一名（白名单内）；
  patches.css 2 条声明（白名单外，L3 允许，warning 2 条）；TOTAL 138 声明 / 138 唯一名。
- `gen_skin_css.py --check`：skin.css 与 token-map.json **逐条一致**。
- `test_skin.py`：**26/26 PASS**（manifest、token 集合双向差集空、136 条、patches §E 2 条、
  禁用写法 0、legacy 0、patches 规则 12/!important 4/[class*=] 0、无 hooks/assets/preview、
  UTF-8 无 BOM + LF、不引用 refs/）。
- `dump_tokens.py`（active=nightcord-at-25，dark=True，colorScheme=dark）：
  skin=nightcord-at-25；相比默认基线 **比较 285 条 → 变 136 条（正好等于 token-map 的 136）→ 残留 149 条**。
  残留里 145 条是非颜色（字体/字号/行高/圆角/backdrop-filter/渐变 stops 等，本来就不该变）；
  **颜色类残留 4 条**：
  1. `--dsw-gradient-onboarding-blue-stops`（#3964fe…）
  2. `--dsw-gradient-onboarding-cyan-stops`（#0293b4…）
  3. `--dsw-gradient-onboarding-violet-stops`（#2a2fb6…）
  4. `--dsw-menu-surface-fill: #303136a3`（官方默认灰，菜单/弹层可能可见；
     按 implementation-plan §2.2 判定规则会命中 `menu-` 颜色语义 → verifier 可能判 FAIL）
- `python ..\.team\architect\verify_skin_files.py`：**PASS（0 warn）**
  （A skin.json 结构 / B skin.css 136 条逐条等于 token-map / C patches 约 12 规则 4 !important）
- 最终 commit：`cee9884`（实现）→ `1c6eabc`（patches 对齐 design-facts §5 + 二轮证据）。
- 截图：`shots/p0-1-1-dark-1.png`（第一版）→ `shots/p0-1-1-dark-2.png`（按 design-facts 对齐 patches 后）。
  1440×900，空会话首屏。肉眼：画布 #07050C、侧栏墙 #0B0814、输入卡 #120B22、强调紫 `#884499`
  只出现在「新会话」按钮/当前项，无默认蓝黑；画布顶光极淡（#1B1030→#120B22→#07050C 三段）。
- 容器实测（dump 快照）：sidebar bg `rgb(11,8,20)`、details bg `rgb(7,5,12)`（α 合成后的
  `#07050CD9`）、composer bg `rgb(18,11,34)`，说明 patches 的 sidebar/details 规则在 scoped 后正常命中。
- design-facts v1.0（task-6）落盘后核对：patches 的 6 个自定值全部按 §5「采用值总表」改为精确值
  （画布渐变、details `#07050CD9`、selection `#8844994D`、scrollbar `#9C93B866`、tool 行 `#1B103080`、
  输入卡/助手轮 transparent），非 token 数值现在都能回指 design-facts。

**已知残留 / 待 Lead 决策**
- 上述 4 个颜色 token 不在 token-map 的 136 条里（3 个 onboarding 渐变 + menu-surface-fill）。
  按 Lead 指示：清单交 Lead，按附录 A 权重决定是否补进 token-map 再由 builder 重新生成。
- patches.css 的 4 个 `!important`：`color-scheme`（§1.8 需作用在根元素）、侧栏墙（宿主锁
  background-color）、details 兜底（宿主锁底色）、Windows 画框（宿主锁不透明底）。均有出处，注释里写明。

## 6.2 v1.2 收尾（**最终状态**，commit `24e0d81`）

token-map 从 v1.0 走到 v1.2，skin.css 最终 **139 条**：
- v1.0：136 条（底座白名单内 97 + 补齐 39）；
- v1.1：+4 条白名单内残留补色（`--dsw-menu-surface-fill`、3 个 `--dsw-gradient-onboarding-*-stops`）→ 140；
- v1.2：删掉 `--dsw-font-family: inherit`（在 `:root` 无父可继承 → guaranteed-invalid，连带 55 个
  `--dsw-font-*` 简写 token 变空；正确做法是不声明）→ 139。
- 证据：v1.2 后 dump `body 335 条 token`（= 官方 335 全在）、**官方 token 缺失数 = 0**、
  `--dsw-font-base-16` 等 font-* 有值（含 16px）、`color` 残留 = 0。

**最终验证（全部实跑）**
```powershell
python tools\gen_skin_css.py                          # 139 条，与 token-map.json 一致
python ..\.team\architect\verify_skin_files.py        # PASS（0 warn）
python tools\check_skin.py --skin skin                # PASS，139 + 2（patches 逃逸舱 warning 2）
python tools\test_skin.py                             # 26 通过 / 0 失败
pwsh -NoProfile -File sync.ps1                        # PASS → ~/.dsh/skins/nightcord-at-25
python tools\activate_skin.py nightcord-at-25         # HTTP 200
python tools\dump_tokens.py --out shots\tokens-nightcord-4.json --shot shots\p0-1-1-dark-4.png --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py shots\tokens-nightcord-4.residual.json
```
- dump：比较 341 / 变 140 / 残留 201；**颜色语义残留 0**（classify PASS）；
  非颜色 201 按类目：font-* 184、radius-* 12、corner-shape 2、focus-ring-width 2、backdrop-filter 1
  （全部在 implementation-plan §2.2 允许清单内）。
- 截图（1440×900）：`shots/p0-1-dark-4.png`（空会话首屏）、`shots/p0-2-dark-4.png`（长对话，
  flow 131）、`shots/p0-3-dark-4.png`（代码块，pre 2）。肉眼复核：字体档位正常、无默认蓝黑、
  侧栏当前项 14% 强调底可辨、代码块底比主区深。
- 中途截图链（证据保留在 git）：v1 `p0-1-1-dark-1`、v2 `-dark-2/3`、v4 最终 `-dark-4`。

**最终 commit 链**：`6a2b697` 骨架 → `bd23942`/`1dce807`/`807470b` 工具 → `2cf7088` 身份+patches 清理
→ `cee9884` 136 token 实现 → `1c6eabc` patches 对齐 design-facts → `183c41c` 工具解耦 →
`24e0d81` v1.2 最终实现（139 条，字体修复 + 4 补色）→ `620b508` 清理/收编截图工具 →
**`b808b48` 最终验证数字入 PROGRESS（当前 HEAD）**。

## 6.3 Lead 追加的 P0 掉色修复（presented-file 卡，commit `2a60c64`）

Lead 实测长对话「已交付文件卡片」（`[data-presented-file="true"]`）有两处硬编码默认色绕过 token：
卡片底 `rgb(33,33,35)`（官方中性灰 #212123）+ 文件类型图标 `#4176E6`（P0 判据点名的默认蓝）。
修法：`patches.css` 新增第 6 节（2 条规则，只用 data-* 锚点，不碰哈希类名）：
- `body [data-presented-file='true'] { background-color: #1b1030; }`（bg-2）
- `body [data-presented-file='true'] svg { color: #a98be0; }`（link 紫，path 走 currentColor，只改 color）
证据：`tools/scan_default_colors.py` 拍的 p0-2 长对话截图：修复前 `default_blue=237px(0.018%)`，
修复后 **default_blue = 0**（`shots/p0-2-dark-5.png`；iter5 三屏均 0）。
patches 规模变为 14 条规则 / 4 个 !important（`test_skin.py` 阈值同步改为 ≤14，Lead 批准）。
design-facts §5 尚无「已交付文件卡」行，已请 Lead 让 architect 补（依据 Lead 像素实测 + token-map §A1/§B4）。
剩余：iter5 三屏仍有 `default_neutral` 717–821px（0.055%–0.063%，对应 #303136 中性灰的抗锯齿/零散像素），
非 Lead 指定项，交 verifier 判定是否可接受。

## 7. 风险 / 备注

- 仓库落在 `D:\remove`（已有 git 仓库）**内部**：按团队目标把 `D:\remove\dsh-nightcord-skin\` 做成独立仓库。父仓库的 `.gitignore` 忽略 `*.png`/`*.jpg`/`assets/`/`preview/`，会吞掉皮肤资产；需要 Lead 决定父仓库是否加 `dsh-nightcord-skin/` 忽略行（builder 不擅自改父仓库文件）。
- 皮肤中心未装时 `sync.ps1` 也能跑（只建目录），真正的试穿由 Lead 在 GUI 做。
