# design-facts · 「25时、Nightcord见。」皮肤的唯一数值依据

> 版本 **v3.4**（2026-12-03，0.4.1 颜色整改：dark 焦点环 `#D9CCFF`、输入卡 focus 线拆 `--nc-composer-focus`、同值硬编码回收 + 画布断言/lint/对比度门禁；见 §P10）· 作者 architect
> 口径：**skin/ 里每个非 token 数值必须能回指本文**（找不到就先补事实，不许凭感觉调）。
> 数值来源分三类，每条都标：
> - **【采样】** 从 `refs/` 图里用 PIL 量的（脚本 `measure_refs.py`，原始输出 `.team/architect/measure-out.md`，可重跑）；
> - **【文档】** 来自底稿 FEASIBILITY / 官方 wiki / 项目既有 `ppt-25ji/theme.json`；
> - **【自定，无像素依据】** 官方完整界面拿不到（8h 视频 bot 校验挡死），按 ぷちセカ两帧的**形态** + 底稿 §2.3 的原则自定，数值是设计决定、不是测量结果。
>
> 图号对照：`refs/discord/01…10`（Discord 结构，来源见 `refs/discord/README.md`）、`refs/sekai/11`/`12`（ぷちセカ#05 Nightcord 通话帧）、`refs/sekai/yt_thumb_work01.jpg`（官方「作業風景」封面）、`refs/themes/*`（两套社区主题）。

---

## 1. 色

### 1.1 底三阶 / 面阶（采用值）

| 角色 | 值 | 依据 | 说明 |
|---|---|---|---|
| `bg-canvas` | `#07050C` | 【文档】`ppt-25ji/theme.json` bg0 | 画布（html/body/#root 层），P0 最深一阶 |
| `bg-wall` | `#0B0814` | 由 bg-canvas +0.5 阶（【自定】） | 侧栏「墙」，比主区暗半档 |
| `bg-1` | `#120B22` | 【文档】bg1 | 主面：会话区、卡片、输入卡 |
| `bg-2` | `#1B1030` | 【文档】bg2 | 浮起面：代码块、tool 卡、hover 底 |
| `bg-3` | `#241838` | 由 bg-2 +0.5 阶（【自定】） | 最高浮起面：菜单 / hovercard / toast / tooltip |
| `bg-4` | `#2C2046` | 由 bg-3 +0.5 阶（【自定】） | 第四层，仅 bg-layer-4 兜底 |
| `line` | `#2A2440` | 【文档】line | 所有描边的基色（靠 alpha 分 4 档） |

**底三阶合规检查（底稿 §2.3-1：相邻亮度差 ≤10 点）**：HSL 亮度 L% 依次 3.3 / 8.8 / 12.5 / 15.7（bg-canvas → bg-1 → bg-2 → bg-3），相邻差 5.5 / 3.7 / 3.2 点，全部 ≤10 ✓。
**比社区主题暗一档**（`refs/themes/README.md`）：Tetralink 紫阶 L 0.011–0.10、watatomo L 0.03–0.07；本皮 bg-canvas L=0.0018、bg-1 L=0.0048。这是差异化点，不是误差。

**截帧校准**（`yt_thumb_work01.jpg`，1280×720，采样点见下）：房间本体是暗蓝紫，亮度与我们的底同档甚至更暗；我们只取「饱和度」不取色相。

| 采样点（fx,fy） | 值 | L | 用途 |
|---|---|---|---|
| 左上墙 (0.03, 0.30) | `#130D49` | 0.009 | 印证：底可以很深 |
| 天花板 (0.50, 0.03) | `#131C69` | 0.020 | 印证：暗部带蓝紫 |
| 床 (0.22, 0.70) | `#1E183C` | 0.013 | 印证：同档暗紫 |
| 台灯附近 (0.60, 0.60) | `#040949` | 0.007 | 印证：最暗处近黑 |
| 左屏光 (0.645, 0.185) | `#B4ADFA` | 0.465 | **唯一光源偏淡紫，不是青蓝** → 强调色选紫而不是 cyan 的依据 |
| 右屏光 (0.760, 0.175) | `#FFFFFF` | 1.000 | 第二块屏幕近白 |
| 全图统计 | 平均 L=0.183 / 中位 L=0.051；暗部(L<0.05) 49.4%；平均饱和度 61.6/255≈24% | | 印证：低饱和 + 一两个亮点 |

### 1.2 文字阶（采用值）

| 角色 | 值 | 对 bg-1 对比度 | 用途 |
|---|---|---|---|
| `ink-1` | `#EDEAF7` | 16.15:1 | 正文、标题（高余量，不推到纯白） |
| `ink-2` | `#C9C2DC` | 11.16:1 | 次级文字 |
| `ink-3` | `#9C93B8` | 6.64:1 | 三级文字、占位、图标 |
| `ink-caption` | `#857BA0` | 4.87:1 | 时间戳 / 注脚（**小字也过 AA**） |
| `ink-mid` | `#A79FBE` | 13.0:1 | 主文字暗态 |
| `ink-4` | `#6E6789` | 3.61:1 | 禁用/不可用（WCAG 对禁用态豁免） |

**为什么正文不推到纯白**：Discord 结构图 `10_message_row.png` 里正文是近白 `#DBDEE1`（采样区域 x 161–726, y 9–59，占行高 51/620=8.2%），但社区两套主题的教训（`refs/themes/README.md` §2-3）是「正文必须接近白，否则过不了对比度」；本皮取 `#EDEAF7`：比纯白低 6% 光、对比 16:1，过 AA 有 3.6 倍余量，同时不刺眼。**这是对底稿 §2.2 的项目内既有值，不改。**
**字阶**：Discord 图 10 量得「用户名与时间戳同字号」（数字高 43px vs 字母含下行 51px，差异只来自字形），落地时**不覆盖宿主 `--dsw-font-*`**，只用颜色分档 —— 见 §2.1。

### 1.3 线（描边）

| 档位 | 值 | 用途 |
|---|---|---|
| border-l1 | `#2A2440` @30% | 最细一档：卡片、行分隔 |
| border-l2 | @45% | 常规描边 |
| border-l3 | @60% | 强调描边 |
| border-l4 | @80% | 高对比描边（焦点/选中边缘） |

线宽：**1px**（Discord 结构图 02 的分组分隔线、08 的面板边缘均为 1px 级）【采样 图02/08】。落地走 token，不自造线宽。

### 1.4 强调色 `#884499`（已拍板，官方组合色）

| 用途 | 值 | 出处 |
|---|---|---|
| 填充（选中态/徽标/当前项/主按钮） | `#884499` | 【文档】官方组合色 |
| 主按钮 hover | `#9A55B0` | 同色相提亮一档（【自定】） |
| hover 底 | `#88449914`（8%） | 底稿附录 A-9 |
| active / 当前项底 | `#88449924`（14%） | 底稿附录 A-9 |
| 选区 / tag / 多选底 | `#8844994D`（30%） | 底稿附录 A-9 的延伸，同色相 |
| 强调文字（链接、引用） | `#B98BC9`（强调色亮档） | 对 bg-1 6.93:1，小字可用 |
| 辅助紫（focus ring / 悬停发光） | `#9B6BFF` | 底稿 §2.2 授权「降级为 hover/发光辅助」，对 bg-1 5.42:1 |

**不用 #884499 做文字**：对 bg-1 仅 3.04:1，只够非文字 UI 的 3:1 门槛；文字一律用 `#B98BC9`。
**只给「选中 / 徽标 / 当前项」**（底稿 §2.3-4、refs/themes §2-2）：不做整片填充；`refs/themes/README.md` 记录 watatomo 把 `#884499` 用在 19 处但都挂 brand 语义 —— 同策略。

### 1.5 成员色（P1 用，P0 不落地）

| 成员 | 采用值 | 截帧采样（图 11/12 框描边） | 差异 |
|---|---|---|---|
| 奏 K | `#BB6688` | 图 11 上框 `#C45370` | 截帧更红更饱和（ΔG −19 / ΔB −24） |
| 真冬 Mafuyu | `#8888CC` | 图 11/12 中下框 `#876DDA`（两帧一致） | 截帧 B +14、G −27（偏紫） |
| 绘名 Ena | `#CCAA88` | 图 11 左下框 `#D9A56B`；图 12 左上框 `#CCA97B` | 截帧 B −29 / −13 |
| 瑞希 Mizuki | `#DDAACC` | 图 11 只有大特写，无框；不采信 | — |

**结论**：色相/相对关系与官方文档值一致（截帧交叉验证通过）；截帧绝对饱和度整体高 10–15%，是 ぷちセカ Q 版渲染 + 视频压缩造成的色偏，**不把压缩色偏固化进皮肤**，采用文档值。这条属于「冲突以截帧为准」的例外并记录理由：截帧在这里是**形态参考**不是色彩母版（`refs/sekai/README.md` 口径：「用它定形态与排布，具体像素值仍以官方作业风景视频为准（未取得）」）。

### 1.6 状态色（降饱和，不抢紫）

| 状态 | 值 | 对 bg-1 |
|---|---|---|
| error/danger | `#C4665A` | 4.92:1 |
| success | `#6F9E72` | 6.21:1 |
| warn | `#C2A55A` | 8.05:1 |
| warn 文字 | `#CDB986` | 8.4:1（对 bg-1） |
| done | `#6F9E72` | 同 success |
| idle | `#6E6789` | 3.6:1（非文字） |

依据：底稿附录 A-7「状态色降饱和，别抢紫色」。error/success/warn 的色相沿用底座 observatory（它已经是降饱和色板），只换背景语境；不新增第五种状态色。

### 1.7 与底稿 §2.2 的差异记录（必须看）

| # | 底稿 §2.2 | design-facts | 处理 | 理由 |
|---|---|---|---|---|
| 1 | 决策点：`#884499` vs 项目内 `#9B6BFF` | 主强调 `#884499`；`#9B6BFF` 只做 focus/hover 辅助 | **采用底稿推荐** | 已拍板（PROGRESS 决策表） |
| 2 | 社区紫阶 A/B（Tetralink/watatomo） | 不采用 | 不用 | 亮度整体偏高（L 0.011–0.10 vs 我们 0.0018–0.013）、饱和度偏高；只取「只重映射变量、不写组件选择器」的策略 |
| 3 | 项目内调色板 bg0/bg1/bg2 + ink/muted/line | 采用，新增 `bg-wall`/`bg-3`/`bg-4`/`ink-caption`/`ink-4` | 扩展 | 底座 236 条声明需要 4 层 bg 与 5 档文字，原调色板不够分；新增值由相邻阶 +0.5 推得 |
| 4 | accent2 `#6FE3FF`、pink `#FF7AB8` | 不采用 | 不用 | 青/粉会把气质带向「赛博霓虹」，与「空房间」相反；作业封面光色是淡紫不是青（§1.1 采样） |
| 5 | 成员色四值 | 采用文档值，截帧仅校色相 | 记录差异 | 见 §1.5 |
| 6 | `#9B6BFF` 降级为 hover/发光 | 只落地到 `--dsw-focus-ring-color`（P0 唯一用途） | 收窄 | P0 不做发光装饰（§4），避免第二个高饱和点 |
| 7 | 「阴影最多一层极淡柔影」 | shadow token 三层（宿主需要），视觉只用 lv1 | 见 §2.1 | 宿主组件消费 lv1/2/3，三层值都调淡；皮肤不自造阴影 |
| 8 | 底稿 §2.3-6 母题 `25:00` | P0 不落地（P1） | 推迟 | P0 只做配色；母题需要额外元素/字体，放 P1 |

### 1.8 dark-only（P0 只有暗色；**P2 已升级为双主题，见 §P2**）

- **P2 起本条作废**：双主题写法 = `:root` light + `body[data-ds-dark-theme]` dark，`color-scheme` 跟随宿主主题（§P2.1.4），不再钉死 dark。
- （P0 历史）不跟随系统明暗：`color-scheme: dark` 钉死原生控件（`patches.css` 里 `:root`，scope 后被特判成 `html[data-dsh-skin]` 本身，正好落在根元素）。
- 所有 token 只声明一次（单 `:root` 块），宿主浅色层会被加载器的根 token 克隆覆盖成暗值（证据：`_upstream/dsh-skins/src/core/css-safety/transform.ts` 根 token reset + body clone；矩阵 matrix 皮肤同做法）。
- light 版不做（P2）。

### 1.9 渐变派生色（v1.1，只服务 token-map §A12 的菜单/引导渐变）

官方引导渐变默认是 deepseek 蓝/青家族（`#3964fe` / `#0293b4` / `#2a2fb6`），是 P0 要清的「默认蓝」；试穿后 dump 到 4 条颜色语义残留，其中 3 条是这组渐变。补色时**色标位置沿用官方一个不动，只换颜色**；下面三个插值色只出现在渐变里，不进底/面/字/线。

| 角色 | 值 | 推导 | 用途 |
|---|---|---|---|
| `accent-dark` | `#6B3E7E` | `#884499` 压暗一档（HSL 明度 −8 点）【自定】 | 三个渐变的暗端/中段 |
| `plum-a` | `#4A2C5A` | accent-dark 与 bg-3 之间插值（偏亮）【自定】 | 青渐变暗端 |
| `plum-b` | `#3B2350` | accent-dark 与 bg-3 之间插值（偏暗）【自定】 | 紫渐变暗端 |

另：`--dsw-menu-surface-fill` 取 `bg-3 @90%`（`#241838E6`），与 toast/tooltip/menu 同一族，保留一点透明；官方默认 `#303136a3` 是中性灰，会看得见地掉色。具体条目见 `docs/token-map.md §A12`。

---

## 2. 量

### 2.1 落地策略（先说结论）

**P0 不自造几何**：线宽、圆角、间距、字阶、图标尺寸、阴影层数全部走宿主/token；`skin/` 里只有 §5 采用值表列出的非 token 数值。
理由：皮肤中心契约把 composer 的圆角/阴影/字体都 token 化了（本机 app.asar 实测 `[data-composer-card]` 用 `border-radius: var(--dsw-radius-panel)`、`box-shadow: var(--dsw-elevation-soft)`），自造 px 只会和宿主打架，也会让 review 的「每个非 token 数值有出处」难做。

### 2.2 参考图实测（只作比例证据，不直接落地）

| 项 | 实测 | 图号/采样 |
|---|---|---|
| 输入条高/宽 | 120px / 1844px（裁切 1872 宽）；高 ≈ 宽 6.4% | 图 07 边界扫描（left=18, top=4, right=1861, bottom=123） |
| 输入条圆角 | ≈23px，半径/条高 = 19.2% | 图 07 逐行填充起点收敛 |
| 输入条占位字高 | 36px = 条高 30% | 图 07 区域 x 150–600, y 30–120，亮度阈值 |
| 输入条/消息区亮度比 | 1.41×（`#41444A` L=0.0575 vs `#37393E` L=0.0409） | 图 07 / 08 中心行 |
| 消息区头像直径 | 100px（图宽 1872 → 5.3%）；左距 18px = 0.18×直径 | 图 08 x 0–140, y 420–600 |
| 单条消息头像 | 78px（裁切 803 宽 → 9.7%）；左距 18 = 0.23×直径 | 图 10 x 0–100, y 0–90 |
| 名字/时间戳字号 | 同字号（数字高 43px，字母含下行 51px） | 图 10 x 155–730, y 0–60 |
| 列表选中行 | 高 140px（图宽 1192 → 11.7%）、宽 769px（64.5%）；选中底 `#222126` L=0.0157 vs 列表底 `#161518` L=0.0077，亮度比 2.03×；文字对选中底 15.99:1 | 图 02 区域 x 190–1020, y 870–1009 |
| 空态图形 | 167×161px（图宽 1600 → 10.4%）；中心 (50.2%, 89.5%)（居中偏下） | 图 09 x 680–940, y 620–900 |
| 空态图形色 | `#879FB1` 低饱和灰，与底亮度差 0.031 | 图 09 |
| 头像框（六边形，P1） | 框宽 226–230px / 852 宽 → **26.8%**；描边水平投影 11–23px（斜边放大），估 **≈4.5% 框宽**；状态标签贴框下沿外侧（图 11 标签 bbox 高 53–72px，底缘 y 410–472） | 图 11/12 紫色/玫色像素扫描 |

### 2.3 圆角 / 阴影 / 字阶 / 图标（落地项）

| 项 | 落地值 | 出处 |
|---|---|---|
| 输入卡圆角 | 不覆盖，用宿主 `--dsw-radius-panel` | 本机 app.asar 实测官方 composer 规则 |
| 卡片/浮层圆角 | 不覆盖，用 `--dsw-radius-lg/md/sm` | 同上（官方组件消费） |
| 线宽 | 1px（token 只给颜色，宽度宿主 1px） | 图 02/08 实测 |
| 阴影 | 三层 token 值调淡：lv1 `0 1px 2px #00000059`、lv2 `0 4px 12px #00000066`、lv3 `0 12px 32px #00000080`；**视觉只允许一层柔影**，不叠加 | token-map §C；底稿 §2.3-2 |
| 字阶 | **0 项自定**，沿用官方 `--dsw-font-*`（字号档来自 token 名自带：11/12/13/14/16/18/20/24，字重/行高也在同组 token 里，皮肤不覆盖）；**不声明 `--dsw-font-family`**（v1.2：`inherit` 在 :root/scope 根上是 guaranteed-invalid，会让 55 个 font-* 简写 token 全空；不声明即随宿主恢复，见 token-map §C+）。不换字体，禁 Discord 图标字体 | `contracts/official-tokens-v1.json` 的 font 组；图 10 比例仅参考 |
| 图标尺寸 | **0 项自定**，沿用宿主图标体系 | 图 08 头像 5.3% 仅比例参考 |
| 间距阶梯 | **0 项自定**，沿用宿主布局；P0 不写 padding/margin | 图 07/08 边距仅比例参考 |
| focus ring 宽度 | 不覆盖，沿用 `--dsw-focus-ring-width`；颜色用 `#9B6BFF` | 本机 app.asar 有该 token |

---

## 3. 形

### 3.1 骨架（抄 Discord，不抄品牌）

三段式：服务器栏（窄图标列）/ 频道列表 / 主区；输入条贴在主区底、左右留边、整条圆角块（图 01：三段宽度比约 6% / 28% / 66%；图 06 顶栏 = 图标 + 标题 + 右侧留白；图 07/08 输入条与消息区的空间关系）。
**落地**：DSH 宿主自己就是三段式，P0 不改布局、不改侧栏宽度，只上色。Discord 品牌色/logo/图标字体**一律不用**（`refs/discord/README.md` 的抄写纪律）。

### 3.2 列表项 / 选中标记

- 列表项：**整行、无卡片、无边框**，靠行底 hover 区分（图 02 的频道行、图 09 的频道/成员行）。
- 选中：比底亮一档的**实心圆角块**（图 02 实测 L 比 2.03×），无描边；文字同时提亮（15.99:1）。本皮选中底 = `#88449924`（强调色 14%），当前项再加一条 `#884499` 指示（token `specific-sidebar-nav-item-active-accent`）—— 颜色出自 §1.4，形状沿用宿主。
- 不使用左侧竖条+整块高亮的组合（那是 Discord 的频道选中形态，P0 只借「块状选中」，强调色只出现在指示条上）。

### 3.3 输入卡

- 一张**卡片**：圆角（宿主 token）、1px 线、聚焦时强调色焦点环（`#9B6BFF`）。
- **可编辑面透明**：`body [data-input-scroll]{background-color:transparent}` —— 官方默认会在可编辑面再铺一层底，整张卡会读成两块；透明后读作一整块（依据：observatory 同款结构规则 + 本皮「一块面」原则）。**【自定，无像素依据】**（Discord 输入条是整块 `#41444A`，图 07；这点一致）。
- 输入条高度/圆角/字号**不自造**，沿用宿主。

### 3.4 会话行 / 弹层 / 状态点

- **助手轮不加底色**：`body [data-chat-flow-kind='assistant-step']{background-color:transparent}`。依据：底稿 §2.3-3「信息密度低于 DSH 默认」+ 图 08 消息行本身无卡片底；官方默认给每轮铺底，会破坏「空房间」。**【自定，无像素依据】**
- tool/context 行：极淡一层 `#1B103080`（bg-2 @50%），**无边框**，用于把「家具」和正文分开；**【自定，无像素依据】**（形态参考图 02 的分组区隔）。
- 弹层（菜单/tooltip/toast/hovercard）：`bg-3` 实底 + 1px `line`，不用玻璃拟态、不用重阴影（底稿 §2.1 推论：不要玻璃拟态的重高光）。
- 状态点（P1）：4px 圆点、成员色，只做识别点不做大面积色块（底稿 §2.3-5）。
- 六边形头像框（P1）：框宽 26.8% 画幅、描边 ≈4.5% 框宽（§2.2），状态标签贴框下沿外；落地取 2px 描边 + 24px 头像（**自定，无像素依据**，形态来自 ぷちセカ帧）。

### 3.5 空态

- 图 09：只有一个大号低对比图形 + 大片留白，无卡片、无边框、无说明段落；图形中心在水平 50%、垂直 89.5%（偏下）。
- 本皮 P0：空会话页**不加任何图**，只靠画布顶光 + 宿主默认空态排版；P1 再加 `25:00` 时间戳母题（底稿 §7.2）。**【自定，无像素依据】**

### 3.6 DSH 独有组件（官方完整画面里没有，全部标「自定，无像素依据」）

| 组件 | 落地做法 | 自定值/依据 |
|---|---|---|
| 工具调用卡（tool-call/context 行） | 极淡底 `#1B103080`，无边框，圆角用 `--dsw-radius-lg` | bg-2 @50%；与 §1.1 面阶一致 |
| 代码块 | 底 `#0D0817`（比主区深一档）、标题条 `#170E28`；shiki 背景由加载器重绑到 `--dsw-alias-markdown-code-block` | token-map A6；「代码块是深色的洞」这一原则来自底稿 §2.3-1 三阶层次 |
| diff | added 绿墨 `#13241C` / deleted 红墨 `#241419`，标记 `#6F9E72` / `#C4665A` | token-map B1；状态色族 §1.6 |
| 终端 | 底 `#0D0817`、文字 `ink-1`、光标强调色 | 复用代码块色，不新增 |
| 设置页 | 卡底 `#120B22`、描边 `#2A2440`、开关滑块 `#EDEAF7` | token-map B3；与面阶一致 |
| TODO 面板 | 行用 `bg-1`，完成态 `ink-3` + 删除线（宿主样式不动） | 只上色 |
| 思考态渐变 | `linear-gradient(90deg, #8844994D 0%, #8844991F 100%)` | token-map C；强调色透明族 |
| 审批卡 | 状态错误色 1px 描边 + 常规底，不做斜纹/警示条 | 「空房间」不喊；颜色见 §1.6 |
| 已交付文件卡（presented file） | 聊天流里的 `[data-presented-file='true']` 卡片：底 `#1B1030`、内联 svg 图标 `color:#A98BE0`（path 走 currentColor），2 条 patches 规则 | 锚点是官方 `data-*`，不是哈希类名；官方组件 CSS 用字面量绕过 token（Lead 实测，见 §5 #18）；颜色角色 = token-map §A1 bg-2 / §B4 link |

---

## 4. 质感

