# implementation-plan · P0 配色皮实施与验证

> 版本 v1.0 · 2026-11-27 · 作者 architect
> 上位文档：`docs/token-map.md`（token 值唯一出处）、`docs/design-facts.md`（非 token 数值唯一出处）。
> 本文只回答两件事：**按什么顺序改哪些文件**、**每步用什么命令验证**。

---

## 0. 目标与 DoD（P0 暗色配色皮）

| 项 | 判据 |
|---|---|
| 产物 | `%USERPROFILE%\.dsh\skins\nightcord-at-25\` = `skin.json` + `skin.css` + `patches.css`（P0 无 assets/preview，Lead 已拍板，见 PROGRESS §E.91） |
| 零构建 | 纯资产目录；无 `hooks.mjs`、无 TS、无 package.json |
| 可试穿 | 设置→皮肤里出现卡片，无「被排除」提示；切换即时生效 |
| 无残留默认蓝 | 8 屏矩阵（§3）逐屏看；token 残留检查（§2.2）颜色类 token 无残留 |
| 可读 | 正文对比度 ≥ 4.5:1、大字/图标 ≥ 3:1（`docs/token-map.md` §G 已预检 15/15） |
| 气质 | 截图给不认识 PJSK 的人看应读作「安静、深夜、有点空」；见 design-facts §4.3 |

---

## 1. 文件清单与归属

| 文件 | 归属 | 状态 | 说明 |
|---|---|---|---|
| `skin/skin.json` | builder | ✅ 已改（commit 2cf7088） | id/accent/tagline/tags 已对；P0 不写 preview/facets |
| `skin/skin.css` | builder | ✅ 已完成（token-map v1.2，139 条；commit b808b48） | 单 `:root` 块，逐条照 `docs/token-map.json` |
| `skin/patches.css` | builder | ⏳ 半成品 | 现有 5 条；按 design-facts §4.2/§5 补齐/收敛 |
| `sync.ps1` | builder | ✅ | 先跑 `tools/check_skin.py` 再 robocopy `/MIR` |
| `tools/check_skin.py` | builder | ✅ | manifest/token/URL 白名单静态校验 |
| `tools/dump_tokens.py` | builder | ✅ | 页面内 token 快照 + `--baseline` 残留清单 |
| `tools/gui_shot.py` | builder | ✅ | 截图（playwright，python） |
| `docs/token-map.*` | architect | ✅ | token 值 |
| `docs/design-facts.md` | architect | ✅ | 非 token 值 |
| `.team/architect/verify_skin_files.py` | architect | ✅ | 写盘后静态校验（A manifest / B token 逐条 / C patches / D preview） |

> 分工纪律：architect 不改 `skin/` 与 `tools/`；builder 不改 `docs/`（要改先通知 architect 留变更记录）。

---

## 2. 实施步骤

### P0-A 写文件（builder）

1. **skin.css**：按 `docs/token-map.md` §A1→A11→B→C 顺序写单 `:root` 块：
   - 开头两条非 token 声明：`color:#EDEAF7; background-color:transparent;`
   - **139 条** token 逐条照抄目标值（`docs/token-map.json.tokens`，v1.2）
   - **不声明 `--dsw-font-family`**：`inherit` 在 `:root`/scope 根上 guaranteed-invalid，会让 55 个 `--dsw-font-*` 全空；不声明即随宿主恢复（token-map §C+）
   - 不写 `body[data-ds-dark-theme]` 块；不写任何选择器/`url()`/`rgba()`/`color-mix()`
2. **patches.css**：收敛到 design-facts §4.2/§5 允许的规则：
   - 保留：`:root{color-scheme:dark!important}`（§1.8）、`body{--dsw-alias-hovercard-bg:#1B1030; --dsw-alias-toast-action:#B98BC9}`（token-map §E）、画布 `body::after`（§4.2）、壁纸让路、`body [data-input-scroll]{background-color:transparent}`（§3.3）、`body [data-chat-flow-kind='assistant-step']{background-color:transparent}`（§3.4）、tool/context 行底 `#1B103080`（§3.6）、`body ::selection{background-color:#8844994D}`（§1.4）、`body *{scrollbar-color:#9C93B866 transparent}`（§1.2）、`body [data-phase], body [data-dsh-frame]{background-color:transparent!important}`（§4.2）
   - 删干净：observatory 的 `--sk-*`/`--ob-*`、dome-plate、铆钉/刻度/铭牌/柜格/品牌文案替换、审批斜纹、`[class*=]`、`!important` 除侧栏/画框外不留
   - 目标：≤12 条规则、`!important` ≤8
