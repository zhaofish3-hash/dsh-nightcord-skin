# 参考集 C · 现成的「Nightcord × Discord」主题（2026-11-27 抓）

有人把这件事做过了，而且做了两版，策略正好相反。两套都只做**阅读参考**，代码不复制进产物。

| 仓库 | 语言/体量 | 许可 | 做法 | 脆弱度 |
|---|---|---|---|---|
| `watatomo/nightcord.theme` | SCSS → `dist/nightcord.theme.css`（46 KB） | **MIT**（© 2022 mfycode） | 只重映射 Discord 的 CSS 变量，几乎不碰选择器 | **0 个哈希类名**，升级不易碎 |
| `Tetralink/Nightcord-at-25-00-discord-theme` | `main.css`（26 KB） | 仓库无 LICENSE 文件 | 按组件逐个改，344 个哈希类名选择器 | **344 个哈希类名**，Discord 一升级就大面积失效 |

预览图：`tetralink_preview_0.png`（深色态）、`tetralink_preview_1.png`（浅色/频道目录态）。

## 1. 两套色板（原样记录）

**watatomo**（自注"最接近 catppuccin frappe"，实际饱和度更高）

```
crust    #312d4a   mantle  #3d3659   base    #4e4869
surface0 #5a5473   surface1 #665f7d  surface2 #6a6681
overlay0 #78748c   overlay1 #848196  overlay2 #8f8ca0
text     #ffffff   subtext1 #e3e3e8  subtext0 #c0bfcb
```

映射（对 Discord 变量）：

```
--background-primary    #4e4869   (base)
--background-secondary  #3d3659   (mantle)
--background-tertiary   #312d4a   (crust)
--channeltextarea-background #3d3659
--text-normal / --header-primary #ffffff
--brand-experiment      #884499   ← 官方组合色，全文出现 19 次，只用在 brand 语义上
```

**Tetralink**（记忆里那套紫阶，已核实）

```
--black1  #18182f
--purple0 #2b2642   --purple1 #40385d   --purple2 #524b6d
--purple3 #706c87   --purple4 #b0aad3   --purple5 #cec7f1
```

映射方式：`侧栏条 → purple1`、`消息区 → purple2`、`搜索框 → purple1 + purple0 描边`。**整套没有强调色**。

## 2. 三条可以直接用的结论

1. **走 watatomo 的路线**：只重映射变量、不写组件选择器。这正好等于我们皮肤的 L1 token 重写，也印证了底稿 R2（少用 `[class*=]`/哈希选择器）。Tetralink 那 344 个哈希类名是反例——它能跑，但一升级就碎。
2. **`#884499` 只做 brand 语义**：watatomo 用它 19 次但都挂在 brand/强调变量上，没有整片填充。和底稿 §2.3「单点高饱和」一致。
3. **正文必须推到接近白**（`#fff` / `#e3e3e8`）：两套都这么干，才过得了对比度。我们 `ppt-25ji` 的 ink `#EDEAF7` 在这个区间，可以直接用；不要再往灰里压。

## 3. 不能照抄的地方

- **亮度**：两套的底色都在 `#312d4a`–`#524b6d`，明显比 25ji 的深夜调亮。我们 `bg0 #07050C / bg1 #120B22 / bg2 #1B1030` 要暗得多，这是差异化点，不是误差。
- **饱和度**：watatomo 走 Catppuccin 思路，整体偏艳；25ji 的世界是"空无一物"，要更灰更静。
- **版权**：Tetralink 无 LICENSE，默认保留所有权利，只能看不能抄代码；watatomo 是 MIT，抄代码要带版权声明。**我们的做法是只取数值与策略，CSS 自己写。**

## 4. 上游副本

浅克隆在 `D:\remove\_upstream\tetralink-nightcord`、`D:\remove\_upstream\watatomo-nightcord`（不在仓库内，随时可删可重拉）。