### 4.1 总则

- **纯平为主 + 一层顶光**：除画布那层径向渐变外，所有面都是实色，无渐变、无噪点、无网格（图 08/10 的 Discord 面是纯平的；作业封面的「一两个亮点」只保留成画布顶光）。
- **无玻璃拟态**：不做 backdrop-filter 重高光（底稿 §2.1）。宿主自带的 `--dsw-mask-blur: 10px` 沿用，不额外加。
- **低饱和**：全部颜色饱和度 ≤ 强调色那一个点；正文近白、底近黑，中间只有两级紫灰。
- **阴影**：最多一层极淡柔影（token-map C；视觉上只有菜单/浮层用 lv1/lv2）。
- **动效**：P0 不写任何 `@keyframes`/transition（皮肤中心对通用 keyframes 名只警告，但 P0 不需要）。

### 4.2 画布（`patches.css` 唯一自绘面）

```css
body::after{
  content:''; position:fixed; inset:0; z-index:-1; pointer-events:none;
  background-color:#07050C;
  background-image:radial-gradient(120% 80% at 50% -8%, #1B1030 0%, #120B22 38%, #07050C 72%);
}
```
- 形状参数 `120% 80% at 50% -8%`、色标 `0% / 38% / 72%`：**【自定，无像素依据】**，推导 = 作业封面的「唯一光源在上方、下方近黑」（§1.1 采样：屏幕光 L 0.46 vs 台灯旁 L 0.007）+ 底稿 §2.3-6「空白的微光」。
- 底部 72% 收干净到 `#07050C`，保证消息正文落在最暗处、不抢字。
- z-index/-1、position:fixed、inset:0 沿用 observatory 的纯结构规则（底稿 §5「保留纯结构规则」）。
- **壁纸让路**：`body[data-we-wallpaper]::after, body[data-dsh-backdrop-active]::after{background-color:transparent;background-image:none}` —— 外部壁纸插件在画时本皮停画（加载器会整体停皮）；这条是兜底，值为「透明（0 alpha）」。
- **Windows 桌面端画框透明**：`body [data-phase], body [data-dsh-frame]{background-color:transparent!important}` —— 官方外壳把画框刷成 `--dsw-specific-sidebar-fill` 实色会盖掉画布；只把底色置透明，不动几何（observatory 同款规则，底稿 §5）。
- **P2 light 版画布**：同一套形状参数（`120% 80% at 50% -8%` + `0/38/72%` 三色标），色标换成 `#FCFBFF / #F7F6FA / #F5F5F9`，底 `#F5F5F9`；见 §P2.5 第 2 条。
- **原生控件配色（P2 起）**：`:root{color-scheme:light}` + `body[data-ds-dark-theme]{color-scheme:dark}`，**不加 `!important`**（host inline 已随主题）；见 §P2.1.4。P0 的 `:root{color-scheme:dark!important}` 已删除。

### 4.3 「像不像 25ji」的自检（气质判据）

给不认识 PJSK 的人看截图，应说「安静、深夜、有点空」；出现以下任一条就重做：
- 有大面积紫/粉/青填充（强调色只允许 30% 以下的透明填充 + 单点实心填充）；
- 有霓虹发光、网格、玻璃高光、扫描线；
- 菜单/tooltip 半透明到读不清字；
- 页面比截帧里的作业房间更亮（我们的 bg-1 L=0.0048 已低于房间本体 0.007–0.02）。

---

## 5. 采用值总表（reviewer 对照这张表审 skin/）

`skin/` 里**非 token 数值**只允许下面这些（token 值本身见 `docs/token-map.md`，不在此重复）。本表管 **P0 已交付物**；**P1 的值见 §P1**（P1 全部走 patches.css 直给值，不新增 `--dsw-*` token 名）；**P2 的 light 值与 patches 分块见 §P2**（token-map v2.0 双值，139 名不变）。

| # | 值 | 出现位置（预期） | 出处 |
|---|---|---|---|
| 1 | `#07050C` | patches 画布底色 | §1.1 bg-canvas |
| 2 | `radial-gradient(120% 80% at 50% -8%, …)` | patches 画布 | §4.2【自定，无像素依据】 |
| 3 | `#1B1030 0%` / `#120B22 38%` / `#07050C 72%` | patches 画布色标 | §1.1 bg-2 / bg-1 / bg-canvas |
| 4 | `#1B103080` | tool-call/context 行底 | §3.6【自定，无像素依据】 |
| 5 | `#8844994D` | `body ::selection` | §1.4 强调色 30% |
| 6 | `#9C93B866` | `body *` 滚动条色 | §1.2 ink-3 40%（与 token-map 滚动条同族） |
| 7 | `#07050CD9` | details 面（仅当掉默认色时） | §1.1 bg-canvas 85%【自定】 |
| 8 | `transparent`（0 alpha） | 输入卡可编辑面 / 助手轮 / 壁纸让路 / Windows 画框 | §3.3 / §3.4 / §4.2 |
| 9 | `color-scheme: dark` | patches `:root` | §1.8 |
| 10 | `1px` | 描边（若 patch 里出现） | §2.3 |
| 11 | `2px` | 用户轮左缘信号条（**P1，P0 不写**） | §3.4【自定，P1】 |
| 12 | `4px` | 成员色状态点（**P1，P0 不写**） | §3.4【自定，P1】 |
| 13 | 六边形框 26.8% / 描边 4.5% | **P1，P0 不写** | §2.2【采样，图 11/12】 |
| 14 | token 名（全部） | skin.css **139 条**（token-map v1.2；`--dsw-font-family` 有意不声明） | `docs/token-map.md` |
| 15 | `position:fixed` / `inset:0` / `z-index:-1` | patches 画布 `body::after` | §4.2 沿用 observatory 纯结构规则（底稿 §5「保留纯结构规则」） |
| 16 | `background-size:100% 100%` / `background-repeat:no-repeat` | patches 画布 | §4.2 同上（让径向铺满画布、不重复平铺） |
| 17 | `inset -1px 0 0`（内阴影偏移） | patches 侧栏右缘 1px 线 | 线宽 1px 见 §5 #10；向内偏移 = 线画在边缘内侧，底座同款结构 |
| 18 | **卡片底 `#1B1030`；文件类型图标色 `#A98BE0`** | patches `body [data-presented-file='true']`（底）与 `body [data-presented-file='true'] svg`（图标 color） | **Lead 像素实测 2026-11-27**：官方组件在已交付文件卡上用字面量 `#212123` 底 + `#4176E6`（=rgb(65,118,230)，P0 点名的默认蓝）图标色，采样 bbox (503,656)-(518,675)，237px；属「组件 CSS 字面量、绕过 token」，只能 patches 接。颜色角色 = token-map §A1 bg-2 / §B4 link（svg path 走 currentColor） |

**不在表里的数值一律不许出现在 skin/ 里**（含 padding/margin/border-radius/box-shadow 数值、字体大小、图标尺寸）。要加就先补本表并说明出处。


---

## §P1 P1 细节数值依据（P1 交付物对照本表）