3. 文件编码 UTF-8 **无 BOM**。

**验证（必须贴到 `.team/builder/build.md`）**：
```powershell
cd D:\remove\dsh-nightcord-skin
python ..\.team\architect\verify_skin_files.py        # A/B/C/D 全 PASS；preview 缺失只会 WARN/FAIL 视配置
python tools\check_skin.py --skin skin                # 0 error；patches 里的 2 个官方新名应为 warning
```

### P0-B 同步与试穿（builder → lead 接力）

```powershell
cd D:\remove\dsh-nightcord-skin
pwsh -NoProfile -File sync.ps1       # 内部先跑 check_skin.py，失败即停；robocopy /MIR 到 %USERPROFILE%\.dsh\skins\nightcord-at-25
```
GUI（http://127.0.0.1:55626）：设置 → 皮肤 → `25时·Nightcord见。` → 试穿。
**通过信号**：卡片出现、无「被排除/校验失败」提示、页面立刻变暗紫、无需重启。
**失败排查顺序**：① skin-center 插件设置页的 diagnostics（有没有 manifest/css 报错）；② `Test-Path $env:USERPROFILE\.dsh\skins\nightcord-at-25\skin.json`；③ 浏览器控制台 `document.documentElement.dataset.dshSkin` 应等于 `nightcord-at-25`。

### P0-C token 残留检查（verifier 独立跑）

```powershell
cd D:\remove\dsh-nightcord-skin
python tools\dump_tokens.py --out shots\tokens-nightcord-1.json --baseline shots\tokens-baseline-default.json
```
- `--baseline` 是默认皮肤（无皮肤）时的快照（已存在 `shots/tokens-baseline-default.json`）。
- 输出「值仍等于基线」的 token = 皮肤没覆盖到的。
- **判定规则**：残留里出现 **335 白名单内、且名字含颜色语义**（`bg-|label-|border-|state-|button-|brand-|markdown-|interactive-|scrollbar-|toast-|tooltip-|link|illustration|code-diff|file-diff|hovercard|menu-|settings-|switch-|turn-trigger|focus-ring|bg-layer`）的 token → **FAIL**；
  允许残留：字体（`font-`）、圆角（`radius-`）、缓动/时长、`elevation-*`、`corner-shape`、`menu-backdrop-filter`、`mask-blur` 以外的非颜色项，以及白名单外官方新增 token（`--dsw-alias-chart-*`/`json-tree-*`/`hovercard-label-*`/`card-fill` 等，见 `.team/architect/token-diff.txt`）。
- 同时断言 139 个目标 token 的 computed value 与 `docs/token-map.json` 一致（允许浏览器规范化 `#rrggbbaa` → `rgba(...)` 的等价值；按 `tokens-nightcord-1.json` 记录原样比对）。

### P0-D 截图 8 屏矩阵（verifier 独立跑，lead 复核）

```powershell
python tools\gui_shot.py shots\p0-01-empty.png   --wait 6000
# 其余屏由 verifier 用同一 pytest/playwright 脚本点进对应界面后截图
```
存储：`shots/p0-<序号>-<屏名>.png`，1440×900。清单（底稿 §10）：

| # | 屏 | 看什么 |
|---|---|---|
| 1 | 空会话（首屏） | 画布顶光是否像「深夜空房间」；无默认蓝 |
| 2 | 长对话（含工具调用） | 助手轮无底色；tool/context 行极淡底可辨；正文 4.5:1 |
| 3 | 代码块 + diff | 代码块底比主区深；shiki 无亮底；diff 绿/红墨不刺眼 |
| 4 | 输入卡（空闲/聚焦/多行） | 一整块；聚焦有 #9B6BFF 焦点环；无第二层底 |
| 5 | 左侧栏（列表/选中态） | 侧栏比主区暗半档；当前项 14% 强调底 + 指示条；hover 8% |
| 6 | 右侧栏（文件/浏览器/终端任一） | details 面不掉默认色；代码/终端深色 |
| 7 | 设置页（菜单/开关/下拉） | 菜单/开关/toast/tooltip 可读、无纯蓝 |
| 8 | 弹层（菜单/tooltip/toast/确认框） | 不透明度够、字可读；有 1px 线 |

**机器可查**：每屏同时 `python tools/dump_tokens.py --out shots/tokens-p0-<n>.json`，对比 §2.2 规则。

### P0-E 提交

