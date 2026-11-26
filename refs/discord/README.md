# 参考集 A · Discord 结构（2026-11-27 抓）

两批来源：
1. **官网主视觉** `discord.com/download`（官方宣传图，未登录）→ `01`–`06`。
2. **Discord 官方帮助中心**文章截图（Zendesk，内容就是真实客户端）→ `07`–`10`：
   - 《Sending Messages》`https://support.discord.com/hc/en-us/articles/360034632292-Sending-Messages`
   - 《Text Channels & Text Chat In Voice Channels》`https://support.discord.com/hc/en-us/articles/4412085582359`

> 为什么不用客户端截图：网页版必须登录才能进频道，登录属用户账号操作，不代办。

| 文件 | 拍的是什么 | 用来定什么（DSH 对应面） |
|---|---|---|
| `01_desktop_window.png` | 整个桌面客户端窗口（2967×2580） | 三段式骨架；整体留白与层次 |
| `02_left_rail_channels.png` | 服务器竖排栏 + 频道列表 + 语音频道成员 + 选中态 | 侧栏：行高、图标尺寸、选中底块、分组标题、状态点 |
| `03_voice_bar.png` | 左下「Voice Connected」条 | 可选"会话状态条"：状态文字层级、图标组排布 |
| `04_call_controls.png` | 通话控制条（麦克风/摄像头，含静音斜杠态） | 工具条按钮：图标线宽、禁用态、成组间距 |
| `05_mobile_call.png` | 手机端通话页 | 窄屏参考：参与者网格、底部控制条、圆角内边距 |
| `06_channel_header.png` | 频道标题栏 | 会话头部：图标 + 标题 + 右侧留白 |
| `07_message_input_bar.png` | **消息输入条**（1872×150 裁切） | 输入卡：圆角、底色、占位文字、左侧加号、右侧图标簇 |
| `08_message_row_and_input.png` | 消息区 + 输入条整块（1872×1268，右侧盖着表情面板） | 消息流与输入卡的空间关系 |
| `09_empty_channel_state.png` | 频道分组 + 空频道大 `#` 空态 | 空态留白与提示位置、分组标题层级 |
| `10_message_row.png` | 单条消息行（裁切） | 头像尺寸、名字与角色色、时间戳位置、正文行距 |

## 抄的时候注意
- 结构抄，品牌不抄：blurple `#5865F2`、Discord logo、图标字体一律不用；角色名青色（`#00A8FC` 一类）也不照搬，改用 25ji 成员色。
- Discord 控件密度偏高；25ji 要更空。见提示词 §3.5.4 的反例判据。
- 数值（行高、圆角、间距、字号）从这里量，写进 `docs/design-facts.md`。

## 抓取时踩的坑（别重复）
- `support.discord.com` 的 HTML 能开，但图片直连会 `ETIMEDOUT`（解析到 IPv6 `2a03:2880:…`，本机不通），`curl -4` 直接连不上。**解法**：在页面上下文里 `fetch(src)` 再 base64 存盘（脚本 `tools/probe_support_articles.py`）。
- The Verge / Engadget 的配图是懒加载 + 只有 banner 尺寸，抓不到；Wikimedia Commons 只有零星裁剪图（一条消息行），可用性低。
