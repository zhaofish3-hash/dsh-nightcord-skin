# 频道图标重绘（`channel.svg`）· 改动清单

> 2026-12-17 · 前端会话 · 状态：**方案已拍板（方案 1），待实施**
> 关联：`docs/tasks/T09-page-style-assets.md`、`plugin/src/client/assets/README.md`、`docs/tasks/notes/frontend-handoff.md`
> 范围：仅前端会话权限内文件（`plugin/src/client/*`、`plugin/src/client/assets/*`、`docs/`）；**不改** `tools/build_plugin.py`（主线程维护）

## 1. 问题

左上角（侧栏频道胶囊）与聊天区头部共用的 nightcord 标志，在 23px / 24px 显示尺寸下糊成一团。

**根因**：`plugin/src/client/assets/channel.svg`（64×64 viewBox，707 B）叠了 4 层元素：

- 深色圆角底板 `#2b2740`
- 渐变月牙 `#b9a7ff → #7c6bd6`（半径约 17.5）
- 音符：两个符头 `r=4.2` + 符干 + 符尾，线宽 3.2

缩到 23×23（`.nc-channel-icon`）/ 24×24（`.nc-header-icon`）后：音符与月牙粘连、渐变月牙与面板 `--nc-panel #3c3656` 同色系、深色底板与面板边界极弱。

**参考稿**（`discord-clone.html`）用的是 `c_side`（46×46 PNG，3,949 B）：**纯白月牙 + 两个眼点**，无底板、无音符 —— 与宵崎奏头像 `m_k` / `s_k` 同一母题（头像只是多了紫色圆底）。

## 2. 决策

采用 **方案 1：原地重绘 `channel.svg`**。文件名与 `ASSET_ORDER` 的 `("channel", "channel")` 键均不变 → `tools/build_plugin.py` **零改动**，不越主线程边界。

已否决：

- **方案 2**（`channelSrc` 改用 `NC.ASSETS.avatar('kanade')`）：频道图标与成员头像完全相同（侧栏同一图形出现两次），且带紫色圆底，与参考稿「无圆底月牙」不一致。
- **方案 3**（引入参考稿 `c_side` 原图）：需改 `tools/build_plugin.py` 的 `ASSET_ORDER`（主线程维护，需协调），且与拍板口径 #5「不引入克隆稿的 `s_*` 侧栏小头像与 `c_side`/`c_badge`」冲突。

## 3. 改动清单

| # | 文件 | 改动 | 备注 |
|---|---|---|---|
| 1 | `plugin/src/client/assets/channel.svg` | 整文件重写：删掉 `#2b2740` 底板与音符，只留**开口月牙 + 两眼点**；单色 `#ffffff`；viewBox 仍 `0 0 64 64`；**整圆落在视口内不裁切** | 键不变 → 构建脚本零改动；实产 780 B |
| 2 | `plugin/src/client/page.css` | `.nc-header-icon`（:217）27×24 → **24×24**（已拍板并实施） | 消除 `contain` 左右 1.5px 留白 |
| 3 | `plugin/src/client/assets/README.md` | 更新 `channel.svg` 条目：尺寸 / 字节数 / 来源（仍为「本仓库自绘」，补几何来源与不裁切说明） | |
| 4 | `docs/tasks/T09-page-style-assets.md` | 末尾补「频道图标重绘」小节（与既有「前端会话重做说明」并列） | |
| 5 | 重建 + 校验 | `python tools/build_plugin.py --strict` → `--check` → `node --test tools/test_nightcord_client.mjs`（43）→ `node --test tools/test_plugin_runtime.mjs`（6）→ `python tools/test_skin.py`（41） | 必须全绿 |
| 6 | 目视验收 | `tools/preview_nightcord.html`：侧栏胶囊 + 聊天区头部两处图标；窄容器（`@container (max-width: 720px)`、侧栏收 64px）下是否仍清晰 | 需人工看 |

## 4. 已核实（清单依据）