```powershell
cd D:\remove\dsh-nightcord-skin
git add -A; git commit -m "feat(skin): P0 dark token rewrite + minimal patches (139 tokens, B+ policy, token-map v1.2)"
git log --oneline -1        # 记进 PROGRESS.md
```

---

## 3. 验证命令总表（谁跑什么）

| 阶段 | 命令 | 通过信号 |
|---|---|---|
| 静态（builder） | `python .team\architect\verify_skin_files.py` | A/B/C 全 PASS；D 对 preview 缺失只 WARN |
| 契约（builder） | `python tools\check_skin.py --skin skin` | 0 error |
| 同步（builder） | `pwsh -NoProfile -File sync.ps1` | 「已同步 → …」；退出 0 |
| 试穿（lead） | 设置→皮肤 | 卡片出现 + 页面变暗 |
| token 残留（verifier） | `python tools\dump_tokens.py --out shots\tokens-nightcord-1.json --baseline shots\tokens-baseline-default.json` | 颜色类 token 无残留 |
| 截图（verifier） | `python tools\gui_shot.py shots\p0-01-empty.png` ×8 屏 | 8 张 1440×900 存在且可看 |
| WCAG（verifier） | 读 dump：`label-primary` vs `bg-layer-1` ≥4.5；`label-primary-foreground` vs `button-primary-fill` ≥3；链接 ≥4.5 | 全过 |
| 回归（lead） | 卸载/禁用皮肤后刷新 | 回默认，无残留（底稿附录 B） |

---

## 4. 风险与回滚

| # | 风险 | 触发 | 缓解 |
|---|---|---|---|
| R1 | 皮肤中心未装/版本不符 | 本机装的是 0.4.22，已 live（`docs/skin-center-notes.md`） | 已排除；升级后重跑 verify |
| R2 | token 快照偏旧 | 335 白名单是 rc.1 快照；rc.5 现有 59 个白名单外 token | 已实测分类（`.team/architect/token-diff.txt`）；P0 只补 2 个进 patches，其余走官方中性默认，P1 再补 |
| R3 | 第三方面板掉色 | better-sidebar / knowledge / context | P0 不逐面板补；掉色记入残留清单交 P1；风格上「中性灰面板可接受」（底稿 R3） |
| R4 | 与 bloom/壁纸引擎抢 token | 同时启用 | 只启用皮肤中心（PROGRESS 决策）；bloom 已让位 |
| R5 | 本地目录 hooks 被拒 | 我们无 hooks | 无风险 |
| R6 | 试穿后回到默认色 | 加载顺序/根 token 克隆 | 检查 `html[data-dsh-skin]`；重进设置重复试穿；仍不行看 diagnostics |
| R7 | 与宿主升级冲突 | token 改名/选择器变 | 症状「某块回默认」；按 8 屏矩阵 1/3/5/7 复测（底稿 §10 回归） |

**回滚**：
1. 试穿层：设置→皮肤→切回默认（原子切换，不动文件）。
2. 文件层：`Remove-Item -Recurse "$env:USERPROFILE\.dsh\skins\nightcord-at-25"` → 刷新即回默认；仓库侧 `git checkout -- skin/` 或 `git revert <commit>`。
3. 仓库层：本次改动都是新增文件（skin.css/patches.css），`git revert` 一个 commit 即可。

---

## 5. 不确定点（写清楚，别装懂）

1. **token 快照偏旧**：335 白名单 vs rc.5 实测 59 个新增名（`.team/architect/token-diff.txt`）。P0 策略是「白名单内全量 + patches 逃逸舱 2 个」；如果 P0 截图中出现明显蓝/灰残留且属于白名单外名字，允许 case-by-case 加进 patches.css（`body { --dsw-alias-xxx: … }`），但必须记 PROGRESS 决策。
2. **宿主 `[id="root"]` 透明**由加载器强制，皮肤不需要写；如果某屏出现白底/默认底，优先查这条而不是加 `!important`。
3. **Windows 桌面端画框**：`[data-dsh-frame]` 兜底规则来自 observatory（底稿 §5 保留纯结构规则）；若 0.2.2-rc.5 已去掉该实色，规则无害（hits 不到元素）。
4. **preview 暂缺**：P0 manifest 不写 preview（PROGRESS §E.91）；团队目标里的「preview」在 P2 补四张（底稿 §7.3）。若 Lead 决定 P0 就带占位，需同时给 light+dark 两条真实图片路径，否则 manifest 校验会拒。
5. **8 屏矩阵的 2/6 屏**需要在有会话/打开右栏的状态下截；verifier 若无法造出该状态，用宿主自带示例会话，或在报告中标注「未覆盖」而不是造数据。
