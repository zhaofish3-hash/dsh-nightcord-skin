# 25时·Nightcord见 · Nightcord at 25:00

> 「凌晨一点，只有四个人的空房间。」
> 明暗双主题皮肤 · 版本 0.2.0 · 纯 CSS（无 JS / 无 hooks / 无远程资源）

**非官方同人作品**：与 SEGA / Colorful Palette / Crypton Future Media / DeepSeek 均无关联；
不含官方立绘、logo、游戏截图或品牌元素。PJSK 及其角色、名称、设定、游戏内画面的权利归其权利人所有。

## 明暗双主题

- **暗色**：凌晨一点的房间，只有屏幕亮着。深紫夜色（`#07050C` / `#120B22` / `#1B1030`）、接近白的字、细线与大留白。
- **浅色**：同一间房间开了灯。`#F5F5F9` 苍白淡紫底、深墨紫字（`#2A2440`），**不是反色**。
- 主强调 `#884499` 只给选中态 / 当前项 / 徽标；辅助紫 `#9B6BFF` 只给焦点。
- 皮肤跟随 DSH 外观设置切换；代码块两主题都保持深底（官方 shiki 暗色语法盘的可读性约束，
  浅色下读作「房间里仍亮着的屏幕」）。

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
- 完整声明与 BSD-3 全文见本项目仓库 `NOTICE`。
