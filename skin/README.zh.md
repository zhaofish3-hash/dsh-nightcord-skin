# 25时·Nightcord见 · Nightcord at 25:00

> 「凌晨一点，只有四个人的空房间。」
> 明暗双主题皮肤 · 版本 0.4.0 · CSS + 一份受信 `hooks.mjs`（无远程资源）

**非官方同人作品**：与 SEGA / Colorful Palette / Crypton Future Media / DeepSeek 均无关联；
不含官方立绘、logo、游戏截图或品牌元素。PJSK 及其角色、名称、设定、游戏内画面的权利归其权利人所有。

## 明暗双主题

- **暗色**：凌晨一点的房间，只有屏幕亮着。色值直接取自**官方作业風景画面像素采样**：
  侧栏 / 标题栏 / 输入条 `#3E365A`、消息区 `#4F4869`、浮起层（文件卡 / 菜单 / toast）`#6B6680`、
  正文纯白 `#FFFFFF`、时间戳与分组标题 `#C1BDD0`。
- **浅色**：同一间房间开了灯。`#F5F5F9` 苍白淡紫底、深墨紫字（`#2A2440`），**不是反色**。
- 主强调 `#884499` 只给选中态 / 当前项 / 徽标；辅助紫 `#9B6BFF` 只给焦点。
- 皮肤跟随 DSH 外观设置切换；代码块两主题都保持深底（官方 shiki 暗色语法盘的可读性约束，
  浅色下读作「房间里仍亮着的屏幕」）。

## Nightcord 母题

- **标题栏字标**：侧栏顶栏显示 `nightcord`（宿主原字标为矢量图，本皮肤用 CSS 在原位生成纯文本，
  字阶与原字标一致；未修改宿主任何文件）。
- **月牙 + 笑脸图标**：侧栏品牌标与空态标题标都换成自绘的「月牙 + 笑脸」（`assets/nightcord-moon.svg`：
  一个大白圆被小黑圆覆盖到近似内切，右中留一道小缺口，两只眼睛落在小圆中心），颜色随主题；
  空态标题为官方原文「25時、ナイトコードで」。
- **标题栏三色圆点**：官方窗口右上角的青 `#47ECFF` / 黄 `#FFDD55` / 品红 `#FF54A9`；
  浅色主题用同色相压深档以保持可见。
- **三色点一键换肤（P9）**：这三颗点同时是**按钮** —— 点击在暗/亮之间切换宿主外观
  （位置与像素与原装饰完全一致，零位移；命中区外扩到 39×21；可访问名随当前外观更新）。
- **选中 = 整条填充**（官方语法，无左侧色条）；hover = 描边 + 3% 底，按下 = 12% 压暗。
- **「>」分组前缀**：官方分组标题原样就是 `> ボイスチャット` 这种写法。
- **静止缺口环**：官方空状态用的双弧缺口环，几何同款，静止不转。
- **官方字体栈**：Noto Sans（SC / JP）+ 0.02em 字距 + 等宽数字。

## 预览

| 空态（清单预览） | 长对话 |
|---|---|
| ![浅色空态](preview/light-empty.jpg) | ![浅色长对话](preview/light-long.jpg) |
| ![暗色空态](preview/dark-empty.jpg) | ![暗色长对话](preview/dark-long.jpg) |

## 安装

1. 需要 DeepSeek Harness Web GUI（实测 `0.2.2-rc.5`）与皮肤中心
   `@linxin666/dsh-client-ui-skin-center` `0.4.22+`；
2. 把本目录整个拷到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`；
3. GUI → 设置 → Web 扩展 → 皮肤（Skin Center）→ 选择「25时·Nightcord见」→ 应用；
4. 切换明暗：设置 → 通用设置 → 外观 → 浅色 / 深色 / 跟随系统。

## 文件

```
skin.json     清单 v2（preview：空态明暗一对；attribution）
skin.css      ：root 浅色 139 条 + body[data-ds-dark-theme] 暗色 139 条
patches.css   L3 结构补丁（浅色基础 + 暗色覆盖；无 [class*=] 哈希类名）
assets/       empty-sekai.svg（空态线稿，自绘）
preview/      4 张 1440×900 预览
LICENSE       本项目 BSD 3-Clause 许可原文
NOTICE        非官方同人声明 + 底座 observatory 的 BSD-3 原文
```

## 兼容性与已知限制

- `:has()` 需要 Chromium **105+**；旧内核下 hero 的 `25:00` 不出现、hero 页头部时钟可能重叠。
- 依赖宿主内部 `data-*` 锚点（会话头部/输入卡/消息气泡/侧栏行等）——DSH 升级后可能静默失效，
  回归清单见本项目仓库 `docs/design-facts.md §P1.12`。
- 第三方插件的内容层配色（文件类型图标、头像身份色、mermaid、编辑器主题）不在皮肤管辖范围。
- 成员 4px 圆点是按会话 UUID 稳定哈希分配的**装饰映射**，不代表角色归属。

## 素材与归属

- 空态线稿 `assets/empty-sekai.svg`：**自绘**（源自本项目 ppt-25ji），可随皮肤分发。
- 底座：observatory（BSD 3-Clause，stushansusu / zhu1090093659）。
- 皮肤中心：`@linxin666/dsh-client-ui-skin-center`（Apache-2.0），未修改。
- 许可证：本项目为 BSD 3-Clause，原文随皮肤放在 `LICENSE`；底座 observatory 的 BSD-3 声明在 `NOTICE`。