- **单测对频道图标零断言**：`tools/test_nightcord_page.mjs:489` 只扫 `NC.STRINGS` 键（含 `channelTitle` / `channelSub`）→ 本清单不触碰任何测试。
- **构建**：`ASSET_ORDER`（`tools/build_plugin.py:93-99`）只含 4 张头像 + `channel`；`assets/README.md` 不参与内联 → 改文档/改 svg 内容都无需改构建脚本。
- **两处图标共用同一 `channelSrc`**（`plugin/src/client/page.js:173`）：

  | 类名 | 位置 | 代码 | 尺寸 |
  |---|---|---|---|
  | `.nc-channel-icon` | 左上角 —— 侧栏频道胶囊，`# nightcord` 左侧 | `page.js:186` / `page.css:117` | 23×23 |
  | `.nc-header-icon` | 聊天区头部左侧 —— 消息列表上方标题栏 | `page.js:213` / `page.css:217` | 27×24（`object-fit: contain` → 实际 24×24，左右各留 1.5px） |

- **参考稿资产实测**：`c_side` 46×46 / 3,949 B；`c_badge` 54×48 / 4,431 B；`s_k` 64×64 / 5,804 B；`m_k` 76×76 / 8,360 B（= 仓库内 `avatar-kanade.png`）。
- **对比度**：白色月牙压 `--nc-panel #3c3656` ≈ 11:1，远超 WCAG 4.5:1。

## 5. 待确认

- ~~`.nc-header-icon` 是否改正方形~~ → **已拍板：改 24×24**（2026-12-17，已实施）。
- 工作区临时比对件 `ref_c_side.png` / `ref_c_badge.png` / `ref_s_k.png` / `ref_m_k.png`（不在仓库内）是否保留。

## 6. 不在本次范围

- 成员行麦克风图标、输入盒右侧 4 个图标（`@` / `Aa` / emoji / 附件）、成员分组标题 —— 上一轮与参考图的比对已列出，仍待拍板。
- 用户头像接 DSH 登录头像、白ミク 桌宠嵌入契约、T13 真机验收。

## 7. 实施与修正记录（2026-12-17）

**初版（已废弃）**：几何直接照搬参考稿频道图标 `c_side`（46×46）。用户反馈「新图标下面和右边各缺一块，没构成完整月亮」——
核查发现 **`c_side` 本身就被 46×46 画框裁过**（下边触边 23 px、右边 4 px），换算到 64 视口后外圆下沿 67.52 / 右沿 69.10 越界被裁。
另外该拟合收敛成「内圆完全在外圆内」的闭合环，右侧仅 0.2 px 发丝带，矢量放大后会显形。

**修正版（现行）**：

- 几何改从 **`m_k`（= `avatar-kanade.png`，76×76，四边均不触边 = 完整月牙）** 拟合。
- 加**开口约束**（内圆须越出外圆 ≥ 0.5 px，76 空间）→ 真开口、上下尖角；尖角落在参考稿右侧实际断开处 `(60.05, 29.67) / (59.59, 46.12)`（76 空间），IoU **0.9274**。
- 换算到 64 视口时让**外圆整圆落在视口内**（圆心 32,32 / r 30，四周留 2）→ 路径采样点范围 `x[2.01, 60.54] y[2.03, 62.00]`，**零裁切**。
- 圆弧用两段 `A` 指令（外弧 `large=1 sweep=0`、内弧 `large=1 sweep=1`），脚本自检圆心与半径误差均为 0；弃用 `evenodd`（内圆越出外圆时 evenodd 会把外圆外的内圆部分也填上）。
- 眼点整体落在内圆暗区内（距内圆圆心 8.76 / 7.48，+半径 < 22.44）。
- 23 px 下：尖角间距 7.2 px、开口清晰；眼点直径 2.7–2.8 px、中心距 5.8 px。
- 校验：`--strict` / `--check` 通过（`client.js` 224,161 字符）；client 43/43、runtime 6/6、skin 41/41；体积 123,383 B / 307,200 B。
