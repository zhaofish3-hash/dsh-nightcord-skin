# design-facts · 「25时、Nightcord见。」皮肤的唯一数值依据

> 版本 v2.4.3（2026-11-27，reviewer nit：§P1.12 scoped specificity 由通例 (0,1,3) 改为按实际选择器举例）· 作者 architect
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

### 1.8 dark-only（P0 只有暗色）

- 不跟随系统明暗：`color-scheme: dark` 钉死原生控件（`patches.css` 里 `:root`，scope 后被特判成 `html[data-dsh-skin]` 本身，正好落在根元素）。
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
- **dark 原生控件**：`:root{color-scheme:dark!important}`（§1.8）。

### 4.3 「像不像 25ji」的自检（气质判据）

给不认识 PJSK 的人看截图，应说「安静、深夜、有点空」；出现以下任一条就重做：
- 有大面积紫/粉/青填充（强调色只允许 30% 以下的透明填充 + 单点实心填充）；
- 有霓虹发光、网格、玻璃高光、扫描线；
- 菜单/tooltip 半透明到读不清字；
- 页面比截帧里的作业房间更亮（我们的 bg-1 L=0.0048 已低于房间本体 0.007–0.02）。

---

## 5. 采用值总表（reviewer 对照这张表审 skin/）

`skin/` 里**非 token 数值**只允许下面这些（token 值本身见 `docs/token-map.md`，不在此重复）。本表管 **P0 已交付物**；**P1 的值见 §P1**（P1 全部走 patches.css 直给值，不新增 `--dsw-*` token 名，token-map v1.2 保持冻结）。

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
| focus 色 | **`#9B6BFF`（`var(--dsw-focus-ring-color)`）** | 【有据·fix 轮修正】底稿 §7.2 原文写 `#884499`；review M1 实测 `#884499` 对卡片底 `#120B22` 仅 **3.04:1**（贴 3:1 门槛无余量）→ fix 轮改为辅助紫 `#9B6BFF`（对 `#120B22` **5.42:1**；token-map §1.4 辅助紫 / §B5 `--dsw-focus-ring-color`）。**偏差记录**：与底稿 §7.2 的 `#884499` 不同，理由 = UI 对比度 3:1 门槛，Lead 拍板。 |
| 实现边界 | 只加 `border-bottom`，不整圈 `border` | 卡片圆角 28px 是宿主定的，整圈描边会改变卡片外观（越界）；P1 只补一条底缘 |
| 实现口径（builder 实测） | `border-bottom: 1px solid var(--dsw-alias-border-l1)`；`:focus-within` 时 `border-bottom-color: var(--dsw-focus-ring-color)`；**不叠写 box-shadow** | 实测宿主 computed `box-shadow` 三层柔影原样保留（不覆盖阴影）；idle 像素采样 = rgb(25,18,42)（= border-l1@30%），focus 像素 = rgb(155,107,255)（= #9B6BFF，重拍 `shots/p1-composer-focus.png`） |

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
| 素材 | `D:\remove\ppt-25ji\assets\svg\04_empty_sekai.svg`（17,316 B，自绘可分发；P1 拷进 `skin/assets/`） | 【有据】底稿 §6 资产复用清单 / §7.2 空态 |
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
| P1-6 | focus `#9B6BFF`（`var(--dsw-focus-ring-color)`） | 输入卡 focus | fix 轮（review M1）：`#884499` on `#120B22` 仅 3.04:1 → 改辅助紫 `#9B6BFF`（5.42:1）；token-map §1.4 / §B5【有据·fix】 |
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
| 文件 | `D:\remove\ppt-25ji\assets\svg\04_empty_sekai.svg` → 目标 `skin/assets/empty-sekai.svg` | 【有据】底稿 §6 资产复用清单 / §7.2 |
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

> P1 用了 7 个宿主内部锚点/机制。它们都是**官方 DOM 的 data-*/插槽/API**，但**不在皮肤中心的 semantic-attrs 契约枚举里**（或只是 live 实测发现的实现细节），因此 DSH 升级可能**静默失效**（不报错、只是样式不再命中）。每次升级后按下表回归。

| # | 依赖的锚点/机制 | 用在哪 | 依赖性质 | 失效表现 | 升级回归检查 |
|---|---|---|---|---|---|
| 1 | `[data-content-phase='hero']` | hero 底纹（§P1.8）；hero 页隐藏 header 时钟 | 官方阶段属性（非契约） | 底纹不出现 / hero 页头部与标题下各一个 25:00 | 打开**空会话**：看底纹是否在、右上角是否只有一个 25:00 |
| 2 | `[data-slot='conversation.hero.brand.mark']` + `:has()` | hero 25:00 定位（§P1.8） | 官方插槽 + CSS `:has()` | hero 25:00 不出现（`:has()` 失效时同） | 空会话看标题下方是否有 25:00 |
| 3 | `[data-conversation-header-corner]` | 头部 25:00（§P1.1） | live 发现的插槽外层（非契约） | 头部时钟消失 / 位置错 | 任意会话看头部右上 `25:00` |
| 4 | `[data-composer-card='true']` | 输入卡底缘线 + focus（§P1.2） | 官方组件属性（live） | 底缘线/focus 色消失 | 聚焦输入卡看底缘是否亮 `#9B6BFF` |
| 5 | `[data-message-bubble]`（嵌在 `[data-chat-flow-kind='user']` 内） | 用户轮 2px 信号条（§P1.3） | live 发现的气泡属性 | 用户消息左侧 2px 条消失 | 发一条用户消息看左缘紫条 |
| 6 | `[data-row-key^='session:']` | 成员色 4px 点（§P1.4）+ hover 渐隐（§P1.9） | 侧栏行 key 属性（非契约） | 点/过渡消失 | 侧栏会话行看点与 hover |
| 7 | `--shiki-*` 变量层（`--shiki-background` 由加载器 rebind；`--shiki-foreground` 由 patches 补） | 代码块/语法色（§P1.10） | 宿主 shiki 变量（非 `--dsw-*` 白名单） | 代码块底掉默认 / 普通文本色异常 | 打开含代码的会话看代码块 |