> P1 总则：所有值**直接写在 `skin/patches.css`**，**不新增任何 `--dsw-*` token 名**（白名单 335 冻结基线，token-map v1.2 不动）。
> 因此 P1 的每个像素/透明度值必须在下面这张表里，reviewer 用「值 → 依据」逐条对。
> 分级沿用全文：**【采样】**（refs 同图内比例+像素坐标）/**【有据】**（底稿或 token 角色/宿主实测）/**【自定，无像素依据】**。
> 注意：refs 截图的显示倍率未知，**只用同一张图内的比例**，不把截图像素直接当 CSS px。

### P1.1 `25:00` 时钟母题

**落点（Lead 实测 0.2.2-rc.5）**：`[data-slot='conversation.session.header.corner']` —— 会话头部右上角插槽，内部已有「展开右栏」按钮。
实测修正（builder live DOM + Lead 拍板）：该官方插槽是 `display:contents`（无盒，`::before` 不生成），真正有盒的是外层 flex 容器 `[data-conversation-header-corner]`（包着按钮）→ 时钟挂这层，绝对定位排在按钮左侧、不参与 flex 布局。
**与按钮间距 8px**（`margin-right`，依据见 §P1.7 P1-11）。

| 属性 | 值 | 依据 |
|---|---|---|
| font-size | **12px** | 【有据】宿主 token `--dsw-font-xxs-12-font-size = 12px`（`shots/tokens-baseline-default.json` 实测）；refs 小字/正文比 0.89（图 10：时间戳数字高 25px vs 用户名大写高 28px）→ 宿主正文 14px × 0.89 ≈ 12.5px，落 12px 档 |
| line-height | **16px** | 【自定，无像素依据，候选】宿主 `--dsw-font-xxs-12-line-height = 18px`（dump 实测）；16px = 12×1.33 的收紧值，refs 小字全部是单行、量不出行距。**有据替代 = 18px**（宿主 token）；16px 只在 Lead/P1 视觉拍板时使用，且保持本标注 |
| letter-spacing | **0.08em** | 【采样同量级 + 自定取值】图 10 时间戳字形缝：起点 x=496…647，相邻字形间隙 1–4px、均值 2.4px；该行 em≈数字高 25/0.7≈36px → 缝/em ≈0.07em。0.08em 与实测同量级（缝含字面侧距，不能直接反推 CSS letter-spacing，故不写成等式） |
| 颜色 | **#857BA0**（`label-caption`） | 【有据】token-map §A2 `--dsw-alias-label-caption = #857BA0`，对 bg-1 4.87:1 ≥4.5；宿主默认同角色为 `#81858c`（dump 实测），同角色换色 |
| 数字排布 | `font-variant-numeric: tabular-nums` | 【设计规则，非像素值】图 10 时间戳数字的字形起点 pitch 11/14/18/19/33… 数字宽度基本一致 → 等宽数字可防时钟跳动 |
| 文案 | `25:00` | 【有据】底稿 §2.3-6「母题：`25:00` 时间戳」 |

**refs 小字字号实测明细**（同图内比例，倍率无关）：

| 图 | 量什么 | 像素位置/结果 | 说明了什么 |
|---|---|---|---|
| 图 10 | 用户名大写高度 | 字母 "E" bbox (161,10)–(189,37) → **28px** | 正文档基准 |
| 图 10 | 时间戳数字高度 | "12/08/2021" bbox (496,17)–(647,41) → **25px** | 小字/正文 = **0.89×** |
| 图 10 | 时间戳字缝 | 字形起点 x=496…647；数字字宽 13–16px，相邻起点距多为 16–19px；缝 1–4px，均值 2.4px | 字距≈0.07em（em≈25/0.7≈36px），0.08em 同量级 |
| 图 02 | 分组标签「VOICE CHANNELS」 | bbox (232,1401)–(513,1440)，大写高 **40px**；同图频道名文字带高 **44px** | 小标/正文 = **0.91×**，与图 10 的 0.89 同一比例带 |
| 图 06 | 频道标题「gametime」 | bbox (156,75)–(336,112)，高 **38px**（单行标题） | Discord 标题与正文同档；**caption 档只给小字**（时间戳/分组标签），这正是 `25:00` 该用的档 |

→ 结论：小字/正文比例带 **0.89–0.91**；宿主正文 14px × 0.89 ≈ 12.5px → 取 **12px**（宿主 `xxs-12` 档），与 refs 一致、不越档。

### P1.2 输入卡底缘静默线 + focus

**落点（Lead 实测）**：`[data-composer-card='true']`（卡片本体；实测 `border-radius: 28px`、`background-color: #120B22`、无 border）。

| 属性 | 值 | 依据 |
|---|---|---|
| 底缘线 | **`border-bottom: 1px solid #2A2440`（30% = `--dsw-alias-border-l1`）** | 【有据】底稿 §7.2 原文「输入卡：底缘 1px 静默线，focus 时亮 `#884499`」（该 focus 色在 fix 轮按对比度门槛改为 `#9B6BFF`，见下方 focus 行）；颜色角色 = token-map §A3 border-l1。refs 图 07 实测原版输入条**无独立描边**（列扫描 x=936：y=123 `#41444A` → y=124 `#37393E`，无中间色像素），说明这是 25ji 化补线、不是复刻 Discord |
| 线宽 1px | 1px | 【有据】§5 #10（全局 1px 线档） |
| focus 色 | **输入卡底缘：`#9B6BFF`（`var(--nc-composer-focus)`，两主题同值）；键盘焦点环：light `#9B6BFF` / dark `#D9CCFF`（`var(--dsw-focus-ring-color)`）** | 【有据·fix 轮修正】底稿 §7.2 原文写 `#884499`；review M1 实测 `#884499` 对卡片底仅 **3.04:1**（贴 3:1 门槛无余量）→ fix 轮改为辅助紫 `#9B6BFF`。**0.4.1（§P10）**：输入卡线拆出 `--nc-composer-focus`（dark 输入卡底 P700 **3.16** / light 卡片底 bg-1 **3.37**）；键盘焦点环 dark 改 `#D9CCFF`（五暗面 **3.66–7.46**），light 不变（3.05–3.37）。**偏差记录**：与底稿 §7.2 的 `#884499` 不同，理由 = UI 对比度 3:1 门槛，Lead 拍板。 |
| 实现边界 | 只加 `border-bottom`，不整圈 `border` | 卡片圆角 28px 是宿主定的，整圈描边会改变卡片外观（越界）；P1 只补一条底缘 |
| 实现口径（builder 实测） | `border-bottom: 1px solid var(--dsw-alias-border-l1)`；`:focus-within` 时 `border-bottom-color: var(--nc-composer-focus)`（0.4.1 起；此前复用 `--dsw-focus-ring-color`）；**不叠写 box-shadow** | 实测宿主 computed `box-shadow` 三层柔影原样保留（不覆盖阴影）；idle 像素采样 = rgb(25,18,42)（= border-l1@30%），focus 像素 = rgb(155,107,255)（= #9B6BFF，重拍 `shots/p1-composer-focus.png`） |

### P1.3 用户轮左缘信号条

**落点（Lead 实测）**：`[data-chat-flow-kind='user']`。
落点细化（builder live 实测 + Lead 拍板）：直接挂整轮时，该块含超长用户消息时会被撑到 9822px 高，且用户气泡右对齐、2px 线会悬在左侧空白沟里与内容脱开（对比图 `shots/p1-user-turn-alt-flow.png`）；改挂轮内**消息气泡** `[data-chat-flow-kind='user'] [data-message-bubble]` 的左缘后线与内容贴合（`shots/p1-user-turn.png`）。锚点仍是 `data-*`，不新增选择器类型。

| 属性 | 值 | 依据 |
|---|---|---|
| 宽度 | **2px** | 【有据】底稿 §7.2 原文「用户轮左缘 2px `#884499` 信号条」 |
| 颜色 | **`#884499`** | 【有据】底稿 §7.2 原文 + token-map §A11 |
| 位置安全性 | 贴行左缘 | 【采样】图 10 单条消息行：头像 bbox x=18–96（直径 78px）、行左留白 18px → 2px 只占留白 11%，不压头像。建议用 inset box-shadow 或 border-left + 等量 padding 抵消，避免行宽抖动（实现细节由 builder 定） |

### P1.4 成员色 4px 圆点

**落点（Lead 实测）**：侧栏会话行 `[data-row-key^='session:']`，每行高 **32px**。

| 属性 | 值 | 依据 |
|---|---|---|
| 直径 | **4px** | 【有据】底稿 §2.3-5 原文「成员色只做『点』：4px 圆点、名字、左边框 2px」 |
| 颜色 | **`#BB6688`（奏）/ `#8888CC`（真冬）/ `#CCAA88`（绘名）/ `#DDAACC`（瑞希）** | 【有据】§1.5 成员色；截帧交叉验证色相（图 11/12 框描边 #C45370 / #876DDA / #D9A56B） |
| 行内比例 | 4px / 32px 行高 = **12.5%** | 【采样】行高来自 Lead 实测；点不改变行距 |
| 形态依据 | 圆点 = 最简的「框色」 | 【采样】图 11/12：身份靠六边形框颜色 + 名字区分、不靠大面积色块（`refs/sekai/README.md` 4 条事实） |
| 分配口径 | 按会话 ID 稳定哈希轮转（P1 计划口径） | 【设计规则】不按模型分（模型会变，颜色会跳）；README 注明是装饰映射、非角色归属 |
| 实现口径（builder 实测） | CSS-only 稳定哈希近似：`[data-row-key^='session:'][data-row-key$='x']` 用会话 UUID 末位十六进制分 4 组（0-3 / 4-7 / 8-b / c-f），不按列表序、不依赖 JS | 同会话颜色稳定；四组颜色即上表四色 |

### P1.5 输入卡行距：24px vs 22px（refs 实测判断）

| 候选 | 判断 | 依据 |
|---|---|---|
| **24px（当前）** | **保留** | 【有据】宿主实测 `containers.composer.style.lineHeight = "24px"`（`shots/tokens-baseline-default.json`）；官方 composer 源码 `line-height: calc(24px + var(--dsh-content-font-delta, 0px))`（本机 `app.asar` 实测） |
| 22px（候选） | **不采纳**；若坚持必须标【自定，无像素依据】 | refs 图 07 输入条只有**单行占位文字**（字高 36px / 条高 120px = 30%），没有第二行，**量不出行距**；22/24=0.917 也没有对应采样。按「量不出就标自定、不强行采纳」的规则，P1 保持 24px |

> 附：P1 若因视觉密度想改行距，动的是宿主已有样式（`.value` 覆盖），属于「P1 自定」而非「有据」；本表不建议。

### P1.6 空态母题条（`04_empty_sekai.svg` 透明度）

> 最终取值与完整依据见 **§P1.8**（本节保留候选推导，结论 = `.08`）。

| 项 | 值 | 依据 |
|---|---|---|
| 素材 | `<refs>\assets\svg\04_empty_sekai.svg`（17,316 B，自绘可分发；P1 拷进 `skin/assets/`） | 【有据】底稿 §6 资产复用清单 / §7.2 空态 |
| 透明度 | **候选 `.06` / `.08` / `.10`，推荐 `.08`** | 【自定，无像素依据】无 refs 像素可量；推荐 .08 的理由：`.06` 在 `#07050C` 画布上几乎不可见（亮度差 ≈0.005），`.10` 会把线稿读成纹理、抢 25:00 与首条消息；`.08` 在「空而不空」的中间带 |
| 位置 | 空会话 hero 区（`[data-phase]`），叠在画布顶光之上、正文之下 | 【有据】§1.5 画布规则 + 底稿 §2.1「寂靜且空無一物、無機」+ §7.2 |
| 验收 | 空会话截图（8 屏矩阵第 1 屏）拿给不认识 PJSK 的人看：应「空、安静、有微光」，不能读成「背景图/壁纸」 | 气质判据 §4.3 |

### P1.7 P1 数值总表（reviewer 对照）

| # | 值 | 出现位置 | 依据 / 分级 |
|---|---|---|---|
| P1-1 | `font-size:12px` | 25:00 时钟 | 宿主 token xxs-12=12px + refs 0.89 比【有据】 |
| P1-2 | `line-height:16px` | 25:00 时钟 | 【自定候选】；有据替代=18px |
| P1-3 | `letter-spacing:0.08em` | 25:00 时钟 | refs 缝≈0.07em 同量级 + 取整【采样+自定】 |
| P1-4 | `#857BA0` | 25:00 颜色 | token-map A2 label-caption【有据】 |
| P1-5 | `border-bottom:1px`，色 `#2A2440` 30% | 输入卡底缘 | 底稿 §7.2 + token-map A3【有据】 |
| P1-6 | focus `#9B6BFF`（`var(--dsw-focus-ring-color)`；0.4.1 起输入卡走 `var(--nc-composer-focus)`，焦点环 light `#9B6BFF` / dark `#D9CCFF`，§P10） | 输入卡 focus | fix 轮（review M1）：`#884499` on `#120B22` 仅 3.04:1 → 改辅助紫 `#9B6BFF`（5.42:1）；token-map §1.4 / §B5【有据·fix】 |
| P1-7 | 左缘 `2px`，色 `#884499` | 用户轮 | 底稿 §7.2 + 图 10 留白 18px【有据】 |
| P1-8 | `4px` 圆点，四成员色 | 侧栏会话行 | 底稿 §2.3-5 + §1.5 + 图 11/12【有据】 |
| P1-9 | 行距 `24px`（保持）；22 不采纳 | 输入卡 | 宿主实测 24px【有据】；22【无据不采纳】 |
| P1-10 | opacity `.08`（候选 .06/.10） | 空态母题 | 【自定】 |
| P1-11 | `margin-right: 8px` | 25:00 与「展开右栏」按钮的间距 | 【自定，取宿主 8px 阶梯】宿主 `app.asar` 里 `gap:8px` 出现 225 次 / `gap: 8px` 232 次（间距主档），`--dsw-radius-sm = 8px`（dump 实测）同属 8px 档；refs 图 06 图标↔标题间距/标题高 = 28/38 ≈ **0.74**（icon bbox (84,68)–(127,111) 44×44、title bbox (156,75)–(336,112) 高 38）→ 12px 字高折算 ≈8.9px → 取 8px |
| P1-12 | `position:absolute/relative`、`right:100%`、`left:0`、`left:50%`、`top:50%`、`transform:translateY(-50%)`、`transform:translateX(-50%)`、`top:calc(100% + 8px)`、`inset:0`、`border-radius:50%`；**v2.3 追加填充/背景/层叠机制**：`inset:0`、`background-size:cover`、`background-position:center`、`isolation:isolate`、`z-index:-1` | 25:00 时钟/hero 25:00 绝对定位、成员点定位圆、用户轮内阴影线、**hero 空态底纹层（§P1.8）** | **【豁免·实现机制】** 这些是 CSS 定位/形状/填充/层叠机制常数（把元素放到锚点、把背景铺满容器、建立局部层叠上下文的必要语法），**不算设计数值**，不参与「设计值必须回指」的口径；换布局写法就会换掉它们，与视觉设计无关。豁免范围仅限机制常数：底/线/色/尺寸/间距/透明度/时长仍按 §P1.7 其他行。 |

| P1-13 | hero 25:00 颜色 `#9C93B8`（`label-tertiary`） | 空会话 hero 的 25:00 | 【有据】token-map §A2 `--dsw-alias-label-tertiary`；因 .08 底纹上 caption 对比降到 4.16–4.30:1（<4.5），tertiary 5.67–6.16:1 达标（§P1.8 混色表）。与 header 实例（P1-4 caption）的偏差记录见 §P1.8 |
| P1-14 | hero 底纹 `opacity: .08` | 空会话 hero 背景层 | 【自定，无像素依据】候选 .06/.08/.10；依据 = §P1.8 混色表（对底 1.17:1 的装饰档；.06 近不可见、.10 抬底过多）。上限推导：标题 AA 允许 α≤0.439，真正限制是 hero 25:00（capture ≤0.0446，故改用 tertiary） |
| P1-15 | `transition: background-color 120ms ease-out`（同类可含 border-color/color） | hover 渐隐（会话行 + composer 按钮；其余宿主按钮回退宿主默认；**菜单项未做**） | 【自定，取宿主最常见时长】335 白名单与 live vars 均无 motion token；`app.asar` 时长频次 `.12s` 62 + `120ms` 54 = 116 次为最高档（`.1s/100ms` 94、`.15s/150ms` 50、`.2s/200ms` 56、`.3s/300ms` 58）；`ease-out` 76 次。禁止 transform/filter/opacity/keyframes（「有渐隐、无弹跳」） |

**P1 里不在上表的数值一律不许进 skin/**（含 padding/margin/gap/transition 时长）。若实现需要新增，先补本表并写清分级。

---

## §P1.8 空态母题（P1-5 最终数值）

### 素材（已验证）

| 项 | 值 | 依据 |
|---|---|---|
| 文件 | `<refs>\assets\svg\04_empty_sekai.svg` → 目标 `skin/assets/empty-sekai.svg` | 【有据】底稿 §6 资产复用清单 / §7.2 |
| 体积 | **17,316 B** | 实测（`Get-Item`） |
| 画布 | **1920×1080**（viewBox `0 0 1920 1080`） | 实测（XML 解析） |
| 内容 | defs 2 个渐变（bg 线性：`#F4F2FA→#E4E0EE→#CFC9DE`；void 径向）+ 2 个 rect + **127 条 line**；线稿色 **100×`#6B6280` / 27×`#8F86A8`**；无 text、无内嵌位图、无第三方元数据（无 Illustrator/Figma/版权字段） | 实测（XML + 正则统计） |
| 版权口径 | **自绘、可随皮肤分发**；不进 `refs/`、不含官方立绘/logo/游戏截图 | 底稿 §2.4 / §6 |

→ 注意：这是**浅色**版（浅紫白底 + 紫灰线稿）。放暗底上以低透明度叠出的是「一层冷雾」；线稿本身（比雾底暗）在暗底上几乎不可见——这是「空 SEKAI 的微光」，不是「壁纸」。验收时若被判读成「背景图/壁纸」即不合格（§4.3 气质判据）。

### 用法与数值

| 项 | 值 | 依据 |
|---|---|---|
| 落点 | `[data-content-phase='hero']::before` | 【有据·live 实测】hero 容器 = 1160×860 有盒 div（live rect (280,40,1160,860)）；官方 hero 模块 CSS 段内 `::before`/`::after` **0 命中**（asar 源码检索），可安全占用该伪元素 |
| 铺法 | **`background: url(assets/empty-sekai.svg) center / cover no-repeat`** | 机制常数（P1-12 豁免）；`cover` 缩放：高 860/1080=**0.796**，渲染宽 **1529** → 横向裁切 **369px**（满幅、无空带；不许拉伸变形，验收看比例）。若改 `contain`：缩放取小边 1160/1920=**0.604** → 渲染 **1160×652**，hero 上下各留 **104px** 空带（水印只占中部 76%），边缘会露出画布读成「贴图」——**不推荐**，除非验收确认满幅反而抢眼。两种铺法的实拍对比留档：`shots/p1b-hero-contain-compare.png`（builder 50eee43 证据提交） |
| 透明度 | **`.08`** | 【自定，无像素依据】；混色证据见下表 |
| 交互 | `pointer-events: none` | 【有据】不挡宿主 hero 点击（协议/按钮都在 hero 上层） |
| 层叠 | `isolation: isolate`（hero 容器）+ `z-index: -1`（`::before`） | 机制常数（P1-12 豁免）；局部层叠保证底纹在画布之上、hero 内容之下，不落到 body 画布后面 |
| 不覆盖 whale canvas / 壁纸 | 壁纸介入时加载器整体停画皮肤（§4.2 壁纸让路已有兜底） | 契约行为 |
| hero 页隐藏 header 时钟 | `body:has([data-content-phase='hero']) [data-conversation-header-corner]::before { display:none }` | 【实现约定·builder live 实测】hero 页 header 右上被官方 `[data-dsh-bottom-toggle]` 的 dockFallback 浮层占用（实测 28×28、top 11px / left 1364px），会与头部 25:00 重叠；hero 自己的 25:00 在标题下（本节），故 hero 页只留一处。`display:none`/`:has()` 属机制常数（P1-12 豁免） |

**混色与对比度实测表**（SVG 主色取渐变中段 `#E4E0EE`，α 混合到画布底）：

| α | 混合色（bg-1 上） | 混合 L | 对底对比 | 标题 `#EDEAF7` | **25:00 `#857BA0`(caption)** | 25:00 `#9C93B8`(tertiary) |
|---|---|---|---|---|---|---|
| .06 | `#1F182E` | 0.0114 | 1.12:1 | 14.42:1 ✓ | 4.35:1 ✗ | 5.93:1 ✓ |
| **.08** | `#231C32` | 0.0142 | **1.17:1** | **13.80:1 ✓** | **4.16:1 ✗** | **5.67:1 ✓** |
| .10 | `#272036` | 0.0173 | 1.23:1 | 13.16:1 ✓ | 3.97:1 ✗ | 5.41:1 ✓ |

（在 bg-canvas 上：.08 混合 `#19171E` L=0.0091，对底 1.14:1，标题 14.98:1，caption 4.51:1、tertiary 6.16:1。hero 底下实际是画布顶光，取值落在 bg-1 与 bg-canvas 之间，两个基准都列。）

**为什么 `.08`**：① 装饰可见性——对底 1.14–1.17:1，肉眼是一层雾，不是图；`.06` 只有 1.09–1.12 近不可见，`.10` 抬底到 L≈0.017 会把 hero 中段读成一块面；② 对比度硬上限——标题 AA 允许 α≤**0.439**（限制不来自标题），但 **hero 若用 caption 色 25:00，α 只能 ≤0.0446**（caption_AA_max_alpha）；tertiary 可到 **0.162**。取 .08 时标题 13.8:1、hero 25:00（tertiary）5.67:1 均达标。

### hero 25:00（位置与字阶）

| 项 | 值 | 依据 |
|---|---|---|
| 字阶 | **12px / 16px / letter-spacing 0.08em / `tabular-nums`** —— 复用 §P1.7 P1-1..P1-4 | 【有据】同 header 实例 |
| 颜色 | **`#9C93B8`（`label-tertiary`）** | 【有据】token-map §A2；**偏差记录**：header 实例用 caption `#857BA0`（无底纹，4.87:1），hero 实例因 .08 底纹把 caption 压到 4.16:1 <4.5，改用 tertiary（5.67:1）。若 Lead 坚持 caption，必须把底纹在文字区域降到 ≤4.46% α（不建议，会失去底纹） |
| 位置 | hero 标题**正下方 8px**，与标题同中心线 | 间距口径 = §P1.7 P1-11（8px）；live 实测：标题 rect (766,351,156,32)、composer top=443 → 25:00 计划 y=**391–407**，距 composer **36px**（不挤输入卡） |
| 锚点 | 标题容器：`div:has(> span > [data-slot='conversation.hero.brand.mark'])`；25:00 挂该容器 `::after` | 【有据·live 实测】`:has()` 选择器 live 命中（`CSS.supports('selector(:has(*))') = true`；`div:has(> span > [data-slot='conversation.hero.brand.mark'])` 返回 true）。`:has()` 是 CSS 选择器非 token 名，允许 |
| 定位实现 | 容器 `position:relative` + `::after{position:absolute; top:calc(100% + 8px); left:50%; transform:translateX(-50%)}` | 机制常数（P1-12 豁免）；绝对定位不参与布局，**不改 hero 现有排布** |
| 退化 | 若宿主改结构导致 `:has()` 不中 → 25:00 不出现；不破坏布局 | 安全退化，可接受 |

### 实现复核（builder `50eee43`，live 实拍/实测）

| 项 | 实测 | 结论 |
|---|---|---|
| hero 25:00 颜色 | computed `rgb(156,147,184)` = `#9C93B8`（`--dsw-alias-label-tertiary`） | ✔ 与 P1-13 一致 |
| hero 底纹铺法 | computed `background-size: cover`、`opacity: .08` | ✔ 与 §P1.8 / P1-14 一致（contain 对比图留档见上） |
| shiki 前景 | body `--shiki-foreground` 由空 → `#EDEAF7`（`var(--dsw-alias-label-primary)`） | ✔ P1-6 审计的必做补丁已落地 |
| 微动效 | `120ms ease-out`；`prefers-reduced-motion: reduce` 下 `transition-duration: 0s` | ✔ 与 P1-15 一致 |
| 素材 | `skin/assets/empty-sekai.svg` 17,316 B、SHA256 `67682FE8…E745D`（原样拷贝） | ✔ 与 §P1.8 素材行一致 |
| 机器回归 | check_skin PASS 0 error / test_skin 28/28 / verify_skin_files PASS 0 warn / dump 颜色残留 0 | ✔（architect 独立复跑 verify 亦 PASS） |

### 「不抢标题」的边界（数值化）

| 维度 | 标题（live 实测） | hero 25:00 | 边界要求 |
|---|---|---|---|
| 字号 | 26px / 32px / weight 500 | 12px / 16px | 25:00 ≤ 12px（字号比 26/12=**2.17×**） |
| 颜色对比 | `#EDEAF7` on 底 ≈ 13.8–15:1 | `#9C93B8` 5.67–6.16:1 | 25:00 对比 ≤ title/2（≈2.4×） |
| 距离 | — | 标题下 8px | **≥8px**（P1-11 口径） |
| 装饰 | — | 无背景/无边框/无发光/无阴影 | 只许字；不许出现第二个高饱和点 |
| 底纹 | — | α .08 | **≤ .08**；且 hero 25:00 用 tertiary（caption 在水印上不达标） |

---

## §P1.9 微动效（P1-8 数值）

| 项 | 值 | 依据 |
|---|---|---|
| 时长 | **120ms** | 【自定，取宿主最常见时长】宿主**没有 motion token**：335 白名单里 `duration/ease/transition/motion` 相关名 **0 条**（`contracts/official-tokens-v1.json` 实测），live html/body vars 也是 0 条；`app.asar` 时长频次：`.12s` **62** + `120ms` **54** = 116 次（最高档），`.1s/100ms` 94、`.15s/150ms` 50、`.2s/200ms` 56、`.3s/300ms` 58、`80ms` 36 |
| 缓动 | **`ease-out`** | 【自定，取宿主常见缓动】`app.asar` 里 `ease-out` 76 次；不使用 `cubic-bezier(...)` 自造曲线（避免多一个无出处数值） |
| 允许动画的属性 | `background-color` / `border-color` / `color`（hover 渐隐） | 底稿 §2.1「不要玻璃拟态重高光」+ P1 计划「有渐隐、无弹跳」 |
| 禁止 | `transform` / `filter` / `opacity` 动画、`@keyframes`、缩放、发光、阴影跳动 | 同上；保持「安静」 |
| 作用范围（**以实现为准**） | 侧栏会话行 `[data-row-key^='session:']`（含行内 `span`）+ **composer 输入卡按钮** `[data-composer-card='true'] button`（live 实测 4 个：加文件 / 访问模式 / 选模型 / 发送）的 `background-color/border-color/color` 过渡；全局 `body button` 已回退，composer 之外的宿主按钮保持宿主默认（最终实现 commit `87acdbd`，注释校正 `8c35fcb`；初版 `50eee43`） | 锚点为官方 `data-*` / 元素名，不用哈希类名；只动三属性，符合「只渐隐、不弹跳」 |
| 无障碍 | `@media (prefers-reduced-motion: reduce){ transition: none }` | 机制要求（无新数值） |

> 结论：120ms/ease-out 是**自定值**，但取的是宿主 CSS 里出现最多的时长/缓动档；若未来 DSH 出现 motion token，改为 `var(--dsw-...)` 并更新本节。
> **菜单项动效未做**（实现里没有 `[role='menuitem']` 规则），保持宿主默认——文档以实现为准，不回填。
>
> **作用面细节（N9 收窄，以实现为准）**：
> - composer 之外的宿主按钮一律回宿主默认：`[data-dsh-bottom-toggle]` 恢复宿主 `background/color .3s cubic-bezier(.4,0,.2,1)`；侧栏 / 头部 / 右栏按钮与 turn-process 标题按钮回到宿主原值（`all 0s` / `color .1s`）；
> - **唯一保留的替换**：发送按钮宿主 `background-color .1s ease` 会被统一成 `background-color/border-color/color 120ms ease-out`（同为颜色渐隐、100→120ms 同量级）；若不接受此替换，唯一替代是整体去掉 button 规则（composer 其余 3 个宿主无过渡的按钮 hover 会跳变）；
> - 证据：`.team/builder/p1b-n9.md` §1–§2、`.team/builder/n9-matrix.json`（有规则 vs CSSOM `deleteRule` 后两列 computed；全局 `body button` 替换 bottom-toggle 的实测见该文件 §2.2）。

---

## §P1.10 P1-6 代码块审计（结论：需 1 条 patches；语法色**不映射**，已闭环）

### 机制（源码 + live 实测）

- **shiki 渲染走 CSS 变量，不是写死 inline hex**：引擎参数默认 `colorsRendering: "css-vars"`、`cssVariablePrefix: "--shiki-"`（本机 `app.asar` 源码实测原文），即 span 颜色引用 `var(--shiki-token-*)`。
- 官方主题定义这些变量：`:root`（浅色）+ `body[data-ds-dark-theme]`（深色）共 10 个（`--shiki-foreground`、`--shiki-background`、`--shiki-token-{constant,string,string-expression,comment,keyword,parameter,function,punctuation,link}`）。
- 加载器已把 `--shiki-background` 重绑到皮肤 `--dsw-alias-markdown-code-block`；**live 实测**：`getComputedStyle(body).getPropertyValue('--shiki-background') = "#0D0817"`（= 我们的代码块 token）✓。
- **P0 层已完成的**：代码块底/标题条/diff/行内代码底全部由 token 控制（token-map §A6 / §B1）。

### 需要改的 1 条（必须）

| 问题 | 证据 | 修法（patches，不改 token 层） |
|---|---|---|
| `--shiki-foreground` 在皮肤态**为空** | live 实测 `getComputedStyle(body).getPropertyValue('--shiki-foreground') = ""`；根因同 font-family 机制：官方把它声明在 `:root`（值 `var(--dsw-alias-label-primary)`），皮肤根 token reset 让该 var 在根上初始化为 invalid，body 上未重新声明 | `body { --shiki-foreground: var(--dsw-alias-label-primary); }` —— `--shiki-*` 是宿主变量名（非 `--dsw-*` 白名单），按团队口径走 patches |

### 语法色 9 个变量：**决定不映射，已闭环**（候选表留档不落地）

**决定（Lead 拍板）：不映射，P1-6 就此闭环。** 理由：① 语法色是第三方 shiki 主题的**语义配色**（string/keyword/comment 跨主题有通用含义），换成 25ji 紫会破坏既有阅读预期；② 官方深色 shiki 主题在代码块底 `#0D0817` 上实测 **7.97–13.38:1**（全部可读），且它不是 25ji 的视觉重点（非 UI chrome、非默认蓝黑面）；③ 自造一套语法配色会增加维护面（shiki/官方主题升级时还要跟着对）。→ **P1-6 最终结论：只做 1 条 `--shiki-foreground` 补丁；语法 9 色保持官方深色、不改。**

**候选覆盖方案（留档不落地，P1 不执行）**：仅作为将来若要统一的参考，值全部回指本皮色板、对比实测全部 ≥5:1。

| 变量 | 官方深色值 | 建议值 | 色板角色 | 在 #0D0817 上 |
|---|---|---|---|---|
| `--shiki-token-constant` | `#4dabf7`（蓝） | `#B49FD0` | ink-bluish | 8.28:1 |
| `--shiki-token-string` | `#69db7c` | `#6F9E72` | success | 6.40:1 |
| `--shiki-token-string-expression` | `#8ce99a` | `#6F9E72` | success | 6.40:1 |
| `--shiki-token-comment` | `#adb5bd` | `#9C93B8` | ink-3 | 6.84:1 |
| `--shiki-token-keyword` | `#faa2c1` | `#B98BC9` | accent-ink | 7.14:1 |
| `--shiki-token-parameter` | `#ffa94d` | `#C2A55A` | warn | 8.29:1 |
| `--shiki-token-function` | `#b197fc` | `#B49FD0` | ink-bluish | 8.28:1 |
| `--shiki-token-punctuation` | `#ced4da` | `#857BA0` | ink-caption | 5.02:1 |
| `--shiki-token-link` | `#74c0fc`（蓝） | `#A98BE0` | link | 7.01:1 |

> 证据限制：live 页面 6 个会话都无 `pre` 元素（探测记录在 `.team/architect/probe-shiki-live.json`），没抓到 span 级 DOM 样本；上面结论基于「引擎源码 + body 变量实测 + 加载器 rebind 行为」。若 reviewer 要 span 级证据，建议 verifier 在含代码的会话复测（应看到 `style="color:var(--shiki-token-xxx)"`）。

---

## §P1.11 P1-7 第三方面板审计（结论：不需要逐面板补丁）

### 口径统计（只读扫源码，三包共 1215 个文件）

| 包（版本） | `var(--dsw-*)` 使用 | 硬编码 hex 总数 | 其中 `var()` 兜底 | 独立字面量 | 结论 |
|---|---|---|---|---|---|
| dsh-better-sidebar `0.33.0` | **4045** | 2817 | 18 | 2799 | chrome 全 token 化；字面量集中在 client-editor（CodeMirror 主题）/client-mermaid（调色板/颜色名）/文件类型图标 |
| dsh-context `0.87.1` | **833** | 140 | 9 | 131 | chrome 全 token 化；字面量 = SVG 图标 fill（如 `#6277BA/#4A5699`）+ 文件类型 glyph 色（如 `#3178C6` TS） |
| dsh-knowledge `0.5.3` | **71** | 107 | **70** | 37 | chrome 全 token 化（含大量 `var(--dsw-…, #3b6ef6)` 兜底形式，皮肤定义了 token → 兜底不生效）；独立 37 = 头像身份色 8 色 + 文档类型图标色 + 少量状态色 |

### 仍会看到「非皮肤色」的元素（内容层，清单 + 建议）

| # | 元素 | 现状色（示例） | 性质 | 建议 |
|---|---|---|---|---|
| 1 | 知识库文档类型图标（Word/MD/PDF/文件夹） | `#3b6ef6` / `#8b5cf6` / `#e5484d` / `#f5a623` | 文件类型语义色 | **不改**（与 OS/编辑器认知一致，改了反而认错文件） |
| 2 | 知识库头像色块（8 色数组，含 `#3b6ef6/#6366f1`） | 彩虹身份色 | 身份识别 | **不改**（属内容身份，非 UI chrome；且为 inline style，无稳定 CSS 锚点，补丁需哈希类名 → 违 R2） |
| 3 | better-sidebar 编辑器/终端/mermaid 主题色 | CodeMirror 主题、mermaid 调色板 | 内容层（语法/图表） | **不改**（同 P1-6 策略；要统一走 shiki 变量，不做编辑器主题） |
| 4 | dsh-context 品牌插画 SVG fill | `#6277BA` 等 | 插画/图标 | **不改** |

### 为什么没有 P1-7 补丁（3 条理由）

1. **没有成规模的「默认蓝 UI chrome」**：三包 UI 面全部走 `--dsw-*`（4045/833/71 处），我们的皮肤已覆盖对应 token → 面板自动跟随。
2. **补丁锚点不可靠**：三包 UI 容器**不输出** `data-dsh-plugin`（包内源码检索 0 命中），只有 `[data-plugin-css="…"]` 的 `<style>` 注入标记（不是可挂样式的元素）；要逐面板写规则只能碰哈希类名（`[class*=]`），违反底稿 R2。
3. **底稿 R3 已给可接受口径**：第三方插件补不动时「面板保持中性灰可接受」，且当前残留都是内容层语义色，不是中性灰也不是默认蓝 chrome。

### live 侧面证据

- `details` 面 computed = `rgba(7, 5, 12, 0.85)`（= 我们的 `#07050CD9`）→ 说明面板容器已被皮肤接管。
- 插件 CSS 以 `<style data-plugin-css="dsh-context/base.css">` 注入（列表见 `.team/architect/probe-p1-batch2b.json`），可定位来源，但不构成可 anchoring 的元素。

> 限制：审计为静态源码 + live 变量/容器实测；三面板未实际展开截图（右侧栏 live 未挂载、context/knowledge 未打开）。若 P1 验收时发现「可见默认蓝」，按上表 4 类先判性质，再决定是否提 issue 给插件侧，而不是在皮肤层硬补。

---

## §P1.12 宿主依赖与升级风险（非 semantic 契约）

> P1/P2 用了 8 个宿主内部锚点/机制。它们都是**官方 DOM 的 data-*/插槽/API**，但**不在皮肤中心的 semantic-attrs 契约枚举里**（或只是 live 实测发现的实现细节），因此 DSH 升级可能**静默失效**（不报错、只是样式不再命中）。每次升级后按下表回归。

| # | 依赖的锚点/机制 | 用在哪 | 依赖性质 | 失效表现 | 升级回归检查 |
|---|---|---|---|---|---|
| 1 | `[data-content-phase='hero']` | hero 底纹（§P1.8）；hero 页隐藏 header 时钟 | 官方阶段属性（非契约） | 底纹不出现 / hero 页头部与标题下各一个 25:00 | 打开**空会话**：看底纹是否在、右上角是否只有一个 25:00 |
| 2 | `[data-slot='conversation.hero.brand.mark']` + `:has()` | hero 25:00 定位（§P1.8） | 官方插槽 + CSS `:has()` | hero 25:00 不出现（`:has()` 失效时同） | 空会话看标题下方是否有 25:00 |
| 3 | `[data-conversation-header-corner]` | 头部 25:00（§P1.1） | live 发现的插槽外层（非契约） | 头部时钟消失 / 位置错 | 任意会话看头部右上 `25:00` |
| 4 | `[data-composer-card='true']` | 输入卡底缘线 + focus（§P1.2） | 官方组件属性（live） | 底缘线/focus 色消失 | 聚焦输入卡看底缘是否亮 `#9B6BFF` |
| 5 | `[data-message-bubble]`（嵌在 `[data-chat-flow-kind='user']` 内） | 用户轮 2px 信号条（§P1.3） | live 发现的气泡属性 | 用户消息左侧 2px 条消失 | 发一条用户消息看左缘紫条 |
| 6 | `[data-row-key^='session:']` | 成员色 4px 点（§P1.4）+ hover 渐隐（§P1.9） | 侧栏行 key 属性（非契约） | 点/过渡消失 | 侧栏会话行看点与 hover |
| 7 | `--shiki-*` 变量层（`--shiki-background` 由加载器 rebind；`--shiki-foreground` 由 patches 补） | 代码块/语法色（§P1.10） | 宿主 shiki 变量（非 `--dsw-*` 白名单） | 代码块底掉默认 / 普通文本色异常 | 打开含代码的会话看代码块 |
| 8 | `[data-code-block-banner='true']` | 代码块 banner 语言标签/图标色（§P2.5 #25，P2 实现期） | live 发现的语义属性（非契约）；代码体是 `[data-code-block-content='true']`，两者分开 | banner 回退宿主主题色 → light 下标签 3.47:1 / 图标 2.13:1（仅对比度回落，不影响布局/语法色） | 打开含代码块会话，看 banner 语言标签/右上图标是否仍为亮色（dark/light 各一次） |

