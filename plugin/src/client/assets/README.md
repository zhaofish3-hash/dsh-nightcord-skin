# Nightcord 夜聊室页面资产（T09）

> 发布口径：1.1.0 **仅本机自用**。下列头像为 `discord-clone.html` 静态稿中内嵌的官方素材裁剪（base64 PNG 解码落盘），
> **公开发布（npm / 公开仓库）前必须替换为自绘/占位头像或移除**（R8 闸门，见 `docs/nightcord-chat-feasibility.md` §8 与 T14）。

| 文件 | 来源 | 尺寸 | 字节数 |
|---|---|---|---|
| `avatar-kanade.png` | `discord-clone.html` 的 `AV.m_k`（K / 宵崎奏） | 76×76 PNG | 8360 |
| `avatar-mafuyu.png` | `discord-clone.html` 的 `AV.m_yuki`（yuki / 朝比奈真冬） | 76×76 PNG | 9428 |
| `avatar-ena.png` | `discord-clone.html` 的 `AV.m_enana`（えななん / 东云绘名） | 76×76 PNG | 11218 |
| `avatar-mizuki.png` | `discord-clone.html` 的 `AV.m_amia`（Amia / 晓山瑞希） | 76×76 PNG | 9933 |
| `channel.svg` | 本仓库自绘（纯白开口月牙 + 两眼点；几何按参考稿 `m_k`（= `avatar-kanade.png`，76×76 **完整**月牙）双圆拟合，开口余量 0.5 px，尖角落在其右侧实际断开处，IoU 0.9274；整圆落在 64 视口内不裁切） | 64×64 SVG | 780 |

- 头像文件名与构建脚本 `tools/build_plugin.py` 的 `ASSET_ORDER` 对齐：`avatar-<id>.png` → `NIGHTCORD_ASSETS['avatar:<id>']`；`channel.svg` → `NIGHTCORD_ASSETS.channel`。
- 构建期按固定顺序内联为 data URL 写进 `plugin/client.js`；源码目录里图片由 `page.js` 通过 `NC.ASSETS.avatar(id)` 设置 `img.src`，`page.css` 不引用图片。
- 字体：`page.css` **不内嵌任何字体**。2026-12-17 前端重做时移除了原有的 4 个 woff2 子集（Noto Sans JP 400/700、Nunito Sans 400/700，base64 约 98 KB）——
  该子集按克隆稿**日文用字**裁剪，不含中文字形，而本轮拍板用中文显示名，保留会导致中日文混排字形不一致；
  现统一走系统字体栈（`gg sans` / `Nunito Sans` / `Noto Sans JP` / 日文系统字体 / `Microsoft YaHei` / `PingFang SC` / `Segoe UI` / `system-ui`）。R8 官方素材面因此少一项，公开发布前无需再处理字体。