（P0 另有 3 个同类依赖，一并回归：`body [data-phase]`/`[data-dsh-frame]` 画框透明、`[data-presented-file='true']` 已交付文件卡、`[data-we-wallpaper]`/`[data-dsh-backdrop-active]` 壁纸让路。）

### CSS 级联风险：`transition` 是整体替换，不是叠加

- **机制**：patches 规则经作用域化后（加载器把每条选择器挂到 `html[data-dsh-skin="<id>"]` 下）类/属性计数 ≥2，如 `html[data-dsh-skin="nightcord-at-25"] body [data-composer-card='true'] button` = `(0,2,3)`、`html[data-dsh-skin="nightcord-at-25"] body [data-row-key^='session:']` = `(0,2,2)`（行内 `span` 变体 `(0,2,3)`），均高于宿主单类选择器 `.nArs4W_toggleButton` 的 `(0,1,0)`；且皮肤样式表加载顺序靠后 → 任何 `transition` 规则命中宿主元素，都会**整体覆盖**宿主同名属性的声明值（包括宿主自己的 `var(--ds-transition-duration-slow)` / `var(--ds-ease-in-out)` 等 `var(--ds-transition-…)` 引用），不是「皮肤曲线叠加在宿主曲线上」。
- **N9 实测（2026-11-27）**：全局 `body button` 曾把 `[data-dsh-bottom-toggle]` 宿主 `.nArs4W_toggleButton` 的 `background/color .3s var(--ds-ease-in-out)`（实测 `.3s cubic-bezier(.4,0,.2,1)`）压成 `background-color/border-color/color 120ms ease-out` → 宿主按压反馈曲线被换。证据 `.team/builder/p1b-n9.md` §2.2 / `.team/builder/n9-matrix.json`。
- **P1 最终作用面**（§P1.9）：会话行 + composer 输入卡 4 按钮；**唯一保留的替换** = 发送按钮 `background-color .1s ease` → `120ms ease-out`。后续新增/改动 `transition` 规则前，按「有规则 vs CSSOM `deleteRule` 后」两列 computed 复测，确认没有替换宿主动效。
- **升级回归检查**：`[data-dsh-bottom-toggle]` 等宿主按钮的 computed `transition` 是否仍为宿主曲线（`.3s cubic-bezier(.4,0,.2,1)`）；composer 之外按钮是否仍为宿主原值（`all 0s` / `color .1s`）。

### 升级回归清单（6 项，每次 DSH 升级后跑）

1. **hero 底纹 + hero 25:00**（空会话；检查 `[data-content-phase='hero']` 与 `div:has(> span > [data-slot='conversation.hero.brand.mark'])` 是否仍命中）
2. **头部 25:00**（任意会话右上；检查 `[data-conversation-header-corner]`）
3. **输入卡底缘线 + focus**（检查 `[data-composer-card='true']`）
4. **用户轮 2px 信号条**（检查 `[data-message-bubble]`）
5. **成员点 + 行 hover**（检查 `[data-row-key^='session:']`）
6. **代码块前景 + 2 个逃逸舱 token**（`--shiki-foreground`；`--dsw-alias-hovercard-bg` / `--dsw-alias-toast-action`）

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
| 空态素材来源 | `skin/assets/empty-sekai.svg` 来自项目内**自绘**素材 `D:\remove\ppt-25ji\assets\svg\04_empty_sekai.svg`（ppt-25ji 项目自制；非官方立绘/logo/游戏截图/商标；实测 1920×1080、2 渐变 + 127 line、无第三方元数据）。SHA256 留档 `67682FE8…E745D`（17,316 B，原样拷贝）。 |
| P2 分发署名要求 | P2 出 README/上架时，在 `README` 与 manifest 可选字段 `attribution` 注明：「空 SEKAI 底纹：自绘，源自本项目 ppt-25ji」；NOTICE 已有非官方同人声明与 BSD-3 底座署名，refs/ 与 shots/ 不随皮肤分发。 |
| 证据图生成方式 | 验收/证据截图用 `tools/capture_screens.py`（8 屏矩阵）与 `tools/gui_shot.py`（单屏）：python playwright + Chromium，启动参数 `--disable-lcd-text --force-color-profile=srgb`，视口 **1440×900**，dark 主题；P2 的 4 张 preview 复用同一方式产出（明/暗 × 空态/长对话），再转 JPG 放 `skin/preview/`。 |

---

## 6. 采样复现（可重跑）

```powershell
cd D:\remove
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