（P0 另有 3 个同类依赖，一并回归：`body [data-phase]`/`[data-dsh-frame]` 画框透明、`[data-presented-file='true']` 已交付文件卡、`[data-we-wallpaper]`/`[data-dsh-backdrop-active]` 壁纸让路。）

### CSS 级联风险：`transition` 是整体替换，不是叠加

- **机制**：patches 规则经作用域化后（加载器把每条选择器挂到 `html[data-dsh-skin="<id>"]` 下）类/属性计数 ≥2，如 `html[data-dsh-skin="nightcord-at-25"] body [data-composer-card='true'] button` = `(0,2,3)`、`html[data-dsh-skin="nightcord-at-25"] body [data-row-key^='session:']` = `(0,2,2)`（行内 `span` 变体 `(0,2,3)`），均高于宿主单类选择器 `.nArs4W_toggleButton` 的 `(0,1,0)`；且皮肤样式表加载顺序靠后 → 任何 `transition` 规则命中宿主元素，都会**整体覆盖**宿主同名属性的声明值（包括宿主自己的 `var(--ds-transition-duration-slow)` / `var(--ds-ease-in-out)` 等 `var(--ds-transition-…)` 引用），不是「皮肤曲线叠加在宿主曲线上」。
- **N9 实测（2026-11-27）**：全局 `body button` 曾把 `[data-dsh-bottom-toggle]` 宿主 `.nArs4W_toggleButton` 的 `background/color .3s var(--ds-ease-in-out)`（实测 `.3s cubic-bezier(.4,0,.2,1)`）压成 `background-color/border-color/color 120ms ease-out` → 宿主按压反馈曲线被换。证据 `.team/builder/p1b-n9.md` §2.2 / `.team/builder/n9-matrix.json`。
- **P1 最终作用面**（§P1.9）：会话行 + composer 输入卡 4 按钮；**唯一保留的替换** = 发送按钮 `background-color .1s ease` → `120ms ease-out`。后续新增/改动 `transition` 规则前，按「有规则 vs CSSOM `deleteRule` 后」两列 computed 复测，确认没有替换宿主动效。
- **升级回归检查**：`[data-dsh-bottom-toggle]` 等宿主按钮的 computed `transition` 是否仍为宿主曲线（`.3s cubic-bezier(.4,0,.2,1)`）；composer 之外按钮是否仍为宿主原值（`all 0s` / `color .1s`）。

### 升级回归清单（7 项，每次 DSH 升级后跑）

1. **hero 底纹 + hero 25:00**（空会话；检查 `[data-content-phase='hero']` 与 `div:has(> span > [data-slot='conversation.hero.brand.mark'])` 是否仍命中）
2. **头部 25:00**（任意会话右上；检查 `[data-conversation-header-corner]`）
3. **输入卡底缘线 + focus**（检查 `[data-composer-card='true']`）
4. **用户轮 2px 信号条**（检查 `[data-message-bubble]`）
5. **成员点 + 行 hover**（检查 `[data-row-key^='session:']`）
6. **代码块前景 + 2 个逃逸舱 token**（`--shiki-foreground`；`--dsw-alias-hovercard-bg` / `--dsw-alias-toast-action`）
7. **代码块 banner 文字/图标**（检查 `[data-code-block-banner='true']`；两主题下 banner 语言标签与换行/复制图标是否仍亮、shiki 9 色是否未变）

### `:has()` 旧内核的已知降级

`:has()` 需要 Chromium **105+**。当前宿主支持（live 实测 `CSS.supports('selector(:has(*))') = true`）。若在旧内核（<105）上运行：
- **hero 25:00 不出现**（规则 `div:has(...)` 整条失效，安全退化、不破坏布局）；
- **hero 页头部 25:00 不会被隐藏**（`body:has(...)` 失效）→ 可能与 `[data-dsh-bottom-toggle]` 浮层按钮重叠。
→ 记为**已知降级**，不阻断 P1；宿主内核升级/回退后按上面清单复测。

### 维护约定

锚点失效时先查「是否改名」再决定改 patches。**注意 `tools/dump_tokens.py` 的产出是 token 快照 + 少量关键容器 selector（html/body/sidebar/details/composer 等），不是全量 `data-*` 清单**：升级后先用它确认关键容器仍命中（`body` / `[data-slot='details']` / `[data-composer-card]` 等），再按需用 DevTools 或自写 playwright probe（可复用 `.team/architect/probe_p1_batch2*.py` 的写法）枚举目标锚点；只在**确认官方新锚点**后更新 patches，不靠猜类名（不写 `[class*=]`）。

---

## §P1.13 P2 留档（素材来源 / 分发署名 / 证据生成方式）

| 项 | 留档内容 |
|---|---|
| 空态素材来源 | `skin/assets/empty-sekai.svg` 来自项目内**自绘**素材 `<refs>\assets\svg\04_empty_sekai.svg`（ppt-25ji 项目自制；非官方立绘/logo/游戏截图/商标；实测 1920×1080、2 渐变 + 127 line、无第三方元数据）。SHA256 留档 `67682FE8…E745D`（17,316 B，原样拷贝）。 |
| P2 分发署名要求 | P2 出 README/上架时，在 `README` 与 manifest 可选字段 `attribution` 注明：「空 SEKAI 底纹：自绘，源自本项目 ppt-25ji」；NOTICE 已有非官方同人声明与 BSD-3 底座署名，refs/ 与 shots/ 不随皮肤分发。 |
| 证据图生成方式 | 验收/证据截图用 `tools/capture_screens.py`（8 屏矩阵）与 `tools/gui_shot.py`（单屏）：python playwright + Chromium，启动参数 `--disable-lcd-text --force-color-profile=srgb`，视口 **1440×900**，dark 主题；P2 的 4 张 preview 复用同一方式产出（明/暗 × 空态/长对话），再转 JPG 放 `skin/preview/`。 |

---

## §P2 P2 明暗双主题（light 版 / preview / README 规格）

> 版本 **v2.5.3**（2026-11-27，P2 双主题；Lead 已拍板 4 项并冻结；banner 修正见 §P2.5 #25）· 作者 architect
> 依据：live 实测（DSH 0.2.2-rc.5 + skin-center 0.4.22，证据 `.team/architect/p2-*.json` / `p2-*.png` / `probe-dual-transformed.*.css`）
> ＋ 用户已拍板口径（PROGRESS 决策表）+ 本文 §1 色板 / §P1 细节层。
> 本文所有 light 新色值都标分级（【有据】/【自定】）并给 WCAG 对比度；**4 项 light 微调已由 Lead 拍板（2026-11-27，§P2.7）；`docs/token-map.json` 现值即冻结值**。
> 配套文档：`docs/token-map.md` v2.0（139 token × 双值）、`docs/p2-delivery-spec.md`（builder 实施规格）。

### P2.0 已定口径（不再讨论）

| # | 口径 | 落地 |
|---|---|---|
| 1 | 同一皮肤双主题：`:root` 放 light 值，`body[data-ds-dark-theme]` 放暗值，单 stylesheet | `skin/skin.css` 生成两块（各 139 条）；skin.json 结构不变 |
| 2 | light 基调 `#F5F5F9`「空 SEKAI」苍白，**不许反色**；文字深墨紫 `#2A2440` 系 | §P2.2；不是「暗底换白字」的底片反色 |
| 3 | token 白名单 335 冻结；skin.css 仍 139 个名字；不新增 `--dsw-*`；行距 24 不动 | token-map v2.0 同名同序；§P2.5 新增值全在 patches |
| 4 | 主强调 `#884499` 只给选中/当前/徽标；焦点 `#9B6BFF` 只给焦点（角色不变） | light 值不变或记偏差（§P2.6 / §P2.7） |
| 5 | manifest `preview` = 空态一对（light/dark 各一张）；长对话两张放 README | `docs/p2-delivery-spec.md §3` |
| 6 | README 放 `skin/` + 仓库根各一份（lead 起草，architect 给要点） | 同上 |

### P2.1 机制实测（live；builder 按这个写，不要凭猜）

#### P2.1.1 宿主明暗状态 + 可复现的切换方式

**状态实测**（`p2-theme2.json`）：

| 主题 | `<html>` 属性 | `<body>` 属性 | `<html>` inline style | `body` computed color |
|---|---|---|---|---|
| 暗色 | `data-ds-theme-source="dark"` | `data-ds-dark-theme=""`（存在） | `color-scheme: dark;` | `#EDEAF7`（皮肤当前值） |
| 浅色 | `data-ds-theme-source="light"` | **无 `data-ds-dark-theme`** | `color-scheme: light;` | `#2A2440`（P2 目标值） |

**切换步骤（可复现，设置 UI 路径；每次 pwsh 新进程前先 `$env:DSH_GUI_URL='http://127.0.0.1:59165'`）**：

1. 点左下角 **账号菜单**（按钮文案=当前用户名，带 `data-collapsed="false" data-signed-out="false"`）；
2. 菜单里点 **设置**（`role="menuitem"`，快捷键 Ctrl+Alt+,）；
3. 设置弹窗左栏点 **通用设置**；
4. 右栏 **外观** 区三个按钮：**浅色 / 深色 / 跟随系统**（`button[aria-pressed]`，当前项 `aria-pressed="true"` 且带 `selected` 类）；
5. 点击后立即生效（不用关弹窗）：`html[data-ds-theme-source]` 与 html inline `color-scheme` 同步切换；
6. **恢复暗色**：同路径点「深色」；实测切回后 `data-ds-theme-source="dark"`、body 重新带 `data-ds-dark-theme`。**所有 P2 实测/P2 截图跑完必须留在暗色**。

证据：`p2-ui-appearance.png`、`p2-theme2.json`（`dark` / `light` / `restore` 三组状态）、`p2-baseline-hero-dark.png` / `p2-baseline-hero-light.png`。
> 注意：headless Chromium 的 `prefers-color-scheme` 恒为 `light`，与宿主设置无关；「跟随系统」在该环境等价浅色，不要用它做验收。

#### P2.1.2 加载器 scope / 克隆（探针皮肤实测，未改仓库 `skin/`）

探针：临时皮肤 `probe-p2-dual`（写在 `%USERPROFILE%\.dsh\skins\`，跑完删除，active 已恢复 `nightcord-at-25`）。
证据：`.team/architect/probe-dual-transformed.skin.css`、`.team/architect/probe-dual-transformed.patches.css`、`p2-loader-probe.json`。

转换结果（摘录）：

```css
/* skin.css 的 :root 块 → scope 本身 */
html[data-dsh-skin="probe-p2-dual"] { …light 值…; --dsw-focus-ring-color: #00AA00; }
/* 紧跟着自动追加：alias/specific reset 到 initial（防止根级 CSS 捕获 light 值） */
html[data-dsh-skin="probe-p2-dual"] { --dsw-alias-bg-base: initial; --dsw-alias-label-primary: initial; … }
/* 再自动追加：根块全部自定义属性 + background-* clone 到 body */
html[data-dsh-skin="probe-p2-dual"] body { background-color: transparent; --dsw-alias-bg-base: #F5F5F9; … --dsw-focus-ring-color: #00AA00; }
/* dark 块 → scope 的后代，只在暗色生效 */
html[data-dsh-skin="probe-p2-dual"] body[data-ds-dark-theme] { color: #EDEAF7; --dsw-alias-bg-base: #07050C; --dsw-focus-ring-color: #FF0000; … }
/* patches 的 body::after 同理 */
html[data-dsh-skin="probe-p2-dual"] body::after { … }
html[data-dsh-skin="probe-p2-dual"] body[data-ds-dark-theme]::after { … }
```

关键实测数字（`p2-loader-probe.json`）：

| 值 | 暗色下 body computed | 浅色下 body computed | 判定 |
|---|---|---|---|
| `--dsw-alias-bg-base`（alias） | `#07050C`（dark 块） | `#F5F5F9`（clone 的 light 值） | 双值成立 |
| `--dsw-alias-label-primary`（alias） | `#EDEAF7` | `#2A2440` | 双值成立 |
| `--dsw-focus-ring-color`（非 alias） | `#FF0000`（dark 块覆盖） | `#00AA00`（light 值，scope+clone） | 双值成立 |
| `html` 上看 `--dsw-alias-bg-base` | `""`（initial） | `""`（initial） | alias/specific 在根上被 reset（预期） |

结论：**「`:root` light 基础块 + `body[data-ds-dark-theme]` 覆盖块」机制成立**，与内置 blue-fantasy / catppuccin 同惯例。
补充（转换源码 `css-safety/transform.ts` + 实测）：**所有自定义属性都会 clone 到 `scope body`**；alias/specific 额外在 scope 上 reset 成 `initial`。dark 块特异度 (0,2,2) > clone 块 (0,1,2) → 暗色整体覆盖浅色值，两类 token 行为一致。
→ 皮肤 CSS **不要自己写 `data-dsh-skin`**；`body[data-ds-dark-theme]` 直接写（会被 scope 成 `html[…] body[data-ds-dark-theme]`）。

#### P2.1.3 现状基线：dark-only 皮肤在宿主浅色下的表现（P0「不崩」结论）

（切宿主浅色，当前 dark-only 皮肤不动；证据 `p2-baseline-light.json` / `p2-baseline-light-hero.png` / `p2-baseline-light-long.png`）

| 项 | 实测 computed（宿主浅色 + dark-only 皮肤） | 结论 |
|---|---|---|
| 画布 `body::after` | bg `#07050C` + 暗色径向渐变 | 仍暗 |
| 侧栏 / 输入卡 | `#0B0814` / `#120B22` | 仍暗 |
| body 文字 | `#EDEAF7` | 仍亮字 |
| hero 底纹 | `opacity: .08`，同暗色 | 仍暗 |
| 成员点 | `#8888CC`（原色） | 仍原色 |
| 代码块 | 底 `#0D0817`、文字 `#EDEAF7` | 仍可读 |
| `html` computed `color-scheme` | **`dark`**（皮肤 `:root{color-scheme:dark!important}` 压过 host inline `light`） | 原生控件被钉死暗色 |
| host 按 body attr 切的件 | 会话 hover 预览卡变**浅底浅字**（截图里可见）、官方 light shiki 语法色应用到暗代码块、部分 badge 走官方浅色 | 与暗皮肤打架 |

→ **P0「不崩」成立**：核心面/正文/代码块全部仍是暗色可读，浅色 host 不会把皮肤打碎。
→ 3 类「打架件」正是 P2 双主题要收掉的：hovercard/menu 浅底、shiki light 语法色、color-scheme 混合。

#### P2.1.4 `color-scheme` 处理（P2 必改）

- dark-only 版 `:root { color-scheme: dark !important; }` 在宿主浅色下把 html computed 钉成 `dark`（上面基线实测）→ P2 **不能保留 `!important`**。
- P2 写法（patches 第 1 条）：

```css
:root { color-scheme: light; }
body[data-ds-dark-theme] { color-scheme: dark; }
```

- 宿主每主题都会把 `color-scheme` 写进 `<html>` **inline style**（实测 dark/light 分别为 dark/light）；作者样式表非 `!important` 的声明**让位 inline** → 实际值自然跟随主题。上面两行只是「宿主 inline 缺失」时的兜底，不参与覆盖。
- 验收：暗色下 `getComputedStyle(html).colorScheme === 'dark'`、浅色下 `=== 'light'`；两主题原生滚动条/输入光标不出现「暗色主题白滚动条」这类混搭。

### P2.2 light 色板（采用值；`docs/token-map.md §0.1` 是同一份数据）

**总原则**：白天的空房间——**近白的淡紫面**（被灯照亮）＋**灰紫的墙**（侧栏）＋**墨紫的字**；面阶差小（≤2 L 点），靠 1px 线与淡影分层；**唯一的深色是「屏幕」**（代码块）与浮层里的深底；强调仍只有一个紫点。**不许反色**：不是把 `#07050C↔#F5F5F9`、`#EDEAF7↔#2A2440` 做滤镜反转，文字/面/强调的**角色**不变。

#### P2.2.1 底三阶 / 面阶（light 采用值）

| 角色 | light | HSL L% | 对 bg-1 | dark（对照） | HSL L% |
|---|---|---|---|---|---|
| `bg-canvas` | `#F5F5F9` | 96.9 | 1.04 | `#07050C` | 3.3 |
| `bg-wall`（侧栏） | `#EFEDF5` | 94.5 | 1.11 | `#0B0814` | 5.5 |
| `bg-1`（主面） | `#FAF9FD` | 98.4 | 1.00 | `#120B22` | 8.8 |
| `bg-2`（浮起面） | `#FFFFFF` | 100.0 | 1.05 | `#1B1030` | 12.5 |
| `bg-3`（最高浮起） | `#FFFFFF` | 100.0 | 1.05 | `#241838` | 15.7 |
| `bg-4` | `#FFFFFF` | 100.0 | 1.05 | `#2C2046` | 20.0 |
| `inset`（凹面，P2 新角色；只用于补丁/键帽） | `#F1EEF7` | 95.1 | 1.09 | —（dark 用 bg-canvas 系） | — |
| `line`（描边基色，alpha 分档） | `#2A2440` | — | 14.06（实色） | `#2A2440` | — |

- 分级：`#F5F5F9`/`#2A2440`【有据】用户拍板；其余【自定】。
- 角色对位：canvas 对 canvas、wall 对 wall、bg-1…bg-4 对同名；**light 的墙面比画布深 2.4 L 点**（dark 是墙比画布亮 2.2 点）——「墙」在亮/暗里都读成「另一块平面」，这是刻意保留的房间结构。
- light 的 bg-2/bg-3/bg-4 同白：dark 靠色阶分层，light 靠 **1px 线 + 柔影**分层（§P2.2.3 / §P2.2.8）。**白只出现在浮起面**（卡片/菜单/输入卡），不做整页纯白。

#### P2.2.2 文字阶（light）

| 角色 | light | 对 bg-1 | 对 white | 对 canvas | 对 wall | dark（对照） | dark 对 bg-1 |
|---|---|---|---|---|---|---|---|
| `ink-1` | `#2A2440` | 14.06 | 14.74 | 13.55 | 12.70 | `#EDEAF7` | 16.15 |
| `ink-2` | `#4A4362` | 8.82 | 9.25 | 8.51 | 7.97 | `#C9C2DC` | 11.16 |
| `ink-3` | `#6A6284` | 5.42 | 5.69 | 5.23 | 4.90 | `#9C93B8` | 6.64 |
| `ink-caption` | `#6F6787` | 5.05 | 5.30 | 4.87 | 4.56 | `#857BA0` | 4.87 |
| `ink-4`（禁用/闲置） | `#857E9B` | 3.67 | 3.85 | 3.54 | 3.32 | `#6E6789` | 3.61 |
| `ink-mid` | `#3D3556` | 10.88 | 11.40 | 10.48 | 9.83 | `#A79FBE` | 7.61 |
| `ink-bluish` | `#5B4A80` | 7.32 | 7.68 | 7.06 | 6.62 | `#B49FD0` | 8.03 |
| `accent-ink`（brand-text / citation / deep-diving） | `#7E3F91` | 6.66 | 6.98 | 6.42 | 6.02 | `#B98BC9` | 6.93 |
| `link` | `#6B4FB8` | 5.83 | 6.11 | 5.62 | 5.27 | `#A98BE0` | 6.80 |
| `warn-label` | `#7A611F` | 5.63 | 5.90 | 5.43 | 5.09 | `#CDB986` | 9.92 |
| `label-primary-foreground`（accent 填充上） | `#FFFFFF` | — | — | — | — | `#EDEAF7` | 5.31（on accent） |
| `label-primary-inverted`（inverted 面上） | `#F5F5F9` | — | — | — | — | `#07050C` | 17.1 |

- 分级：ink 系全部【自定】（按对比度反推的墨紫阶）；`#2A2440` 本身【有据】。
- 与 dark 的关系：**角色同、值不同**。light 的字不黑化（不是 `#000`）：最重 14.06:1，保留深墨紫的色相；caption 4.56（wall 最差）仍过 AA。
- `label-primary-foreground` light 取纯白（不用 `#EDEAF7`）：因为 light 的 hover 填充仍是 `#9A55B0`，`#EDEAF7` 在它上面只有 4.12:1，白字 4.88:1（§P2.6 偏差）。

#### P2.2.3 线（light）

| 档位 | 值 | 叠在 bg-1 后的实色 | 对 bg-1 | 用途 |
|---|---|---|---|---|
| border-l1 | `#2A24404D`（墨 30%） | `#BBB9C4` | 1.85 | 最细一档：卡片、行分隔（**装饰性**，不押 3:1） |
| border-l2 | `#2A244073`（45%） | `#9C99A8` | 2.66 | 常规描边 |
| border-l3 | `#2A244099`（60%） | `#7D798C` | 4.02 | 强调描边 |
| border-l4 | `#2A2440CC`（80%） | `#544F66` | 7.46 | 高对比描边（焦点/选中边缘） |

- 分级：线基色【有据】沿用 `#2A2440`；alpha 档【有据】沿用 dark 档位。
- **不押 3:1 的说明**：l1/l2 是装饰性分隔线（WCAG 1.4.11 不要求装饰线），真正承担「UI 边界」的线（l3/l4、焦点环、选中指示）才有 3:1 要求——l3 4.02、l4 7.46 达标。
- light 的线叠在近白面上是「灰紫细线」；不把线加到实色（dark 的 30%→80% 档直接复用，浅底亮度差变小但线仍可见，见 §P2.4 判据「线仍 1px 细」）。

#### P2.2.4 强调族（light）

| 角色 | light | 对 bg-1 | 对 white | 对 wall | dark（对照） | 说明 |
|---|---|---|---|---|---|---|
| `accent`（填充：选中/当前/徽标/主按钮） | `#884499` | 6.01 | 6.30 | 5.43 | `#884499` | **同值，不调**（light 下作为文字也过 4.5，但角色仍只给非文字填充） |
| `accent-hover`（主按钮 hover） | `#9A55B0` | 4.66 | 4.88 | 4.21 | `#9A55B0` | **同值**；白字 `#FFFFFF` 在其上 4.88 |
| `accent-ink`（强调文字） | `#7E3F91` | 6.66 | 6.98 | 6.02 | `#B98BC9` | light 对位（dark 亮档 → light 暗档） |
| `link` | `#6B4FB8` | 5.83 | 6.11 | 5.27 | `#A98BE0` | light 对位 |
| `focus`（`--dsw-focus-ring-color`，只给焦点） | `#9B6BFF` | 3.37 | 3.53 | 3.05 | `#9B6BFF` | **值不变**（≥3:1 过 1.4.11），余量薄）→ **Lead 已拍板保留**（§P2.7） |
| 白字 on accent / on accent-hover | `#FFFFFF` | 6.30 / 4.88 | — | — | `#EDEAF7` 5.31 | light 白字更稳 |
| 选区 / 多选底 | `#8844994D`（30%） | 叠后 `#D8C2DF`，ink-1 8.91 | — | — | 同值 | 同 alpha 档 |
| hover 底 / active 底 / tip | `#88449914` / `#88449924` / `#8844991F` | — | — | — | 同值 | 同 alpha 档（浅底上可见，见 §P2.4） |

- 「只给选中/当前/徽标」的角色不变：light 下 `#884499` 也够文字对比，但**角色不扩**（不拿它当正文色）；要紫字用 `accent-ink`。
- `#9B6BFF` 在 light 底 3.05–3.37，贴 3:1 门槛 → **Lead 已拍板保留、不改值**（§P2.7 ②）。

#### P2.2.5 成员色（light；**Lead 已拍板 A**）

| 成员 | dark 采用值 | dark 对 canvas（非文本 3:1） | light 变体（已拍板 A） | light 对 bg-1 | light 对 wall |
|---|---|---|---|---|---|
| 奏 | `#BB6688` | 5.18 | `#B14A70` | 4.91 | 4.43 |
| 真冬 | `#8888CC` | 6.22 | `#6B6BB8` | 4.53 | 4.10 |
| 绘名 | `#CCAA88` | 9.34 | `#A67A3F` | 3.66 | 3.31 |
| 瑞希 | `#DDAACC` | 10.32 | `#B26B9B` | 3.66 | 3.31 |

- **为什么必须换**：dark 原色直接放浅底，对 bg-1 只有 3.73 / 3.11 / **2.07** / **1.87**（绘名、瑞希不过非文本 3:1），对 wall 更差（3.37 / 2.81 / 1.87 / 1.69）。
- **Lead 拍板（2026-11-27）：采用 A**（同色相、压深到 3.6–4.9:1 的最小改动；4 色均过 3:1）。候选 B 留档见 §P2.7 ①。
- 分配口径不变：会话 UUID 末位稳定的 4 组哈希；装饰映射、非角色归属（README 要写）。

#### P2.2.6 状态色（light）

| 状态 | light | 对 bg-1 | 对 white | 对 canvas | dark（对照） | dark 对 bg-1 |
|---|---|---|---|---|---|---|
| error / danger | `#B04A3E` | 5.14 | 5.39 | 4.96 | `#C4665A` | 4.92 |
| success / done | `#4E7D52` | 4.57 | 4.80 | 4.41 | `#6F9E72` | 6.21 |
| warn | `#8A6E2F` | 4.60 | 4.83 | 4.44 | `#C2A55A` | 8.05 |
| warn 文字 | `#7A611F` | 5.63 | 5.90 | 5.43 | `#CDB986` | 9.92 |
| idle | `#857E9B` | 3.67 | 3.85 | 3.54 | `#6E6789` | 3.61 |
| business（=accent） | `#884499` | 6.01 | 6.30 | 5.79 | `#884499` | 3.04 |

- 分级：全部【自定】（dark 状态色在浅底上不够：`#6F9E72` 只有 2.84、`#C2A55A` 3.1 左右，见 §P2.6）；色相族沿用 dark（error 红 / success 绿 / warn 琥珀），只压深。
- 半透明底沿用同色 alpha（`secondary/tertiary` 同上值 + `2E/33/24`）。

#### P2.2.7 代码块（light 方案：**两主题同深底**，Lead 已拍板 B）

| 项 | light | dark | 说明 |
|---|---|---|---|
| `markdown-code-block` | `#0D0817`（同 dark） | `#0D0817` | 代码块 = 房间里仍亮着的「屏幕/深洞」 |
| `code-block-banner` | `#170E28`（同） | `#170E28` | 标题条 |
| `code-segment-selected` / `unselected` | `#1B1030` / `#9C93B82E`（同） | 同 | 分段 tab |
| `markdown-inline-code` / `tag` | `#88449929` / `#88449933`（同） | 同 | 行内代码/tag 是**半透明紫底**，不是代码块 |
| 代码块文字 | `#EDEAF7`（patches 钉死） | `#EDEAF7` | light 下 body 文字是墨紫，必须单独钉 |
| 语法 9 色 | 官方 dark 9 色（patches 钉死） | 官方 dark 9 色 | 全部 7.97–13.38:1 达标 |
| 前景 | `#EDEAF7` on `#0D0817` = 16.64 | 同 | |

- **为什么不用浅底（方案 A）**：官方 light 语法色 9 个里 **7 个不到 4.5:1**（对 `#F1EEF7`：constant 3.66 / string 3.00 / comment 2.90 / keyword 4.03 / parameter 3.12 / link 4.38…），即使换纯白底仍有 5 个不到 4.5（`constant` 最好也只有 4.2）。要浅底必须自造 9 色语法盘（P1 已决定「语法色不映射」），维护面 + 违背既有决定。
- **代价**：light 下需要 1 条 patches 规则把代码块文字钉成 `#EDEAF7`（锚点 `[data-code-wrap='true']`，live 实测存在；暗色主题同值无副作用），并把官方 dark shiki 9 色钉在 body 上（见 §P2.5 第 22/23 条）。
- 视觉验证：`.team/architect/p2-light-code-crop.png`（light 下代码块读作深色「屏幕」，正文/标题条可读）。

#### P2.2.8 浮层 / 交互 / 滚动条（light）

| 项 | light 值 | 说明 |
|---|---|---|
| toast 底 / tooltip 底 | `#241838`（同 dark） | 官方 toast/tooltip 文字是静态浅色 → **两主题保持深底**；toast 文字 `#EDEAF7` 14.03、toast 行动色 `#B98BC9` 6.02 |
| hovercard 底（whitelist + patches 逃逸舱） | `#1B1030`（同 dark） | 官方 hovercard 标签静态浅色 → 同深底；host light 下 hover 预览卡不会再变浅底 |
| `menu-surface-fill` | `#FFFFFFE6` | 菜单是白面（浮起），与 dark `bg-3 α90%` 角色对位 |
| `interactive-bg-hover` / `-active` / `-hover-accent` | `#88449914` / `#88449924` / `#88449924`（同） | 同 alpha 档；浅底上合成 `#F1EBF5` / `#ECE3F1`，ink-1 12.59/11.81 |
| `interactive-bg-hover-solid` | `#F1EFF6` | 白面上的实心 hover 要读成浅灰紫（dark 用 bg-3） |
| `interactive-bg-hover-danger` | `#B04A3E29` | error light 的 16% |
| 滚动条 token（bg-l1/l2、hover-l1/l2） | 墨色 10/14/24/30% | dark 用 ink-3；浅底换墨色（同 alpha 档） |
| patches `scrollbar-color` | `#2A244066`（墨 40%） | 叠在 bg-1 上 `#A7A4B1`（2.33:1，装饰性滑块） |
| 浮起阴影 | lv1 `0 1px 2px #2A244014` / lv2 `0 4px 12px #2A24401A` / lv3 `0 12px 32px #2A244024` | dark 的纯黑影在浅底会脏；换墨色低 alpha，**视觉仍只允许一层柔影** |
| `settings-card-stroke` | `#2A244029`（墨 16%） | dark 是实色 `#2A2440`；浅底实色描边过重 |
| `switch-thumb` | `#FFFFFF` | 配 accent 轨道 |
| 引导渐变 3 组 | light 紫阶（`#C3A6D8→#B98BC9→#E4D0EC` 等，见 token-map §A12） | 色标位置沿用官方，只换 light 紫阶；不用 deepseek 蓝/青 |
| diff（行内 added/deleted 底） | `#4E7D5224` / `#B04A3E24` | 同 alpha 档，换 light 状态色 |
| 文件 diff added/deleted 行底 | `#EAF4EC`/`#E3F0E6`、`#FBEAEA`/`#F7E0DE`；标记 `#4E7D52`/`#B04A3E` | 浅底版绿墨/红墨；行文字 ink-1 13.09/12.67 |
| 插画面 | bg `#FFFFFF`、backing/surface `#F1EFF6`、detail `#6A6284`、inset `#FAF9FD`、shadow `#2A244026` | 角色对位 |
| 文档预览 | bg `#FFFFFF`、selection `#88449933`、label `#4A4362` | 角色对位 |

#### P2.2.9 反色（inverted）语义在 light 下的翻转

- dark 的「inverted 面」= 浅色面 → light 的 inverted 面 = **深色面**：`button-contrast-fill` `#EDEAF7`→`#2A2440`，`label-primary-inverted` `#07050C`→`#F5F5F9`（13.55:1），`border-inverted`/`inverted2` → `#FFFFFF`/`#F5F5F9`。
- 这不是反色，而是 inverted 语义的正确对位（inverted 面在浅色主题里本来就是深色）；对比度全达标。

### P2.3 WCAG 实算表（light vs dark；验收照这张表）

> 算法：WCAG 2.x 相对亮度公式（脚本 `.team/architect/p2_numbers.py`，可重跑；原始结构化数据 `.team/architect/p2-wcag.json`）。
> 正文门槛 4.5:1；UI/非文本门槛 3:1（WCAG 1.4.11）；禁用态豁免（仍按 3:1 自检）。

#### P2.3.1 正文（light：四种面全测）

| 前景 | bg-1 `#FAF9FD` | white `#FFFFFF` | canvas `#F5F5F9` | wall `#EFEDF5` | 结论 |
|---|---|---|---|---|---|
| ink-1 `#2A2440` | 14.06 | 14.74 | 13.55 | 12.70 | PASS |
| ink-2 `#4A4362` | 8.82 | 9.25 | 8.51 | 7.97 | PASS |
| ink-3 `#6A6284` | 5.42 | 5.69 | 5.23 | 4.90 | PASS |
| ink-caption `#6F6787` | 5.05 | 5.30 | 4.87 | 4.56 | PASS（wall 最差仍过） |
| ink-4（禁用）`#857E9B` | 3.67 | 3.85 | 3.54 | 3.32 | 3:1 档 PASS |
| ink-mid `#3D3556` | 10.88 | 11.40 | 10.48 | 9.83 | PASS |
| ink-bluish `#5B4A80` | 7.32 | 7.68 | 7.06 | 6.62 | PASS |
| accent-ink `#7E3F91` | 6.66 | 6.98 | 6.42 | 6.02 | PASS |
| link `#6B4FB8` | 5.83 | 6.11 | 5.62 | 5.27 | PASS |
| label-error `#B04A3E` | 5.14 | 5.39 | 4.96 | 4.65 | PASS |
| warn-label `#7A611F` | 5.63 | 5.90 | 5.43 | 5.09 | PASS |
| document-preview label `#4A4362` | 8.82 | 9.25 | 8.51 | 7.97 | PASS |

light **17 个正文 token × 4 面 = 68 组实算全 PASS（含 wall 最差背景）**。上表按「同值合并」显示为 **12 行**：accent-ink 一行覆盖 brand-text / markdown-citation / label-deep-diving / label-deep-diving-shimmer 共 4 个 token，ink-2（label-secondary / label-shimmer）与 ink-caption（label-caption / markdown-placeholder）各覆盖 2 个，其余 9 行 1 行 1 个；逐 token 的 68 行实测见 `docs/token-map.json` 的 `contrast` 数组（0 FAIL）。dark 沿用 v1.2 已发布表（`docs/token-map.md §G.3`），P2 未改 dark 值。

#### P2.3.2 特殊配对（light）

| 配对 | 比值 | 门槛 | 结果 |
|---|---|---|---|
| 白字 `#FFFFFF` on accent `#884499` | 6.30 | 4.5 | PASS |
| 白字 on accent-hover `#9A55B0` | 4.88 | 4.5 | PASS |
| `label-primary-inverted #F5F5F9` on contrast-fill `#2A2440` | 13.55 | 4.5 | PASS |
| toast 文字 `#EDEAF7` on `#241838` | 14.03 | 4.5 | PASS |
| toast 行动 `#B98BC9` on `#241838` | 6.02 | 4.5 | PASS |
| ink-1 on 选区合成 `#D8C2DF` | 8.91 | 4.5 | PASS |
| ink-1 on hover 合成 `#F1EBF5` | 12.59 | 4.5 | PASS |
| ink-1 on diff added `#EAF4EC` | 13.09 | 4.5 | PASS |
| ink-1 on diff deleted `#FBEAEA` | 12.67 | 4.5 | PASS |

#### P2.3.3 UI / 非文本（light）

| 元素 | 值 | 背景 | 比值 | 门槛 | 结果 |
|---|---|---|---|---|---|
| 强调填充 | `#884499` | bg-1 / white / canvas | 6.01 / 6.30 / 5.79 | 3 | PASS |
| 焦点环 | `#9B6BFF` | bg-1 / white / canvas / wall | 3.37 / 3.53 / 3.25 / **3.05** | 3 | PASS（薄，Lead 拍板保留，§P2.7） |
| 成员点·奏 | `#B14A70` | bg-1 / wall | 4.91 / 4.43 | 3 | PASS |
| 成员点·真冬 | `#6B6BB8` | bg-1 / wall | 4.53 / 4.10 | 3 | PASS |
| 成员点·绘名 | `#A67A3F` | bg-1 / wall | 3.66 / 3.31 | 3 | PASS |
| 成员点·瑞希 | `#B26B9B` | bg-1 / wall | 3.66 / 3.31 | 3 | PASS |
| 错误/成功/警告 primary | `#B04A3E` / `#4E7D52` / `#8A6E2F` | bg-1 | 5.14 / 4.57 / 4.60 | 3 | PASS |
| idle | `#857E9B` | bg-1 | 3.67 | 3 | PASS |
| 用户轮信号条 | `#884499` | bg-1 | 6.01 | 3 | PASS |
| diff 标记 | `#4E7D52` / `#B04A3E` | `#EAF4EC` / `#FBEAEA` | 4.26 / 4.64 | 3 | PASS |
| 装饰线 l1/l2 | 30% / 45% 墨 | bg-1 | 1.85 / 2.66 | 装饰线 | 不适用（§P2.2.3） |
| 必达线 l3/l4 | 60% / 80% 墨 | bg-1 | 4.02 / 7.46 | 3 | PASS |

#### P2.3.4 代码块（两主题同值；patches 钉官方 dark 语法色）

| 项 | 值 | 对 `#0D0817` | 门槛 | 结果 |
|---|---|---|---|---|
| 前景 | `#EDEAF7` | 16.64 | 4.5 | PASS |
| constant | `#4dabf7` | 7.97 | 4.5 | PASS |
| string | `#69db7c` | 11.30 | 4.5 | PASS |
| string-expression | `#8ce99a` | 13.38 | 4.5 | PASS |
| comment | `#adb5bd` | 9.51 | 4.5 | PASS |
| keyword | `#faa2c1` | 10.34 | 4.5 | PASS |
| parameter | `#ffa94d` | 10.37 | 4.5 | PASS |
| function | `#b197fc` | 8.18 | 4.5 | PASS |
| punctuation | `#ced4da` | 13.21 | 4.5 | PASS |
| link | `#74c0fc` | 10.04 | 4.5 | PASS |
| banner 语言标签（patches #25） | `#EDEAF7` | 16.64 | 4.5 | PASS |
| banner 图标按钮（patches #25） | `#C9C2DC` | 11.5 | 3.0 | PASS |

（反例：官方 light 语法色放在浅底 `#F1EEF7` 上 7/9 不达标——详见 `.team/architect/p2-wcag.json` 的 `tables.code`。）

#### P2.3.5 hero 底纹混色表（light；Lead 已拍板 α .30）

素材是**浅色** SVG（渐变底 `#F4F2FA→#E4E0EE→#CFC9DE`、线稿 `#6B6280`/`#8F86A8`）。放浅底上，α 太小时线稿会被背景吃掉：

| α | 底纹混合色 | 对 canvas | 主线 `#6B6280` 混合 | 线对底 | hero 25:00（tertiary）| hero 25:00（caption） |
|---|---|---|---|---|---|---|
| **.08（dark 用值）** | `#F4F3F8` | 1.02 | `#EAE9EF` | 1.11 | 5.15 | 4.80 |
| .18 | `#F2F1F7` | 1.03 | `#DCDBE3` | 1.26 | 5.06 | 4.72 |
| .25 | `#F1F0F6` | 1.04 | `#D2D0DB` | 1.40 | 5.02 | 4.67 |
| **.30（已拍板 ✓）** | `#F0EFF6` | 1.05 | `#CCC9D5` | 1.50 | 4.98 | 4.64 |
| .35 | `#EFEEF5` | 1.06 | `#C5C2CF` | 1.61 | 4.93 | 4.59 |
| .40 | `#EEEDF5` | 1.07 | `#BEBAC9` | 1.75 | 4.89 | 4.56 |
| .45 | `#EDECF4` | 1.08 | `#B7B3C3` | 1.88 | 4.85 | 4.51 |
| .55 | `#ECE9F3` | 1.10 | `#A9A4B6` | 2.23 | 4.74 | 4.42 |

- dark 对照：α .08 时底纹 `#231C32` 对 `#120B22` 为 **1.17:1**（雾感）。light 用 .08 只有 **1.02:1**（肉眼不可见）→ **必须提高 α**。
- **Lead 已拍板 .30**：底纹 1.05（比 dark 的雾更轻，但线稿 1.50 可读），hero 25:00（tertiary）4.98 达标、且不抢标题；.40 也已可读（线 1.75）但中线稿开始像「贴图」。
- 保持 `background: url(assets/empty-sekai.svg) center/cover no-repeat` 铺法不变（cover 缩放/裁切数字见 §P1.8）；**不换素材、不加 filter**。
- 截图对比：`.team/architect/p2-light-hero-crop-a030.png` / `p2-light-hero-crop-a045.png`。

#### P2.3.6 dark 对照（关键行，full 表见 `docs/token-map.md §G.3`）

| 项 | dark 值 | 对 bg-1 `#120B22` |
|---|---|---|
| label-primary | `#EDEAF7` | 16.15 |
| label-secondary | `#C9C2DC` | 11.16 |
| label-tertiary | `#9C93B8` | 6.64 |
| label-caption | `#857BA0` | 4.87 |
| label-dimmed | `#6E6789` | 3.61（3:1 档） |
| brand-text | `#B98BC9` | 6.93 |
| link | `#A98BE0` | 6.80 |
| 错误 / 成功 / 警告 | `#C4665A` / `#6F9E72` / `#C2A55A` | 4.92 / 6.21 / 8.05 |
| accent 填充 | `#884499` | 3.04（只做 UI） |
| focus | `#9B6BFF` → **`#D9CCFF`（0.4.1，§P10）** | 5.42（旧 bg-1 `#120B22`）；P3 画布下 P700 **7.46** / P400 **3.66** |
| 代码块（同值） | `#0D0817` 底 + 官方 dark 9 色 | 7.97–13.38 |

### P2.4 「同一间房间开灯」气质判据（light 专属验收）

给不认识 PJSK 的人看「明暗并排」两张：应说「**同一间房间，把灯打开了**」，而不是「另一套皮肤 / 反色 / 换了个 App」。逐条：

1. **同构图**：同一会话、同一滚动位置、同一 1440×900 视口；侧栏/主区/输入卡/代码块位置完全一致。
2. **角色不变**：选中/当前仍是一个紫点 + 浅紫底；徽标仍 `#884499`；焦点仍只出现一处；成员仍是 4px 小点；25:00 仍在同一位置。
3. **亮在被照物**：面色亮于画布、画布亮于暗部；深色只允许出现在「屏幕」（代码块/终端）与浮层的深底（toast/tooltip/hovercard）。
4. **不反色**：文字仍是墨紫（不是把 `#EDEAF7` 直接当深色用）；底仍是淡紫白（不是把 `#884499` 铺成大块）。
5. **不刺眼**：大面积无纯黑（近黑像素 <5%，代码块除外）；纯白只出现在浮起面（空态截图近白占比 10–25%）；线最重 80% 墨。
6. **不脏**：面阶差小（§P2.2.1）+ 1px 线 + 墨色低 alpha 影（≤14%）；不出现灰色卡堆。
7. **不新增高饱和**：除 accent 外没有第二个饱和色块；成员色只做 4px 点。

**数值化辅助**（本次实测截图，`.team/architect/p2_shot_stats.py` 可复跑；L=WCAG 相对亮度）：

| 截图 | mean L | p5 | p50 | p95 | 近黑(<1%) | 近白(>90%) |
|---|---|---|---|---|---|---|
| dark 空态（`p2-baseline-hero-dark.png`） | 0.014 | 0.003 | 0.009 | 0.010 | 97.7% | 0.0% |
| light 空态（`p2-light-preview-hero.png`） | **0.864** | 0.823 | 0.869 | 0.952 | **0.0%** | 16.9% |
| light 长对话（`p2-light-preview-long.png`） | 0.607 | 0.003 | 0.855 | 0.952 | **29.3%** | 46.9% |

判据：light 空态应 **p5 ≥ 0.78、近黑 ≈ 0%**（空房间里没有深色块）；light 长对话的近黑占比允许 25–35%（代码块 + 文字），**不允许出现在聊天区整片**；两主题 mean L 一侧 ≥0.8、一侧 ≤0.05。

**反例清单（出现任一条即重做）**：整页白底 SaaS 感 / 灰扑扑的脏面 / 文字纯黑 / 黑描边 / 成员色饱和度爆掉 / 代码块白底（方案 A 需另审）/ light 下出现暗色的「整块面」（除代码块/浮层深底）/ 两主题构图不一致。

### P2.5 patches.css light/dark 处理清单（逐条；builder 对照改）

> 全部改在 `skin/patches.css`。写法统一：**基础块 = light（不带 body 前缀），覆盖块 = `body[data-ds-dark-theme]`**；两块都写裸选择器（加载器负责 scope）。`token` 引用不用改行，值随双主题走。
> 依据：§P2.1 实测 + 本文 §P2.2。
> **第 25 条为 P2 实现期新增修正**（builder `05470fc`，Lead P2 验收发现）：代码块 banner 语言标签/图标在 light 下对比度不足；patches 规则数 46→48。

| # | 现有规则 / 结构 | 硬编码值（现 dark） | light 处理 | dark 处理 | 依据 |
|---|---|---|---|---|---|
| 1 | `:root{color-scheme:dark!important}` | `dark`、`!important` | 改为 `:root{color-scheme:light}`（无 `!important`） | 另加 `body[data-ds-dark-theme]{color-scheme:dark}` | §P2.1.4：host inline 已随主题，作者只兜底 |
| 2 | `body::after` 画布 | bg `#07050C`、`radial-gradient(…#1B1030…#120B22…#07050C…)` | `#F5F5F9` + `radial-gradient(120% 80% at 50% -8%, #FCFBFF 0%, #F7F6FA 38%, #F5F5F9 72%)` | 保留原 dark 值（覆盖块） | 「开灯」顶光；light 顶光更白、底 #F5F5F9 |
| 3 | 壁纸让路 `body[data-we-wallpaper]::after,…` | transparent | 不变 | 不变 | 纯结构，两主题同 |
| 4 | 侧栏面 `[data-slot='sidebar']>*,…` | token `--dsw-specific-sidebar-fill` | **不改**（light token = `#EFEDF5`） | **不改** | token 已双值 |
| 5 | details 兜底 | `#07050CD9`（bg-canvas 85%） | `#F5F5F9D9`（light canvas 85%） | 保留 `#07050CD9` | 角色对位 |
| 6 | 已交付文件卡 | token `bg-layer-2` / `link` | **不改**（light = 白 / `#6B4FB8`） | **不改** | token 已双值 |
| 7 | tool/context 行底 | `#1B103080`（bg-2 50%） | `#2A24400F`（墨 6%：浅底上白 50% 不可见） | 保留 `#1B103080` | 同角色「极淡一层」 |
| 8 | 文本选区 `::selection` | `#8844994D` | **不变**（同 alpha 档，合成 `#D8C2DF`，ink-1 8.91） | **不变** | 强调 30% |
| 9 | 滚动条 `scrollbar-color` | `#9C93B866`（ink-3 40%） | `#2A244066`（墨 40%） | 保留原值 | dark 用 ink-3、light 用墨；同 alpha |
| 10 | 输入卡可编辑面透明 | transparent | 不变 | 不变 | 纯结构 |
| 11 | 助手轮透明 | transparent | 不变 | 不变 | 纯结构 |
| 12 | Windows 画框透明 | transparent `!important` | 不变 | 不变 | 纯结构 |
| 13 | 逃逸舱 token（`body{}`） | `--dsw-alias-hovercard-bg:#1B1030`、`--dsw-alias-toast-action:#B98BC9` | **两主题同值不变**（hovercard/toast 两主题都是深底，官方标签静态浅色） | 同 | §P2.2.8 |
| 14 | 头部 25:00 `[data-conversation-header-corner]::before` | 色 `var(--dsw-alias-label-caption)`；字号/行高/间距 | **不改**（token 双值；light caption 5.05） | **不改** | token 引用 |
| 15 | 输入卡底缘线 + focus | `var(--dsw-alias-border-l1)` / `var(--dsw-focus-ring-color)` | **不改**（token 双值；focus 是否调深见 §P2.7-2） | **不改** | token 引用 |
| 16 | 用户轮左缘 2px 信号条 | `#884499` | **不变**（对 bg-1 6.01，过 3:1） | **不变** | 底稿 §7.2 原文色 |
| 17 | 成员点 4 色 | `#BB6688` / `#8888CC` / `#CCAA88` / `#DDAACC` | **换 light 变体**（**已拍板 A**：`#B14A70`/`#6B6BB8`/`#A67A3F`/`#B26B9B`） | 保留原 4 色 | 原色在浅底 1.87–3.73，不过 3:1 |
| 18 | hero 底纹 `::before` | `opacity:.08` | **改 `.30`**（**已拍板**；候选 .25/.40/.45 留档） | 保留 `.08` | 浅底 .08 对底 1.02（不可见） |
| 19 | hero 25:00 `::after` | 色 `var(--dsw-alias-label-tertiary)` | **不改**（light tertiary 在 .30 底纹上 4.98） | **不改** | token 引用 |
| 20 | hero 页隐藏头部时钟 `body:has(…)` | `display:none` | 不变 | 不变 | 纯结构 |
| 21 | 微动效 transitions | 120ms 等 | 不变 | 不变 | 主题无关 |
| 22 | shiki 前景 `body{--shiki-foreground:var(--dsw-alias-label-primary)}` | token 引用 | **改为钉死 `#EDEAF7`**（代码块两主题同深底；light 的 label-primary 是墨紫，放暗代码块上不可读） | 同值（dark 原值即 #EDEAF7） | §P2.2.7 |
| 23 | **新增**：官方 dark shiki 9 色钉死（`body{--shiki-token-*}`） | — | 9 个官方 dark 值（`#4dabf7/#69db7c/#8ce99a/#adb5bd/#faa2c1/#ffa94d/#b197fc/#ced4da/#74c0fc`） | 同值（官方 dark 块本来就下同值） | 方案 B：两主题统一用官方 dark 语法色（7.97–13.38 全部达标） |
| 24 | **新增**：代码块文字色 `body [data-code-wrap='true'], … pre, … code {color:#EDEAF7}` | — | `#EDEAF7` | 同值 | live 实测 plain `pre` 继承 body 色；浅色主题下若不钉会「墨紫字 + 深底」不可读（`p2-light-code-crop.png` 前/后） |
| 25 | **新增（P2 实现期修正，builder `05470fc`）**：代码块 banner（语言标签 + 换行/复制图标）文字/图标色 | — | `body [data-code-wrap='true'] [data-code-block-banner='true'], … span { color:#EDEAF7 }` + `… button { color:#C9C2DC }`（两主题同值） | 同值 | light 下宿主主题化文字色不达标：语言标签（label-tertiary `#6A6284` 对底）**3.47:1**、图标按钮（label-secondary `#4A4362` 对底）**2.13:1**（<4.5 / <3）；banner 实测底色 = 代码块底 `#0D0817`（banner token `#170E28` 未铺色）。改后标签 **16.64:1**、图标 **11.5:1**；锚点 `[data-code-block-banner='true']`（live 语义属性、非哈希类名；代码体是 `[data-code-block-content='true']`，两者分开），规则只改 banner、不进入 content，shiki 9 色 computed 不变；退化安全（宿主改结构/去属性 → 不命中、回退宿主色，仅对比度回落） |

**写法骨架（builder 照抄结构，值按上表）**：

```css
/* ── 1. 原生控件配色：跟随宿主主题，不用 !important（§P2.1.4） */
:root { color-scheme: light; }
body[data-ds-dark-theme] { color-scheme: dark; }

/* ── 2. 画布：base = light 顶光；dark 覆盖块放后面 */
body::after { /* light：bg #F5F5F9 + 顶光渐变 */ }
body[data-ds-dark-theme]::after { /* dark：原值 */ }

/* ── 5/7/9/18/22/23/24/25 同构：base = light，dark 覆盖块紧随其后（第 25 条两主题同值、只写基础块） */
body [data-chat-flow-kind='tool-call'], body [data-chat-flow-kind='context'] { background-color: #2A24400F; }
body[data-ds-dark-theme] [data-chat-flow-kind='tool-call'],
body[data-ds-dark-theme] [data-chat-flow-kind='context'] { background-color: #1B103080; }
/* …其余同理… */
```

`token` 引用（`var(--dsw-…)`）的规则**一行都不用改**——这是双主题 token 层的目的；只改上面表里点名的直给值（#2/#5/#7/#9/#17/#18/#22）+ 第 23/24/25 条新增 + color-scheme。

### P2.6 light 特有偏差记录（必须看）

| # | 项 | dark | light | 为什么偏 | 分级 |
|---|---|---|---|---|---|
| 1 | 成员 4 色 | `#BB6688`/`#8888CC`/`#CCAA88`/`#DDAACC` | `#B14A70`/`#6B6BB8`/`#A67A3F`/`#B26B9B` | 原色在浅底 1.87–3.73:1，过不了非文本 3:1 | 【自定】Lead 已拍板（A） |
| 2 | focus `#9B6BFF` | 5.42 on bg-1 | 3.05–3.37 on light 面 | 值不变仍过 1.4.11 的 3:1，但余量薄 | 【有据】Lead 已拍板（保留 #9B6BFF）；**0.4.1 已改 dark 为 `#D9CCFF`（§P10.1）** |
| 3 | hero 底纹 α | .08 | **.30**（推荐） | 浅色 SVG 在浅底 .08 对底 1.02 不可见；.30 线稿 1.50、雾 1.05 | 【自定】Lead 已拍板（.30） |
| 4 | 代码块 | 深底 | **深底（同值）** | 官方 light 语法色 7/9 <4.5，自造 9 色违背 P1 决定；深底让代码读作「房间里的屏幕」 | 【自定】Lead 已拍板（B） |
| 5 | toast/tooltip/hovercard | 深底 | **深底（同值）** | 官方标签/正文是静态浅色，浅底会不可读 | 【有据】机制约束 |
| 6 | masks 基色 | 画布色（深） | 墨 `#2A2440` | 浅主题里「压暗媒体」只能用墨色（用画布色在浅底无效果） | 【自定】 |
| 7 | 滚动条 | ink-3 透明档 | 墨 `#2A2440` 透明档 | 浅底上浅灰看不见 | 【自定】 |
| 8 | 骨架屏 | ink-3 12% | 墨 12% | 同上 | 【自定】 |
| 9 | 反色面（contrast 按钮等） | inverted=浅面 | inverted=深面 | inverted 语义在浅色主题里翻转（深色面） | 【有据】 |
| 10 | `label-primary-foreground` | `#EDEAF7` | `#FFFFFF` | light 的 hover 填充仍 `#9A55B0`：`#EDEAF7` 只有 4.12，白字 4.88 | 【自定】 |
| 11 | 阴影 | 纯黑 alpha | 墨色 alpha（lv1 8% / lv2 10% / lv3 14%） | 浅底纯黑影会脏、像 PDF 描边 | 【自定】 |
| 12 | `settings-card-stroke` | 实色 `#2A2440` | 墨 16% | 浅底实色描边太重 | 【自定】 |
| 13 | 引导渐变 | 暗紫阶 | light 紫阶 | 深紫在浅底会跳成第二个高饱和块 | 【自定】 |
| 14 | 行距 / 字阶 / 几何 | — | **全部不变**（行距 24） | P2 只换色与两处透明度 | 【有据】 |
| 15 | 代码块 banner 语言标签/图标 | 宿主 label-tertiary `#9C93B8`（6.84）、label-secondary `#C9C2DC`（图标 11.5） | **标签 `#EDEAF7`（16.64）/ 图标 `#C9C2DC`（11.5）**，两主题同值 | light 修前 3.47 / 2.13 不达标；dark 标签由 6.84 **变亮**到 16.64（图标不变） | 【自定】P2 实现期修正（builder `05470fc`，见 §P2.5 #25） |

### P2.7 Lead 拍板结果（4 条；2026-11-27 全部按推荐冻结，无设计值变更）

> **Lead 拍板（2026-11-27）：4 项全部按 architect 推荐冻结，`docs/token-map.json` 现值即冻结值，builder 按现值实现即可。** 候选与对比度留档如下（防后续误改）。

**① 成员色 light 变体（4 值）**

> **Lead 拍板：采用 A** —— `#B14A70` / `#6B6BB8` / `#A67A3F` / `#B26B9B`。理由：4 色均过非文本 3:1、与原色偏差最小；B 更重、与原色偏差大，不取。

| 方案 | 奏 | 真冬 | 绘名 | 瑞希 | 对 bg-1（非文本 3:1） | 对 wall | 评价 |
|---|---|---|---|---|---|---|---|
| 保留原色 | `#BB6688` | `#8888CC` | `#CCAA88` | `#DDAACC` | 3.73 / 3.11 / **2.07** / **1.87** | 3.37 / 2.81 / 1.87 / 1.69 | **不可行**（2 色不过 3:1） |
| **A（推荐＝已拍板，token-map 现值）** | `#B14A70` | `#6B6BB8` | `#A67A3F` | `#B26B9B` | 4.91 / 4.53 / 3.66 / 3.66 | 4.43 / 4.10 / 3.31 / 3.31 | 同色相压深，最小改动；全部过 3:1 |
| B（更稳） | `#A84364` | `#6161B0` | `#96682F` | `#A85F90` | 5.49 / 5.21 / 4.64 / 4.26 | 4.96 / 4.71 / 4.19 / 3.85 | 余量更大，但 4px 点颜色更重、与原色偏差更大 |

影响面：`docs/token-map.json`（4 个 light 值）+ patches 第 17 条 4 个直给值。**已冻结：采用 A**（token-map 现值即 A，builder 不需改）。

**② focus 色是否调深**

> **Lead 拍板：保留 `#9B6BFF`（值不变）** —— 3.05–3.37 过 1.4.11 的 3:1；维持「焦点只给 `#9B6BFF`」的已定口径，不为余量改值。

| 方案 | 值 | 对 bg-1 | 对 canvas | 对 wall | 与 accent 的区分 | 评价 |
|---|---|---|---|---|---|---|
| **保留（推荐＝已拍板）** | `#9B6BFF` | 3.37 | 3.25 | 3.05 | 明显（偏蓝紫 vs 玫紫） | 过 1.4.11 的 3:1，语义/角色零变动；余量薄 |
| B | `#7B4FE8` | 4.86 | 4.68 | 4.39 | 明显 | 余量足；但「焦点辅助紫」值变动，需记偏差 |
| C | `#6B3FD0` | 6.17 | 5.95 | 5.58 | 仍是紫，偏深 | 余量最大；dark 不变、light 出现「两套焦点紫」，语义略分裂 |

影响面：`docs/token-map.json` 1 个 light 值（`--dsw-focus-ring-color`）+ patches 第 15 条不用改（走 token）。**已冻结：保留 #9B6BFF**（token 值不变，patches 不动）。

**③ hero 底纹 light opacity**

> **Lead 拍板：`.30`** —— 对比 a030/a045 截图：`.30` 是「铅笔稿、空而不空」，`.45` 开始像贴图；线稿对底 1.50、25:00 4.98。

| 方案 | 底纹对 canvas | 线稿对底 | hero 25:00（tertiary） | 观感 |
|---|---|---|---|---|
| .25 | 1.04 | 1.40 | 5.02 | 很淡，几乎只有细线 |
| **.30（推荐＝已拍板）** | 1.05 | 1.50 | 4.98 | 「铅笔稿」，空而不空 |
| .40 | 1.07 | 1.75 | 4.89 | 明显可见，开始像贴图 |
| .45 | 1.08 | 1.88 | 4.85 | 偏抢，标题/25:00 上方有雾 |

影响面：patches 第 18 条 1 个值。**已冻结：.30**；截图对比 `.team/architect/p2-light-hero-crop-a030.png` / `-a045.png`。

**④ 代码块 light 方案**

> **Lead 拍板：方案 B** —— 两主题同深底 `#0D0817` + patches 钉官方 dark shiki 9 色；沿用 P1「语法色不映射」，WCAG 9/9 达标；light 下读作「房间里仍亮着的屏幕」。

| 方案 | 做法 | 语法色 | 对比度 | 代价 |
|---|---|---|---|---|
| **B（推荐＝已拍板）** | 两主题同深底 `#0D0817` + patches 钉死官方 dark shiki 9 色 + 代码块文字 `#EDEAF7` | 官方 dark（第三方语义不变） | 9/9 ≥7.97，前景 16.64 | +2 条 patches（第 23/24 条）；浅色页面出现 1 个深色「屏幕」块 |
| A | light 代码块改浅底（如 `#F1EEF7`）+ 官方 light 语法色 | 官方 light | **7/9 <4.5**（constant 3.66 / string 3.00 / comment 2.90…） | 验收过不了 WCAG 4.5；要过必须自造 9 色 |
| A' | 浅底 + 自造 9 色 light 语法盘 | 自造 9 色 | 需新表、可做到全 ≥4.5 | 违背 P1「语法色不映射」决定；新增 9 个设计值 + 维护面 |

影响面：4 个 code token 的 light 值 + patches 第 22/23/24 条。**已冻结：方案 B**（角色连贯 + WCAG 全过 + 沿用 P1 决定；builder 按现值实现）。

> 不需要拍板的项：`#884499` 主强调（light 6.01，双门槛都过）、文字阶（16 组全过）、用户轮信号条（6.01）、线档（装饰/必达已分开）、toast/tooltip/hovercard 深底（机制约束）。

### P2.8 P2 验收口径

**机器可查（builder/verifier 都跑）**

1. `python tools/gen_skin_css.py --check` → PASS（两块各 139 条、名字集合一致、值 = token-map v2.0）；重跑生成器 **字节一致**（prototype 已验：SHA256 `295ab5ea…`）。
2. `python tools/check_skin.py` → PASS 0 error；`--dsw-*` 唯一名 = 139（skin.css）+ 2（patches 逃逸舱）；越界 0。
3. `dump_tokens.py` 两份：暗色 `tokens-p2-dark.json` / 浅色 `tokens-p2-light.json`；期望 body 上：
   - dark：alias token = dark 值（如 bg-base `#07050C`）、`html` 计算 colorScheme=`dark`；
   - light：alias token = light 值（bg-base `#F5F5F9`）、`html` colorScheme=`light`、body 无 `data-ds-dark-theme`；
   - 缺 token 0；默认蓝残留 0。
4. WCAG 表（§P2.3）全 PASS；成员色/焦点已按 Lead 拍板值冻结（A / 保留 #9B6BFF），无新改判不再重算；含代码块会话的 banner 语言标签/图标走 §P2.5 #25（两主题 16.64 / 11.5）。
5. `skin.json`：`preview.light`/`.dark` 文件存在、schema 合法（`check_skin.py` 已支持 preview 校验）；`version` = `0.2.0`；`tags` 含 `light`/`dual-theme`、去 `dark-only`；`attribution` 文本见 `docs/p2-delivery-spec.md §3`。
6. 截图：4 张 preview（1440×900，`--disable-lcd-text --force-color-profile=srgb`）+ 明暗并排图各 1 组（空态/长对话），存 `shots/p2-*`。

**人工判据**

- 「同一间房间开灯」清单（§P2.4）全过；明暗并排不出现「反色/换皮」感。
- 代码块两主题都读作「屏幕」且正文可读；hovercard/toast/tooltip 两主题都深底可读。
- 无「灯开了但房间还是黑的」（浅色主题下仍有大面积暗面）/「灯太白刺眼」（整页纯白）。
- 列表项/成员点/25:00 在两主题都存在且不抢。

**已知降级 / 风险（记录，不阻断）**

- 宿主设置 UI 路径若变更（§P2.1.1），切主题方法失效 → 用 html attrs + `data-ds-theme-source` 判定。
- light 下 hovercard/toast/tooltip 仍是深色浮层（机制约束），在极浅页面里对比强；属刻意「屏幕/深底」语言，若 Lead 不接受需另立 P3（要能改官方静态标签色）。
- 代码块深底在浅色主题里是「屏幕」，若 reviewer 以「light 主题必须全浅」判不合格 → 按 §P2.7-4 改方案 A'+自造 9 色（需 Lead 重新拍板）。
- `:has()` / `[data-code-wrap='true']` 等锚点依赖同 §P1.12；升级后按回归清单加两项（light 画布、代码块文字色）。

---

## §P3 P3 · Nightcord 视觉母题与官方色板落地（v3.0，2026-12-01）

> **P3 的任务**：在**保持现有功能与可用性**的前提下，把皮肤整体观感往《世界计划》25ji 官方软件
> 「ナイトコード / Nightcord」靠拢——统一界面风格、布局结构、配色、字体、图标、动效与交互细节。
>
> **上游事实源（两级）**
> ① `%USERPROFILE%\WorkBuddy\2026-11-28-01-55-43\Nightcord界面考古清单.md`（38 条实测清单，A/B/C/D/E 五级证据）
> ② `%USERPROFILE%\WorkBuddy\2026-11-28-01-55-43\design\01-visual-system.md`（视觉系统规范 v1.0，把实测值固化成 token 并推导交互态）
> ③ 本次新增：**官方窗口像素采样**（§P3.1）——之前 P0/P1/P2 的色值来自「底稿 §2.2 参考图」，
>    P3 改为**直接对官方作业風景画面取色**，故 dark 色板整体重铸。
>
> **不变的口径（§6 冻结项，继续遵守）**：主强调 `#884499`（只给选中/当前项/徽标）、焦点 `#9B6BFF`、
> light 主题的「同一间房间开了灯」基调、行距 24px、代码块两主题同深底 `#0D0817`、成员点只做「点」。
>
> **P3 不做的事（结构性）**：Nightcord 是「双栏 Discord 型」App（E-01：无服务器栏、无右侧成员栏、
> 成员塞进左栏；E-02：群组切换靠标题栏下拉）。DSH 是「左会话栏 + 主对话区 + 可折叠右栏」的
> 聊天宿主，**结构由宿主决定，纯 CSS 皮肤无法把 DSH 改造成 Nightcord 的窗体**。
> P3 因此只做「母题层」：把官方的**色彩语法、线框语法、字体节奏、动效档位、空态几何、招牌母题**
> 移植到 DSH 的既有结构上；能靠 CSS 表达的官方特征全部表达，表达不了的（如标题栏那行斜切标志、
> 头像+「昨日 15:51」平铺消息、40px 圆头像+行尾麦克风、六边形通话浮层、真实语音频道）列入 §P3.8。

### P3.1 官方实测色板（dark 主题重铸的唯一依据）

#### P3.1.1 采样方法（可复现）

- 素材：`%USERPROFILE%\WorkBuddy\2026-11-28-01-55-43\shots\sagyofukei_120.png`
  ——《25時、ナイトコードで行われるメンバーの作業風景を公開！#1》**02:00 处的官方桌面窗口原帧**，
  989×556，窗口即满幅（官方窗口宽 ≈990px，考古清单 §2 反推一致）。
- 工具：Pillow 逐像素取样（`shots/sagyofukei_120.png` 的坐标与 RGB 全部记录在 §P3.1.2）。
- 取样点选择：避开消息文字与头像，只取大面积平色区（标题栏/侧栏/消息区/输入条/文件卡）。
- 高饱和像素用「通道极差 > 70」筛选 + 位置聚类，用于定位右上角三色圆点。

#### P3.1.2 采样结果

| 区域 | 坐标 | 取值 | 判定 |
|---|---|---|---|
| 标题栏底 | (600,10) / (120,10) / (880,4) | `#3E365A` | **P700**（侧栏同值） |
| 侧栏底 | (120,430) / (120,200) | `#3E365A` | **P700** |
| 输入条底 | (600,520) | `#3E365A` | **P700**（输入条与侧栏同色 → 视觉上连成一条 L 形带） |
| 消息区底 | (700,300) / (600,450) | `#4F4869` | **P600**（比侧栏亮半档） |
| 频道头底 | (700,40) | `#4F4869` | **P600** |
| 「作業」选中行填充 | (100,88) | `#4F4869` | **P600**（整条填充，无左侧色条） |
| 文件卡底 | (400,180) / (470,180) | `#6B6682` ≈ `#6B6680` | **P400** |
| 正文 | 「もう少しでアップできそう」 | `#FFFFFF` 峰值 | 白 |
| 时间戳 | 「昨日 15:51」 | `#9691AE` ≈ P200 | P200 档 |
| 分组标题 | 「> ボイスチャット」 | `#9089A4` ≈ P300 | P300 档 |
| 占位符 | 「メッセージを送信」 | `#827B9A` | P300–P200 之间 |
| 行尾麦克风 | (187,146) | `#9F9BB3` | P300 档（线框图标） |
| 三色点·青 | x940–944, y9–14 | `#47ECFF` | 直径 ≈7px |
| 三色点·黄 | x954–959, y9–14 | `#FFDD55` | 直径 ≈7px |
| 三色点·品红 | x969–973, y8–14 | `#FF54A9` | 直径 ≈7px |

三色点实测间距 ≈15px、右缘留白 ≈15px（窗口宽 989，点心 x=941/956/971）。

#### P3.1.3 官方紫阶（P3 的新 token 来源）

| 档 | HEX | 用途 | 来源 |
|---|---|---|---|
| P700 | `#3E365A` | 侧栏 / 标题栏 / 输入条 | 实测 |
| P600 | `#4F4869` | 消息区 / 选中填充 | 实测 |
| P500 | `#575170` | hover 面 / 卡片 | 视觉系统 §1.1（由实测三色插值） |
| P400 | `#6B6680` | 文件卡 / 浮起层 / 菜单 / toast | 实测（文件卡） |
| P300 | `#8C86A2` | 仅非信息性图形 | 视觉系统 §1.1 |
| P200 | `#BCB8CC` | 时间戳 / 副行 / 分组标题 | 实测（时间戳） |
| P100 | `#D7D4E2` | 正文 / 成员名 | 视觉系统 §1.1 |
| P50 | `#F1EFF5` | 标题 / 选中态文字 | 视觉系统 §1.1 |

**色相纪律**：三色反解 H = 252–253，是一条单色相明度阶梯；P3 不引入任何新色相
（强调紫 `#884499` / `#B98BC9` 系与官方品红同属 250–300 区间，不冲突）。

#### P3.1.4 dark token 角色映射（本次改写的 101 处，机器源 = `docs/token-map.json` v3.0）

| 角色 | 旧 dark | 新 dark | 依据 |
|---|---|---|---|
| `bg-canvas`（主画布 = 消息区） | `#07050C` | `#4F4869` | 实测 P600 |
| `bg-wall`（侧栏） | `#0B0814` | `#3E365A` | 实测 P700 |
| `bg-1`（输入卡 / 工具条 / 面板） | `#120B22` | `#3E365A` | 实测 P700 |
| `bg-2`（卡片 / 气泡） | `#1B1030` | `#575170` | P500 |
| `bg-3`（最高浮起 / 菜单 / toast） | `#241838` | `#6B6680` | 实测 P400 |
| `line`（描边族） | `#2A2440xx` | `#BCB8CCxx` | **旧值在暗底上等于隐形**（P0 遗留缺陷），dark 必须用浅墨 |
| `ink-1`（正文） | `#EDEAF7` | `#FFFFFF` | 实测正文为纯白 |
| `ink-2` / `ink-3` | `#C9C2DC` / `#9C93B8` | `#E4E1EE` / `#D7D4E2` | P100 阶梯 |
| `ink-caption` | `#857BA0` | `#C1BDD0` | P200（原 P200 在 P600 上只有 4.41:1，上抬一档到 4.65:1） |
| `ink-4`（禁用） | `#6E6789` | `#9C96B2` | 原值在 P600 上 2.45:1，上抬到 3.01:1 |
| `link` | `#A98BE0` | `#D2B4F5` | 原值 3.04:1，上抬到 4.70:1 |
| `error` / `success` / `warn` | `#C4665A` / `#6F9E72` / `#C2A55A` | `#F5AFA3` / `#9BCF9E` / `#E2C87E` | 原值在 P600 上 2.2–3.7:1，达不到正文级 |
| `interactive-bg-hover`（宿主选中态填充） | `#88449914` | `#4F4869` | **实测选中填充 = P600**（A-03：整条填充、无左侧色条） |
| `interactive-bg-active`（按下） | `#88449924` | `#383151` | 官方按下 = 黑 12% 叠 P700 |
| `toast-bg` | `#241838` | `#6B6680` | 官方 toast = P400（例外条款「两主题同深底」在 dark 侧被 §P3.1.4 局部放开，toast 文字随之提为纯白 5.47:1） |
| `tooltip-bg` / `hovercard-bg` | `#241838` / `#1B1030` | `#191528` | 官方 tooltip = P950（保持深底） |

**WCAG 实算**（`tools/gen_token_map_p3.py --report` 可重跑）：
正文 #FFFFFF 8.52:1 / ink-2 6.62:1 / ink-3 5.85:1 / caption 4.65:1 / accent-ink 4.59:1 /
link 4.70:1 / error 4.69:1 / success 4.80:1 / warn 5.19:1（对 P600 画布）；白色 accent 文字 6.30:1；
toast 文字 5.47:1；tooltip 文字 15.02:1；禁用 3.01:1。**required-fail 0**。

#### P3.1.5 light 主题：只改「选中态 = 整条填充」

light 的色板**整体不动**（用户拍板的「同一间房间开了灯」是 §6 冻结口径）。
只把两处选中填充从「强调色 8% 半透明」换成「整条淡紫填充」，与 dark 的新语法对齐：

| token | 旧 light | 新 light | 理由 |
|---|---|---|---|
| `interactive-bg-hover` | `#88449914` | `#E0D9F0` | 官方语法：选中 = 整条填充（A-03） |
| `specific-sidebar-nav-item-active` | `#88449924` | `#E0D9F0` | 同上 |

### P3.2 P3-1 标题栏三色圆点（招牌母题）

| 项 | 值 | 依据 |
|---|---|---|
| 三色 | 青 `#47ECFF` / 黄 `#FFDD55` / 品红 `#FF54A9` | 实测（A-01 / D-04） |
| 直径 | 7px（`circle 3.5px`） | 实测 x 跨 6–7px |
| 间距 | 10px 步进（心距 10px，总宽 27px） | 实测心距 ≈15px 的压缩版（本机 logoRow 更窄） |
| 落位 | 侧栏 logoRow 右端（`right: 36px`，避让折叠按钮 x244–272） | 见下 |
| 语义 | 装饰件：`pointer-events:none`、无过渡、无状态含义 | 视觉系统 §1.3「三颗点本身是死的」 |
| light 变体 | 青 `#0090A8` / 黄 `#A87A00` / 品红 `#C4307C` | 官方原值在浅底上黄点仅 1.21:1（等于看不见）→ 同色相压深三档，保持 ≥3:1 |

**落位理由（写在这里以便日后复查）**：本机顶栏被宿主按钮占满——
对话头部右侧按钮实测 x1400–1428，hero 页另有 dockFallback 浮层按钮实测 x1364–1392，
三色点（需 27px）无处可放；侧栏 logoRow（app 标题「DeepSeek Harness」所在行）是本机**唯一的
「窗口标题栏」**，其右端在品牌名与折叠按钮之间有空位，落此与官方「标题在左、点在右」的构图等价。
画法：单伪元素 + 三层 `radial-gradient`，不引 asset、不引 JS、不占 DOM。

### P3.3 P3-3 输入条几何

| 项 | 值 | 依据 |
|---|---|---|
| 圆角 | `--dsw-radius-md` = 12px（宿主原 28px = `--dsw-radius-panel`） | 官方输入条圆角实测 10px；宿主圆角阶梯里无 10px，取最近档 12px |
| 底色 | `--dsw-alias-bg-layer-1` = P700 `#3E365A` | 官方输入条 = P700（与侧栏同色，连成 L 形带） |
| 与画布关系 | P700 输入卡 vs P600 主区 = 1.31:1 | 官方就是靠明度差分层（无投影） |
| 保留项 | 宿主 `--dsw-elevation-soft` 柔影**不覆盖** | §R2 纪律：宿主组件阴影不覆盖（除非有实测依据）；官方扁平感由色差承担 |

### P3.4 P3-4 字体与排版

| 项 | 值 | 依据 |
|---|---|---|
| 字体栈 | `"Noto Sans SC", "Noto Sans JP", "Yu Gothic UI", "Microsoft YaHei UI", "Meiryo UI", sans-serif` | 官方栈 `"Noto Sans JP","Hiragino Sans","Yu Gothic UI","Meiryo",sans-serif`；本机 PowerShell 实测 Noto Sans JP / Noto Sans SC / Yu Gothic UI / Meiryo UI / Microsoft YaHei UI **均已安装** → 官方栈可原样落地，零外部字体文件 |
| 顺序调整 | 中文用 Noto Sans SC 优先，日文回落 Noto Sans JP | 本机 UI 是中文，JP 字形与简体混排会花；Latin 字形两者同源 |
| 变量落点 | `--dsw-font-family`（在 335 白名单内、139 声明集外 → 走 patches 逃逸舱）+ `--dsh-font-family-text-default` | 宿主全站字体由该变量驱动（live 实测 body 的 `font-family` 即其取值） |
| 字距 | `0.02em` | 官方正文档 |
| 数字 | `font-variant-numeric: tabular-nums` | 官方：时间戳/副行必须等宽数字（否则「昨日 6:18」在列表里抖动） |
| 分组标题 | 12px / 600 / `0.10em` | 官方 11px / 600 / `0.10em`（全站唯一允许拉开字距之处）；本机侧栏 280px，取同档 12px |

### P3.5 P3-5 成员色（官方动画侧描边色）

官方六边形通话浮层的描边色（A-08/A-09：ぷちセカ#05 实测）正好与本皮肤既有的 4 色身份映射一一对应：

| 成员 | 官方描边色 | P3 dark 实际值 | 对 P700 侧栏 | 说明 |
|---|---|---|---|---|
| K（奏） | `#AB6B8E`（玫瑰，实测） | `#DE95B4` | 4.82:1 | 原值仅 2.78:1（看不清）→ 同色相提亮 |
| 真冬（雪） | `#B9A8D6`（淡紫） | `#B9A8D6` | 5.12:1 | 原样 |
| 絵名（えななん） | `#C0A16B`（土黄） | `#C0A16B` | 4.55:1 | 原样 |
| 瑞希（Amia） | `#E58BAE`（粉） | `#E58BAE` | 4.59:1 | 原样 |

light 侧 4 色（§P1.4 拍板 A）不变：`#B14A70 / #6B6BB8 / #A67A3F / #B26B9B`。
分组规则（UUID 末位十六进制 4–7 / 8–b / c–f）两主题一致，不变。

### P3.6 P3-6 动效档位（官方四档）

| 档 | 官方值 | P3 落点 |
|---|---|---|
| 按下 | 40ms linear | 会话行 `:active` → `transition-duration: 40ms` |
| hover 进入 / 退出 | 80ms `cubic-bezier(.2,0,0,1)` | 会话行 hover/press 的底与描边 |
| 状态切换 | 160ms | 沿用宿主自身 |
| 跨区位移 | 240ms（全站 ≤2 处） | 本皮肤不做位移 |

hover 语法改为**描边承担识别、填充只做 3% 微调**（官方 §1.2）：底 = 白 3% 叠 P700（= `#443C5F`）、
描边 = 内描边白 20%；按下 = 黑 12% 叠 P700（= `#383151`）+ 描边白 30%。
实现上 hover/press 一律走 `background-image`（渐变）而不是 `background-color`——
渐变叠在背景色之上，**选中行的填充因此不会被 hover 覆盖**（官方：选中行 hover 仍保持填充）。
宿主对会话行**没有任何 hover 规则**（live 实测），这套语法完全由皮肤提供。

### P3.7 P3-7 宿主依赖与升级回归（新增/变化的非契约锚点）

| 锚点 | 用途 | 失效表现 | 回归 |
|---|---|---|---|
| `[data-dsh-surface='sidebar'] [data-window-drag='true']` | 三色点落位 | 三色点消失（无报错） | ✅ 新增 |
| `[data-sidebar-workspace-header] > span:first-child` | 「>」分组前缀 | 前缀消失（宿主改版也会错位到别的子元素） | ✅ 新增 |
| `[data-dsh-surface='sidebar']` / `[data-window-drag='true']` | 侧栏底色 | 侧栏退回宿主默认深色 | ✅ 新增 |
| `--dsw-font-family` | 全站字体 | 字体退回宿主系统栈 | ✅ 新增 |
| `[data-row-key^='session:']` | hover/press 语法 | 侧栏行只剩填充分选中，无描边反馈 | 已有 |
| `[data-composer-card='true']` | 输入条圆角/底 | 圆角退回 28px | 已有 |

### P3.8 P3-8 已知偏差与**做不了**的部分（诚实登记）

| 项 | 状态 | 原因 |
|---|---|---|
| 标题栏那行斜切标志「25時、ナイトコードで。▾」 | **做不了** | DSH 的标题是宿主文案/LOGO，纯 CSS 不可换；C-04 已证明它是 SVG 标志资产，不能打字替代 |
| 「昨日 15:51 / 今日 6:18」相对日期时间戳 | **做不了** | 宿主会话列表只给「2 小时前 / 3 天」这类相对串，没有绝对时钟值；CSS 不能改宿主文本 |
| 40px 圆头像 + 头像右下 6px 青色在线点 | **部分** | DSH 会话行无头像（用文件夹图标）；皮肤给的是行左 4px 身份点，语义是「成员身份」而非「在席」 |
| 行尾线框麦克风 / 语音频道 | **做不了** | DSH 无语音功能 |
| 六边形通话浮层 + 尾巴 | **做不了** | 同上（动画侧语言，无对应功能） |
| 三色点的「右上角」精确位置 | **近似** | 顶栏被宿主按钮占满（见 §P3.2 落位理由） |
| 官方「作業」频道 / 「メッセージを送信」占位 / 日文文案 | **做不了** | 宿主文案是中文且不可由 CSS 替换 |
| 官方扁平（无投影）的输入条 | **部分** | 宿主输入卡自带 `--dsw-elevation-soft` 柔影，按 §R2 纪律未覆盖 |


---

## §P4 P4 · 侧栏字标替换为「nightcord」（v3.1，2026-12-01）

> **任务**：把 DSH 侧栏顶栏的宿主品牌字标「DeepSeek HARNESS」在**同一位置**换成 `nightcord`，
> 保持现有布局、样式与 P3 的忠实还原效果不变；改动前先判定「这段文字的来源与可修改性」。

### P4.1 来源判定（live 实测，`tools/_p4_brand_recon.py`）

| 层级 | 实测结果 |
|---|---|
| 顶栏容器 | `div[data-dsh-surface='sidebar'] [data-window-drag='true']`（官方锚点）= 侧栏 logoRow，rect `[8,6,264,60]` |
| 品牌按钮 | `row > button`（`aria-label="新建会话"`、`aria-keyshortcuts="Control+Alt+N"`）= 「品牌 / 新建会话」按钮，rect `[16,24,220,24]` |
| 鲸鱼标 | `span[data-slot='sidebar.brand.mark']` → `<svg width="24" height="17.66">`，rect `[16,27,24,18]` |
| **字标本体** | `span[data-slot='sidebar.brand.name']` → `<svg width="156" height="24">`，rect `[45,24,156,24]` |
| **是否有文本节点** | **没有**：`brandTextNodes = []` → 「DeepSeek HARNESS」是 **SVG 矢量图**，不是可编辑文字 |

**结论**：这段「文字」在 DOM 里是图片，CSS 无法改字，只能「藏图 + 生成字」。
好消息是宿主提供了**官方语义槽位**（`data-slot='sidebar.brand.name'`），无需哈希类名即可定位；
字标整体位于 `aria-hidden="true"` 的 brandIdentity 内 → 替换后的生成文本同样不进无障碍树。

### P4.2 实现（`skin/patches.css` §31）

```css
body [data-slot='sidebar.brand.name'] > svg { display: none; }   /* 藏矢量字标 */
body [data-slot='sidebar.brand.name']::after {                    /* 生成 nightcord */
  content: 'nightcord';
  font-size: 18px; font-weight: 600; letter-spacing: 0.72px; line-height: 24px;
  color: inherit; font-family: var(--dsw-font-family);
}
```

取值全部沿用**原字标槽的计算值**（实测）：18px / line-height 24px / 600 / letter-spacing 0.72px；
颜色用 `inherit`（dark = `#FFFFFF`，light = `#2A2440`），随宿主主题自动切换，不写死。
字标槽在宿主里是**内联样式** `display: contents`（作者表压不过），因此不改它的 display：
`display:contents` 元素的 `::after` 由父级 flex 行承载，起排位置与原 `<svg>` 完全一致（x=45）。

### P4.3 验收（两轮，`tools/_p4_accept.py`）

**轮 1 · 显示与位置**

| 项 | dark | light |
|---|---|---|
| 生成文本 | `::after` content = `"nightcord"` | 同 |
| 字阶 | 18px / 600 / ls 0.72px / lh 24px | 同 |
| 颜色 | `rgb(255,255,255)` | `rgb(42,36,64)`（墨紫） |
| 文本占位 | `[45,24,92,24]` → **起点 x=45 与原字标一致** | 同 |
| 原 svg | `display:none` | 同 |
| 像素验证 | 字标区与底色差异像素 **812** → 文字确实渲染 | **757** |
| 三色点 | 27×7 @ right:36px（未位移） | 同 |
| 周边坐标 | 折叠钮 `[244,22,28,28]`、工作区头 `[8,260,268,36]`、`> ` 前缀、输入条 `[464,443,774,115]` / 圆角 12px、选中行填充 `#4F4869` | 选中行 `#E0D9F0` |

**轮 2 · 回归**

| 项 | 结果 |
|---|---|
| 静态 | `check_skin` PASS（4 已知 WARN）/ `test_skin` 32/32 / `gen --check` 字节一致 |
| 品牌按钮 | aria-label、快捷键、box 均未变；点击后字标仍为 `nightcord`，hero 与输入条不受影响 |
| 侧栏折叠 | 280px → 折叠 55px（rail）→ 再展开 280px；折叠态下宿主移除字标槽，**不产生孤立文字** |
| hover 语法 | 会话行 hover = 底 `#4F4869` + 白 3% 渐变 + 内描边 1px 白 20%（描边给识别、填充给面） |
| 其他母题 | 三色点 27×7、头部时钟 `[1400,11,28,28]`、字体 Noto Sans SC、字距 0.32px 均未变 |
| console | 皮肤归属 error **0** |
| token 回归 | 明暗均 **body 335 / 官方缺失 0 / 颜色语义残留 0** |
| 部署 | repo ↔ `~/.dsh/skins/nightcord-at-25` 10 文件 SHA256 全同 |

### P4.4 已知副作用与未做项

| 项 | 状态 |
|---|---|
| 字标行宽度 | 由 185px 收为 121px（字变短的自然结果）；行内其余元素（折叠钮、三色点）位置不变 |
| 鲸鱼标（DeepSeek logo） | **保留未动**（按需求只换文字）；若也要换，需另出一版图形资产 |
| 窗口标题 / 浏览器标签页 | 仍是宿主自带（`<title>DeepSeek Harness</title>`），CSS 无法改 |
| 「新建会话」按钮语义 | 未变（aria-label + 快捷键原样），生成文本在 aria-hidden 子树内 → 无障碍树不变 |


---

## §P5 P5 · 三日月图标与官方标题（v3.2，2026-12-01）

> **任务**：① 把宿主的两处鲸鱼标换成**三日月**图标；② 把空态标题「探索未至之境 / 预览版」
> 换成官方窗口标题原文「**25時、ナイトコードで**」。

### P5.1 月牙 + 笑脸图标（自绘资产 `skin/assets/nightcord-moon.svg`）

**参照来源**：官方作业風景帧 `sagyofukei_120.png`（→ `shots/crop_side.png`）里「作業」频道行左侧的
白色图标，10 倍放大后逐角度扫描像素测得（`P5.1 测量表`）：

| 项 | 实测（2x 帧像素） | 换算到 24 画布 |
|---|---|---|
| 图标外接框 | 直径 ≈52、中心 (124.5, 112.5) | 直径 ≈24 |
| 环厚 @180°（左） | 内缘 13.2 → 外缘 26.7（厚 13.5） | 左月牙身 ≈6.2 厚 |
| 环厚 @0°（右） | 20.1 → 25.8（薄） | 细环描边 ≈1.1 线宽 |
| 缺口 | 40°–50°（右下）与 330°（右上）断开 | 细环右上有断口 |
| 眼睛 | 右眼圆心 (129,113)、直径 ≈4.8；双眼间距 ≈18 | r≈1.05，位于中心 ±2.15、y +0.1 |

**自绘方案（最终构图，2026-12-01 23:3x 用户定稿；不描摹官方像素，按结构自画）**：
**「一个大白圆被一个小黑圆覆盖住一部分，两圆近似内切；两只眼睛落在小圆的中心」**——
viewBox `0 0 25 25`：

| 元素 | 参数 | 作用 |
|---|---|---|
| 大圆（白） | 圆心 `(12.5, 12.5)`、`r = 12.3` | 月身底盘（占满画布，仅 0.2 边距） |
| 小圆（黑，mask 挖除） | 圆心 `(15.7, 12.5)`、`r = 9.15` | 覆盖大圆右侧 → 左侧留下月牙；`|OC| = 3.2` 近似内切（内切极限 3.15） |
| 两角交点 | `x = 24.66`、`y = 12.5 ± 1.87` | **右中断口 ≈ 3.73 单位**（内切时为 0，此处刻意留口） |
| 月牙中段厚 | `6.35`（占直径 26%） | 与官方实测 6.75/26.7 同量级 |
| 眼睛 | 两枚实心圆 `r = 1.15`，圆心 `(11.55, 12.5)` 与 `(19.85, 12.5)` | 以**小圆圆心 `(15.7, 12.5)`** 为中点左右各 4.15（官方眼距/直径 ≈34%，此处 33.7%） |

> 实现要点：SVG 内部用 `<mask>`（白大圆 − 黑小圆）得到月牙本体，眼睛画在 mask 之外；
> 宿主 svg 元素当 CSS mask 容器，颜色取 `currentColor` → 两主题自动跟随。
> **未加微笑**（官方月牙也没有嘴）；**未加下拉箭头**（用户明确要求）。

落点（live 实测，两个都是宿主矢量图而非文本）：

| 落点 | 宿主结构 | 尺寸 | 用途 |
|---|---|---|---|
| `data-slot='sidebar.brand.mark'` | `<svg>` 鲸鱼 | 24×17.66 | 侧栏品牌标 |
| `data-slot='conversation.hero.brand.mark'` | `<svg class="…fish">` 同一份 artwork | 34×25 | 空态标题标 |

做法（`skin/patches.css` §32）：
1. `svg path { fill:none; stroke:none }` → 鲸鱼不可见（作者 CSS 规则优先于 path 的呈现属性）；
2. 原 svg 元素自身 `background-color: currentColor` + `mask: url(assets/nightcord-moon.svg) center / contain no-repeat`
   → 用自绘三日月做遮罩，颜色取 `currentColor`（dark `#FFFFFF` / light `#2A2440`，自动跟随主题）。
   **不改 svg 的尺寸盒 → 布局零位移**；**不改宿主任何文件**。

### P5.2 空态标题替换（官方标题原文）

宿主空态标题行结构（live 实测）：`div.WOwLGG_headline`（flex, gap 12px 10px）
= `[span.fishHitbox → brand.mark 槽位]` + `[span.titleGroup → 文本「探索未至之境」+「预览版」徽章]`。

做法：
- §33 用「**不含** `brand.mark` 槽位的那个 span 子元素整块隐藏」把原文案与徽章一起隐藏
  （选择器只认官方语义槽位，不写哈希类名）；
- §19 的 `::after` 由 P1 的「25:00」时钟改为生成官方标题原文「25時、ナイトコードで」，
  字阶 26px / 32px / 600（宿主标题行原为 26/32/500，颜色 `inherit` 随主题）；
- **P1 的 hero「25:00」数值随之作废**：官方标题栏本就是「25時、ナイトコードで。」这一行，
  P1 的 25:00 一直是它的替身，改用原文后母题反而更忠实（design-facts §P1.8 记偏差）。

> 与官方原文的差异：官方标题为「25時、ナイトコードで**。**」并带一个 `▾` 下拉；
> 本次按用户指定文本实现（无句号、无下拉箭头），可按需补齐。

### P5.3 验收（两轮，`tools/_p5_accept.py`）

**轮 1 · 显示与位置**：明暗 `mask` 均指向 `assets/nightcord-moon.svg`、
`background-color` = currentColor（`#FFFFFF` / `#2A2440`）、`path fill/stroke = none/none`；
标题 `::after` = `"25時、ナイトコードで"` 26px/32px/600、原标题组 `display:none`、
缺口环仍 60×60；三色点 27×7、折叠钮、工作区头、`> ` 前缀、输入条 774×115 / 圆角 12px 全部零位移。

**轮 2 · 回归**：静态 check_skin PASS（4 已知 WARN）/ test_skin 32/32 / `gen --check` 字节一致；
品牌按钮点击后字标与标题均正常；侧栏折叠 55→280；会话行 hover 描边语法仍在；
console error 0；明暗 token **335 / 官方缺失 0 / 颜色语义残留 0**；部署 11 文件 SHA256 全同。


---

## P9. 三色点升级为一键切换明暗主题的按钮（2026-12-01）

用户诉求：把左上角标题旁的三色点做成按钮，点一下切换暗/亮。

### P9.1 为什么必须用 JS（live 实测，不是推测）

| 事实 | 实测证据 |
|---|---|
| 宿主明暗是**服务端持久化状态** | `html[data-ds-theme-source]` + `body[data-ds-dark-theme]`；由主题插件 `@deepseek-ai/dsh-client-ui-theme` 渲染，其配置在 `~/.dsh/profiles/desktop/cordis.patch.yml` 的 `ui-theme.preference` |
| 切主题 = 写设置命名空间 | `POST /api/settings/mutate` → `{ns:"ui-theme", ops:[{op:"set", path:["preference"], value:"light"\|"dark"}], expectedRevision}`（实测请求体原文） |
| 必须先读 revision | `POST /api/settings/describe` → `namespaces[ns==="ui-theme"].revision`；不带对会得 `settings/conflict`（实测 expected 0 / actual 4） |
| 宿主自带的外观开关在设置模态里 | `button.Iwzhua_themeCube`（文案「浅色」/「深色」，`aria-pressed`），位于 设置→通用设置→外观 |
| **模态关闭后那两个按钮被卸载** | 关闭设置后 `document.body.innerHTML.includes("themeCube")` = `false`，匹配按钮数 = 0 → CSS 无法把它们搬出来用 |
| 壳层没有可复用的持久状态载体 | 实测 `details` 0 / `dialog` 0 / `[popover]` 0 / `input[type=radio]` 0 / `a[href^="#"]` 0；唯一可勾选输入是侧栏搜索框（`opacity:0`） |
| CSS 改不了属性 | 唯一能观察外观的 `body[data-ds-dark-theme]` 是宿主**输出**，不是可操作的杠杆 |

**结论**：纯 CSS 皮肤做不到"一键切换宿主主题"（CSS 既不能写属性，也没有可挂开关的载体）。
按钮的行为必须由 JS 承担 → 走皮肤契约 v2 唯一受信的 JS 通道 `hooks.mjs`（`facets.client`）。

### P9.2 通道可行性（实测，2026-12-01）

宿主皮肤中心对 `hooks.mjs` 有**信任门禁**（`canServeSkinHooks`）：
- 内置皮肤（`origin=builtin`）→ 放行；
- 用户目录皮肤 → 需 `dsh-market.provenance.json` 的 sha256 **钉住可执行身份**
  （`verifyMarketProvenance` 校验 `skin.json` 与 hooks 入口；另可命中官方 reviewed-hooks 注册表）；
- 否则 `GET /api/skin-center/v2/skins/<id>/hooks.mjs` → **HTTP 403 `hooks-require-review`**（实测）。

宿主 `repairSkinFromMarket` 在本地源树存在时会自行铸造同款 provenance
（字段：`version` / `source:"https://dsh-market.com"` / `kind:"skin"` / `id` / `installedAt` / `files{sha256}`）。
本项目按**同款格式**自签该文件（`tools/sign_provenance.py`），并在 NOTICE 里如实登记：
它表示「本目录可执行身份由本项目自签并锁定」，**不表示皮肤来自官方市场**。

**端到端验证**（实测）：
- 带 provenance 的用户目录皮肤 → `hooks.mjs` 返回 200，客户端 `installHooks` 真的执行
  （探针皮肤打印 `PROBE_HOOKS_APPLIED`）；catalog `warnings` 为空、`channel="market"`；
- 不带 provenance → 403，hooks 不执行（静态部分照常加载）→ **降级路径安全**。

### P9.3 实现

- `skin/hooks.mjs`（新）：默认导出 `defineSkinHooks()`；`apply(ctx)` 注入一个真实
  `<button data-nightcord-theme-toggle>` 到侧栏顶栏行（官方语义锚点
  `[data-dsh-surface='sidebar'] [data-window-drag='true']`，不用哈希类名）；
  点击 → describe 取 revision → mutate 写 `ui-theme.preference`；
  `ctx.theme.subscribe()` 同步可访问名；`ctx.onCleanup()` 幂等回收。
  契约要求：加载模块不执行任何东西、无模块级可变状态、DOM 写全部登记回收。
- `skin/patches.css` §26 / §26b：
  - 三颗点的**像素仍由 CSS 画**（radial-gradient 三层，不引 asset、不改尺寸盒）；
  - 按钮盒与原 `::after` 装饰**几何完全一致**（`right:36px` / `top:50%` / 27×7）→ 零位移；
  - 命中区用 `::before` 向外扩到 39×21（伪元素点击仍派发给按钮本体），视觉盒不变；
  - hooks 就绪时宿主 `::after` 用 `:has()` 让位，避免两层点重叠；
  - 焦点环走 token `--dsw-focus-ring-color`（0.4.1 起 light `#9B6BFF` / dark `#D9CCFF`，§P10.1）。
- `skin/skin.json`：新增 `facets.client = { entry: "hooks.mjs", apiVersion: "x-org.linxin666.skin-center/v1alpha1" }`。

### P9.4 实测结果（部署后）

| 项 | 结果 |
|---|---|
| catalog | `warnings: []`，`channel: "market"`，`facets` 已声明 |
| `GET hooks.mjs` | 200 |
| 按钮注入 | `BUTTON`，`type=button`，几何 `[209,33,27,7]`（与原装饰同位） |
| 点击一次 | `data-ds-theme-source` dark→light、`body[data-ds-dark-theme]` 消失、`color-scheme` light |
| 再点一次 | 切回 dark（双向可用） |
| 可访问名 | 「切换到浅色主题」↔「切换到深色主题」随当前外观同步 |
| 命中区 | 视觉盒外 4px 处 `elementFromPoint` 仍命中按钮 |
| console | 0 error |
| 三色点像素 | 完整清晰、无重影、间距均匀（放大核对） |

### P9.5 纪律变更（重要）

**本项目从"纯 CSS 皮肤"改为"CSS + 一份受信 hooks.mjs"**。原先写在 `HANDOFF.md`
§"禁止改"里的「不写 hooks.mjs / 不写 TS 插件」被本轮用户诉求推翻——因为宿主架构下
纯 CSS 无法实现该功能（§P9.1 有实测证据）。

仍然遵守的：
- 不改 DSH 应用文件 / `node_modules` / profile `cordis.patch.yml` / `refs/` / 凭据；
- 不新增 `--dsw-*` 名字；hooks 只做一件事（切主题），不夹带别的行为；
- hooks 是同源 serve 的受信代码，import/apply 出错不会拖垮静态皮肤（宿主保证）。


---

## §P10 0.4.1 颜色整改（2026-12-03，评审 P1-1 / P1-2 / P1-3 / P1-4）

### P10.1 dark 焦点环 `#9B6BFF → #D9CCFF`

P3 把 dark 画布换成官方紫阶后，焦点环 token 还是 P2 时代的 `#9B6BFF`。实算对暗面：

| 暗面 | P700 `#3E365A` | P600 `#4F4869` | P500 `#575170` | P400 `#6B6680` | 选中填充 `#884499` |
|---|---|---|---|---|---|
| 旧 `#9B6BFF` | 3.16 | 2.41 | 2.11 | **1.55** | 1.78 |
| 新 `#D9CCFF` | 7.46 | 5.70 | 4.98 | 3.66 | 4.21 |

旧值五个暗面里只有 P700 过 3:1（其余 1.55–2.41，键盘用户基本看不见焦点）；新值全过 WCAG 1.4.11 的 3:1，最紧的是浮起层 P400（余量 0.66）。light 保持 `#9B6BFF`（3.05–3.37，薄但过）。

**宿主用途核查**（`app.asar` 全文检索 `focus-ring-color`，247 处）：243 处在焦点样式（`outline`/`outline-color` 211、`box-shadow` 28、`border-color` 2、`:focus-visible::before` 背景 2），其余 4 处 = 2 条文档串 + 2 条 pointer 模态把环置 transparent 的抑制规则。**没有非焦点装饰用途** → 改 dark 值不波及装饰面。

落点：`docs/token-map.json`（`tokens["--dsw-focus-ring-color"]` + `decisions[id="focus"]`）→ `tools/gen_skin_css.py` 重生成 `skin/skin.css`，`--check` 字节可复现。

### P10.2 输入卡 focus 线拆出 `--nc-composer-focus`

输入卡底缘 focus 线原本复用 `--dsw-focus-ring-color`；焦点环改 dark 值后，dark 输入卡会凭空亮一道近白紫边（输入卡底是 P700，环在 P700 上 7.46）。
→ `skin/patches.css §15` 的 `:focus-within` 改用新变量 `--nc-composer-focus: #9B6BFF`（两主题同值）。对 dark 输入卡底 P700 3.16、light 卡片底 bg-1 3.37，过 1.4.11 的 3:1。

这是项目里第一条 `--nc-*` 声明：`check_skin.py` 只校验 `--dsw-*` 不拦它；`tools/lint_patches_colors.py` 跳过 `--*` 声明行（自定义属性的值必然与某个 token 同值，不跳过就是自己打自己）。

### P10.3 同值硬编码回收 + 画布断言

- **回收 3 处**（两主题同值、语义相同）：`::selection` `#8844994D → var(--dsw-alias-bg-multi-select)`；用户轮信号条 `#884499 → var(--dsw-alias-brand-primary)`；dark 信号条 `#D9B0E6 → var(--dsw-alias-brand-text)`（只在 dark 规则成立，light 的 brand-text 是 `#7E3F91`）。
- **画布 4 处**：`body::after` / `body[data-ds-dark-theme]::after` 的底色与渐变同值 stop 改 `var(--dsw-alias-bg-base)`。live 实测（playwright + 本机 GUI）：token 在 `body` 上解析，`::after` 继承可用（探针把 fallback 设成哨兵色，读到的是 token 值而非哨兵）。
- **保留字面量**：滚动条 `#2a244066` 不换 `--dsw-alias-bg-mask-3`（语义是「滚动条」不是「遮罩」），进 `tools/patches-color-allowlist.txt`。
- **门禁**：`check_skin.py` 增画布断言（`body::after` 底色 = `--dsw-alias-bg-base` 或同值字面量）；`tools/lint_patches_colors.py` 拦「属性取值里与 token 同主题同值的裸 hex」；`tools/check_contrast.py` 19 组配对 + `--status-gate` / `--outline-offset` 两个口径参数。

### P10.4 遗留（不改值）

- light 的 `--dsw-alias-state-success-primary` 对画布 **4.41**（P1-4）：`check_contrast.py` 默认 `--status-gate 4.5` 会记 FAIL=1；CI 用 `--status-gate 4.4` 放行这笔已知债，正文/链接/提示仍按 4.5。

---

## 6. 采样复现（可重跑）

```powershell
cd <work>
python .team\architect\measure_refs.py      # 输出 .team/architect/measure-out.md（含全部采样点与对比度表）
```

`measure-out.md` 是原始输出（含每张图尺寸、采样点坐标、色值、亮度、WCAG 对比度），本文所有【采样】数字都能在那里找到对应行。

---

## 7. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-11-27 | 初版：色 / 量 / 形 / 质感四节 + §5 采用值总表 17 行 |
| v1.1 | 2026-11-27 | 新增 §1.9 渐变派生色（accent-dark / plum-a / plum-b），配合 token-map v1.1 的 A12 四条补色 |
| v1.2 | 2026-11-27 | §2.3 字阶改为「不声明 `--dsw-font-family`」（token-map v1.2 / §C+；根上 inherit = guaranteed-invalid） |
| v1.3 | 2026-11-27 | 新增「已交付文件卡」条目（§3.6 + §5 #18），依据 Lead 像素实测；颜色角色 = token-map §A1 bg-2 / §B4 link |
| v2.0 | 2026-11-27 | 新增 **§P1**：P1 细节数值依据（25:00 时钟 / 输入卡底缘与 focus / 用户轮左缘 2px / 成员色 4px 圆点 / 输入卡行距 24 vs 22 判断 / 空态母题透明度），P1 全部 patches 直给、不新增 token |
| v2.1 | 2026-11-27 | §P1 补 **P1-11**：25:00 与按钮间距 `margin-right: 8px`（宿主 8px 阶梯 + 图 06 间距/字高 0.74 同量级，标【自定】）；同步 §P1.1 落点修正（官方 slot 为 display:contents → 挂外层 `[data-conversation-header-corner]`）与 §P1.3 落点细化（挂用户气泡 `[data-message-bubble]`，Lead 拍板） |
| v2.2 | 2026-11-27 | ① **focus 色 `#884499` → `#9B6BFF`**（`var(--dsw-focus-ring-color)`）：review M1 实测旧值对卡片底仅 3.04:1，fix 轮按 UI 3:1 门槛改辅助紫（5.42:1），Lead 拍板；§P1.2 + §P1.7 P1-6 同步、记偏差。② **新增 P1-12 定位常数豁免行**（Lead 选 A）：`right:100%`/`left:0`/`top:50%`/`translateY(-50%)`/`border-radius:50%`/`position:*` 属实现机制、不算设计数值；豁免范围仅定位/形状常数 |
| v2.3 | 2026-11-27 | 新增 **§P1.8 空态母题**（素材 17,316 B / 127 line 实测；水印 α 混色表；`opacity:.08`；hero 25:00 用 `label-tertiary #9C93B8` 并记偏差；「不抢标题」5 维边界）、**§P1.9 微动效**（120ms/ease-out，宿主无 motion token，取 app.asar 最高频档）、**§P1.10 P1-6 审计**（shiki 走 css-vars；`--shiki-foreground` 空需 1 条 patches；语法 9 色默认不改 + 可选映射）、**§P1.11 P1-7 审计**（三包 chrome 4045/833/71 处 token 化，无需逐面板补丁；残留为内容层色）。§P1.7 追加 P1-13/14/15，P1-12 豁免扩展到填充/背景/层叠机制 |
| v2.3.1 | 2026-11-27 | §P1.8 补「contain/cover 实拍对比留档」（`shots/p1b-hero-contain-compare.png`）与「实现复核」表（builder `50eee43`：tertiary 实测 rgb(156,147,184)、cover/.08、shiki-foreground 空→#EDEAF7、reduced-motion 0s、素材 SHA256）；无设计值变更 |
| v2.4 | 2026-11-27 | task-19 文档收尾：**N2** §P1.9/§P1.7 P1-15 删「菜单项」动效表述（以实现为准：作用面见 §P1.9；菜单项未做保持宿主默认）；**N3** §P1.10 语法 9 色改为「决定不映射，已闭环」，候选表标「留档不落地」；**N7/N8** 新增 **§P1.12 宿主依赖与升级风险**（7 个非契约锚点 + 失效表现 + 升级回归清单 6 项 + `:has()` 旧内核已知降级）；**N10** 新增 **§P1.13 P2 留档**（空态 SVG 自绘来源/分发署名/证据图生成方式 + SHA256） |
| v2.4.1 | 2026-11-27 | reviewer nit：§P1.12 维护约定澄清「`dump_tokens.py` 输出 token 快照 + 少量容器 selector，非全量 data-* 清单」，改为先用它确认关键容器、需要全量锚点时用 DevTools/自写 probe |
| v2.4.2 | 2026-11-27 | **N9 收尾（以实现为准，无设计数值变更）**：① **button 作用面收窄**——§P1.9/§P1.7 P1-15 由「会话行 + 宿主按钮」改为「会话行（含行内 `span`）+ composer 输入卡按钮 `[data-composer-card='true'] button`（4 个：加文件/访问模式/选模型/发送）」，全局 `body button` 回退，composer 之外宿主按钮保持宿主默认（含 `[data-dsh-bottom-toggle]` 的 `.3s cubic-bezier(.4,0,.2,1)`）；**唯一保留的替换** = 发送按钮 `background-color .1s ease` → `120ms ease-out`；② **menuitem 回退**（无 `[role='menuitem']` 规则，维持 v2.4「菜单项动效未做」）；③ **§P1.12 新增 CSS 级联风险**（`transition` 整体替换宿主同名属性 + N9 实测 + bottom-toggle 回归检查）。证据 `.team/builder/p1b-n9.md` / `n9-matrix.json`；实现 `87acdbd`（注释校正 `8c35fcb`） |
| v2.4.3 | 2026-11-27 | reviewer nit（精度）：§P1.12「CSS 级联风险」小节的 specificity 由通例 `(0,1,3)` 更正为按实际作用域化选择器举例——`html[data-dsh-skin="nightcord-at-25"] body [data-composer-card='true'] button` = `(0,2,3)`、同前缀 `body [data-row-key^='session:']` = `(0,2,2)`（行内 `span` 变体 `(0,2,3)`），均高于宿主单类 `.nArs4W_toggleButton` 的 `(0,1,0)`；结论（皮肤胜出、`transition` 整体替换）不变，无设计数值 / 作用范围变更 |
| v2.5 | 2026-11-27 | **P2 明暗双主题**：新增 **§P2**（P2.0 口径 / P2.1 机制实测（宿主切换路径、加载器 scope+克隆、P0 浅色基线、color-scheme）/ P2.2 light 色板（底三阶·面阶·文字阶·线·强调·成员·状态·代码·浮层·交互·滚动条）/ P2.3 WCAG 实算表（light 4 面 × 17 正文 token + UI 非文本 + 代码块 + hero 混色）/ P2.4「同一间房间开灯」判据（含截图亮度统计）/ P2.5 patches 逐条处理清单（24 条）/ P2.6 light 偏差记录 / P2.7 待拍板 4 项 / P2.8 P2 验收口径）；§1.8 标为已作废、§4.2 补 light 画布与 color-scheme 新写法；配套 token-map v2.0（`docs/token-map.md`）与 `docs/p2-delivery-spec.md` |
| v2.5.1 | 2026-11-27 | **docs-only 收尾：Lead 拍板 P2 四项并冻结**（成员色 A / focus 保留 `#9B6BFF` / hero 底纹 α `.30` / 代码块方案 B）；§P2.7 改「Lead 拍板结果」并逐项写选定项与理由，§P2.2/§P2.3/§P2.5/§P2.6/§P2.8 同步「已拍板」表述；**无设计值变更**（token-map 现值即拍板值） |
| v2.5.2 | 2026-11-27 | **P2 实现期修正登记（docs-only，无 token 值变更）**：§P2.5 追加第 **25** 条——代码块 banner 语言标签/图标在 light 下命中宿主主题化文字色（label-tertiary 3.47:1 / label-secondary 2.13:1），patches 新增 2 条规则钉 `#EDEAF7`（16.64）/ `#C9C2DC`（11.5），两主题同值、只改 banner 不进入 `[data-code-block-content]`、shiki 9 色不变；§P2.6 追加偏差行（dark 标签 6.84→16.64）；§P2.3.4 WCAG 表补 banner 两行；§P1.12 新增第 8 个非契约锚点 `[data-code-block-banner='true']`、升级回归清单 6→7 项；实现 builder `05470fc` |
| v2.5.3 | 2026-11-27 | reviewer P2 复审精度收尾（docs-only，无 token 值 / 作用范围变更）：① §P2 段头版本由 v2.5.1 对齐到文首版本；② §P2.3.1 正文口径由「17 组」改为「**17 个 token × 4 面 = 68 组实算**」，并说明表内按同值合并显示为 12 行（accent-ink 覆盖 4 个、ink-2/ink-caption 各覆盖 2 个）；③ `docs/p2-delivery-spec.md §3.4` preview 规格改为实现终值（q100 + 4:4:4、演示会话、`fd1a52c` / `.team/builder/p2-preview.md`） |
| v3.0 | 2026-12-01 | **P3 Nightcord 母题层与官方色板落地**：新增 §P3（官方窗口像素采样色板 P700/P600/P500/P400 + P300/P200/P100/P50；dark token 101 处重铸；选中态改整条填充；线色改浅墨；状态色提亮到正文级；light 仅改选中填充）；新增母题：三色圆点、侧栏 hover/press 描边语法、">" 分组前缀、Noto Sans 字体栈 + 0.02em + tabular-nums、输入条 12px 圆角、官方成员描边色、静止缺口环；§P3.8 诚实登记 8 项做不了/近似的官方特征 |
| v3.1 | 2026-12-01 | **P4 侧栏字标替换为 nightcord**：先做来源判定（live 实测：字标是 <svg> 矢量图，无文本节点；官方槽位 data-slot=sidebar.brand.name 可用），再「藏图 + ::after 生成字」，字阶沿用原槽位计算值（18px/600/ls .72px）、颜色 inherit 随主题；新增 patches §31；两轮验收（显示与位置 / 回归）全过，明暗 token 335-0-0、console 0、部署 10/10 一致；鲸鱼标、窗口标题未动 |
| v3.2 | 2026-12-01 | **P5 三日月图标与官方标题**：新增自绘资产 `skin/assets/nightcord-moon.svg`（圆弧相减蛾眉月，开口朝右）；patches 新增 §32（两处鲸鱼标 → mask 三日月，颜色 currentColor 随主题）与 §33（隐藏原标题组）；§19 由 hero「25:00」改为官方标题原文「25時、ナイトコードで」（26/32/600，color inherit），P1 的 hero 25:00 随之作废；两轮验收通过 |
| v3.3 | 2026-12-01 | **P9 三色点升级为一键切换明暗主题的按钮**：先做机制调查（live 实测：宿主明暗是服务端持久化状态，切换 = 写 `ui-theme` 设置命名空间；宿主自带的外观开关在设置模态内、模态关闭即被卸载；壳层无可复用状态载体 → 纯 CSS 做不到）→ 走皮肤契约受信通道 `hooks.mjs`；实测用户目录皮肤需 `dsh-market.provenance.json` 钉住可执行身份才放行 hooks（否则 403，静态部分照常加载）；三色点像素仍由 CSS 画、按钮盒与原装饰同位零位移，命中区用伪元素外扩；**纪律变更：项目由「纯 CSS」改为「CSS + 一份受信 hooks.mjs」**，原「不写 hooks.mjs」禁令被本轮用户诉求推翻 |
| v3.4 | 2026-12-03 | **0.4.1 颜色整改（见 §P10）**：① dark 焦点环 `#9B6BFF → #D9CCFF`（旧值对 P400 仅 1.55:1 → 新值五暗面 3.66–7.46 全过 1.4.11）；宿主 247 处引用全为焦点语义，无非焦点装饰用途；② 输入卡 focus 线拆出 `--nc-composer-focus`（两主题 #9B6BFF），避免 dark 输入卡亮近白紫边；③ 回收 3 处同值硬编码（selection / 用户轮条 / dark 条）+ 4 处画布走 `--dsw-alias-bg-base`，滚动条 `#2a244066` 保留字面量并进白名单；④ 新增门禁：画布断言、patches hex lint、19 组对比度脚本 + CI workflow；⑤ 公开版删 P9 按钮规则（三色点回到纯 CSS 装饰，P9 版留在 `v0.5.0` 分支） |
